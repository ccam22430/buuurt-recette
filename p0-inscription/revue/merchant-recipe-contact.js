"use strict";

window.merchantRecipeContact = (() => {
  const words = {
    fr:["Site Internet", "Horaires exceptionnels", "Ajouter une date", "Date", "Fermé", "Ouverture", "Fermeture", "Supprimer", "Vérifiez le site et les horaires exceptionnels."],
    nl:["Website", "Afwijkende openingstijden", "Datum toevoegen", "Datum", "Gesloten", "Opent om", "Sluit om", "Verwijderen", "Controleer de website en afwijkende openingstijden."],
    en:["Website", "Special hours", "Add a date", "Date", "Closed", "Opens at", "Closes at", "Remove", "Check the website and special hours."]
  };

  function website(value) {
    try {
      const url = new URL(value);
      return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : "";
    } catch { return ""; }
  }

  function append(parent, tag, text) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    parent.append(node);
    return node;
  }

  function field(parent, text, type, value) {
    const input = append(append(parent, "label", text), "input");
    input.type = type;
    if (type === "checkbox") input.checked = value;
    else input.value = value || "";
    return input;
  }

  function mount(views, state, save) {
    const editors = new Map();
    for (const view of views) {
      const t = words[view.lang];
      const panel = document.createElement("section");
      panel.className = "email-block";
      panel.dataset.recipeContact = "";
      view.querySelector("[data-continue]").before(panel);
      const site = field(panel, t[0], "url", state.website);
      site.maxLength = 2048;
      site.oninput = () => {
        state.website = site.value;
        for (const editor of editors.values()) if (editor.site !== site) editor.site.value = site.value;
        save();
      };
      const exceptions = append(view.querySelector(".hours").parentElement, "details");
      exceptions.dataset.specialHours = "";
      append(exceptions, "summary", t[1]);
      const list = append(exceptions, "div");
      const add = append(exceptions, "button", t[2]);
      add.type = "button";
      const note = append(panel, "p");
      note.setAttribute("role", "alert");
      editors.set(view, {site, list, note, add});
      add.onclick = () => {
        state.specialHours.push({date:"", closed:false, open:"", close:""});
        redraw();
        list.lastElementChild.querySelector("input").focus();
        save();
      };
    }

    function redraw() {
      for (const [view, {list, add}] of editors) {
        const t = words[view.lang];
        list.replaceChildren();
        add.disabled = state.specialHours.length >= 30;
        for (const record of state.specialHours) {
          const row = append(list, "fieldset");
          append(row, "legend", t[1]);
          const date = field(row, t[3], "date", record.date);
          const closed = field(row, t[4], "checkbox", record.closed);
          const open = field(row, t[5], "time", record.open);
          const close = field(row, t[6], "time", record.close);
          open.disabled = close.disabled = record.closed;
          row.oninput = () => {
            Object.assign(record, {date:date.value, closed:closed.checked, open:open.value, close:close.value});
            open.disabled = close.disabled = record.closed;
            save();
          };
          const remove = append(row, "button", t[7]);
          remove.type = "button";
          remove.onclick = () => {
            state.specialHours.splice(state.specialHours.indexOf(record), 1);
            redraw();
            add.focus();
            save();
          };
        }
      }
    }
    window.addEventListener("hashchange", redraw);
    redraw();

    return view => {
      const {site, list, note} = editors.get(view);
      const used = new Set();
      let invalid = state.website.trim() && !website(state.website.trim()) ? site : null;
      state.specialHours.forEach((record, i) => {
        if (!invalid && (!record.date || used.has(record.date) ||
            (!record.closed && (!record.open || !record.close || record.open >= record.close)))) {
          list.closest("details").open = true;
          invalid = list.children[i].querySelector("input");
        }
        used.add(record.date);
      });
      note.textContent = invalid ? words[view.lang][8] : "";
      return invalid;
    };
  }

  function preview(view, about) {
    const t = words[view.lang];
    const contact = view.querySelector("[data-public-contact]")?.closest(".profile-block");
    const site = website(about.website);
    if (contact && site) {
      const row = append(contact, "p");
      append(row, "strong", t[0]);
      append(row, "br");
      append(row, "span", site);
    }
    const hours = view.querySelector("[data-hours]");
    if (hours && about.specialHours?.length) {
      append(hours, "li", t[1]);
      for (const entry of about.specialHours) {
        append(hours, "li", entry.date + " · " + (entry.closed ? t[4] : entry.open + "–" + entry.close));
      }
    }
  }

  return {mount, preview};
})();
