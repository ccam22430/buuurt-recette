"""Recette de la carte COM-PUB-SPON-003 avec Chromium en émulation tactile."""
from pathlib import Path
import os
import re

from playwright.sync_api import expect, sync_playwright

URL = os.environ.get(
    "BUUURT_RECETTE_URL",
    "http://127.0.0.1:8765/buuurt-recette-refonte/revue/com-pub-spon-003.html?lang=nl",
)
PROOFS = Path(__file__).parent

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"),
        args=["--no-sandbox"],
    )
    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 and r.url.startswith(URL.split("/revue/")[0]) else None)
    page.goto(URL, wait_until="domcontentloaded")
    notice = page.locator("#territory-price-reassurance")
    if notice.is_visible():
        notice.locator("#territory-price-skip").check()
        notice.locator("form button").tap()
    frame = page.locator("#map-frame")
    paths = frame.locator("path.territory-outline")
    paths.first.wait_for(state="attached")
    page.wait_for_function("document.querySelectorAll('#campaign-map path').length > 300")
    colors = set(frame.locator("path[fill]").evaluate_all("(paths) => paths.map(path => path.getAttribute('fill').toLowerCase())"))
    assert {"#528769", "#c5ad62", "#363636"} <= colors, colors
    assert paths.filter(visible=True).count() > 0
    assert page.evaluate("document.documentElement.scrollWidth") == 390
    fullscreen = page.locator("#fullscreen")
    fullscreen.tap()
    expect(fullscreen).to_have_attribute("aria-pressed", "true")
    expect(frame).to_have_class(re.compile("is-expanded"))
    page.screenshot(path=PROOFS / "carte-clair-nl-390.png", animations="disabled")
    direct = frame.locator(".radius-choice.is-selection-point:not(.radius-choice-extended):visible").first
    expect(direct).to_be_visible(timeout=5000)
    direct.tap()
    expect(frame.locator('path[data-selected="true"]').first).to_be_attached()
    box = frame.bounding_box()
    zoom_class = frame.locator(".leaflet-proxy")
    before = zoom_class.get_attribute("style")
    cdp = page.context.new_cdp_session(page)
    cx, cy = int(box["width"] / 2), int(box["height"] / 2)
    for step, event_type in enumerate(["touchStart"] + ["touchMove"] * 8):
        offset = 38 + step * 10
        points = [{"x": cx - offset, "y": cy, "id": 0}, {"x": cx + offset, "y": cy, "id": 1}]
        cdp.send("Input.dispatchTouchEvent", {"type": event_type, "touchPoints": points})
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    expect(zoom_class).not_to_have_attribute("style", before)
    page.locator("#areas").tap()
    expect(page.locator("#areas")).to_have_attribute("aria-pressed", "true")
    page.locator("#wijken").tap()
    fullscreen.tap()
    expect(fullscreen).to_have_attribute("aria-pressed", "false")
    select_all = page.locator("#select-all-yellow")
    expect(select_all).to_be_enabled()
    select_all.tap()
    expect(select_all).to_have_attribute("data-all", "true")
    page.reload(wait_until="domcontentloaded")
    expect(select_all).to_have_attribute("data-all", "true")
    page.locator("[data-review-theme]").tap()
    expect(page.locator("html")).to_have_attribute("data-refonte-dark", "")
    fullscreen.tap()
    page.screenshot(path=PROOFS / "carte-sombre-nl-390.png", animations="disabled")
    assert not errors, errors
    print(f"COM-PUB-SPON-003 : {paths.count()} polygones, palette, 390 px, zoom tactile, plein écran, niveaux et persistance OK.")
    for screen in (
        "com-pub-spon-requests", "adm-geo-003", "com-pub-spon-commercial",
        "com-pub-spon-extension", "com-pub-spon-package",
    ):
        panel=browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
        panel.on("pageerror", lambda error: errors.append(str(error)))
        panel.goto(URL.split("/revue/")[0]+f"/revue/{screen}.html?lang=nl", wait_until="domcontentloaded")
        panel.locator("[data-review-theme]").first.tap()
        expect(panel.locator("html")).to_have_attribute("data-refonte-dark", "")
        assert panel.evaluate("document.documentElement.scrollWidth") == 390
        panel.close()
        print(f"{screen} : ouverture à 390 px et activation du thème sombre OK.")
    assert not errors, errors
    browser.close()
