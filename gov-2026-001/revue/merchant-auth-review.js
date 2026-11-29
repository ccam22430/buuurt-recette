"use strict";

document.addEventListener("DOMContentLoaded",()=>{
  const dialog=document.querySelector("#auth-preview");
  const lang=()=>document.querySelector("#language")?.value || "nl";
  const providers=["google","facebook","apple","email"];
  const form=document.createElement("form");
  form.className="merchant-email-panel";
  dialog.querySelector("#close-preview").before(form);
  form.hidden=true;
  form.noValidate=true;
  let method, refreshLanguage;
  document.querySelector("#language").addEventListener("change",()=>refreshLanguage?.());
  // Keep the existing provider buttons and modal ownership.
  for (const button of document.querySelectorAll(".provider[data-mode]")) button.addEventListener("click",()=>{
    method=providers[Number(button.dataset.mode)];
    const copy=merchantContact.words(lang());
    form.replaceChildren();
    const email=document.createElement("input");
    email.type="email";
    email.autocomplete="off";
    email.placeholder="merchant@example.test";
    const emailLabel=document.createElement("label");
    emailLabel.textContent=copy.emailLabel;
    emailLabel.append(email);
    form.append(emailLabel);
    let proof, password, passwordLabel, proofLabel;
    if (method==="email") {
      password=document.createElement("input");
      password.type="password";
      password.autocomplete="new-password";
      password.required=true;
      passwordLabel=document.createElement("label");
      passwordLabel.textContent=copy.password;
      passwordLabel.append(password);
      form.append(passwordLabel);
    } else {
      proof=document.createElement("input");
      proof.type="checkbox";
      proofLabel=document.createElement("label");
      proofLabel.append(proof,document.createTextNode(copy.provider));
      form.append(proofLabel);
    }
    const submit=document.createElement("button");
    submit.type="submit";
    submit.textContent=copy.start;
    form.append(submit);
    let attempted=false;
    function validate() {
      const emailKey=!email.value.trim() ? "accountEmail" : !merchantContact.email(email.value) ? "email" : "";
      const badPassword=password && !password.value;
      merchantFormFeedback.show(email,emailKey ? merchantFormFeedback.message(lang(),emailKey) : "");
      if (password) merchantFormFeedback.show(password,badPassword ? merchantFormFeedback.message(lang(),"password") : "");
      return emailKey ? email : badPassword ? password : null;
    }
    refreshLanguage=()=>{
      const words=merchantContact.words(lang());
      emailLabel.firstChild.nodeValue=words.emailLabel;
      if (passwordLabel) passwordLabel.firstChild.nodeValue=words.password;
      if (proofLabel) proofLabel.lastChild.nodeValue=words.provider;
      submit.textContent=words.start;
      if (attempted) validate();
    };
    form.oninput=()=>{if(attempted) validate();};
    form.onsubmit=event=>{
      event.preventDefault();
      attempted=true;
      const invalid=validate();
      if (invalid) {
        merchantFormFeedback.reveal(invalid);
        return;
      }
      if (!merchantEmailReview.account(email.value,method,proof?.checked)) return;
      location.assign("com-ins-001.html#"+lang()+"-MER-REG-001");
    };
    email.addEventListener("blur",()=>{if(email.value) email.value=email.value.trim();});
    form.hidden=false;
  });
});
