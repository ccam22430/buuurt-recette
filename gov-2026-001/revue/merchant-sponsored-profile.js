"use strict";

window.registeredSponsorProfile = (() => {
  const mode=new URLSearchParams(location.search).get("registered");
  const requested=mode==="draft" || mode==="demo";
  const snapshot=requested ? merchantConfirmedProfile.read(mode==="demo") : null;
  const basic=snapshot?.basic;
  const geo=basic?.geography;
  const coords=geo?.coordinates;
  const matchingAddress=geo?.source==="pdok-bag-address" && basic.location==="address" &&
    basic.geographySignature==="address:"+merchantLocation.addressKey(basic);
  // This map only has authoritative wijk coverage for Amsterdam.
  const available=matchingAddress && geo.municipality?.id==="0363" && geo.territory?.wijk?.id &&
    Array.isArray(coords) && coords.length===2 && coords.every(Number.isFinite);
  const data=available ? {
    fixture:"registered-"+snapshot.id,
    profile:{center:[coords[1],coords[0]],partners:{}},
    name:basic.name,
    address:basic.address,
    category:merchantActivities.title(basic,document.documentElement.lang),
    city:"amsterdam"
  } : null;
  const messages={
    fr:{missing:"La carte attend une adresse BAG vérifiée dans le périmètre couvert par cette maquette.", inventory:"Carte de recette centrée sur votre commerce. La capacité publicitaire et l’achat nécessitent un raccordement distinct."},
    nl:{missing:"De kaart vereist een geverifieerd BAG-adres binnen het gedekte gebied van dit prototype.",inventory:"De testkaart is gecentreerd op uw zaak. Voor advertentiecapaciteit en aankoop is een aparte koppeling nodig."},
    en:{missing:"The map requires a verified BAG address within this prototype’s coverage.",inventory:"The review map is centred on your business. Advertising capacity and purchase require a separate integration."}
  };
  return {requested,data,words:lang=>messages[lang] || messages.nl};
})();
