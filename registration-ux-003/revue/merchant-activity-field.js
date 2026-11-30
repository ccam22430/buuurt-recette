"use strict";

window.createMerchantActivityField = (view,state,onChange) => {
  const catalog=merchantActivities;
  const host=view.querySelector("[data-activity-field]");
  const input=host.querySelector("input");
  const suggestions=host.querySelector("[data-activity-suggestions]");
  const custom=host.querySelector("[data-activity-custom]");
  const lang=view.lang;
  const words={
    fr:["Utiliser cette activité personnalisée","Simulation locale de classification","Choisissez une catégorie","Confirmer l’activité","Catégorie proposée","Corriger la catégorie si nécessaire"],
    nl:["Deze eigen activiteit gebruiken","Lokale classificatiesimulatie","Kies een categorie","Activiteit bevestigen","Voorgestelde categorie","Categorie zo nodig aanpassen"],
    en:["Use this custom activity","Local classification simulation","Choose a category","Confirm activity","Suggested category","Change the category if needed"]
  }[lang];
  function close() {suggestions.hidden=true;}
  function select(item,customTitle="") {
    catalog.apply(state,item,customTitle);
    delete state.activityQuery;
    sync();
    onChange();
  }
  function openCustom() {
    const value=input.value.trim();
    if (!value) return;
    close();
    custom.replaceChildren();
    const caption=document.createElement("p");
    caption.textContent=words[1];
    const label=document.createElement("label");
    label.textContent=words[5];
    const list=document.createElement("select");
    list.add(new Option(words[2],""));
    Object.entries(catalog.categories).forEach(([key,names])=>list.add(new Option(names[lang],key)));
    const proposed=catalog.suggest(value);
    list.value=proposed;
    if (proposed) caption.textContent+=" · "+words[4]+" — "+catalog.categories[proposed][lang];
    label.append(list);
    const confirm=document.createElement("button");
    confirm.type="button";
    confirm.textContent=words[3];
    confirm.disabled=!list.value;
    list.onchange=()=>{confirm.disabled=!list.value;};
    confirm.onclick=()=>{if (list.value) {select({category:list.value},value);input.focus();}};
    custom.append(caption,label,confirm);
    custom.hidden=false;
    list.focus();
  }
  function show() {
    const value=input.value.trim();
    suggestions.replaceChildren();
    if (!value) {close();return;}
    for (const activity of catalog.search(value,lang)) {
      const button=document.createElement("button");
      button.type="button";
      const caption=document.createElement("strong");
      caption.textContent=activity.names[lang];
      const group=document.createElement("small");
      group.textContent=catalog.categories[activity.category][lang];
      button.append(caption,group);
      button.onclick=()=>{select(activity);input.focus();};
      suggestions.append(button);
    }
    const option=document.createElement("button");
    option.type="button";
    option.textContent=words[0];
    option.onclick=openCustom;
    suggestions.append(option);
    suggestions.hidden=false;
  }
  input.addEventListener("input",()=>{
    state.activityQuery=input.value;
    state.activityId=null;
    state.activityTitle="";
    state.activityNames=null;
    state.customActivity="";
    state.category="";
    custom.hidden=true;
    onChange();
    show();
  });
  input.addEventListener("focus",()=>{if (!catalog.valid(state)) show();});
  host.addEventListener("focusout",event=>{
    // Touch activation can blur the input without focusing the result button before click.
    if (event.relatedTarget && !host.contains(event.relatedTarget)) close();
  });
  host.ownerDocument.addEventListener("pointerdown",event=>{
    if (!host.contains(event.target)) close();
  },true);
  host.addEventListener("keydown",event=>{
    if (event.key==="Escape") {close();custom.hidden=true;input.focus();close();}
    if (event.key==="ArrowDown" && event.target===input && !suggestions.hidden) {
      event.preventDefault();suggestions.querySelector("button")?.focus();
    }
  });
  function sync() {
    const value=state.activityQuery ?? catalog.title(state,lang);
    if (input.value!==value) input.value=value;
    close();
    custom.hidden=true;
  }
  sync();
  return sync;
};
