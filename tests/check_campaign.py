"""Parcours des nouvelles missions, du dossier et de la reprise à partir des entrées publiques."""
from pathlib import Path
import argparse, os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url',default=(ROOT/'index.html').as_uri())
parser.add_argument('--shots',type=Path)
parser.add_argument('--portrait',action='store_true')
args=parser.parse_args()
if args.shots:args.shots.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 w,h=(390,844) if args.portrait else (1030,660)
 p=br.new_page(viewport={'width':w,'height':h},has_touch=args.portrait,offline=args.url.startswith('file:'))
 p.set_default_timeout(65000)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('requestfailed',lambda r: print('Requête interrompue',r.url[:100],r.failure))
 p.on('console',lambda msg:print('Erreur',msg.text[:180]) if msg.type=='error' else None)
 def shot(tag):
  if args.shots:p.screenshot(path=args.shots/(tag+'.jpg'),quality=85)
 def tap(selector):
  if args.portrait:p.tap(selector)
  else:p.click(selector)
 def choice(t):
  p.locator('#choices button').filter(has_text=t).first.click()
 def action(t):
  print(t,flush=True)
  wait(t)
  b=p.locator('#actions button').filter(has_text=t).first
  if args.portrait:b.tap()
  else:b.click()
 def wait(t):
  p.wait_for_function('t=>!document.querySelector("#hud").hidden && document.querySelector("#actions").textContent.includes(t)',arg=t)
 def modal():
  p.wait_for_selector('#overlay:not([hidden])')
  print(p.locator('#modalTitle').inner_text(),flush=True)
 try:
  p.goto(args.url);p.evaluate("document.fonts.ready")
  tap('#config');p.check('#eco');p.check('#assist');choice('Retour')
  shot('menu')
  tap('button[data-id="parking"]');shot('choix-file');tap('#start')
  wait('Avancer');shot('file')
  action('Avancer');action('Remercier');action('Rejoindre la borne');wait('Régler le siège')
  shot('borne')
  tap('#pauseBtn');modal();p.reload();tap('#resume')
  action('Bras extensible');action('Déployer');action('Sortir du parking')
  modal();shot('bilan')
  assert 'FBI +2' in p.inner_text('#modalBody')
  choice('Suite');p.wait_for_selector('#hud:not([hidden])')
  assert 'Lane' in p.inner_text('#words')
  shot('office');tap('#pauseBtn');choice('Menu')
  tap('button[data-id="market"]');shot('choix-magasin');tap('#start')
  wait('Me guider');shot('magasin')
  for side in ('À gauche','À droite','À gauche'):
   action('Me guider');action(side)
  action('Me guider');wait('Caisse');shot('lait')
  action('Caisse');action('Me guider');wait('Scanner le lot');shot('caisse')
  action('Scanner le lot');action('Retirer le sac');action('Ajouter la banane');action('Payer la banane');action('Prendre le ticket')
  modal();shot('bilan2')
  assert 'FBI +4' in p.inner_text('#modalBody')
  choice('Épreuve de Lane');choice('Signaler');assert 'persiste' in p.inner_text('#modalTitle')
  choice('Réessayer');choice('Repasser')
  assert 'FBI +2' in p.inner_text('#modalBody')
  choice('Voir le dossier');shot('dossier')
  choice('Expliquer');choice('Saisir');choice('Voir le dossier')
  assert 'FBI +0' in p.inner_text('#modalBody')
  p.reload();assert '2 / 3' in p.inner_text('#record') and 'FBI +0' in p.inner_text('#record')
  tap('button[data-id="office"]');assert p.locator('#resume').is_visible()
  assert not errors,errors
  print('OK · stationnement, reprise, bureau, caisse, épreuve de Lane et classement')
 except Exception:
  print(errors,p.locator('body').inner_text()[:950])
  shot('erreur');raise
 finally:br.close()
