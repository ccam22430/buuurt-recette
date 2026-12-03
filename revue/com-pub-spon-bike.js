"use strict";

const bikeCampaignId = bikeUrl.searchParams.get("campaign");
const bikeLocked = readBikeCampaign(localStorage, bikeCampaignId);
const bikeDialog = bikeElement("extension-dialog");
const bikeRequests = new Map();
let networkData, networkLayers;
let extensionExpiryTimer;
const currentAd = extensionAd(bikeUrl);
let bikeData, bikeFixture, bikeSettings, bikeNetwork, bands, selected, view, active;
const checkboxControls = new Map();

function bikeScope() {
  return extensionDraftScope(bikeProfile, bikeFixture, currentAd);
}

function persistBikeDraft() {
  return writeSponsorDraft({selected: [...selected], requests: [...bikeRequests], bands,
    thresholds: bikeSettings, fixture: bikeFixture, network: bikeNetwork, portions: networkData && radiusVersion}, bikeScope());
}

function extensionPage(id) {
  const extension = new URL("com-pub-spon-extension.html", bikeUrl);
  extension.searchParams.set("zone", id);
  extension.searchParams.set("fixture", bikeFixture);
  extension.searchParams.set("lang", bikeLanguage.value);
  if (currentAd) extension.searchParams.set("ad", currentAd);
  extension.searchParams.set("v", "geo-auto-1");
  return extension;
}

function chooseBikeNeighborhood(feature, portion) {
  if (bikeLocked) return;
  refreshExtensionRights();
  const id = portion === "extended" ? orangeKey(feature.id) : feature.id;
  if (["direct", "extended"].includes(bands[id]) && portion !== "other") {
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    const control = checkboxControls.get(id);
    if (control) syncBikeControl(control.button, control.icon, id);
    view.setSelection(selected);
    updateTerritoryGate();
    persistBikeDraft();
  }
  if (portion !== "other" && bands[id] !== "other") return;
  if (networkLayers && !networkLayers.grey.has(feature.id)) return;
  if (matchMedia("(max-width: 767px), (pointer: coarse) and (max-width: 950px)").matches) {
    if (!persistBikeDraft()) {
      bikeElement("message").textContent = bikeWords().storageError;
      return;
    }
    location.assign(extensionPage(id));
    return;
  }
  active = id;
  bikeElement("district-name").textContent = feature.properties.buurtnaam;
  bikeElement("reason").value = bikeRequests.get(id) || "";
  bikeDialog.showModal();
}

function syncBikeControl(button, icon, id) {
  const checked = selected.has(id);
  button.ariaChecked = String(checked);
  button.dataset.selected = String(checked);
  if (icon) icon.textContent = checked ? "✓" : "";
}

function makeBikeControl(feature, band) {
  const checkbox = ["direct", "extended"].includes(band);
  const words = networkWords(bikeLanguage.value);
  const id = band === "extended" ? orangeKey(feature.id) : feature.id;
  const action = checkbox || (band === "other" && !bikeLocked);
  const label = document.createElement(action ? "button" : "span");
  const name = document.createElement("span");
  name.textContent = feature.properties.buurtnaam;
  if (action) {
    label.type = "button";
    label.onclick = () => chooseBikeNeighborhood(feature, networkData ? band : undefined);
  }
  if (checkbox) {
    label.role = "checkbox";
    label.ariaLabel = feature.properties.buurtnaam + (band === "extended" ? " · " + words.extra : "");
    label.disabled = Boolean(bikeLocked);
  } else if (action) label.ariaHasPopup = "dialog";
  let icon;
  label.classList.add("zone-row");
  label.dataset.band = band;
  const swatch = document.createElement("span");
  swatch.className = "zone-swatch";
  swatch.ariaHidden = "true";
  label.append(swatch);
  if (checkbox) {
    icon = document.createElement("span");
    icon.className = "zone-check";
    icon.ariaHidden = "true";
    label.append(icon);
  }
  const caption = document.createElement("small");
  caption.className = "zone-status";
  caption.textContent = networkData ? {direct: words.standard, extended: words.extended, other: words.requestGrey}[band] : bikeWords()[band];
  name.append(caption);
  label.append(name);
  if (checkbox) {
    checkboxControls.set(id, {button: label, icon});
    syncBikeControl(label, icon, id);
  }
  return label;
}

