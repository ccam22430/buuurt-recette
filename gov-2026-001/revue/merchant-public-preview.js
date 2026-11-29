"use strict";

window.mountMerchantPublicPreview = (root,demo) => {
  const suffix=demo?"-demo":"";
  const confirmed=merchantConfirmedProfile.read(demo);
  function read(key) {
    try { return JSON.parse(sessionStorage.getItem(key+suffix)); } catch { return null; }
  }
  const basic=read("buuurt-registration-draft")?.state || confirmed?.basic;
  const about=read("buuurt-registration-presentation") || confirmed?.about;
  if (!basic && !about) return ()=>{};
  const identity=root.querySelector(".identity");
  const cover=root.querySelector(".cover img");
  const logo=root.querySelector(".avatar");
  cover.removeAttribute("src");
  cover.hidden=true;
  logo.replaceChildren();
  logo.hidden=true;
  for (const el of root.querySelectorAll(".profile-actions,.contact-actions,.tabs,#tabcontent")) el.hidden=true;
  const data=document.createElement("section");
  data.className="tile";
  identity.after(data);
  for (const [kind,target] of [["cover",cover],["logo",logo]]) {
    merchantMedia.get(kind).then(file=>{
      if (!file) return;
      const src=URL.createObjectURL(file);
      if (kind==="cover") target.src=src;
      else {
        const img=document.createElement("img");
        img.src=src;
        img.alt="";
        img.style.cssText="width:100%;height:100%;object-fit:cover;border-radius:inherit";
        target.append(img);
      }
      target.hidden=false;
    }).catch(()=>{});
  }
  return lang=>{
    const labels={
      fr:["Adresse","Téléphone","Horaires d’ouverture","Fermé","Une semaine sur deux","Chaque mois","Premier|Deuxième|Troisième|Quatrième|Dernier","Territoire"],
      nl:["Adres","Telefoon","Openingstijden","Gesloten","Om de week","Elke maand","Eerste|Tweede|Derde|Vierde|Laatste","Gebied"],
      en:["Address","Telephone","Opening hours","Closed","Every other week","Every month","First|Second|Third|Fourth|Last","Area"]
    }[lang] || [];
    identity.querySelector("h1").textContent=basic?.name || "";
    root.querySelector('[data-t="trade"]').textContent=merchantActivities.title(basic || {},lang) || "";
    root.querySelector('[data-t="intro"]').textContent=about?.desc || "";
    data.replaceChildren();
    function line(label,value) {
      if (!value) return;
      const row=document.createElement("p");
      const title=document.createElement("strong");
      title.textContent=label;
      row.append(title,document.createTextNode(" · "+value));
      data.append(row);
    }
    line(labels[0],basic?.location==="market"?"Albert Cuypmarkt · Amsterdam":basic?.address);
    const geo=basic?.geography;
    line(labels[7],[geo?.municipality?.name,geo?.territory?.wijk?.name || geo?.district?.name,
      geo?.subdistrict?.name].filter(Boolean).join(" · "));
    line(labels[1],about?.phone);
    if (about?.publicEmail && merchantEmailReview.publicVisible(about.publicEmail)) line("E-mail",about.publicEmail);
    if (Array.isArray(about?.days) && about.days.some(day=>day.status)) {
      const heading=document.createElement("strong");
      heading.textContent=labels[2];
      data.append(heading);
      about.days.forEach((day,i)=>{
        if (!day.status) return;
        const weekday=new Intl.DateTimeFormat(lang,{weekday:"long",timeZone:"UTC"}).format(new Date(Date.UTC(2026,0,5+i)));
        let value=day.status==="closed"?labels[3]:(day.slots || []).map(slot=>slot.join("–")).join(" · ");
        if (day.status==="open" && day.frequency==="fortnightly" && day.first) value+=" · "+labels[4]+" · "+day.first;
        if (day.status==="open" && day.frequency==="monthly") value+=" · "+labels[5]+" · "+labels[6].split("|")[Number(day.ordinal||1)-1];
        line(weekday,value);
      });
    }
    data.hidden=!data.childElementCount;
  };
};
