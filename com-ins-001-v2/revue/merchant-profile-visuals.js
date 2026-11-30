"use strict";

window.merchantProfileVisuals = (() => {
  const folder="data/merchant-visuals/";
  const categories=new Set(["food-service","food","fashion","wellness","home","mobility","culture","sport","pets","services"]);
  const accents={florist:"florist",fish:"fish"};
  function defaults(basic = {}) {
    const current={...basic};
    merchantActivities.migrate(current);
    const key=accents[current.activityId] || (categories.has(current.category)?current.category:"services");
    return {logo:folder+key+".svg",cover:folder+key+".jpg"};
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
