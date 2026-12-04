"""Contrôle du PNG officiel, des six lettres Dark et de la bascule à 390 × 844."""
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import json
import os

from PIL import Image
from playwright.sync_api import expect, sync_playwright

PROOFS = Path(__file__).resolve().parent
REPO = PROOFS.parents[1]
BASE = os.environ.get("BUUURT_URL", "http://127.0.0.1:8767")
ASSETS = REPO / "revue/assets"
LIGHT = "buuurt-logo-light.png"
DARK = "buuurt-logo-dark.png"
HASH = "5e95d603d5833674b073ce2ecd62e1edb2e7e564f733d6e2f12e1d6b91d60c74"
MARK = "img[data-buuurt-logo]:visible"
ANCHORS = [(140,770), (416,715), (638,688), (858,667), (1081,569), (1330,462)]
ROUTES = {
    "com-001.html":"#nl-MER-001", "com-pub-002.html":"#nl-MER-PUB-002",
    "com-pub-003.html":"#nl-MER-PUB-003", "com-pub-apercu-001.html":"#nl-MER-PUB-PRV-001",
    **{f"com-ins-00{i}.html":f"#nl-MER-REG-00{i}" for i in range(1,6)},
}


def validate_files():
    assert sha256((ASSETS / LIGHT).read_bytes()).hexdigest() == HASH
    with Image.open(ASSETS / LIGHT) as light, Image.open(ASSETS / DARK) as dark:
        assert light.mode == dark.mode == "RGBA" and light.size == dark.size == (1774,887)
        assert light.getchannel("A").tobytes() == dark.getchannel("A").tobytes()
        assert light.getchannel("A").getextrema() == (0,255)
        count = 0
        for before, after in zip(light.get_flattened_data(), dark.get_flattened_data(), strict=True):
            if before != after:
                assert max(before[:3]) < 90 and before[3] > 0 and after[:3] == (255,255,255)
                count += 1
        assert count == 256678
        for anchor in ANCHORS:
            assert max(light.getpixel(anchor)[:3]) < 10
            assert dark.getpixel(anchor)[:3] == (255,255,255)
    print(json.dumps({"png": [LIGHT, DARK], "pixels_changed": count, "alpha_identical": True}))


def validate_mark(mark, dark=False, pixels=False):
    expect(mark).to_be_visible(timeout=7000)
    actual = mark.evaluate("""async img => {
        await img.decode();
        const css = getComputedStyle(img);
        const box = img.getBoundingClientRect();
        const header = img.closest('header,.head,.header');
        return {href: img.currentSrc, content: css.content, alpha: css.backgroundColor,
                border: css.borderTopWidth, size: [box.width, box.height],
                header: header?.getBoundingClientRect().height ?? null};
    }""")
    assert actual["href"].endswith("/"+LIGHT), actual
    assert (DARK in actual["content"]) == dark, actual
    assert actual["alpha"] == "rgba(0, 0, 0, 0)" and actual["border"] == "0px", actual
    assert abs(actual["size"][0] / actual["size"][1] - 2) < .02, actual
    if pixels:
        with Image.open(BytesIO(mark.screenshot(animations="disabled"))) as png:
            color = png.getpixel((int(638 * png.width / 1774), int(688 * png.height / 887)))[:3]
            assert min(color) > 225 if dark else max(color) < 70, color
    return actual


def close_startup_dialog(page):
    for selector in ("#close","#territory-price-reassurance form button"):
        dismiss=page.locator(selector).first
        if dismiss.is_visible():
            dismiss.tap()


def pages(browser):
    context = browser.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,ignore_https_errors=True)
    for path in sorted((REPO/"revue").glob("*.html")):
        if path.name in {"hab-vit-001-v3.html","creer-nouveaute-archive.html"}:
            continue
        if "data-buuurt-logo" not in path.read_text():
            continue
        page = context.new_page()
        page.set_default_timeout(7000)
        query = "?lang=nl"
        if path.name.startswith("com-ins-"):
            query+="&demo=1"
        if path.name=="hab-vit-001.html":
            query+="&view=feed"
        failures=[]
        page.on("response", lambda r: failures.append(r.url) if "buuurt-logo-" in r.url and r.status>=400 else None)
        page.goto(f"{BASE}/revue/{path.name}{query}{ROUTES.get(path.name,'')}",wait_until="domcontentloaded")
        close_startup_dialog(page)
        switch=page.locator("[data-review-theme]:visible").first
        mark=page.locator(MARK).first
        proof_name = "fil" if path.name=="hab-vit-001.html" else "sponsorisation" if path.name=="com-pub-spon-003.html" else None
        light=validate_mark(mark,pixels=bool(proof_name and switch.is_visible()))
        assert page.evaluate("document.documentElement.scrollWidth") == 390
        toggled=False
        if switch.is_visible():
            if proof_name:
                page.screenshot(path=PROOFS/f"{proof_name}-light-390.png",animations="disabled")
            page.evaluate("window.logoThemeProbe=true")
            old_url=page.url
            switch.tap()
            expect(page.locator("html")).to_have_attribute("data-refonte-dark","")
            assert page.evaluate("window.logoThemeProbe") and page.url==old_url
            dark=validate_mark(mark,True,pixels=bool(proof_name))
            assert abs(light["header"]-dark["header"]) <= 1
            if proof_name:
                page.screenshot(path=PROOFS/f"{proof_name}-dark-390.png",animations="disabled")
                page.reload(wait_until="domcontentloaded")
                expect(page.locator("html")).to_have_attribute("data-refonte-dark","")
                close_startup_dialog(page)
                validate_mark(mark,True,pixels=True)
            assert page.evaluate("document.documentElement.scrollWidth") == 390
            switch.tap()
            validate_mark(mark,pixels=bool(proof_name))
            toggled=True
        assert not failures, failures
        print(json.dumps({"screen":path.name,"width":390,"theme_switch":toggled}))
        page.close()
    context.close()


def library(browser):
    context=browser.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,ignore_https_errors=True)
    page=context.new_page()
    page.goto(f"{BASE}/BUUURT_Bibliotheque_Visuelle_20_Ecrans_Menu_NL.html?lang=nl",wait_until="domcontentloaded")
    buttons=page.locator("#nav button")
    iframe=page.frame_locator("#preview")
    switch=page.locator("[data-review-theme]:visible").first
    dark_available=switch.is_visible()
    for pos in range(buttons.count()):
        with page.expect_event("framenavigated",predicate=lambda frame: frame.parent_frame==page.main_frame):
            buttons.nth(pos).tap()
        validate_mark(iframe.locator(MARK).first)
        if dark_available:
            switch.tap()
            expect(iframe.locator("html")).to_have_attribute("data-refonte-dark","")
            validate_mark(iframe.locator(MARK).first,True)
            switch.tap()
    print(json.dumps({"libraryEntries":buttons.count(),"libraryThemeSwitch":dark_available}))
    context.close()


if __name__=="__main__":
    validate_files()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM","/usr/bin/chromium"),args=["--no-sandbox"])
        pages(browser)
        library(browser)
        browser.close()
