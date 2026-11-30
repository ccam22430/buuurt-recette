"use strict";

window.mountMerchantDiscovery = ({views, state, saved, refresh, activityFields, updateGeography}) => {
  const copy = {
    nl: ["Vind uw winkel", "Naam van de winkel", "Zoeken", "Handmatig invullen", "Demonstratie met fictieve winkels. Probeer Café Juliette of Bakkerij De Korenaar.", "We zoeken uw winkel…", "Geen resultaten. Probeer een andere naam of vul uw gegevens handmatig in.", "Zoeken tijdelijk niet beschikbaar. Probeer opnieuw of vul uw gegevens handmatig in.", "Welke winkel is van u? Filter zo nodig op plaats of straat.", "Plaats of straat", "Bevestigen", "Controleer de voorgestelde gegevens"],
    en: ["Find your shop", "Shop name", "Search", "Enter details manually", "Demo with fictional shops. Try Café Juliette or Bakkerij De Korenaar.", "Searching for your shop…", "No results. Try another name or enter your details manually.", "Search is temporarily unavailable. Try again or enter your details manually.", "Which shop is yours? Filter by city or street if needed.", "City or street", "Confirm", "Review the suggested details"],
    fr: ["Trouvez votre commerce", "Nom du commerce", "Rechercher", "Saisir les informations manuellement", "Démonstration avec des commerces fictifs. Essayez Café Juliette ou Bakkerij De Korenaar.", "Nous recherchons votre commerce…", "Aucun résultat. Essayez un autre nom ou saisissez les informations manuellement.", "La recherche est temporairement indisponible. Réessayez ou saisissez les informations manuellement.", "Quel est votre commerce ? Filtrez par ville ou rue si besoin.", "Ville ou rue", "Confirmer", "Vérifiez les informations proposées"]
  };
  const staticFixture = window.buuurtStaticPlacesFixture === true;
  const placesFixture = staticFixture || window.buuurtInternalDiscovery === "places-fixture";
  const osm = window.buuurtInternalDiscovery === true;
  const internal = osm || placesFixture;
  const fixtureCopy = {
    fr:["Saisissez son nom pour retrouver votre établissement et vérifier ses informations.", "Recette fictive. Essayez Café Juliette ou Korenaar.", "Saisir à la main", "Choisissez votre établissement", "Saisissez au moins trois caractères."],
    nl:["Vul de naam in om uw winkel te vinden en de gegevens te controleren.", "Fictieve test. Probeer Café Juliette of Korenaar.", "Zelf invullen", "Kies uw vestiging", "Vul minstens drie tekens in."],
    en:["Enter its name to find your business and review its details.", "Fictional demo. Try Café Juliette or Korenaar.", "Enter details manually", "Choose your location", "Enter at least three characters."]
  };
  const websiteCopy = {
    fr:["Trouvez votre commerce", "Adresse du site Internet", "Analyser le site", "Je n’ai pas de site Internet", "Site indisponible. Recherchez votre commerce par son nom.", "Saisissez un domaine valide.", "BUUURT peut vous aider à créer un site. Vous pouvez poursuivre l’inscription dès maintenant.", "Exemple fictif : korenaar.example.test", "Revenir au site Internet"],
    nl:["Vind uw winkel", "Website van de winkel", "Website bekijken", "Ik heb geen website", "Website niet beschikbaar. Zoek uw winkel op naam.", "Vul een geldig domein in.", "BUUURT kan helpen met een website. U kunt nu verder met uw inschrijving.", "Fictief voorbeeld: korenaar.example.test", "Terug naar website"],
    en:["Find your business", "Business website", "Check website", "I don’t have a website", "Website unavailable. Search for your business by name.", "Enter a valid domain.", "BUUURT can help you build a website. You can continue registration now.", "Fictional example: korenaar.example.test", "Back to website"]
  };
  const v2 = window.buuurtRegistrationV2 === true;
  const nameFirst = window.buuurtNameFirst === true;
  const entryMode = v2 && !nameFirst ? "website" : "name";
  let mode = entryMode;
  const internalCopy = {
    nl: ["Interne test · Amsterdamse winkels via OpenStreetMap", "Sommige resultaten ontbreken. Verfijn de winkelnaam."],
    en: ["Internal test · Amsterdam businesses via OpenStreetMap", "Some matches are omitted. Refine the business name."],
    fr: ["Recette interne · Commerces amstellodamois via OpenStreetMap", "Certains résultats sont masqués. Précisez le nom du commerce."]
  };
  const normalize = value => merchantActivities.normalize(value).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  function closeMatch(query, name) {
    if (name.includes(query)) return true;
    if (query.length < 5) return false;
    return [...query].some((_, index) =>
      name.includes(query.slice(0, index) + query.slice(index + 1))
    ) || [...name].some((_, index) =>
      (name.slice(0, index) + name.slice(index + 1)).includes(query)
    );
  }
  async function find(query, refinement, signal) {
    if (staticFixture) return window.searchPlacesFixture(query, refinement);
    if (internal) {
      const response = await fetch("internal-merchant-search", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify(placesFixture ? {name:query, refinement} : {name:query}), signal
      });
      if (!response.ok) throw new Error("Internal merchant search unavailable");
      return response.json();
    }
    const response = await fetch("data/merchant-discovery-demo.json", {signal});
    if (!response.ok) throw new Error("Merchant demo data unavailable");
    const fixtures = await response.json();
    return {shops:fixtures.filter(shop => closeMatch(normalize(query), normalize(shop.name)))};
  }

  const editing = new URLSearchParams(location.search).has("edit");
  const hasDraft = saved.discoveryStarted || state.name || state.market || state.street || state.activityQuery || state.activityId;
  if (editing || (!v2 && hasDraft)) return;
  let editorReturn = saved.discoveryReturn === "website" || saved.discovery?.source === "website-fixture" ? "website" : "name";
  if (v2 && hasDraft) mode = "editor";

  let query = "";
  let detail = "";
  let results = [];
  let phase = "";
  let limited = false;
  let retrievedAt;
  let request = 0;
  let pending;
  const controls = [];
  let websiteFallback = false;
  const normalizeDomain = value => {
    const raw = value.trim();
    try {
      const url = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
      const host = url.hostname.toLowerCase().replace(/^www\./, "");
      return !url.port && !url.username && !url.password &&
        /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]{1,62}$/.test(host) ? host : "";
    } catch { return ""; }
  };

  function node(tag, parent, text = "") {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
  }

  function reveal(shop, manualNotice = false) {
    request++;
    pending?.abort();
    if (v2) {
      editorReturn = mode;
      saved.discoveryReturn = editorReturn;
      mode = "editor";
    }
    saved.discoveryStarted = true;
    if (shop || !v2 || !state.name) state.name = shop?.name || query.trim();
    if (shop) {
      const fields = {};
      for (const key of ["name", "street", "number", "postcode", "city"]) {
        if (!shop[key]) continue;
        state[key] = fields[key] = shop[key];
      }
      const activity = merchantActivities.activities.find(item => item.id === shop.activity);
      if (activity) {
        merchantActivities.apply(state, activity);
        fields.activityId = activity.id;
      }
      saved.discovery = {
        source:shop.source || (osm ? "openstreetmap" : placesFixture ? "places-fixture" : "fixture"),
        id:shop.id, retrievedAt:retrievedAt || new Date().toISOString(), status:"confirmed", fields
      };
      if (internal) saved.discovery.sourceDetails = {
        location:shop.location, phone:shop.phone, website:shop.website, email:shop.email, hours:shop.hours, ...(placesFixture ? {specialHours:shop.specialHours, description:shop.description, descriptionWebsite:shop.descriptionWebsite} : {})
      };
      updateGeography();
    }
    for (const {form, editor, heading, words, websiteForm} of controls) {
      if (!v2) {
        form.remove();
        editor.hidden = false;
      }
      heading.parentElement.querySelector("[data-no-match-notice]")?.remove();
      if (shop) heading.textContent = words[11];
      if (manualNotice) {
        const notice = document.createElement("p");
        notice.className = "discovery-status";
        notice.dataset.noMatchNotice = "";
        notice.dataset.state = "empty";
        notice.setAttribute("role", "status");
        notice.textContent = words[6];
        heading.after(notice);
      }
    }
    if (v2) render();
    activityFields.forEach(sync => sync());
    refresh();
    const active = views.find(view => view.getClientRects().length);
    if (v2 && active) {
      document.activeElement?.blur();
      const title = active.querySelector(".reg > h2");
      title.tabIndex = -1;
      title.focus({preventScroll:true});
      title.scrollIntoView({block:"start"});
    } else active?.querySelector('[data-key="name"]').focus();
  }

  function render() {
    for (const {words, input, filter, status, list, submit, attribution, lang, form, editor, websiteForm, nameMessage} of controls) {
      if (v2) {
        form.hidden = mode !== "name";
        websiteForm.hidden = mode !== "website";
        editor.hidden = mode !== "editor";
        const notice = editor.parentElement.querySelector("[data-no-match-notice]");
        if (notice) notice.hidden = mode !== "editor";
        nameMessage.textContent = websiteFallback ? websiteCopy[lang][4] : "";
      }
      if (input.value !== query) input.value = query;
      if (filter.value !== detail) filter.value = detail;
      filter.parentElement.hidden = placesFixture ? !limited && results.length < 2 && !detail : results.length < 2;
      status.dataset.state = phase;
      status.textContent = ({
        loading:words[5], empty:words[6], failed:words[7], short:placesFixture ? fixtureCopy[lang][4] : "",
        results:placesFixture ? fixtureCopy[lang][3] : results.length > 1 ? words[8] : words[10]
      })[phase] || "";
      if (limited) status.textContent = internalCopy[lang][1];
      if (attribution) attribution.hidden = phase !== "results";
      submit.disabled = phase === "loading";
      list.replaceChildren();
      const matching = results.filter(shop => normalize([shop.city, shop.street, placesFixture && shop.number].filter(Boolean).join(" ")).includes(normalize(detail)));
      if (results.length && !matching.length) {
        status.textContent = words[6];
        status.dataset.state = "empty";
      }
      for (const shop of matching) {
        const address = [[shop.street, shop.number].filter(Boolean).join(" "), shop.city].filter(Boolean).join(" · ");
        const button = node("button", list);
        node("strong", button, shop.name);
        node("span", button, address).className = "discovery-address";
        button.type = "button";
        button.setAttribute("aria-label", [words[10], shop.name, address].filter(Boolean).join(" · "));
        button.onclick = () => reveal(shop);
      }
    }
  }

  for (const view of views) {
    const words = copy[view.lang];
    const panel = view.querySelector(".reg");
    const heading = panel.querySelector("h2");
    const editor = document.createElement("div");
    editor.className = "merchant-discovery-editor";
    while (heading.nextSibling) editor.append(heading.nextSibling);
    panel.append(editor);
    editor.hidden = true;
    let websiteForm, nameMessage;
    const siteWords = websiteCopy[view.lang];
    if (v2) {
      websiteForm = document.createElement("form");
      websiteForm.className = "merchant-discovery";
      heading.insertAdjacentElement("afterend", websiteForm);
      const hero = node("div", websiteForm);
      hero.className = "discovery-intro";
      node("h2", hero, siteWords[0]);
      const website = node("input", node("label", websiteForm, siteWords[1]));
      website.required = true;
      website.inputMode = "url";
      website.autocomplete = "url";
      website.enterKeyHint = "search";
      const lookup = node("button", websiteForm, siteWords[2]);
      lookup.className = "button";
      const feedback = node("p", websiteForm);
      feedback.className = "discovery-status";
      feedback.dataset.state = "failed";
      feedback.setAttribute("role", "status");
      const skip = node("button", websiteForm, siteWords[3]);
      skip.type = "button";
      skip.className = "merchant-discovery-manual";
      skip.onclick = () => { websiteFallback = false; mode = "name"; render(); };
      node("p", websiteForm, siteWords[6]).className = "discovery-demo";
      node("p", websiteForm, siteWords[7]);
      websiteForm.onsubmit = async event => {
        event.preventDefault();
        website.blur();
        const domain = normalizeDomain(website.value);
        if (!domain) { feedback.textContent = siteWords[5]; return; }
        feedback.textContent = "";
        lookup.disabled = true;
        try {
          const reference = window.merchantWebsiteFixtures?.[domain];
          if (!reference) throw Error("Website unavailable");
          const found = await window.searchPlacesFixture(reference.name, reference.street);
          if (!found.shops.length) throw Error("Website unavailable");
          // Use the known fictitious domain only for the corresponding fixture.
          reveal({...found.shops[0], source:"website-fixture", website:"https://" + domain});
        } catch {
          websiteFallback = true;
          mode = "name";
          render();
        } finally { lookup.disabled = false; }
      };
    }
    const form = document.createElement("form");
    form.className = "merchant-discovery";
    form.dataset.discovery = "";
    heading.insertAdjacentElement("afterend", form);
    const intro = node("div", form);
    intro.className = "discovery-intro";
    node("h2", intro, words[0]);
    node("p", intro, placesFixture ? fixtureCopy[view.lang][0] : osm ? internalCopy[view.lang][0] : words[4]);
    const attribution = osm ? node("a", form, "© OpenStreetMap contributors · ODbL") : null;
    if (attribution) {
      attribution.href = "https://www.openstreetmap.org/copyright";
      attribution.target = "_blank";
      attribution.rel = "noopener noreferrer";
    }
    const input = node("input", node("label", form, words[1]));
    input.required = true;
    input.minLength = internal ? 3 : 2;
    input.maxLength = internal ? 100 : 120;
    input.autocomplete = "off";
    input.enterKeyHint = "search";
    const submit = node("button", form, words[2]);
    submit.className = "button";
    const status = node("p", form);
    status.className = "discovery-status";
    status.setAttribute("role", "status");
    const filter = node("input", node("label", form, words[9]));
    filter.autocomplete = "off";
    const list = node("div", form);
    list.className = "category-matches";
    const manual = node("button", form, placesFixture ? fixtureCopy[view.lang][2] : words[3]);
    manual.type = "button";
    manual.className = "merchant-discovery-manual";
    manual.onclick = () => reveal();
    if (placesFixture) node("p", form, fixtureCopy[view.lang][1]).className = "discovery-demo";
    if (v2) {
      nameMessage = node("p", intro);
      nameMessage.setAttribute("role", "status");
      const back = node("button", form, nameFirst ? {fr:"Rechercher par site",nl:"Zoeken op website",en:"Search by website"}[view.lang] : siteWords[8]);
      back.type = "button";
      back.className = "merchant-discovery-manual";
      back.onclick = () => { mode = "website"; render(); };
    }
    controls.push({form, editor, heading, words, input, filter, status, list, submit, attribution, lang:view.lang, websiteForm, nameMessage});
    if (v2) {
      view.addEventListener("click", event => {
        if (!event.target.closest(".registration-confirm-back") || mode === entryMode ||
            event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        request++;
        pending?.abort();
        if (phase === "loading") phase = "";
        mode = mode === "editor" ? editorReturn : entryMode;
        render();
        const title = (mode === "website" ? websiteForm : form).querySelector("h2");
        title.tabIndex = -1;
        title.focus({preventScroll:true});
        title.scrollIntoView({block:"start"});
      });
    }
    input.oninput = () => {
      query = input.value;
      request++;
      pending?.abort();
      phase = "";
      detail = "";
      results = [];
      limited = false;
      render();
    };
    input.addEventListener("invalid", () => {
      if (placesFixture && normalize(input.value).length < 3) {
        phase = "short";
        render();
      }
    });
    filter.oninput = () => {
      detail = filter.value;
      render();
    };
    form.onsubmit = async event => {
      event.preventDefault();
      if (v2) document.activeElement?.blur();
      if (phase === "loading") return;
      if (normalize(query).length < (internal ? 3 : 2)) {
        if (placesFixture) {
          phase = "short";
          render();
          input.focus();
        }
        return;
      }
      const current = ++request;
      phase = "loading";
      limited = false;
      results = [];
      if (!placesFixture) detail = "";
      render();
      const controller = new AbortController();
      pending = controller;
      const timeout = setTimeout(() => controller.abort(), 6000);
      try {
        const found = await find(query, detail, controller.signal);
        if (current !== request) return;
        results = found.shops;
        limited = Boolean(found.limited);
        retrievedAt = found.retrievedAt;
        phase = results.length ? "results" : "empty";
        if (v2 && !results.length) {
          reveal(undefined, true);
          return;
        }
      } catch {
        if (current !== request) return;
        phase = "failed";
      } finally {
        clearTimeout(timeout);
        if (current === request) {
          render();
          if (v2 && phase === "results") status.scrollIntoView({block:"nearest"});
        }
      }
    };
  }
  render();
};
