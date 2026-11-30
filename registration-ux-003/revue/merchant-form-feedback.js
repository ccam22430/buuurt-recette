"use strict";

window.merchantFormFeedback = (() => {
  const messages = {
    name: ["Renseignez le nom de votre commerce.","Vul de naam van uw zaak in.","Enter your business name."],
    activity: ["Sélectionnez ou confirmez votre activité.","Selecteer of bevestig uw activiteit.","Select or confirm your business activity."],
    street: ["Renseignez votre rue.","Vul uw straat in.","Enter your street."],
    number: ["Renseignez votre numéro de rue.","Vul uw huisnummer in.","Enter your street number."],
    postcode: ["Renseignez un code postal valide, par exemple 1053 GM.","Vul een geldige postcode in, bijvoorbeeld 1053 GM.","Enter a valid postcode, for example 1053 GM."],
    city: ["Renseignez votre ville.","Vul uw plaats in.","Enter your city."],
    market: ["Choisissez votre marché.","Kies uw markt.","Choose your market."],
    pin: ["Indiquez votre emplacement sur le plan du marché.","Duid uw plaats aan op de marktkaart.","Mark your stall on the market map."],
    description: ["Renseignez une présentation de 120 caractères maximum.","Vul een beschrijving van maximaal 120 tekens in.","Enter a description of up to 120 characters."],
    phoneRequired: ["Veuillez renseigner votre numéro de téléphone.","Vul uw telefoonnummer in.","Enter your telephone number."],
    accountEmail: ["Veuillez renseigner votre adresse e-mail.","Vul uw e-mailadres in.","Enter your email address."],
    password: ["Choisissez un mot de passe.","Kies een wachtwoord.","Choose a password."],
    emailRequired: ["Renseignez votre adresse e-mail pour les échanges avec BUUURT.","Vul uw e-mailadres voor contact met BUUURT in.","Enter your email address for contact with BUUURT."],
    day: ["Indiquez si votre commerce ouvre ce jour-là.","Geef aan of uw zaak op deze dag open is.","Choose whether your business opens on this day."],
    hours: ["Complétez les plages horaires ou la date de première ouverture.","Vul de tijdvakken of de eerste openingsdatum in.","Complete the time slots or the first opening date."],
    firstDate: ["Choisissez une date correspondant au jour sélectionné.","Kies een datum die op de geselecteerde weekdag valt.","Choose a date that matches the selected weekday."]
  };
  const errors = new WeakMap();
  let nextId = 0;

  function show(field, message, anchor) {
    if (!field) return;
    anchor ||= field.closest("label") || field;
    let error = errors.get(field);
    if (message && !error) {
      error = document.createElement("small");
      error.id = "merchant-field-error-" + ++nextId;
      error.className = "merchant-field-error";
      error.setAttribute("aria-live","polite");
      anchor.after(error);
      errors.set(field,error);
      const references = (field.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
      field.setAttribute("aria-describedby",[...references,error.id].join(" "));
    }
    if (error) {
      if (error.textContent !== (message || "")) error.textContent = message || "";
      error.hidden = !message;
    }
    if (message) field.setAttribute("aria-invalid","true");
    else field.removeAttribute("aria-invalid");
  }
  function message(lang,key) {
    if (key==="phone" || key==="email") return merchantContact.words(lang)[key];
    return messages[key]?.[{fr:0,nl:1,en:2}[lang] ?? 1];
  }
  function reveal(field) {
    field?.scrollIntoView({block:"center"});
    field?.focus({preventScroll:true});
  }
  return { show,message,reveal };
})();
