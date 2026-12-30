"""Vérifie la bible interactive hors ligne avec Chromium et Playwright."""

import argparse
import os
from itertools import product
from pathlib import Path

from playwright.sync_api import Page, expect, sync_playwright


def check_width(page: Page) -> None:
    """Détecte un débordement horizontal du document ou de la recherche."""
    for selector in ("html", "dialog[open]", "#radio"):
        element = page.locator(selector)
        if element.count() and element.evaluate("el => el.scrollWidth > el.clientWidth + 1"):
            raise AssertionError(f"Débordement sur {selector} à {page.viewport_size}")


def check_index(page: Page) -> None:
    missions = page.locator("article[data-name]")
    expect(missions).to_have_count(42)
    ids = missions.evaluate_all("items => items.map(item => item.id)")
    expected = {f"m{n:02}" for n in range(1, 31)}
    expected.update(f"m{letter}{n}" for letter in "AB" for n in range(1, 7))
    if set(ids) != expected:
        raise AssertionError(f"Identifiants de mission inattendus ou absents : {set(ids) ^ expected}")

    page.locator("#openM").click()
    results = page.locator("#results a")
    expect(results).to_have_count(42)
    check_width(page)
    for day in range(6):
        page.locator("#when").select_option(str(day))
        expect(results).to_have_count(6 if day < 5 else 12)

    page.locator("#when").select_option("4")
    search = page.locator("#q")
    search.fill("sansresultat123")
    expect(results).to_have_count(0)
    search.fill("jetee")  # La recherche doit aussi reconnaître « jetée » sans accent.
    expect(results).to_have_count(1)
    expect(results).to_have_attribute("href", "#m30")
    results.click()
    expect(page.locator("#panel")).not_to_be_visible()
    expect(page.locator("#m30")).to_be_in_viewport()


def check_scene(page: Page) -> None:
    page.locator(".try").click()
    buttons = page.locator("#radio .r-btn")
    outcomes = set()
    endings = set()
    for path in product(range(3), range(3), range(2)):
        for choice, count in zip(path, (3, 3, 2)):
            expect(buttons).to_have_count(count)
            check_width(page)
            buttons.nth(choice).press("Enter")
        expect(buttons).to_have_count(1)
        check_width(page)
        endings.add(page.locator("#radio .r-fin").inner_text())
        outcomes.add(page.locator("#r-scene").inner_text())
        record = page.locator("#radio .r-record")
        expect(record).to_contain_text(("comptoir", "placard", "2 points")[path[0]])
        buttons.press("Enter")
    expect(buttons).to_have_count(3)
    if len(outcomes) != 18 or len(endings) != 6:
        raise AssertionError(f"{len(outcomes)} parcours distincts, {len(endings)} conclusions")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("html", type=Path, help="Fichier HTML à tester")
    source = parser.parse_args().html.resolve(strict=True)
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or None)
        try:
            page = browser.new_page(viewport={"width": 390, "height": 844}, offline=True)
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.set_default_timeout(5000)
            page.goto(source.as_uri())
            page.evaluate("document.fonts.ready")
            check_width(page)
            check_index(page)
            page.set_viewport_size({"width": 320, "height": 730})
            check_scene(page)
            page.set_viewport_size({"width": 1440, "height": 900})
            check_width(page)
            if errors:
                raise AssertionError("\n".join(errors))
        finally:
            browser.close()
    print("OK · 42 missions, recherche, 18 parcours, 6 conclusions et 3 largeurs d’écran")


if __name__ == "__main__":
    main()
