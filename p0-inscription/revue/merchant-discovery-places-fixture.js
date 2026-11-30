"use strict";

(() => {
const shops = [
  {id:"fixture-bakery-west", name:"Bakkerij De Korenaar", street:"Jan Evertsenstraat", number:"9"},
  {id:"fixture-bakery-east", name:"Bakkerij De Korenaar", street:"Dapperstraat", number:"11"},
  {id:"fixture-cafe", name:"Café Juliette", street:"Dam", number:"1", activity:"cafe"}
];

const normalize = value => value.normalize("NFD").replace(/\p{M}/gu, "")
  .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

function matches(name, query) {
  if (!query) return false;
  if (name.includes(query)) return true;
  if (query.length < 5) return false;
  return [...query].some((_, i) => name.includes(query.slice(0, i) + query.slice(i + 1)));
}

async function searchPlacesFixture(name, refinement) {
  const query = normalize(name);
  const locality = normalize(refinement);
  const candidates = shops.filter(shop => matches(normalize(shop.name), query) &&
    normalize(`Amsterdam ${shop.street} ${shop.number}`).includes(locality));
  return {
    shops:candidates.map(shop => ({
      city:"Amsterdam", postcode:"1012 AB", activity:"bakery",
      phone:"+31201234567", email:"shop@example.test", website:"https://example.test/",
      hours:"Mo-Fr 09:00-18:00; Sa-Su off", specialHours:[{date:"2026-12-25", closed:true, open:"", close:""}], ...shop
    })),
    limited:false
  };
}

if (typeof module === "object") module.exports = {searchPlacesFixture};
else {
  window.searchPlacesFixture = searchPlacesFixture;
  window.merchantWebsiteFixtures = Object.freeze({
    "korenaar.example.test":{name:"Bakkerij De Korenaar",street:"Jan Evertsenstraat",description:"La boulangerie De Korenaar propose des pains au levain et des baguettes."},
    "juliette.example.test":{name:"Café Juliette",street:"Dam",description:"Le Café Juliette sert du café et des boissons chaudes."}
  });
}
})();
