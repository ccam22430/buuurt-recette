"use strict";

window.mountMerchantPhone = (view,state,save,onTouch) => {
  const input=view.querySelector("[data-phone]");
  const words=merchantContact.words(view.lang);
  const wrap=document.createElement("div");
  wrap.className="merchant-phone";
  const label=input.closest("label");
  input.id=view.lang+"-merchant-phone";
  label.htmlFor=input.id;
  label.after(wrap);
  const summary=document.createElement("button");
  summary.type="button";
  summary.className="merchant-country-toggle";
  summary.setAttribute("aria-expanded","false");
  const filter=document.createElement("input");
  filter.type="search";
  filter.placeholder=words.country;
  filter.setAttribute("aria-label",words.country);
  const choices=document.createElement("div");
  choices.className="merchant-country-options";
  const panel=document.createElement("div");
  panel.className="merchant-country-panel";
  panel.append(filter,choices);
  panel.hidden=true;
  panel.id=view.lang+"-merchant-countries";
  summary.setAttribute("aria-controls",panel.id);
  wrap.append(summary,input,panel);
  function setOpen(open) {
    panel.hidden=!open;
    summary.setAttribute("aria-expanded",String(open));
    if (open) { renderCountries(); filter.focus(); }
  }
  input.inputMode="tel";
  const name=new Intl.DisplayNames([view.lang],{type:"region"});
  const dial=country=>"+"+libphonenumber.getCountryCallingCode(country);
  const countryLabel=country=>name.of(country)+" "+dial(country);
  const countries=libphonenumber.getCountries().sort((a,b)=>name.of(a).localeCompare(name.of(b),view.lang));
  const flag=country=>{
    const icon=document.createElement("img");
    icon.className="merchant-phone-flag";
    icon.src="vendor/flags/"+country.toLowerCase()+".svg";
    icon.alt="";
    return icon;
  };
  function showCountry(region) {
    summary.replaceChildren(flag(region),document.createTextNode(dial(region)));
    summary.setAttribute("aria-label",words.country+" · "+countryLabel(region));
  }
  let touched=false;
  function feedback(show) {
    touched ||= show;
    const valid=merchantContact.phone(input.value,state.phoneCountry);
    const key=input.value.trim() ? "phone" : "phoneRequired";
    merchantFormFeedback.show(input,show && !valid ? merchantFormFeedback.message(view.lang,key) : "",wrap);
  }
  const refresh=()=>{
    const region=countries.includes(state.phoneCountry) ? state.phoneCountry : "NL";
    showCountry(region);
    input.value=state.phone || "";
  };
  function verify(show=true) {
    const parsed=merchantContact.phone(input.value,state.phoneCountry);
    if (parsed) {
      state.phone=parsed.number;
      if (parsed.country) state.phoneCountry=parsed.country;
      refresh();
      save();
    }
    feedback(show);
    return Boolean(parsed);
  }
  function renderCountries() {
    const query=filter.value.trim().toLocaleLowerCase(view.lang);
    const matching=countries.filter(code=>countryLabel(code).toLocaleLowerCase(view.lang).includes(query) ||
      code.toLowerCase()===query);
    choices.replaceChildren(...matching.map(code=>{
      const button=document.createElement("button");
      button.type="button";
      button.append(flag(code),document.createTextNode(countryLabel(code)));
      button.onclick=()=>{
        const previous=merchantContact.phone(input.value,state.phoneCountry);
        if (previous && state.phoneCountry!==code) state.phone=previous.nationalNumber;
        state.phoneCountry=code;
        refresh();
        save();
        if (touched) feedback(true);
        setOpen(false);
        input.focus();
      };
      return button;
    }));
  }
  summary.addEventListener("click",()=>setOpen(panel.hidden));
  wrap.addEventListener("keydown",event=>{
    if (event.key==="Escape" && !panel.hidden) {
      setOpen(false);
      summary.focus();
    }
  });
  filter.addEventListener("input",renderCountries);
  input.addEventListener("input",()=>{
    const parsed=merchantContact.phone(input.value,state.phoneCountry);
    state.phone=parsed?.number || input.value;
    if (parsed?.country && /^\s*(?:\+|00)/.test(input.value)) {
      state.phoneCountry=parsed.country;
      showCountry(parsed.country);
    }
    save();
    if (touched) feedback(true);
  });
  input.addEventListener("blur",()=>{
    touched ||= Boolean(input.value.trim());
    if (touched) onTouch();
    verify(touched);
  });
  refresh();
  return {refresh,verify,feedback};
};
