(() => {
  const root = document.documentElement;
  const key = "buuurt-refonte-theme";
  let dark = false;
  try { dark = localStorage.getItem(key) === "dark"; } catch {}
  root.toggleAttribute("data-refonte-dark", dark);

  document.addEventListener("DOMContentLoaded", () => {
    if (!document.body.classList.contains("refonte")) return;
    const heads = [...document.querySelectorAll("header, .phone .head, .phone .header")]
      .filter(header => !header.closest("dialog"));
    const labels = {
      nl: ["Donkere modus", "Lichte modus"],
      en: ["Dark mode", "Light mode"],
      fr: ["Mode sombre", "Mode clair"],
    };
    const controls = [];
    function update() {
      const hashLang = location.hash.slice(1, 3);
      document.body.toggleAttribute("data-internal-review", (labels[hashLang] ? hashLang : root.lang) === "fr");
      root.toggleAttribute("data-refonte-dark", dark);
      for (const [button, header] of controls) {
        const locale = header.querySelector('select[aria-label*="lang" i], select#lang, select.lang')?.value ||
          header.closest("[lang]")?.lang || root.lang;
        button.textContent = dark ? "☀" : "☾";
        button.setAttribute("aria-label", (labels[locale] || labels.nl)[Number(dark)]);
      }
    }
    for (const header of heads) {
      if (header.querySelector("[data-review-theme]")) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "review-control";
      button.dataset.reviewTheme = "";
      button.onclick = () => {
        dark = !dark;
        update();
        try { localStorage.setItem(key, dark ? "dark" : "light"); } catch {}
        window.dispatchEvent(new Event("buuurt-review-theme-change"));
      };
      controls.push([button, header]);
      (header.querySelector(".buuurt-official-right") || header).append(button);
    }
    if(window.parent!==window)window.addEventListener("message",event=>{
      if(event.origin!==location.origin||event.source!==window.parent||typeof event.data?.buuurtReviewDark!=="boolean")return;
      dark=event.data.buuurtReviewDark;
      update();
    });
    window.addEventListener("hashchange", update);
    document.addEventListener("change", event => { if (event.target.matches("select")) update(); });
    update();
  });
})();