function renderBikeList() {
  const container = bikeElement("district-list");
  const opened = new Set([...container.querySelectorAll("details[open]")].map(el => el.dataset.group));
  const hadGroups = container.children.length > 0;
  const ring = {home: 0, direct: 1, other: 2};
  const scores = bikeData.times.profiles[bikeFixture].wijken || {};
  const areaGroups = [...bikeData.areas.features, null].map(area => {
    const id = area?.id || null;
    const children = bikeData.wijken.features.filter(wijk => wijk.properties.parent === id).sort((a, b) =>
      ring[bands[a.id]] - ring[bands[b.id]] || (scores[a.id]?.seconds ?? Infinity) - (scores[b.id]?.seconds ?? Infinity) ||
      a.properties.buurtnaam.localeCompare(b.properties.buurtnaam, "nl"));
    return {id, name: area?.properties.buurtnaam || bikeWords().unassigned, children};
  }).filter(group => group.children.length);
  areaGroups.sort((a, b) => ring[bands[a.children[0].id]] - ring[bands[b.children[0].id]] ||
    (scores[a.children[0].id]?.seconds ?? Infinity) - (scores[b.children[0].id]?.seconds ?? Infinity) ||
    a.name.localeCompare(b.name, "nl"));
  container.replaceChildren();
  for (const group of areaGroups) {
    const el = document.createElement("details");
    el.dataset.group = group.id || "unassigned";
    el.open = hadGroups ? opened.has(el.dataset.group) : group.children.some(child => bands[child.id] === "home");
    const title = document.createElement("summary");
    title.textContent = group.name;
    el.append(title, ...group.children.flatMap(feature => {
      const id = feature.id;
      if (!networkData) return [makeBikeControl(feature, bands[id])];
      const full = networkLayers?.layers.filter(layer => layer.properties.id === id) || [];
      const target = full.filter(layer => layer.properties.category === "extended");
      const rows = [];
      if (bands[id] === "direct") rows.push(makeBikeControl(feature, "direct"));
      if (target.length) rows.push(makeBikeControl(feature, "extended"));
      if (networkLayers.grey.has(id)) rows.push(makeBikeControl(feature, "other"));
      return rows;
    }));
    container.append(el);
  }
}

function extraBikeTerritories() {
  return eligibleBikeSelection([...selected], bands);
}

function yellowBikeIds() {
  return Object.keys(bands || {}).filter(id => bands[id] === "direct");
}

function syncAllYellowButton() {
  const button = bikeElement("select-all-yellow");
  const ids = yellowBikeIds();
  const available = !bikeLocked && Boolean(view && selected && ids.length);
  const all = available && ids.every(id => selected.has(id));
  const copy = {
    fr: ["Sélectionner toutes les zones jaunes", "Désélectionner toutes les zones jaunes"],
    nl: ["Selecteer alle gele zones", "Deselecteer alle gele zones"],
    en: ["Select all yellow zones", "Deselect all yellow zones"]
  };
  button.hidden = !available;
  button.disabled = !available;
  button.dataset.all = String(all);
  button.querySelector("span").textContent = (copy[bikeLanguage.value] || copy.nl)[all ? 1 : 0];
}

function toggleAllYellow() {
  if (bikeLocked || !view || !selected) return;
  refreshExtensionRights();
  const ids = yellowBikeIds();
  if (!ids.length) return;
  const all = ids.every(id => selected.has(id));
  for (const id of ids) {
    if (all) selected.delete(id);
    else selected.add(id);
    const control = checkboxControls.get(id);
    if (control) syncBikeControl(control.button, control.icon, id);
  }
  view.setSelection(selected);
  updateTerritoryGate();
  if (!persistBikeDraft()) bikeElement("message").textContent = bikeWords().storageError;
}

