"use strict";

window.merchantIntroduction = (() => {
  const copy = {
    fr: { editTitle:"Présentez-vous à votre quartier (facultatif)", explanation:"Permettez aux habitants de mieux vous connaître. Partagez votre histoire, votre parcours ou votre passion pour votre métier.", disclosure:"Les informations que vous ajoutez ici seront visibles par les habitants sur la fiche publique de votre commerce.", name:"Prénom", photo:"Votre photo", add:"Ajouter une photo", replace:"Remplacer la photo", remove:"Supprimer la photo", bio:"Quelques mots sur vous", hint:"Parlez-nous de vous, de votre parcours et de ce qui vous passionne dans votre métier.", title:"Faites connaissance avec votre commerçant", edit:"Modifier la présentation personnelle", save:"Enregistrer la présentation", publicProfile:"Voir la fiche publique", error:"Impossible d’enregistrer cette information. Réessayez ou poursuivez sans l’ajouter." },
    nl: { editTitle:"Stel uzelf voor aan uw buurt (optioneel)", explanation:"Laat buurtbewoners u beter leren kennen. Vertel over uw verhaal, uw loopbaan of uw passie voor uw vak.", disclosure:"De informatie die u hier toevoegt is voor bewoners zichtbaar op het openbare profiel van uw zaak.", name:"Voornaam", photo:"Uw foto", add:"Foto toevoegen", replace:"Foto vervangen", remove:"Foto verwijderen", bio:"Een paar woorden over uzelf", hint:"Vertel over uzelf, uw loopbaan en wat u boeit aan uw vak.", title:"Leer uw lokale ondernemer kennen", edit:"Persoonlijke introductie bewerken", save:"Introductie opslaan", publicProfile:"Bekijk het openbare profiel", error:"Deze informatie kon niet worden opgeslagen. Probeer het opnieuw of ga verder zonder deze informatie." },
    en: { editTitle:"Introduce yourself to your neighbourhood (optional)", explanation:"Let local residents get to know you. Share your story, background or passion for your work.", disclosure:"Anything you add here will be visible to residents on your public business profile.", name:"First name", photo:"Your photo", add:"Add a photo", replace:"Replace the photo", remove:"Remove the photo", bio:"A few words about yourself", hint:"Tell us about yourself, your background and what you love about your work.", title:"Meet your local merchant", edit:"Edit your personal introduction", save:"Save introduction", publicProfile:"View public profile", error:"This information could not be saved. Try again or continue without adding it." }
  };
  const words = lang => copy[lang] || copy.nl;
  const key = demo => "buuurt-merchant-introduction" + (demo ? "-demo" : "");
  const clean = value => typeof value === "string" ? value.trim() : "";
  function read(demo) {
    try {
      const value = JSON.parse(sessionStorage.getItem(key(demo))) || {};
      return { name:clean(value.name), bio:clean(value.bio) };
    } catch { return {name:"",bio:""}; }
  }
  function element(tag,text,attributes = {}) {
    return Object.assign(document.createElement(tag),{textContent:text,...attributes});
  }
  function portrait(file) {
    const image = element("img","",{alt:"",className:"merchant-portrait"});
    const url = URL.createObjectURL(file);
    image.src = url;
    return image.decode().then(()=>image).finally(()=>URL.revokeObjectURL(url));
  }

  function mountEditor(views,demo) {
    const fields = read(demo);
    const editors = [];
    let editorUrl = "";
    let pending = Promise.resolve();
    let writes = 0;
    function updatePhoto() {
      for (const editor of editors) {
        editor.picture.replaceChildren();
        if (editorUrl) editor.picture.append(element("img","",{src:editorUrl,alt:"",className:"merchant-portrait"}));
        editor.pick.textContent = editorUrl ? editor.labels.replace : editor.labels.add;
        editor.remove.hidden = !editorUrl;
      }
    }
    function setPhoto(file) {
      if (editorUrl) URL.revokeObjectURL(editorUrl);
      editorUrl = file ? URL.createObjectURL(file) : "";
      updatePhoto();
    }
    function queue(change, status, labels) {
      status.textContent = "";
      writes++;
      pending = pending.then(change).catch(()=>{status.textContent=labels.error;}).finally(()=>{writes--;});
    }
    for (const view of views) {
      const labels = words(view.lang);
      const section = element("section","",{className:"merchant-introduction-editor"});
      const heading = element("h3",labels.editTitle,{id:view.lang+"-personal-title"});
      section.setAttribute("aria-labelledby",heading.id);
      const name = element("input","",{type:"text",value:fields.name,autocomplete:"off"});
      const bio = element("textarea","",{rows:4,value:fields.bio,placeholder:labels.hint});
      const field = (label,control) => {
        const wrapper = element("label",label);
        wrapper.append(control);
        return wrapper;
      };
      const saveText = kind => {
        fields[kind] = kind==="name" ? name.value : bio.value;
        try {
          sessionStorage.setItem(key(demo),JSON.stringify(fields));
          status.textContent="";
        } catch { status.textContent=labels.error; }
        for (const other of editors) {
          if (other.name!==name) other.name.value=fields.name;
          if (other.bio!==bio) other.bio.value=fields.bio;
        }
      };
      name.addEventListener("input",()=>saveText("name"));
      bio.addEventListener("input",()=>saveText("bio"));
      const upload = element("input","",{type:"file",accept:"image/*",hidden:true});
      const pick = element("button",labels.add,{type:"button",className:"merchant-portrait-action"});
      const remove = element("button",labels.remove,{type:"button",hidden:true,className:"merchant-portrait-action"});
      const picture = element("div","",{className:"merchant-portrait-preview"});
      const status = element("p","",{className:"merchant-introduction-status"});
      status.setAttribute("role","status");
      pick.addEventListener("click",()=>upload.click());
      upload.addEventListener("change",()=>{
        const file=upload.files[0];
        upload.value="";
        if (!file) return;
        queue(async()=>{
          await portrait(file);
          await merchantMedia.set("portrait",file);
          setPhoto(file);
        },status,labels);
      });
      remove.addEventListener("click",()=>queue(async()=>{
        await merchantMedia.remove("portrait");
        setPhoto(null);
        if (view.offsetWidth) pick.focus();
      },status,labels));
      const photoLabel = element("p",labels.photo,{className:"merchant-portrait-label"});
      section.append(heading,element("p",labels.explanation),element("p",labels.disclosure),
        field(labels.name,name),photoLabel,picture,pick,remove,upload,field(labels.bio,bio),status);
      view.querySelector(".desc-actions").after(section);
      editors.push({name,bio,pick,remove,picture,labels});
    }
    function restorePhoto() {
      pending = pending.then(()=>merchantMedia.get("portrait")).then(setPhoto).catch(()=>{});
    }
    restorePhoto();
    window.addEventListener("pageshow",event=>{
      if (!event.persisted) return;
      Object.assign(fields,read(demo));
      for (const editor of editors) {
        editor.name.value=fields.name;
        editor.bio.value=fields.bio;
      }
      restorePhoto();
    });
    return { settled:()=>pending, saving:()=>writes>0 };
  }

  async function prepare(demo) {
    const fields = read(demo);
    const file = await merchantMedia.get("portrait").catch(()=>null);
    const image = file ? await portrait(file).catch(()=>null) : null;
    return {...fields, file:image ? file : null};
  }
  const displayUrls = new WeakMap();
  function render(anchor,content,lang,editHref) {
    const previous = displayUrls.get(anchor);
    if (previous) URL.revokeObjectURL(previous);
    displayUrls.delete(anchor);
    anchor.replaceChildren();
    if (!content.name && !content.file && !content.bio) {
      anchor.hidden=true;
      return;
    }
    anchor.hidden=false;
    anchor.append(element("h3",words(lang).title));
    if (content.file) {
      const url=URL.createObjectURL(content.file);
      displayUrls.set(anchor,url);
      anchor.append(element("img","",{src:url,alt:"",className:"merchant-portrait"}));
    }
    if (content.name) anchor.append(element("p",content.name,{className:"merchant-introduction-name"}));
    if (content.bio) anchor.append(element("p",content.bio,{className:"merchant-introduction-bio"}));
    if (editHref) anchor.append(element("a",words(lang).edit,{href:editHref,className:"profile-edit"}));
  }
  return { mountEditor, prepare, render, words };
})();
