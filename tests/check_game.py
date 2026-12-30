"""Parcours en navigateur sans API privée du moteur. CHROMIUM_PATH est facultatif."""
from pathlib import Path
import argparse, os, time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
def main():
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('--url',default=(ROOT/'index.html').as_uri())
 parser.add_argument('--route',choices=['gift','wave','help','all'],default='all')
 parser.add_argument('--shots',type=Path)
 parser.add_argument('--normal',action='store_true')
 parser.add_argument('--manual',action='store_true',help='Désactiver la précision assistée et caler les coudes')
 args=parser.parse_args()
 if args.shots: args.shots.mkdir(exist_ok=True,parents=True)
 with sync_playwright() as pw:
  br=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
  for role in (['gift','wave','help'] if args.route=='all' else [args.route]):
   print('Départ',role,flush=True)
   w,h=(390,844) if role=='help' else (940,580)
   p=br.new_page(viewport={'width':w,'height':h},has_touch=role=='help')
   p.set_default_timeout(60000)
   errors=[]
   p.on('pageerror',lambda e: errors.append(str(e)))
   p.on('console',lambda m: print(m.text[:180],flush=True) if m.type=='error' else None)
   if args.url.startswith('file:'):p.context.set_offline(True)
   p.goto(args.url)
   def shot(name):
    if args.shots:p.screenshot(path=args.shots/(role+'-'+name+'.jpg'),quality=85)
   def wait(s):
    try:
     p.wait_for_function('t=>document.querySelector("#actions").textContent.includes(t)',arg=s)
    except Exception:
     print(p.locator('body').inner_text(),flush=True)
     shot('failed');raise
    print(s,flush=True)
   def tap(selector):
    if role=='help':p.tap(selector)
    else:p.click(selector)
   def action(n=1):
    if role=='help':tap('#actions button:nth-child('+str(n)+')')
    else:p.keyboard.press(str(n))
   def guide(dest):
    if role=='help':tap('#objective')
    else:p.keyboard.press('g')
    wait(dest)
   def timed():
    # L’action est un clic sur le bouton visible lorsque la zone est atteinte.
    p.evaluate('''() => new Promise((resolve,reject)=>{
      const deadline=performance.now()+24000;
      function watch(){
       if(performance.now()>deadline){reject(Error('Aiguille hors bande'));return}
       const pin=document.querySelector('#pin'), band=document.querySelector('#band');
       const ratio=(parseFloat(pin.style.left)-parseFloat(band.style.left))/parseFloat(band.style.width);
       if(ratio>.15&&ratio<.87){
        document.querySelector('#actions button').click();resolve();
       }else requestAnimationFrame(watch);
      }watch();
    })''')
   tap('#config')
   if not args.normal:p.locator('#eco').check()
   if not args.manual:p.locator('#assist').check()
   tap('#choices button')
   shot('menu');tap('#start')
   wait('Me guider');shot('arrival')
   if role=='wave':
    p.keyboard.press('x')
    p.wait_for_function('document.querySelector("#camText").innerText.includes("FBI")')
    tap('#camera')
    p.wait_for_function('document.querySelector("#evidence")?.naturalWidth===540')
    assert 'Extension filmée'==p.locator('#modalTitle').inner_text()
    shot('surveillance');tap('#choices button')
   elif role=='help':
    tap('#camera');assert 'Aucune preuve'==p.locator('#modalTitle').inner_text()
    tap('#choices button')
   guide('Café gauche')
   if role=='gift':
    action();wait('Arrêter');wait('Café gauche')
    assert 'FBI' not in p.locator('#badgeText').inner_text()
   for _ in range(2):
    action();wait('Arrêter');timed()
   wait('Me guider')
   if args.manual:
    for side in ['0','1']:tap('[data-hand="'+side+'"]')
    p.wait_for_function("document.querySelectorAll('#panel .held').length===2")
   shot('cups')
   guide('Offrir');shot('june')
   if role=='wave':
    action(2);wait('Saluer');shot('piko');action(2)
   else:action(1 if role=='gift' else 3)
   if role=='gift':
    p.keyboard.press('p');p.reload();tap('#resume');wait('Regarder')
   if role!='wave':
    guide('Prendre');action()
   guide('Passer le badge');action()
   wait('Traverser')
   if role=='help':tap('#objective')
   else:p.keyboard.press('g')
   p.wait_for_function('document.querySelector("#phase").innerText.includes("04 / 04") && !document.querySelector("#prompt").innerText.startsWith("Guidage")')
   if role=='wave':
    guide('Du reflet');shot('lane');action()
    guide('Bernard');shot('mic')
    action();wait('Le festival');action(2);wait('réflexion');action(3)
   else:
    if role=='help':
     guide('Vidéo');shot('cable');action(2)
    guide('Bloquer');shot('lens')
    for _ in range(2 if role=='help' else 3):timed()
   p.locator('#overlay').wait_for(state='visible')
   result=p.locator('#modalTitle').inner_text()
   assert result=={'gift':'Projectionniste','wave':'Maître de cérémonie','help':'Régisseur'}[role],result
   if role=='wave':assert 'Vidéo classée' in p.locator('#modalBody').inner_text()
   assert not errors,errors
   shot('end');print('OK',p.locator('#modalBody').inner_text(),flush=True)
   p.close()
  br.close()
if __name__=='__main__':main()
