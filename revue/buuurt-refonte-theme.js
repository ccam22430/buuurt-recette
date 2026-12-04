(() => {
  const root = document.documentElement;
  const key = "buuurt-refonte-theme";
  let dark = false;
  try { dark = localStorage.getItem(key) === "dark"; } catch {}
  root.toggleAttribute("data-refonte-dark", dark);

  document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector("body.refonte header");
    if (!header) return;
    document.body.toggleAttribute("data-internal-review", root.lang === "fr");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "review-control";
    button.dataset.reviewTheme = "";
    const labels = {
      nl: ["Donkere modus", "Lichte modus"],
      en: ["Dark mode", "Light mode"],
      fr: ["Mode sombre", "Mode clair"],
    };
    function update() {
      button.textContent = dark ? "☀" : "☾";
      button.setAttribute("aria-label", (labels[root.lang] || labels.nl)[Number(dark)]);
      root.toggleAttribute("data-refonte-dark", dark);
    }
    button.onclick = () => {
      dark = !dark;
      update();
      try { localStorage.setItem(key, dark ? "dark" : "light"); } catch {}
    };
    update();
    (header.querySelector(".buuurt-official-right") || header).append(button);
  });
})();
