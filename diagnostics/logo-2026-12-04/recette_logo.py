"""Recette Playwright du logo, à lancer à la racine du dépôt servi en HTTP."""
import hashlib
import json
import os
from pathlib import Path
import re

from PIL import Image
from playwright.sync_api import expect, sync_playwright

PROOFS = Path(__file__).resolve().parent
ROOT = PROOFS.parents[1]
BASE = os.environ.get("BUUURT_URL", "http://127.0.0.1:8766")
ASSET = "revue/assets/buuurt-logo-officiel.png"
EXPECTED_SHA = "5e95d603d5833674b073ce2ecd62e1edb2e7e564f733d6e2f12e1d6b91d60c74"
MARK = "img[data-buuurt-logo]:visible"
ROUTES = {
    "com-001.html": "#nl-MER-001",
    "com-pub-002.html": "#nl-MER-PUB-002",
    "com-pub-003.html": "#nl-MER-PUB-003",
    "com-pub-apercu-001.html": "#nl-MER-PUB-PRV-001",
    **{f"com-ins-00{i}.html": f"#nl-MER-REG-00{i}" for i in range(1, 6)},
}
SKIP = {"hab-vit-001-v3.html", "creer-nouveaute-archive.html"}


def mark_metrics(mark):
    return mark.evaluate("""async img => {
        await img.decode();
        const h = img.closest('header,.head,.header');
        const rect = img.getBoundingClientRect();
        const style = getComputedStyle(img);
        const wrapper = img.closest('a.logo,.welcome-brand');
        return {
            source: img.currentSrc, width: img.naturalWidth, height: img.naturalHeight,
            displayWidth: rect.width, displayHeight: rect.height, header: h?.getBoundingClientRect().height ?? null,
            background: style.backgroundColor, border: style.borderTopWidth, objectFit: style.objectFit,
            wrapperBackground: wrapper ? getComputedStyle(wrapper).backgroundColor : null,
        };
    }""")


def validate(mark):
    expect(mark).to_be_visible(timeout=6000)
    metrics = mark_metrics(mark)
    assert metrics["source"] == f"{BASE}/{ASSET}", metrics
    assert (metrics["width"], metrics["height"]) == (1774, 887), metrics
    assert abs(metrics["displayWidth"] / metrics["displayHeight"] - 2) < 0.015, metrics
    assert metrics["background"] == "rgba(0, 0, 0, 0)", metrics
    assert metrics["wrapperBackground"] in (None, "rgba(0, 0, 0, 0)"), metrics
    assert metrics["border"] == "0px" and metrics["objectFit"] == "contain", metrics
    return metrics


def close_startup_dialog(page):
    for selector in ("#close", "#territory-price-reassurance form button"):
        button = page.locator(selector).first
        if button.is_visible():
            button.tap()


def layout(page):
    return page.evaluate("document.documentElement.scrollWidth")


def pages(browser):
    context = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, ignore_https_errors=True)
    for path in sorted((ROOT / "revue").glob("*.html")):
        if path.name in SKIP:
            continue
        source = path.read_text()
        assert not re.search(r'data:image/jpeg;base64,[A-Za-z0-9+/=]{200000,}|buuurt-(?:sponsor-)?logo\.jpg', source), path
        if "data-buuurt-logo" not in source:
            continue
        page = context.new_page()
        page.set_default_timeout(6000)
        query = "?lang=nl"
        if path.name.startswith("com-ins-"):
            query += "&demo=1"
        if path.name == "hab-vit-001.html":
            query += "&view=feed"
        page.goto(f"{BASE}/revue/{path.name}{query}{ROUTES.get(path.name, '')}", wait_until="domcontentloaded")
        close_startup_dialog(page)
        mark = page.locator(MARK).first
        current = validate(mark)
        width = layout(page)
        assert width == 390, (path.name, width)
        modes = ["clair"]
        switch = page.locator("[data-review-theme]:visible").first
        title = "fil" if path.name == "hab-vit-001.html" else "sponsorisation" if path.name == "com-pub-spon-003.html" else None
        if switch.is_visible():
            if title is not None:
                page.screenshot(path=PROOFS / f"{title}-logo-clair-390.png", animations="disabled")
            switch.tap()
            expect(page.locator("html")).to_have_attribute("data-refonte-dark", "")
            dark = validate(mark)
            assert abs(dark["header"] - current["header"]) <= 1, (path.name, dark, current)
            assert layout(page) == width
            if title is not None:
                page.screenshot(path=PROOFS / f"{title}-logo-sombre-390.png", animations="disabled")
            switch.tap()
            expect(page.locator("html")).not_to_have_attribute("data-refonte-dark", "")
            modes.append("sombre")
        print(json.dumps({"screen": path.name, "headerPx": current["header"], "viewport": 390,
                          "scrollWidth": width, "logoWidth": current["displayWidth"], "theme": modes}))
        page.close()
    context.close()


def library(browser):
    context = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, ignore_https_errors=True)
    page = context.new_page()
    page.goto(f"{BASE}/BUUURT_Bibliotheque_Visuelle_20_Ecrans_Menu_NL.html?lang=nl", wait_until="domcontentloaded")
    buttons = page.locator("#nav button")
    iframe = page.frame_locator("#preview")
    tested = []
    for index in range(buttons.count()):
        button = buttons.nth(index)
        with page.expect_event("framenavigated", predicate=lambda frame: frame.parent_frame == page.main_frame):
            button.tap()
        validate(iframe.locator(MARK).first)
        tested.append(button.locator("b").inner_text())
    print(json.dumps({"library": tested, "scrollWidth": layout(page)}))
    context.close()


def controls(browser):
    if not (ROOT / "revue/buuurt-compact-post.js").exists():
        return
    context = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    page = context.new_page()
    page.goto(f"{BASE}/revue/hab-vit-001.html?lang=nl&view=feed", wait_until="domcontentloaded")
    page.locator("#menu").tap()
    expect(page).to_have_url(re.compile(r"BUUURT_Bibliotheque_Visuelle_20_Ecrans_Menu_NL\.html"))
    page.go_back(wait_until="domcontentloaded")
    page.locator(".buuurt-official-bell").tap()
    expect(page.locator(".buuurt-official-modal[open]")).to_be_visible()
    page.locator(".buuurt-official-modal[open] button").tap()
    page.locator("[data-review-theme]").tap()
    page.locator("#lang").select_option("en")
    expect(page.locator("html")).to_have_attribute("lang", "en")
    expect(page.locator("html")).to_have_attribute("data-refonte-dark", "")
    validate(page.locator(MARK).first)
    assert layout(page) == 390
    print(json.dumps({"headerControls": ["menu", "notifications", "language", "themePersistence"]}))
    context.close()


if __name__ == "__main__":
    original = ROOT / ASSET
    assert hashlib.sha256(original.read_bytes()).hexdigest() == EXPECTED_SHA
    with Image.open(original) as image:
        assert image.format == "PNG" and image.mode == "RGBA"
        a = image.getchannel("A")
        assert a.getextrema() == (0, 255) and a.getpixel((0, 0)) == 0
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"), args=["--no-sandbox"])
        pages(browser)
        library(browser)
        controls(browser)
        browser.close()
