"use strict";

const bikeText = {
  fr: {
    territoryIntro: "Votre annonce est diffusée gratuitement dans les zones vertes.",
    territoryAction: "Pour toucher davantage de clients, sélectionnez directement sur la carte les zones jaunes dans lesquelles vous souhaitez également diffuser votre annonce.",
    legendHome: "Diffusion gratuite",
    legendDirect: "Cliquez pour élargir votre diffusion",
    legendOther: "Accessible sur demande",
    territoryCount: "Zones supplémentaires sélectionnées",
    territoryRequired: "Sélectionnez au moins une zone jaune pour continuer.",
    extensionTitle: "Demande d’extension", extensionSend: "Envoyer ma demande", extensionCancel: "Annuler",
    home: "Zone locale gratuite", direct: "Extension sponsorisée standard", other: "Extension sur demande",
    wijken: "Sous-quartiers", areas: "Voir les quartiers", list: "Territoires",
    estimate: "Distances à vol d’oiseau entre commerces.",
    locked: "Périmètre enregistré pour cette campagne.", grayBikeReason: "Ce sous-quartier est hors du périmètre standard. Une demande d’extension est nécessaire.",
    unassigned: "Westpoort · sous-quartiers sans rattachement", adminTitle: "Paramètres géographiques",
    adminDemo: "La session et les réglages de cette maquette sont locaux à ce navigateur.",
    enterAdmin: "Ouvrir la session administrateur de démonstration", actor: "Administrateur de démonstration · Paramètres globaux",
    fixtureLabel: "Commerce de référence", saveGeo: "Enregistrer", cancel: "Annuler", reset: "Rétablir les valeurs initiales",
    history: "Historique", emptyHistory: "Aucune modification enregistrée.", savedGeo: "Paramètres enregistrés.",
    cancelledGeo: "Modifications annulées.", resetGeo: "Valeurs initiales prévisualisées. Enregistrez pour les appliquer.",
    configError: "Les paramètres n’ont pas pu être enregistrés.", campaignMissing: "Cette campagne enregistrée est indisponible dans ce navigateur.",
    retry: "Réessayer", border: "Point fictif · limite Helmersbuurt–Overtoomse Sluis",
    canal: "Point fictif · canal Brouwersgracht", junction: "Point fictif · plusieurs limites administratives"
  },
  nl: {
    territoryIntro: "Je advertentie wordt gratis getoond in de groene gebieden.",
    territoryAction: "Wil je meer klanten bereiken? Selecteer dan direct op de kaart de gele gebieden waarin je je advertentie ook wilt tonen.",
    legendHome: "Gratis verspreiding",
    legendDirect: "Klik om je bereik te vergroten",
    legendOther: "Beschikbaar op aanvraag",
    territoryCount: "Geselecteerde extra gebieden",
    territoryRequired: "Selecteer minstens één geel gebied om verder te gaan.",
    extensionTitle: "Uitbreidingsaanvraag", extensionSend: "Mijn aanvraag versturen", extensionCancel: "Annuleren",
    home: "Gratis lokaal gebied", direct: "Standaard gesponsord uitbreidingsgebied", other: "Uitbreiding op aanvraag",
    wijken: "Wijken", areas: "Gebieden bekijken", list: "Gebieden",
    estimate: "Afstanden hemelsbreed tussen zaken.",
    locked: "Gebied opgeslagen voor deze campagne.", grayBikeReason: "Deze wijk valt buiten het standaardgebied. Vraag een uitbreiding aan.",
    unassigned: "Westpoort · wijken zonder gebied", adminTitle: "Geografische instellingen",
    adminDemo: "De sessie en instellingen van deze demo zijn lokaal in deze browser.",
    enterAdmin: "Demosessie voor beheerders openen", actor: "Demobeheerder · Algemene instellingen",
    fixtureLabel: "Referentiewinkel", saveGeo: "Opslaan", cancel: "Annuleren", reset: "Beginwaarden herstellen",
    history: "Geschiedenis", emptyHistory: "Geen opgeslagen wijzigingen.", savedGeo: "Instellingen opgeslagen.",
    cancelledGeo: "Wijzigingen geannuleerd.", resetGeo: "Beginwaarden in voorbeeld. Sla op om ze toe te passen.",
    configError: "De instellingen konden niet worden opgeslagen.", campaignMissing: "Deze opgeslagen campagne is niet beschikbaar in deze browser.",
    retry: "Opnieuw proberen", border: "Fictief punt · grens Helmersbuurt–Overtoomse Sluis",
    canal: "Fictief punt · Brouwersgracht", junction: "Fictief punt · meerdere gebiedsgrenzen"
  },
  en: {
    territoryIntro: "Your ad is shown for free in the green areas.",
    territoryAction: "To reach more customers, select the yellow areas directly on the map where you would also like your ad to appear.",
    legendHome: "Free distribution",
    legendDirect: "Click to extend your reach",
    legendOther: "Available on request",
    territoryCount: "Additional areas selected",
    territoryRequired: "Select at least one yellow area to continue.",
    extensionTitle: "Extension request", extensionSend: "Send my request", extensionCancel: "Cancel",
    home: "Free local area", direct: "Standard sponsored extension", other: "Extension by request",
    wijken: "Neighborhoods", areas: "Show areas", list: "Territories",
    estimate: "Straight-line distances between businesses.",
    locked: "Saved targeting for this campaign.", grayBikeReason: "This neighborhood is outside standard coverage. Request an extension to use it.",
    unassigned: "Westpoort · unassigned neighborhoods", adminTitle: "Geographic settings",
    adminDemo: "This prototype’s session and settings are local to this browser.",
    enterAdmin: "Open a demo administrator session", actor: "Demo administrator · Global settings",
    fixtureLabel: "Reference shop", saveGeo: "Save", cancel: "Cancel", reset: "Restore initial values",
    history: "Change history", emptyHistory: "No saved changes.", savedGeo: "Settings saved.",
    cancelledGeo: "Changes cancelled.", resetGeo: "Initial values previewed. Save to apply them.",
    configError: "Settings could not be saved.", campaignMissing: "This saved campaign is unavailable in this browser.",
    retry: "Try again", border: "Fictional point · Helmersbuurt–Overtoomse Sluis boundary",
    canal: "Fictional point · Brouwersgracht canal", junction: "Fictional point · several administrative boundaries"
  }
};

