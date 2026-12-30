"""Contrôle du fichier autonome et du repli sans WebGL 2 ni stockage."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None)
    tab = browser.new_page(viewport={"width": 390, "height": 844}, offline=True)
    tab.set_default_timeout(10000)
    tab.add_init_script("""Object.defineProperty(window, 'localStorage', {
        get(){ throw new Error('Stockage refusé'); }
    });
    const create = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args){
        return type === 'webgl2' ? null : create.call(this,type,...args);
    };""")
    problems = []
    tab.on("pageerror", lambda e: problems.append(str(e)))
    tab.goto((Path(__file__).resolve().parents[1] / "index.html").as_uri())
    assert tab.locator("#resume").is_hidden()
    tab.click("#start")
    tab.wait_for_selector("#overlay:not([hidden])")
    assert tab.locator("#modalTitle").inner_text() == "Cabine indisponible"
    tab.click("#choices button:first-child")
    tab.wait_for_selector("#p40")
    assert tab.locator("article[data-name]").count() == 42
    tab.click(".try")
    assert tab.locator("#radio .r-btn").count() == 3
    assert not problems, problems
    browser.close()
print("OK · Repli local, 42 fiches et ouverture de la scène en mode hors connexion")
