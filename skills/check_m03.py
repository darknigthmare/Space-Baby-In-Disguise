"""Contrôles de conception M03 avec deux copies locales examinées."""
from argparse import ArgumentParser
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import math
import os
import struct
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
PLAN = ROOT / "skills/m03-sightlines.json"
STEP = 0.25
RADIUS = 0.35  # Enveloppe de conception. Les murs sont dilatés dans la grille.


def run(script, *args):
    result = subprocess.run(
        [sys.executable, "-B", str(script.resolve(strict=True)), *map(str, args)],
        stdout=subprocess.PIPE, text=True, encoding="utf-8", check=False,
    )
    if result.returncode not in (0, 1) or not result.stdout:
        raise SystemExit(f"Échec de {script.name} ({result.returncode})")
    report = json.loads(result.stdout)
    if result.returncode:
        raise SystemExit(f"{script.name} — {report.get('issues', report)}")
    return report


def glb_summary():
    path = ROOT / "game/assets/dual-03.glb"
    data = path.read_bytes()
    magic, version, size, n, section = struct.unpack_from("<4sIII4s", data)
    if (magic, version, size, section) != (b"glTF", 2, len(data), b"JSON"):
        raise SystemExit("En-tête de la machine GLB invalide")
    model = json.loads(data[20:20+n])
    parts = [p for mesh in model["meshes"] for p in mesh["primitives"]]
    if not parts or any(p.get("mode", 4) != 4 or "indices" not in p for p in parts):
        raise SystemExit("Vérifier la nouvelle topologie de la machine")
    triangles = sum(model["accessors"][p["indices"]]["count"] // 3 for p in parts)
    print(f"Machine • {size} octets • {triangles} triangles • {len(parts)} primitives")


def capture_scene():
    """Construire le décor avec ses vrais modules, hors réseau et sans écrire dans le jeu."""
    from playwright.sync_api import sync_playwright

    files = {"https://m03.test/" + filename: ROOT / "game" / filename
             for filename in ("office.js", "vendor/three.module.js")}

    def serve(route):
        url = route.request.url
        if url == "https://m03.test/":
            route.fulfill(body="<!doctype html><title>M03</title>", content_type="text/html")
        elif url in files:
            route.fulfill(path=files[url], content_type="text/javascript")
        else:
            route.abort()

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None)
        page = browser.new_page()
        page.route("**/*", serve)
        page.goto("https://m03.test/")
        data = page.evaluate("""async () => {
          const T = await import('./vendor/three.module.js');
          const {buildOffice} = await import('./office.js');
          const scene = new T.Scene();
          const office = buildOffice(scene);
          let batches = 0, instances = 0;
          scene.traverse(obj => {
            if (obj.isInstancedMesh) {
              batches++;
              instances += obj.count;
            }
          });
          return {revision: T.REVISION, blocks: office.blocks, batches, instances};
        }""")
        browser.close()
    if not data.get("blocks"):
        raise SystemExit("Pas de collision exportée par buildOffice")
    print(f"Three.js r{data['revision']} • {len(data['blocks'])} obstacles • "
          f"{data['instances']} instances en {data['batches']} groupes")
    return [[[x1, z1], [x2, z2]] for x1, x2, z1, z2 in data["blocks"]]


def floor(plan, opened):
    # Couloir central utile. La bande latérale de bureaux reste hors du calcul.
    walls = [block["box"] for block in plan["blocks"].values()]
    walls += [[[-1.85, 1.2], [1.85, 2.4]], [[-4.1, -9], [4.1, -5.4]]]
    if "scene" in plan:
        walls = list(plan["scene"])
    if not opened:
        walls.append([[-1.4, -3.08], [1.4, -2.92]])

    def free(x, z):
        if abs(x) > 4.1 - RADIUS:
            return False
        for (x0, z0), (x1, z1) in walls:
            if x0 - RADIUS <= x <= x1 + RADIUS and z0 - RADIUS <= z <= z1 + RADIUS:
                return False
        for person in ("June", "Piko"):
            point = plan["targets"][person]["points"][0]
            if math.dist((x, z), point) <= RADIUS + 0.32:
                return False
        return True

    return [["." if free(x * STEP, z * STEP) else "#" for x in range(-16, 17)]
            for z in range(-22, 23)]


def segment(tools, plan, work, start, end, opened=False):
    rows = floor(plan, opened)
    for symbol, name in (("S", start), ("E", end)):
        x, z = plan["posts"][name]["at"]
        i, j = round(x / STEP) + 16, round(z / STEP) + 22
        if not (0 <= i < len(rows[0]) and 0 <= j < len(rows)) or rows[j][i] != ".":
            raise SystemExit(f"Poste inaccessible dans le modèle • {name}")
        rows[j][i] = symbol
    sample = {"name": f"{start} → {end}", "body": [1, 1], "objectives": [],
              "rows": ["".join(row) for row in rows]}
    sample_path = work / "segment.json"
    sample_path.write_text(json.dumps(sample), encoding="utf-8")
    return run(tools / "grid.py", sample_path, "--json")["legal"]["steps"] * STEP


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("level", type=Path, help="Dépôt Skills-LevelDesignMaster examiné")
    parser.add_argument("tech", type=Path, help="Dépôt Skills-NextGenContextualTech examiné")
    parser.add_argument("--scene", action="store_true", help="Lire les collisions du décor via Playwright")
    args = parser.parse_args()
    level = args.level / ".agents/skills/level-design-master/scripts"
    tech = args.tech / "nextgen-contextual-tech/scripts"
    glb_summary()
    plan = json.loads(PLAN.read_text(encoding="utf-8"))
    sight = run(level / "sightlines.py", PLAN, "--json")
    if sight["posts"]["arrivee"]["usable"]:
        raise SystemExit("Le départ donne déjà accès à un geste ordinaire")
    print(f"Portées • {len(sight['posts'])} postes • aucune commande active au départ")
    if args.scene:
        plan["scene"] = capture_scene()
    with TemporaryDirectory() as work:
        route = ["arrivee", "service", "rencontre", "retrait", "entree"]
        distances = [segment(level, plan, Path(work), a, b) for a, b in zip(route, route[1:])]
        for goal in ("discours", "projection", "entraide"):
            final = segment(level, plan, Path(work), "entree", goal, opened=True)
            if goal == 'entraide':
                final += segment(level, plan, Path(work), goal, "projection", opened=True)
            print(f"Trajet modélisé • {goal} • {sum(distances) + final:.2f} m")
        recovery = segment(level, plan, Path(work), "rencontre", "service")
        print(f"Retour modélisé de June vers la machine • {recovery:.2f} m")
    audit = run(tech / "report.py", ROOT / "game",
                "--profile", "web", "--profile", "fps-tps", "--profile", "mobile")
    coverage = audit["coverage"]
    print(f"Technique • {coverage['scanned_files']} fichiers • {coverage['rules']} règles"
          f" • {len(audit['recommendations'])} pistes à examiner")
    if not coverage["scanned_files"] or coverage["incomplete"]:
        raise SystemExit(f"Périmètre incomplet • {coverage}")
    for row in audit["candidates"]:
        if row["status"] == "static_lead":
            print(f"Indice statique • {row['technology']} • {', '.join(row['evidence'][:3])}")
    print("Modèles de conception et lecture statique uniquement. Rejouer les trois voies dans le navigateur.")


if __name__ == "__main__":
    main()
