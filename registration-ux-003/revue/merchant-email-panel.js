"use strict";

window.merchantEmailPanel = (() => {
  const buttons = (text,action) => {
    const button=document.createElement("button");
    button.type="button";
    button.textContent=text;
    button.onclick=action;
    return button;
  };
  function paragraph(text) {
    const node=document.createElement("p");
    node.textContent=text;
    return node;
  }
  function mount(host,lang,{kind="account",blocked=false,publicValue,directRecipeConfirmation=false}={}) {
    const copy=merchantContact.words(lang);
    const model=merchantEmailReview;
    const render=()=>{
      const state=model.read(), status=model.status(kind);
      const address=publicValue?.();
      host.replaceChildren();
      if (kind==="public") {
        if (!address) return;
        const confirmed=model.publicVisible(address);
        const recipeCopy={
          fr:["Adresse publique confirmée.","Confirmer cette adresse publique"],
          nl:["Openbaar e-mailadres bevestigd.","Bevestig dit openbare e-mailadres"],
          en:["Public email confirmed.","Confirm this public email"]
        }[lang];
        host.append(paragraph(confirmed ? (directRecipeConfirmation ? recipeCopy[0] : copy.verified) : copy.unlisted));
        if (confirmed) return;
        if (directRecipeConfirmation) {
          host.append(buttons(recipeCopy[1],()=>{
            if (model.status("public")==="expired") model.clearPublic();
            if (model.publicAddress(address)) model.confirm("public",model.read().public?.token);
          }));
          return;
        }
        if (status==="missing") {
          host.append(buttons(copy.public,()=>{
            if(!model.publicAddress(address))host.append(paragraph(copy.email));
          }));
          return;
        }
      } else if (!blocked && status==="missing") return;
      if (blocked && !model.canPublish()) host.append(paragraph(copy.blocked));
      if (status==="verified") host.append(paragraph(copy.verified));
      if (status==="pending" || status==="expired") {
        host.append(paragraph(status==="expired"?copy.expired:copy.pending),paragraph(copy.simulated));
        if (status==="pending") {
          host.append(paragraph(copy.queued),buttons(copy.receipt,()=>{
            if (host.querySelector(".merchant-email-receipt")) return;
            const receipt=document.createElement("div");
            receipt.className="merchant-email-receipt";
            receipt.append(...[copy.subject,copy.body,copy.expiry,copy.ignore,copy.signature].map(paragraph));
            const token=state[kind].token;
            receipt.append(buttons(copy.confirm,()=>{
              if (!model.confirm(kind,token)) render();
            }));
            host.append(receipt);
          }));
        }
        host.append(buttons(copy.resend,()=>{
          if (!model.resend(kind)) {
            host.querySelector(".merchant-email-notice")?.remove();
            const note=paragraph(copy.cooldown);
            note.className="merchant-email-notice";
            note.setAttribute("role","status");
            host.append(note);
          }
        }));
      }
      if (kind==="account") host.append(buttons(status==="missing"?copy.editRequired:copy.edit,()=>{
        if (host.querySelector("form")) return;
        const form=document.createElement("form");
        const label=document.createElement("label");
        label.textContent=copy.emailLabel;
        const input=document.createElement("input");
        input.type="email";
        input.autocomplete="email";
        input.value=state.account?.email || "";
        label.append(input);
        const save=document.createElement("button");
        save.type="submit";
        save.textContent=copy.save;
        form.noValidate=true;
        form.append(label,save);
        form.onsubmit=event=>{
          event.preventDefault();
          if(!model.account(input.value)) {
            input.setAttribute("aria-invalid","true");
            form.querySelector("p")?.remove();
            const error=paragraph(copy.email);error.setAttribute("role","alert");form.append(error);
          }
        };
        host.append(form);
        input.focus();
      }));
    };
    host.classList.add("merchant-email-panel");
    render();
    window.addEventListener("merchantemailchange",render);
    return render;
  }
  function allow(host,lang) {
    if (merchantEmailReview.canPublish()) return true;
    if (!host.classList.contains("merchant-email-panel")) mount(host,lang,{blocked:true});
    host.hidden=false;
    return false;
  }
  return {mount,allow};
})();