const bikeElement = id => document.getElementById(id);
const bikeUrl = new URL(location.href);
const bikeLanguage = bikeElement("lang");
bikeLanguage.value = Object.hasOwn(bikeText, bikeUrl.searchParams.get("lang")) ? bikeUrl.searchParams.get("lang") : "nl";
const bikeWords = () => ({...copy[bikeLanguage.value], ...bikeText[bikeLanguage.value], ...(typeof extensionWords === "function" ? extensionWords(bikeLanguage.value) : {})});
const bikeFixtureNames = () => ({dolores: "Dolores Del Dia Vintage & Modern", pilot: "Jan Evertsenstraat 55-H",
  border: bikeWords().border, canal: bikeWords().canal, junction: bikeWords().junction});

function translateBike() {
  const words = bikeWords();
  document.documentElement.lang = bikeLanguage.value;
  for (const element of document.querySelectorAll("[data-t]")) element.textContent = words[element.dataset.t];
  for (const [id, key] of [["zoom-in", "zoomIn"], ["zoom-out", "zoomOut"], ["recenter", "recenter"], ["fullscreen", "fullscreen"]]) {
    bikeElement(id)?.setAttribute("aria-label", words[key]);
  }
}

function bikeLanguageChange(update) {
  bikeLanguage.addEventListener("change", () => {
    bikeUrl.searchParams.set("lang", bikeLanguage.value);
    history.replaceState(null, "", bikeUrl);
    translateBike();
    update();
  });
}

async function loadBikeData() {
  const [areas, wijken, times] = await Promise.all(
    ["amsterdam-levels-areas.geojson", "amsterdam-levels-wijken.geojson", "amsterdam-radius-fixtures.json"].map(async name => {
      const response = await fetch("data/" + name);
      if (!response.ok) throw new Error(name);
      return response.json();
    }));
  return {areas, wijken, times};
}

function bikeFailure(text = bikeWords().error) {
  const node = bikeElement("map-status");
  node.textContent = text + " ";
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = bikeWords().retry;
  button.onclick = () => location.reload();
  node.append(button);
}

