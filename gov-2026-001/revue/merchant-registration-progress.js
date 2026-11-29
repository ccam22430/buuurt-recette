"use strict";

window.merchantRegistration = (() => {
  const url = new URL(location.href);
  const step = Number(url.pathname.match(/com-ins-00([1-5])\.html$/)?.[1]);
  const demo = url.searchParams.get("demo") === "1";
  const language = () => /^(nl|en|fr)-MER-REG-00[1-5]$/.exec(location.hash.slice(1))?.[1] || "nl";
  const keys = {basic:"buuurt-registration-draft", about:"buuurt-registration-presentation",
    progress:"buuurt-registration-progress:v1", media:"buuurt-media-draft-id", introduction:"buuurt-merchant-introduction", confirmed:"buuurt-confirmed-profile"};
  const draftKey = kind => keys[kind] + (demo ? "-demo" : "");
  function read(key) {
    try { return JSON.parse(sessionStorage.getItem(key)) || {}; } catch { return {}; }
  }
  function write(key,value) {
    try { sessionStorage.setItem(key,JSON.stringify(value)); return true; } catch { return false; }
  }
  function route(target, lang = language(), query = "") {
    const code = "00"+target;
    return "com-ins-"+code+".html"+query+"#"+lang+"-MER-REG-"+code;
  }
  if (step === 1 && !demo && url.searchParams.get("new") === "1") {
    for (const key of Object.values(keys)) sessionStorage.removeItem(key);
    location.replace(route(1));
  } else if (!location.hash) {
    location.replace(route(step,"nl",url.search));
  }

  function basicIssues(state = {}, point) {
    const missing = key => !state[key]?.trim();
    const issues = {name:missing("name"), activity:!merchantActivities.valid(state)};
    if (state.location === "market") {
      issues.market = !state.market;
      issues.pin = Boolean(state.market && !point);
    } else {
      Object.assign(issues,{
        street:missing("street"), number:missing("number"),
        postcode:!/^\d{4} ?[A-Z]{2}$/i.test(state.postcode?.trim() || ""), city:missing("city")
      });
    }
    return Object.keys(issues).filter(key=>issues[key]);
  }
  function basicValid(state, point) { return basicIssues(state,point).length===0; }
  function dayIssue(day) {
    if (!["open","closed"].includes(day?.status)) return "day";
    if (day.status==="open" && (!day.slots?.length ||
        day.slots.some(([start,end])=>!start || !end || start>=end) ||
        (day.frequency==="fortnightly" && !day.first))) return "hours";
    return "";
  }
  function aboutChecks(state) {
    const days = Array.isArray(state.days) ? state.days : [];
    const email = String(state.privateEmail || "").trim();
    return {
      days: Array.from({length:7},(_,i)=>["open","closed"].includes(days[i]?.status)).every(Boolean),
      phone: Boolean(merchantContact.phone(state.phone,state.phoneCountry)),
      emailRequired: Boolean(email), emailValid: Boolean(merchantContact.email(email)),
      description: Boolean(state.desc?.trim()) && state.desc.length <= 120,
      hours: !days.some(day=>dayIssue(day)==="hours")
    };
  }
  function progress() {
    if (demo) return [true,true,true,true].map((_,i)=>i<step-1);
    const saved = read(keys.progress);
    const {state,point} = read(keys.basic);
    const valid = [saved[1] && basicValid(state,point),saved[2],
      saved[3] && Object.values(aboutChecks(read(keys.about))).every(Boolean)];
    return [...valid, saved[4] && valid.every(Boolean)].map(Boolean);
  }
  function reachable(target, valid = progress()) {
    return valid.slice(0,target-1).every(Boolean);
  }
  function changed() {
    if (!demo) {
      const saved = read(keys.progress);
      if (saved[4] && !progress()[3]) write(keys.progress,{...saved,4:false});
    }
    render();
  }
  function mark(number) {
    if (demo) return true;
    if (!reachable(number)) return false;
    const basic = read(keys.basic);
    if (number === 1 && !basicValid(basic.state,basic.point)) return false;
    if (number === 3 && !Object.values(aboutChecks(read(keys.about))).every(Boolean)) return false;
    return write(keys.progress,{...read(keys.progress),[number]:true});
  }

  if (!demo && !reachable(step)) {
    const first = progress().findIndex(done=>!done)+1;
    location.replace(route(first));
  }

  const copy = {
    nl:["Inschrijving","Basisgegevens","Afbeeldingen","Presentatie","Bevestiging","Voltooid","Te doen","Voorbeeld","Nieuwe inschrijving"],
    en:["Registration","Basic information","Images","Business details","Confirmation","Completed","To do","Preview","New registration"],
    fr:["Inscription","Informations de base","Visuels","Présentation","Confirmation","Terminée","À compléter","Maquette","Nouvelle inscription"]
  };
  const short = {
    nl:["Basis","Beeld","Profiel","Bevestig"],
    en:["Basics","Images","Profile","Confirm"],
    fr:["Base","Visuels","Profil","Valider"]
  };
  function render() {
    const valid = progress();
    for (const screen of document.querySelectorAll(".screen")) {
      const bar = screen.querySelector(".registration-progress");
      if (!bar) continue;
      const words = copy[screen.lang];
      const title = document.createElement("p");
      title.textContent = words[0]+" · "+(step === 5 ? words[5] : words[step])+(demo ? " · "+words[7] : "");
      const percent = document.createElement("strong");
      percent.textContent = valid.filter(Boolean).length*25+" %";
      const list = document.createElement("ol");
      for (let number=1;number<=4;number++) {
        const item = document.createElement("li");
        const allowed = !demo && valid[number-1] && reachable(number,valid) && step !== number;
        const node = document.createElement(allowed ? "a" : "span");
        if (allowed) node.href = route(number,screen.lang);
        if (number === step || (step===5 && number===4)) node.setAttribute("aria-current","step");
        node.textContent = short[screen.lang][number-1];
        node.setAttribute("aria-label",words[number]+" · "+words[valid[number-1]?5:6]);
        node.title = words[number];
        item.classList.toggle("is-done",valid[number-1]);
        item.append(node);
        list.append(item);
      }
      bar.setAttribute("aria-label",words[0]);
      bar.replaceChildren(title,percent,list);
      if (step === 5 && !demo) {
        const restart = document.createElement("a");
        restart.className = "registration-restart";
        restart.href = route(1,screen.lang,"?new=1");
        restart.textContent = words[8];
        bar.append(restart);
      }
    }
  }
  document.addEventListener("DOMContentLoaded",()=>{
    for (const screen of document.querySelectorAll(".screen")) {
      const header = screen.querySelector(".head");
      const bar = document.createElement("nav");
      bar.className = "registration-progress";
      header.after(bar);
      if (!demo) {
        const contactStatus=document.createElement("div");
        bar.after(contactStatus);
        merchantEmailPanel.mount(contactStatus,screen.lang);
      }
      const form = screen.querySelector(".reg");
      const back = form.querySelector(".buuurt-ins-back,.reg-back,h2 > a[aria-label]") || document.createElement("a");
      back.className = "registration-confirm-back";
      if (step === 5) back.href = url.searchParams.get("dashboard")==="1"
        ? route(5,screen.lang) : route(4,screen.lang);
      const backLabel = {fr:"Retour",nl:"Terug",en:"Back"}[screen.lang];
      back.setAttribute("aria-label",backLabel);
      back.textContent = "← " + backLabel;
      form.prepend(back);
      for (const link of screen.querySelectorAll('a[href^="com-ins-00"]')) {
        const destination = new URL(link.href);
        if (demo) {
          destination.searchParams.set("demo","1");
          link.href = destination.href;
        }
      }
    }
    document.addEventListener("click",async event=>{
      const link = event.target.closest('a[href*="com-ins-00"]');
      const screen = link?.closest(".screen");
      if (!screen || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = Number(new URL(link.href).pathname.match(/com-ins-00([1-5])\.html$/)?.[1]);
      if (step === 4 && target === 5) {
        if (!mark(4)) event.preventDefault();
        else if (window.merchantConfirmedProfile) merchantConfirmedProfile.confirm(window.merchantRegistration);
      }
      if (step !== 2 || !target) return;
      event.preventDefault();
      if (link.dataset.saving) return;
      link.dataset.saving = "1";
      try {
        await window.merchantMedia.settled();
        if (!link.matches(".reg > a.button") || mark(2)) location.assign(link.href);
      } catch {
        let message = screen.querySelector(".registration-media-error");
        if (!message) {
          message = document.createElement("p");
          message.setAttribute("role","alert");
          message.className = "registration-media-error";
          screen.querySelector(".reg").append(message);
        }
        message.textContent = {fr:"Impossible d’enregistrer les images. Réessayez.",
          nl:"De afbeeldingen konden niet worden opgeslagen. Probeer opnieuw.",
          en:"Images could not be saved. Please try again."}[screen.lang];
      } finally { delete link.dataset.saving; }
    });
    render();
  });
  window.addEventListener("pageshow",event=>{
    if (!demo && event.persisted && !reachable(step)) location.replace(route(progress().findIndex(done=>!done)+1));
    else render();
  });
  window.addEventListener("hashchange",()=>{document.documentElement.lang=language();});
  document.documentElement.lang=language();
  return {basicIssues,basicValid,dayIssue,aboutChecks,changed,mark,demo,draftKey};
})();
