"""Entrées manuelles en début de mission, avec manette standard simulée dans Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None, args=[
        "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--disable-dev-shm-usage"])
    tab = browser.new_page(viewport={"width": 740, "height": 460}, offline=True)
    tab.set_default_timeout(30000)
    tab.add_init_script("""window.pad = {
        axes: [0,0,0,0], buttons: Array.from({length:17},()=>({pressed:false}))
    };
    Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]});""")
    errors = []
    tab.on("pageerror", lambda e: errors.append(str(e)))
    tab.goto((Path(__file__).resolve().parents[1] / "index.html").as_uri())
    tab.click("#config")
    tab.check("#eco")
    tab.click("#choices button")
    for code,place in [(14,'parking'),(15,'office')]:
        tab.evaluate("k=>{ pad.buttons[k].pressed=true }",code)
        tab.wait_for_selector('#menu[data-id="'+place+'"]')
        tab.evaluate("k=>{ pad.buttons[k].pressed=false }",code)
        tab.wait_for_timeout(175)
    tab.evaluate("pad.buttons[0].pressed=true")
    tab.wait_for_selector("#hud:not([hidden])")
    tab.evaluate("pad.buttons[0].pressed=false")
    tab.wait_for_selector("#actions button")
    tab.evaluate("pad.axes[1]=-0.9")
    tab.wait_for_function('parseFloat(document.querySelector("#meters").textContent)<2.4')
    tab.evaluate("pad.axes[1]=0;pad.buttons[4].pressed=true")
    tab.wait_for_selector("#brace.on")
    tab.evaluate("pad.buttons[4].pressed=false;pad.buttons[5].pressed=true")
    tab.wait_for_function('document.querySelector("#words").textContent.includes("impulsion")')
    tab.evaluate("pad.buttons[5].pressed=false;pad.buttons[9].pressed=true")
    tab.wait_for_selector("#overlay:not([hidden])")
    assert tab.locator("#modalTitle").inner_text() == "Pause café"
    tab.evaluate("pad.buttons[9].pressed=false")
    tab.wait_for_timeout(200)
    tab.evaluate("pad.buttons[9].pressed=true")
    tab.wait_for_selector("#overlay", state="hidden")
    tab.evaluate("pad.buttons[9].pressed=false")
    tab.keyboard.press("Space")
    tab.wait_for_selector("#brace:not(.on)")
    tab.keyboard.down("w")
    tab.wait_for_function('document.querySelector("#actions").textContent.includes("Café gauche")')
    tab.keyboard.up("w")
    tab.mouse.click(365,225,button="right")
    tab.wait_for_selector("#timing:not([hidden])")
    assert not errors, errors
    browser.close()
print("OK · Manette simulée, déplacement sans guidage, radio, appui, pause et clic droit")