function createBikeMap(data, fixture, onChoose) {
  const frame = bikeElement("map-frame");
  const map = L.map("campaign-map", {zoomControl: false, doubleClickZoom: !onChoose, minZoom: 10, maxZoom: 19, zoomSnap: .25});
  let center = data.times.profiles[fixture].center;
  const enhanced = typeof createMapLabelLayout === "function";

  const recenter = () => {
    const {x,y} = map.getSize();
    const preferred = enhanced && onChoose ? 14 : x < 550 ? 13.5 : 14;
    if (!enhanced || !onChoose) {
      map.setView(center, preferred, {animate:false});
      return;
    }
    const free = radiusSettings(localStorage, "amsterdam", fixture).local;
    const origin = map.project(center, preferred);
    const extents = radiusCircle(center, free)[0].map(([lon,lat]) => map.project([lat,lon], preferred).subtract(origin));
    const width = 2 * Math.max(...extents.map(point => Math.abs(point.x)));
    const height = 2 * Math.max(...extents.map(point => Math.abs(point.y)));
    const scale = Math.min(1,(x-20)/width,(y-34)/height);
    const zoom = Math.floor((preferred + Math.log2(scale))*4)/4;
    const defaultZoom = Math.max(map.getMinZoom(),zoom);
    map.setView(center, defaultZoom, {animate:false});
  };
  recenter();
  const image = '<svg viewBox="0 0 28 36" aria-hidden="true"><path fill="#126c39" stroke="white" stroke-width="2" d="M14 34C10 29 1 19 1 14a13 13 0 0 1 26 0c0 5-9 15-13 20Z"/><path stroke="white" fill="none" stroke-width="1.5" d="M8 13h12v8H8z M7 13l2-5h10l2 5m-9 8v-5h4v5"/></svg>';
  const pin = L.marker(center, {interactive: false, keyboard: false,
    icon: L.divIcon({className: "shop-pin", html: image, iconSize: [28, 36], iconAnchor: [14, 34]})
  }).addTo(map);
  const fills = Object.fromEntries([...document.querySelectorAll(".campaign-legend [data-band]")].map(
    item => [item.dataset.band, getComputedStyle(item).getPropertyValue("--band").trim()]));
  map.attributionControl.addAttribution('<a href="https://maps.amsterdam.nl/gebiedsindeling/">Amsterdam · CC0</a>');
  const layoutLabels = enhanced && createMapLabelLayout(map,frame,pin);
  if (enhanced) frame.classList.add("map-label-layout");
  let bands = {};
  let contextReady = false;
  let explicitAreas = null;
  const isOverview = () => explicitAreas === null && contextReady && map.getZoom() < 11.75;
  // Leaflet suppresses drag clicks, but a browser can still synthesize a click after a pinch.
  const pointers = new Map();
  let gestureMoved = false;
  const surface = map.getContainer();
  surface.addEventListener("pointerdown", event => {
    if (!pointers.size) gestureMoved = false;
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    if (pointers.size > 1) gestureMoved = true;
  }, true);
  window.addEventListener("pointermove", event => {
    const start = pointers.get(event.pointerId);
    if (start && Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 5) gestureMoved = true;
  }, true);
  window.addEventListener("pointerup", event => pointers.delete(event.pointerId), true);
  window.addEventListener("pointercancel", event => {
    if (pointers.delete(event.pointerId)) gestureMoved = true;
  }, true);
  map.on("dragstart zoomstart", () => { gestureMoved = true; });
  const freeAreaNotice = document.createElement("div");
  freeAreaNotice.setAttribute("role", "status");
  freeAreaNotice.setAttribute("aria-live", "polite");
  Object.assign(freeAreaNotice.style, {
    position: "absolute", bottom: "32px", left: "50%", transform: "translateX(-50%)",
    zIndex: "800", maxWidth: "calc(100% - 24px)", width: "max-content",
    padding: "10px 14px", borderRadius: "10px", background: "#ffffff",
    color: "#175c36", border: "1px solid #b9d9c4", boxShadow: "0 2px 9px #0002",
    fontSize: "13px", fontWeight: "700", textAlign: "center", pointerEvents: "none"
  });
  freeAreaNotice.hidden = true;
  surface.append(freeAreaNotice);
  let freeAreaNoticeTimer;
  function showFreeAreaNotice() {
    clearTimeout(freeAreaNoticeTimer);
    freeAreaNotice.textContent = {
      fr: "Zone gratuite déjà incluse.",
      nl: "Gratis gebied al inbegrepen.",
      en: "Free area already included."
    }[bikeLanguage.value];
    freeAreaNotice.hidden = false;
    freeAreaNoticeTimer = setTimeout(() => {
      freeAreaNotice.hidden = true;
      freeAreaNotice.textContent = "";
    }, 3000);
  }
  bikeLanguage.addEventListener("change", () => {
    if (!freeAreaNotice.hidden) showFreeAreaNotice();
  });
  const labels = new Map();
  const outline = L.geoJSON(data.wijken, {smoothFactor: 0, style: () => ({
    color: "white", weight: 2, fillOpacity: 1, className: "territory-outline"
  }), onEachFeature(feature, polygon) {
    polygon.on("click", () => {
      if (gestureMoved || isOverview()) return;
      if (!networkMode && bands[feature.id] === "home") {
        showFreeAreaNotice();
        return;
      }
      onChoose?.(feature, networkMode ? "other" : undefined);
    });
    const label = document.createElement("span");
    label.textContent = feature.properties.buurtnaam;
    const content = document.createElement("div");
    content.append(label);
    const check = enhanced ? null : document.createElement("span");
    if (check) {
      check.className = "territory-check";
      check.textContent = "✓";
      check.ariaHidden = "true";
      check.hidden = true;
      content.append(check);
    }
    const marker = L.marker(feature.properties.label, {
      icon: L.divIcon({className: "district-marker bike-label", html: content, iconSize: [0, 0]}),
      keyboard: false, pane: "tooltipPane", interactive: false
    }).addTo(map);
    labels.set(feature.id, {polygon, label, check, marker, feature, selected: false});
  }}).addTo(map);
  const accessPane = map.createPane("networkAccess");
  accessPane.style.zIndex = "403";
  const access = L.geoJSON(null, {pane: "networkAccess", smoothFactor: 0, style: {stroke: false, fillOpacity: 1}}).addTo(map);
  const boundariesPane = map.createPane("districtBoundaries");
  boundariesPane.style.zIndex = "406";
  boundariesPane.style.pointerEvents = "none";
  const boundaries = L.geoJSON(data.wijken, {pane: "districtBoundaries", interactive: false, smoothFactor: 0,
    style: {color: "white", weight: 1.5, fill: false}});
  let networkMode = false;
  const indicators = L.layerGroup().addTo(map);
  function drawNetwork(result) {
    indicators.clearLayers();
    networkMode = true;
    bands = result.bands;
    outline.setStyle({fillColor: fills.other});
    boundaries.addTo(map);
    access.clearLayers();
    access.addData(result.layers);
    access.eachLayer(layer => {
      const {id, category} = layer.feature.properties;
      layer.setStyle({fillColor: category === "extended" ? "#ff9f43" : fills[category]});
      layer.getElement().dataset.portion = category;
      layer.getElement().dataset.wijk = id;
      if (onChoose && (category === "direct" || category === "extended")) {
        const position = radiusLabelPoint(layer.feature.geometry);
        if (position) {
          // Orange extensions keep their own control without sharing the white fill.
          const iconClass = enhanced && category === "extended" ? "radius-choice radius-choice-extended" : "radius-choice";
          const indicator = L.marker(position, {icon:L.divIcon({className:iconClass,html:enhanced ?
            '<svg class="radius-checked-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="12" fill="#e90049"/><path d="m7.5 12 3 3 6-6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' :
            "<span>✓</span>",
            iconSize:[24,24],iconAnchor:[12,12]}), keyboard:false})
            .on("click", event => {
              L.DomEvent.stopPropagation(event.originalEvent);
              if (gestureMoved) return;
              let target = layer;
              let compactInRange = indicator.getElement().classList.contains("is-selection-point");
              if (enhanced) {
                // Either hit box can cover a compact glyph. Prefer that glyph over the larger control.
                const point = map.mouseEventToContainerPoint(event.originalEvent);
                let distance = Infinity;
                let hitPriority = 0;
                access.eachLayer(candidate => {
                  const icon = candidate.indicator?.getElement();
                  if (!icon || icon.hidden) return;
                  const center = map.latLngToContainerPoint(candidate.indicator.getLatLng());
                  if (Math.abs(point.x-center.x) > 12 || Math.abs(point.y-center.y) > 12) return;
                  if (getComputedStyle(icon).visibility !== "visible" || !icon.getClientRects().length) return;
                  const separation = point.distanceTo(center);
                  const compact = icon.classList.contains("is-selection-point");
                  compactInRange ||= compact;
                  const radius = compact
                    ? parseFloat(icon.style.getPropertyValue("--selection-point-size")) / 2 : 12;
                  let priority = 0;
                  if (separation <= radius) priority = compact ? 2 : 1;
                  if (priority > hitPriority || (priority === hitPriority && separation < distance)) {
                    target = candidate;
                    distance = separation;
                    hitPriority = priority;
                  }
                });
              }
              const choice = (compactInRange ? target : layer).feature.properties;
              onChoose(labels.get(choice.id).polygon.feature,choice.category);
            });
          indicators.addLayer(indicator);
          layer.indicator = indicator;
          layer.indicatorAnchor = position;
        }
      }
      layer.on("click", event => {
        L.DomEvent.stopPropagation(event.originalEvent);
        if (gestureMoved || (isOverview() && category === "home")) return;
        if (category === "home") showFreeAreaNotice();
        else onChoose?.(labels.get(id).polygon.feature, category);
      });
    });
    requestLayout();
  }
  const areaPane = map.createPane("areaOutlines");
  areaPane.style.zIndex = "410";
  areaPane.style.pointerEvents = "none";
  const overlays = L.layerGroup([L.geoJSON(data.areas, {pane: "areaOutlines", interactive: false, smoothFactor: 0,
    style: {className: "area-outline", color: "#463365", weight: 4, opacity: 1, fill: false}})]);
  const areaLabels = [];
  const names = data.areas.features.map(feature => {
    const name = document.createElement("span");
    name.textContent = feature.properties.buurtnaam;
    if (enhanced) {
      const content = document.createElement("div");
      content.append(name);
      const marker = L.marker(feature.properties.label, {
        icon:L.divIcon({className:"district-marker bike-label area-name",html:content,iconSize:[0,0]}),
        pane:"tooltipPane",interactive:false,keyboard:false
      });
      areaLabels.push({feature,marker,label:name});
      return marker;
    }
    return L.tooltip({permanent: true, interactive: false, className: "area-name", direction: "center"})
      .setLatLng(feature.properties.label).setContent(name);
  });
  for (const label of names) overlays.addLayer(label);

  let municipalityNames;
  function updateDetail() {
    const overview = isOverview();
    const areaView = !overview && (explicitAreas ?? (contextReady && map.getZoom() < 13));
    if (areaView !== map.hasLayer(overlays)) {
      if (areaView) overlays.addTo(map);
      else overlays.remove();
    }
    if (municipalityNames && overview !== map.hasLayer(municipalityNames)) {
      if (overview) municipalityNames.addTo(map);
      else municipalityNames.remove();
    }
    outline.setStyle({opacity: overview || areaView ? 0 : 1});
    boundaries.setStyle({opacity: overview || areaView ? 0 : 1});
    bikeElement("areas").ariaPressed = String(areaView);
    bikeElement("wijken").ariaPressed = String(!overview && !areaView);
    requestLayout();
  }

  async function loadContext() {
    const response = await fetch("data/amsterdam-map-context.json?v=1");
    if (!response.ok) throw Error("Context unavailable");
    const {municipalities, water} = await response.json();
    const basePane = map.createPane("municipalContext");
    basePane.style.zIndex = "390";
    basePane.style.pointerEvents = "none";
    const waterPane = map.createPane("contextWater");
    waterPane.style.zIndex = "402";
    waterPane.style.pointerEvents = "none";
    L.geoJSON(municipalities, {pane:"municipalContext", interactive:false, smoothFactor:0,
      style:{className:"context-municipality", color:"#878d97", weight:1.25, fillColor:"#c4c8ce", fillOpacity:1}
    }).addTo(map);
    L.geoJSON(water, {pane:"contextWater", interactive:false,
      style:{className:"context-water", stroke:false, fillColor:"#dceff8", fillOpacity:1}
    }).addTo(map);
    municipalityNames = L.layerGroup(municipalities.features.map(feature => {
      const text = document.createElement("span");
      text.textContent = feature.properties.name;
      return L.tooltip({permanent:true, interactive:false, direction:"center", className:"context-town-label"})
        .setLatLng(feature.properties.label).setContent(text);
    }));
    map.attributionControl.addAttribution('<a href="https://api.pdok.nl/kadaster/brk-bestuurlijke-gebieden/ogc/v1">Kadaster/PDOK</a> · <a href="https://data.overheid.nl/dataset/81148-bestand-bodemgebruik-2010">CBS eau</a> · CC BY 4.0');
    contextReady = true;
    updateDetail();
  }

  let zooming = false;
  const requestLayout = (() => {
    let pending;
    return () => {
      if (!enhanced) return placeLabels();
      if (pending) return;
      pending = requestAnimationFrame(() => {
        pending = null;
        if (zooming) return;
        placeLabels();
        frame.classList.remove("selection-points-zooming");
      });
    };
  })();

  function placeLabels() {
    const view = map.getContainer().getBoundingClientRect();
    const occupied = [pin.getElement().getBoundingClientRect(), frame.querySelector(".map-tools").getBoundingClientRect()];
    if (!enhanced && map.hasLayer(overlays)) {
      for (const name of names) occupied.push(name.getElement().getBoundingClientRect());
    }
    const overlap = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 &&
      a.top < b.bottom + 3 && a.bottom > b.top - 3;
    const contextLabels = [];
    if (municipalityNames && map.hasLayer(municipalityNames)) {
      municipalityNames.eachLayer(layer => {
        const element = layer.getElement();
        element.style.visibility = "";
        const box = element.getBoundingClientRect();
        if (occupied.some(other => overlap(box, other))) element.style.visibility = "hidden";
        else {
          occupied.push(box);
          contextLabels.push(element);
        }
      });
    }
    if (enhanced) {
      const showAreas = map.hasLayer(overlays);
      const priority = new Map();
      const circles = [];
      access.eachLayer(layer => {
        const {id,category} = layer.feature.properties;
        const rank = {home:0,direct:1,extended:2}[category];
        priority.set(id,Math.min(priority.get(id) ?? 3,rank));
        if (layer.indicator) {
          circles.push({feature:layer.feature,marker:layer.indicator,anchor:layer.indicatorAnchor,
            rank,selected:layer.getElement().dataset.selected === "true"});
        }
      });
      const areaRank = new Map();
      for (const {feature} of labels.values()) {
        const parent = feature.properties.parent;
        areaRank.set(parent,Math.min(areaRank.get(parent) ?? 3,priority.get(feature.id) ?? 3));
      }
      const rank = item => (showAreas ? areaRank : priority).get(item.feature.id) ?? 3;
      const distance = item => map.distance(center,item.feature.properties.label);
      const entries = isOverview() ? [] : showAreas ? [...areaLabels] : [...labels.values()];
      for (const entry of labels.values()) {
        if (showAreas || isOverview()) entry.label.hidden = true;
      }
      entries.sort((a,b) => rank(a)-rank(b) || distance(a)-distance(b));
      circles.sort((a,b) => Number(b.selected)-Number(a.selected) || a.rank-b.rank ||
        map.distance(center,a.anchor)-map.distance(center,b.anchor));
      layoutLabels(entries,circles,isOverview(),contextLabels);
      return;
    }
    access.eachLayer(layer => {
      const marker = layer.indicator?.getElement();
      if (!marker) return;
      marker.style.visibility = "";
      const box = marker.getBoundingClientRect();
      if (map.getZoom() < 13.5 || occupied.some(other => overlap(box, other))) marker.style.visibility = "hidden";
      else occupied.push(box);
    });
    const fit = (element, polygon, offsets) => {
      element.hidden = false;
      element.style.translate = "";
      const box = element.getBoundingClientRect();
      const path = polygon.getElement();
      const inverse = path.getScreenCTM()?.inverse();
      const offset = inverse && offsets.find(([x, y]) => {
        const rect = {left: box.left + x, top: box.top + y, right: box.right + x, bottom: box.bottom + y};
        if (rect.left < view.left || rect.top < view.top || rect.right > view.right ||
            rect.bottom > view.bottom - 20 || occupied.some(other => overlap(rect, other))) return false;
        if (![rect.left, rect.right].every(px => [rect.top, rect.bottom].every(py =>
          path.isPointInFill(new DOMPoint(px, py).matrixTransform(inverse))))) return false;
        occupied.push(rect);
        return true;
      });
      element.hidden = !offset;
      if (offset) element.style.translate = offset[0] + "px " + offset[1] + "px";
    };
    for (const {polygon, check, selected} of labels.values()) {
      check.hidden = !selected || isOverview() || map.hasLayer(overlays);
      if (!check.hidden) fit(check, polygon, [[0, 0]]);
    }
    for (const {polygon, label} of labels.values()) {
      if (isOverview() || (contextReady && map.hasLayer(overlays))) label.hidden = true;
      else fit(label, polygon, [[0, 0], [0, -16], [0, 16], [-20, 0], [20, 0]]);
    }
  }

  function setSelection(selected) {
    if (networkMode) {
      access.eachLayer(layer => {
        const {id, category} = layer.feature.properties;
        const checked = category !== "home" && selected.has(category === "extended" ? orangeKey(id) : id);
        layer.indicator?.getElement()?.classList.toggle("is-selected", checked);
        layer.getElement().setAttribute("data-selected", String(checked));
      });
      return;
    }
    for (const [id, entry] of labels) {
      const checked = bands[id] === "direct" && selected.has(id);
      if (entry.selected === checked) continue;
      entry.selected = checked;
      entry.polygon.setStyle({color: checked ? "#362446" : "white", weight: checked ? 5 : 2});
      if (checked) entry.polygon.bringToFront();
    }
    requestLayout();
  }

  function draw(newBands) {
    bands = newBands;
    outline.setStyle(feature => ({fillColor: fills[bands[feature.id]]}));
    for (const [id, {polygon}] of labels) {
      polygon.getElement().dataset.wijk = id;
      polygon.getElement().classList.toggle("is-action", Boolean(onChoose || bands[id] === "home"));
    }
    requestLayout();
  }

  function setOverlay(visible) {
    explicitAreas = visible;
    updateDetail();
  }
  const levelSwitch = enhanced ? bikeElement("wijken").parentElement : null;
  const levelSwitchHome = levelSwitch?.parentElement;
  const levelSwitchNext = levelSwitch?.nextSibling;
  function fullscreen() {
    const expanded = frame.classList.toggle("is-expanded");
    document.body.classList.toggle("map-expanded", expanded);
    if (levelSwitch) {
      if (expanded) frame.append(levelSwitch);
      else levelSwitchHome.insertBefore(levelSwitch,levelSwitchNext);
    }
    bikeElement("fullscreen").ariaPressed = String(expanded);
    bikeElement("fullscreen").textContent = expanded ? bikeWords().exit : bikeWords().fullscreen;
    map.invalidateSize();
  }
  bikeElement("areas").onclick = () => setOverlay(true);
  bikeElement("wijken").onclick = () => setOverlay(false);
  bikeElement("zoom-in").onclick = () => map.zoomIn();
  bikeElement("zoom-out").onclick = () => map.zoomOut();
  bikeElement("recenter").onclick = recenter;
  bikeElement("fullscreen").onclick = fullscreen;
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !document.querySelector("dialog[open]") && frame.classList.contains("is-expanded")) fullscreen();
  });
  map.on("moveend resize", requestLayout);
  if (enhanced) map.on("zoomstart", () => {
    zooming = true;
    frame.classList.add("selection-points-zooming");
  });
  map.on("zoomend", () => {
    zooming = false;
    updateDetail();
  });
  if (onChoose && new URL(location.href).pathname.endsWith("/com-pub-spon-003.html")) loadContext().catch(() => {});
  new ResizeObserver(() => map.invalidateSize()).observe(map.getContainer());
  document.fonts.ready.then(requestLayout);
  return {draw, drawNetwork, setSelection, highlight(id) {
    const entry = labels.get(id);
    if (!entry) return;
    entry.polygon.setStyle({color: "#362446", weight: 5, dashArray: "8 4"});
    entry.polygon.bringToFront();
    map.fitBounds(entry.polygon.getBounds().extend(center), {padding: [28, 28], maxZoom: 14});
  }, setFixture(name) {
    center = data.times.profiles[name].center;
    pin.setLatLng(center);
    recenter();
  }};
}
