"use strict";

window.merchantLocation = (() => {
  const fields=["street","number","addition","postcode","city"];
  const normalize=value=>merchantActivities.normalize(String(value || "")).replaceAll(" ","");
  const addressKey=state=>fields.map(key=>normalize(state[key])).join("|");
  const endpoint="https://api.pdok.nl/bzk/locatieserver/search/v3_1/free";
  let boundaries;
  async function lookup(q,type="adres") {
    const url=new URL(endpoint);
    url.search=new URLSearchParams({q,fq:"type:"+type,rows:"8",
      fl:"id,straatnaam,huisnummer,huisletter,huisnummertoevoeging,postcode,woonplaatsnaam,gemeentecode,gemeentenaam,wijkcode,wijknaam,buurtcode,buurtnaam,centroide_ll"});
    const response=await fetch(url,{signal:AbortSignal.timeout(4500)});
    if (!response.ok) throw Error("PDOK");
    return (await response.json()).response.docs.map(row=>({
      street:row.straatnaam,number:row.huisnummer && String(row.huisnummer),
      addition:[row.huisletter,row.huisnummertoevoeging].filter(Boolean).join("-"),
      postcode:row.postcode,city:row.woonplaatsnaam,row
    }));
  }
  function matchesSuggestion(candidate,street,city) {
    const query=merchantActivities.normalize(street).split(" ").filter(Boolean);
    const words=merchantActivities.normalize(candidate.street).split(" ");
    return query.length>0 && (!city || normalize(city)===normalize(candidate.city)) &&
      words.some((_,start)=>query.every((part,index)=>words[start+index]?.startsWith(part)));
  }
  async function geography(candidate,source) {
    const row=candidate.row;
    const point=/^POINT\(([-\d.]+) ([-\d.]+)\)$/.exec(row.centroide_ll || "");
    if (!point || !row.gemeentecode || !row.gemeentenaam) return null;
    const coordinates=point.slice(1).map(Number);
    if (!coordinates.every(Number.isFinite) || Math.abs(coordinates[0])>180 || Math.abs(coordinates[1])>90) return null;
    const geo={source,country:"NL",id:row.id,coordinates,municipality:{id:row.gemeentecode,name:row.gemeentenaam},
      district:row.wijkcode && {id:row.wijkcode,name:row.wijknaam},
      subdistrict:row.buurtcode && {id:row.buurtcode,name:row.buurtnaam}};
    if (row.gemeentecode==="0363") {
      try {
        boundaries ||= Promise.all(["areas","wijken"].map(async level=>{
          const response=await fetch("data/amsterdam-levels-"+level+".geojson");
          if (!response.ok) throw Error("Boundaries");
          return (await response.json()).features;
        })).catch(error=>{boundaries=undefined;throw error;});
        const [areas,wijken]=await boundaries;
        const match=features=>{
          const inside=[];
          for (const feature of features) {
            const position=geometryPosition(coordinates,feature.geometry);
            if (position==="boundary") return undefined;
            if (position==="inside") inside.push(feature);
          }
          return inside.length===1 ? {id:inside[0].id,name:inside[0].properties.buurtnaam} : undefined;
        };
        geo.territory={area:match(areas),wijk:match(wijken)};
      } catch { /* Keep the official BAG/PDOK record if the optional map layer fails. */ }
    }
    return geo;
  }
  async function complete(state) {
    const {street, number, addition, postcode, city}=state;
    const rows=await lookup([street, number, addition, postcode, city].filter(Boolean).join(" "));
    const exact=rows.filter(row=>normalize(row.street)===normalize(street) &&
      normalize(row.number)===normalize(number) &&
      normalize(row.addition)===normalize(addition) &&
      (!city || normalize(row.city)===normalize(city)) &&
      (!postcode || normalize(row.postcode)===normalize(postcode)));
    return exact.length===1 ? exact[0] : null;
  }
  async function resolve(state) {
    if (state.location==="market") {
      if (state.market!=="albert-cuyp") return null;
      const rows=await lookup("Albert Cuypstraat Amsterdam","weg");
      const point=rows.find(row=>row.street==="Albert Cuypstraat"&&row.city==="Amsterdam");
      return point ? geography(point,"pdok-market-street") : null;
    }
    if (!["street","number","postcode","city"].every(key=>state[key]?.trim())) return null;
    const rows=await lookup(fields.map(key=>state[key]).filter(Boolean).join(" "));
    const exact=rows.filter(row=>addressKey(row)===addressKey(state));
    return exact.length===1 ? geography(exact[0],"pdok-bag-address") : null;
  }
  return {lookup,resolve,complete,geography,addressKey,matchesSuggestion};
})();