bikeElement("select-all-yellow").onclick = toggleAllYellow;

function updateTerritoryGate() {
  syncAllYellowButton();
  const count = extraBikeTerritories().length;
  bikeElement("territory-count").textContent = bikeWords().territoryCount + " : " + count;
  bikeElement("territory-required").hidden = count > 0 || Boolean(bikeLocked);
  bikeElement("continue").disabled = !count || Boolean(bikeLocked);
}

function refreshExtensionRights() {
  if (bikeLocked || !view || !networkData) return;
  clearTimeout(extensionExpiryTimer);
  const actor = extensionActor(bikeFixture);
  const now = Date.now();
  const expiry = Math.min(...extensionRecords(localStorage)
    .filter(record => extensionOwns(actor, record) && record.status === "accepted")
    .map(record => Date.parse(record.authorization?.until))
    .filter(time => time > now));
  if (Number.isFinite(expiry)) {
    extensionExpiryTimer = setTimeout(refreshExtensionRights, Math.min(expiry - now, 2147483647));
  }
  const grants = networkGrants(localStorage, bikeFixture, currentAd);
  bikeSettings = radiusSettings(localStorage, "amsterdam", bikeFixture);
  const signature = JSON.stringify([bikeSettings, grants]);
  if (signature === view.networkSignature) return;
  view.networkSignature = signature;
  networkLayers = radiusBands(networkData, bikeData.wijken.features, bikeSettings, grants);
  bands = networkLayers.bands;
  selected = new Set(eligibleBikeSelection([...selected], bands));
  refreshBike();
  persistBikeDraft();
}
window.addEventListener("storage", event => {
  if (event.key === extensionKey || event.key === radiusKey) refreshExtensionRights();
});
window.addEventListener("focus", refreshExtensionRights);

function refreshBike() {
  bikeElement("extension-requests").href = extensionLink(bikeFixture, bikeLanguage.value, {ad: currentAd});
  bikeElement("reason").placeholder = bikeWords().example;
  const note = bikeElement("fixture-note");
  note.hidden = bikeFixture === "dolores";
  bikeElement("network-advice").hidden = !Object.values(bands).includes("extended");
  const uplift = readBikeConfig(localStorage).global.uplift ?? 50;
  bikeElement("network-advice").textContent = networkWords(bikeLanguage.value).advice + " (+" + uplift + "%)";
  const legacy = bikeElement("radius-legacy");
  legacy.hidden = !extensionRecords(localStorage).some(record =>
    extensionOwns(extensionActor(bikeFixture), record) && record.status === "accepted" && !record.authorization?.metres);
  legacy.textContent = radiusRequestWords(bikeLanguage.value).legacy;
  const orangeLegend = bikeElement("network-orange");
  orangeLegend.hidden = !networkLayers?.layers.some(layer => layer.properties.category === "extended");
  orangeLegend.textContent = networkWords(bikeLanguage.value).extended;
  note.textContent = bikeFixtureNames()[bikeFixture];
  bikeElement("campaign-lock").hidden = !bikeLocked;
  checkboxControls.clear();
  if (networkLayers) view.drawNetwork(networkLayers);
  else view.draw(bands);
  view.setSelection(selected);
  renderBikeList();
  updateTerritoryGate();
}

