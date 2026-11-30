"use strict";

window.merchantActivities = (() => {
  const localized = ([fr,nl,en]) => ({fr,nl,en});
  const categories = Object.fromEntries([
    ["food-service","Restaurants et cafés","Restaurants en cafés","Restaurants and cafés"],
    ["food","Alimentation","Voeding","Food"],
    ["fashion","Mode et accessoires","Mode en accessoires","Fashion and accessories"],
    ["wellness","Beauté et bien-être","Schoonheid en welzijn","Beauty and wellness"],
    ["home","Maison et décoration","Wonen en decoratie","Home and décor"],
    ["mobility","Mobilité et réparation","Mobiliteit en reparatie","Mobility and repair"],
    ["culture","Culture et loisirs","Cultuur en vrije tijd","Culture and leisure"],
    ["sport","Sport","Sport","Sports"],
    ["pets","Animaux","Huisdieren","Pets"],
    ["services","Autres commerces et services","Overige winkels en diensten","Other shops and services"]
  ].map(([id,...names])=>[id, localized(names)]));
  const activities = [
    ["restaurant","food-service","Restaurant","Restaurant","Restaurant","brasserie bistro"],
    ["bar","food-service","Bar","Bar","Bar","pub"],
    ["cafe","food-service","Café","Café","Café","coffee shop koffiehuis salon de thé"],
    ["fast-food","food-service","Restauration rapide","Snackbar","Fast food","snack"],
    ["bakery","food","Boulangerie","Bakkerij","Bakery","boulanger pain bread brood"],
    ["pastry","food","Pâtisserie","Banketbakkerij","Pastry shop","patisserie cake gebak"],
    ["bakery-pastry","food","Boulangerie et pâtisserie","Bakkerij en patisserie","Bakery and pastry shop",""],
    ["cheese-shop","food","Fromagerie","Kaaswinkel","Cheese shop","fromager kaas cheese"],
    ["butcher","food","Boucherie","Slagerij","Butcher shop","boucher butcher"],
    ["fish","food","Poissonnerie","Viswinkel","Fish shop","poisson fishmonger"],
    ["grocery","food","Épicerie","Kruidenier","Grocery store","supermarket supermarkt"],
    ["clothing","fashion","Magasin de vêtements","Kledingwinkel","Clothing store","prêt à porter apparel"],
    ["shoes","fashion","Magasin de chaussures","Schoenenwinkel","Shoe shop","shoes"],
    ["vintage","fashion","Boutique vintage","Vintagewinkel","Vintage shop","friperie tweedehands secondhand"],
    ["jewellery","fashion","Bijouterie","Juwelier","Jewellery shop","jewelry"],
    ["hairdresser","wellness","Coiffeur","Kapper","Hairdresser","salon de coiffure kapsalon hair salon"],
    ["barber","wellness","Barbier","Barbier","Barber","barbershop"],
    ["beauty","wellness","Institut de beauté","Schoonheidssalon","Beauty salon","esthétique"],
    ["massage","wellness","Salon de massage","Massagesalon","Massage studio","massage"],
    ["furniture","home","Magasin de mobilier","Meubelwinkel","Furniture store","meubles furniture meubels"],
    ["decor","home","Magasin de décoration","Decoratiewinkel","Décor shop","décoration"],
    ["florist","home","Fleuriste","Bloemist","Florist","fleurs bloemen flowers"],
    ["diy","home","Bricolage et outillage","Bouwmarkt en gereedschap","DIY and tools","quincaillerie hardware"],
    ["bike-shop","mobility","Magasin de vélos","Fietswinkel","Bicycle shop","bike fietsen"],
    ["bike-repair","mobility","Réparateur de vélos","Fietsenmaker","Bicycle repair","cycliste bike repair"],
    ["repair","mobility","Atelier de réparation","Reparatiewerkplaats","Repair workshop","réparateur reparatie repair"],
    ["bookshop","culture","Librairie","Boekhandel","Bookshop","livres books boeken"],
    ["gallery","culture","Galerie d’art","Kunstgalerie","Art gallery","kunst galery"],
    ["venue","culture","Salle de spectacle","Podium","Performance venue","théâtre theater"],
    ["gym","sport","Salle de sport","Sportschool","Gym","fitness"],
    ["yoga","sport","Studio de yoga","Yogastudio","Yoga studio","yoga"],
    ["sport-shop","sport","Magasin de sport","Sportwinkel","Sports shop","sport"],
    ["pet-shop","pets","Animalerie","Dierenwinkel","Pet shop","animaux dieren pets"],
    ["pet-grooming","pets","Salon de toilettage","Trimsalon","Pet grooming","toiletteur"],
    ["dry-cleaner","services","Pressing","Stomerij","Dry cleaner","nettoyage à sec dry cleaning"],
    ["cobbler","services","Cordonnerie","Schoenmaker","Shoe repair","cordonnier cobbler"],
    ["phone-shop","services","Magasin de téléphonie","Telefoonwinkel","Phone shop","téléphone smartphone"]
  ].map(([id,category,fr,nl,en,aliases])=>({id,category,names:{fr,nl,en},aliases}));
  const normalize = value => (value || "").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase()
    .replace(/[^a-z0-9]+/g," ").trim();
  const byId = id => activities.find(item=>item.id===id);
  function search(query,lang) {
    const term=normalize(query);
    if (!term) return [];
    return activities.map(item=>{
      const title=normalize(item.names[lang]);
      const others=Object.values(item.names).map(normalize);
      const aliases=normalize(item.aliases);
      const rank=title===term ? 0 : title.startsWith(term) ? 1 : others.some(name=>name.startsWith(term)) ? 2 :
        title.includes(term) ? 3 : aliases.includes(term) ? 4 : Infinity;
      return {item,rank};
    }).filter(row=>Number.isFinite(row.rank)).sort((a,b)=>a.rank-b.rank).slice(0,6).map(row=>row.item);
  }
  function suggest(text) {
    const value=normalize(text);
    const words = {
      "food-service":/restaurant|cafe|snackbar|traiteur|catering/,
      food:/boulanger|bakker|bakery|epiceri|grocery|aliment|chocolat/,
      fashion:/vetement|kleding|clothing|textile|vintage|couture/,
      wellness:/beaute|schoonheid|beauty|massage|coiff|kapper/,
      home:/meuble|furniture|decor|fleur|bloem|florist/,
      mobility:/reparat|repair|reparateur|velo|fiets|bicycle/,
      culture:/librairie|books|boek|galerie|theatre/,
      sport:/sport|fitness|yoga/,
      pets:/animalerie|dieren|grooming|toilettage/,
      services:/pressing|stomerij|cordonn|schoenmaker|telephoni/
    };
    const matches=Object.keys(words).filter(key=>words[key].test(value));
    if (/machine[s]? a coudre|sewing machine|naaimachine/.test(value) && matches.includes("mobility")) return "mobility";
    return matches.length===1 ? matches[0] : "";
  }
  function apply(state,item,custom="") {
    state.category=item.category;
    state.activityId=item.id || null;
    state.activityTitle=item.names?.fr || custom;
    state.activityNames=item.names || null;
    state.customActivity=custom;
  }
  function migrate(state) {
    if (state.activityId || state.customActivity || !state.category) return;
    state.legacyActivity ||= {category:state.category,activity:state.activity || ""};
    const id={diy:"diy",bakery:"bakery-pastry"}[state.category];
    if (id) apply(state,byId(id));
    else if (state.category==="other") state.activityTitle=state.activity || "";
  }
  function title(state,lang) {
    const legacy={diy:"diy",bakery:"bakery-pastry"}[state.category];
    return state.customActivity || state.activityNames?.[lang] || state.activityTitle ||
      (legacy && byId(legacy).names[lang]) || state.activity || "";
  }
  function valid(state) {
    if (!state) return false;
    if (!state.activityId && !state.customActivity) return ["diy","bakery"].includes(state.category);
    return Object.hasOwn(categories,state.category) && Boolean(state.activityId ?
      byId(state.activityId)?.category===state.category : state.customActivity.trim());
  }
  return {categories,activities,search,suggest,apply,migrate,title,valid,normalize};
})();
