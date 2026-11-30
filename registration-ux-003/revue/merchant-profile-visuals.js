"use strict";

window.merchantProfileVisuals = (() => {
  const folder="data/merchant-visuals/";
  const categories=new Set(["food-service","food","fashion","wellness","home","mobility","culture","sport","pets","services"]);
  const occupationIcons={
    bakery:"food.svg", cafe:"food-service.svg", bookshop:"culture.svg",
    florist:"florist.svg", fish:"fish.svg", "cheese-shop":"cheese.svg",
    butcher:"butcher.svg", restaurant:"restaurant.svg"
  };
  const sharedCovers={bookshop:"bookshop.jpg", florist:"florist.jpg", fish:"fish.jpg"};
  const marketCovers={
    NL:{bakery:"nl-bakery.jpg", cafe:"cafe.jpg", "cheese-shop":"nl-cheese.jpg", butcher:"nl-butcher.jpg"}
  };
  function defaults(basic = {}) {
    const current={...basic};
    merchantActivities.migrate(current);
    const key=categories.has(current.category)?current.category:"services";
    const market=current.geography?.country;
    const job=current.activityId;
    const logo=occupationIcons[job] || key+".svg";
    const cover=marketCovers[market]?.[job] || sharedCovers[job] || key+".jpg";
    return {logo:folder+logo,cover:folder+cover};
  }
  function basic(demo) {
    try { return JSON.parse(sessionStorage.getItem("buuurt-registration-draft"+(demo?"-demo":"")))?.state || (demo?{category:"diy"}:undefined); }
    catch { return undefined; }
  }
  async function decode(src) {
    const image=new Image();
    image.src=src;
    await image.decode();
  }
  async function resolve(kind,profile) {
    const file=await merchantMedia.get(kind).catch(()=>null);
    if (file) {
      const url=URL.createObjectURL(file);
      try { await decode(url); return {src:url,custom:true}; }
      catch { URL.revokeObjectURL(url); }
    }
    const src=defaults(profile)[kind];
    await decode(src);
    return {src,custom:false};
  }
  async function fileFromSource(src) {
    const data=/^data:(image\/[\w.+-]+);base64,([\s\S]+)$/.exec(src);
    if (data) return new Blob([Uint8Array.from(atob(data[2]),char=>char.charCodeAt(0))],{type:data[1]});
    const response=await fetch(src);
    if (!response.ok) throw Error("image");
    return response.blob();
  }
  function set(kind,file) {
    return merchantMedia.set(kind,file,async()=>{
      const src=URL.createObjectURL(file);
      try { await decode(src); } finally { URL.revokeObjectURL(src); }
    });
  }
  async function validate(profile) {
    const results=await Promise.allSettled(["logo","cover"].map(kind=>resolve(kind,profile)));
    for(const result of results) if(result.value?.custom) URL.revokeObjectURL(result.value.src);
    return results.every(result=>result.status==="fulfilled");
  }
  return {basic,defaults,resolve,decode,fileFromSource,set,validate};
})();