async function startBike() {
  if (bikeCampaignId && !bikeLocked) {
    bikeFailure(bikeWords().campaignMissing);
    return;
  }
  bikeData = await loadBikeData();
  const request = bikeLocked?.fixture || bikeUrl.searchParams.get("fixture");
  bikeFixture = Object.hasOwn(bikeData.times.profiles, request) ? request : "dolores";
  bikeSettings = bikeLocked?.thresholds || radiusSettings(localStorage, "amsterdam", bikeFixture);
  bikeNetwork = bikeLocked?.network || radiusVersion;
  if (!bikeLocked) {
    networkData = bikeData.times.profiles[bikeFixture];
    networkLayers = radiusBands(networkData, bikeData.wijken.features, bikeSettings,
      networkGrants(localStorage, bikeFixture, currentAd));
  }
  bands = bikeLocked?.bands || networkLayers.bands;
  installExtensionBell(extensionActor(bikeFixture), () => bikeLanguage.value, currentAd);
  const draft = readSponsorDraft(bikeScope());
  const previous = bikeLocked?.selected || draft.selected;
  selected = new Set(Array.isArray(previous) ? eligibleBikeSelection(previous, bands) : []);
  for (const [id, reason] of Array.isArray(draft.requests) ? draft.requests : []) bikeRequests.set(id, reason);
  view = createBikeMap(bikeData, bikeFixture, bikeLocked ? null : chooseBikeNeighborhood);
  refreshBike();
  refreshExtensionRights();
  bikeElement("map-status").textContent = "";
  const extensionFeedback = bikeUrl.searchParams.get("extension");
  if (["sent", "duplicate"].includes(extensionFeedback)) {
    bikeElement("message").textContent = bikeWords()[extensionFeedback];
    bikeUrl.searchParams.delete("extension");
    history.replaceState(null, "", bikeUrl);
  }
}

bikeElement("menu").onclick = () => bikeElement("campaign-menu").showModal();
bikeElement("extension-form").onsubmit = async event => {
  if (event.submitter?.formMethod === "dialog") return;
  event.preventDefault();
  const reason = bikeElement("reason").value.trim();
  if (!reason || bikeLocked) return;
  refreshExtensionRights();
  const submit = bikeElement("extension-form").querySelector(".cta");
  if (submit.disabled) return;
  submit.disabled = true;
  const zone = active;
  const name = bikeElement("district-name").textContent;
  try {
    if (!persistBikeDraft()) throw Error("draft");
    if (!bikeDialog.open || zone !== active) return;
    const submitted = await geoReviewLock(() => {
      return extensionSubmit(localStorage, extensionActor(bikeFixture), {
        zone, name, note: reason, ad: currentAd, band: "other"
      });
    });
    if (!submitted.duplicate) bikeRequests.set(zone, reason);
    const saved = persistBikeDraft();
    bikeElement("message").textContent = saved ? bikeWords()[submitted.duplicate ? "duplicate" : "sent"] : bikeWords().storageError;
    if (saved) bikeDialog.close();
  } catch {
    bikeElement("message").textContent = bikeWords().invalid;
  } finally {
    submit.disabled = false;
  }
};
bikeElement("continue").onclick = () => {
  refreshExtensionRights();
  if (bikeLocked || !selected || !extraBikeTerritories().length || !persistBikeDraft()) return;
  const next = new URL("com-pub-spon-package.html", bikeUrl);
  next.searchParams.set("demo", bikeProfile);
  next.searchParams.set("fixture", bikeFixture);
  if (currentAd) next.searchParams.set("ad", currentAd);
  next.searchParams.set("lang", bikeLanguage.value);
  const id = crypto.randomUUID();
  const draft = readSponsorDraft(bikeScope());
  if (!writeSponsorDraft(draft, bikeScope() + ":" + id)) return;
  next.searchParams.set("draft", id);
  location.assign(next);
};
translateBike();
bikeElement("map-status").textContent = bikeWords().loading;
function translateExtensionClose() {
  bikeElement("extension-close").ariaLabel = bikeWords().close;
}
translateExtensionClose();
window.addEventListener("pageshow", event => {
  if (!event.persisted || !bikeFixture) return;
  refreshExtensionRights();
  const {requests, selected: stored} = readSponsorDraft(bikeScope());
  if (!bikeLocked) {
    selected = new Set(eligibleBikeSelection(stored, bands));
    view.setSelection(selected);
    for (const [id, control] of checkboxControls) syncBikeControl(control.button, control.icon, id);
    updateTerritoryGate();
  }
  bikeRequests.clear();
  for (const [id, reason] of Array.isArray(requests) ? requests : []) bikeRequests.set(id, reason);
});
bikeLanguageChange(() => {
  translateExtensionClose();
  if (view) refreshBike();
});
startBike().catch(() => bikeFailure());
