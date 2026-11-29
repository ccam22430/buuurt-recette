"use strict";

window.merchantContact = (() => {
  const copy = {
    fr:{
      phone:"Veuillez saisir un numéro de téléphone valide.", email:"Veuillez saisir une adresse e-mail valide.",
      country:"Rechercher un pays", pending:"Confirmez votre adresse e-mail.", simulated:"Simulation locale · aucun e-mail envoyé.",
      queued:"Un lien de confirmation a été généré pour la démo.", resend:"Renvoyer l’e-mail", edit:"Modifier mon adresse e-mail",
      receipt:"Voir l’e-mail simulé", confirm:"Confirmer mon adresse e-mail", verified:"Adresse confirmée dans la simulation",
      expired:"Lien expiré. Demandez un nouveau lien.", blocked:"Confirmez l’adresse e-mail de votre compte avant de publier.",
      public:"Vérifier l’adresse publique (facultatif)", unlisted:"Adresse publique masquée jusqu’à sa confirmation.",
      emailLabel:"Adresse e-mail du compte", password:"Mot de passe", start:"Continuer vers la configuration",
      provider:"Le fournisseur confirme l’adresse (scénario simulé)", cooldown:"Patientez avant de demander un nouveau lien.",
      save:"Enregistrer", sponsored:"Simuler la publication sponsorisée", sponsoredDone:"Publication sponsorisée simulée.",
      editRequired:"Renseignez l’adresse e-mail du compte.", subject:"Confirmez votre adresse e-mail — BUUURT",
      body:"Bienvenue sur BUUURT ! Pour sécuriser votre compte et profiter de toutes les fonctionnalités de BUUURT, veuillez confirmer votre adresse e-mail.",
      expiry:"Ce lien est valable pendant 24 heures.", ignore:"Si vous n’êtes pas à l’origine de cette inscription, vous pouvez ignorer cet e-mail.",
      signature:"L’équipe BUUURT"
    },
    nl:{
      phone:"Voer een geldig telefoonnummer in.", email:"Voer een geldig e-mailadres in.",
      country:"Zoek een land", pending:"Bevestig uw e-mailadres.", simulated:"Lokale simulatie · er wordt geen e-mail verzonden.",
      queued:"Er is een bevestigingslink voor de demo aangemaakt.", resend:"E-mail opnieuw aanvragen", edit:"Mijn e-mailadres wijzigen",
      receipt:"Bekijk de gesimuleerde e-mail", confirm:"Mijn e-mailadres bevestigen", verified:"Adres bevestigd in de simulatie",
      expired:"Link verlopen. Vraag een nieuwe link aan.", blocked:"Bevestig het e-mailadres van uw account voordat u publiceert.",
      public:"Openbaar adres verifiëren (optioneel)", unlisted:"Het openbare adres blijft verborgen tot bevestiging.",
      emailLabel:"E-mailadres van het account", password:"Wachtwoord", start:"Doorgaan naar configuratie",
      provider:"De aanbieder bevestigt het adres (simulatie)", cooldown:"Wacht voordat u een nieuwe link aanvraagt.",
      save:"Opslaan", sponsored:"Gesponsorde publicatie simuleren", sponsoredDone:"Gesponsorde publicatie gesimuleerd.",
      editRequired:"Voer het e-mailadres van het account in.", subject:"Bevestig uw e-mailadres — BUUURT",
      body:"Welkom bij BUUURT! Bevestig uw e-mailadres om uw account te beveiligen en alle functies te gebruiken.",
      expiry:"Deze link is 24 uur geldig.", ignore:"Hebt u zich niet ingeschreven? Dan kunt u deze e-mail negeren.",
      signature:"Het BUUURT-team"
    },
    en:{
      phone:"Please enter a valid phone number.", email:"Please enter a valid email address.",
      country:"Find a country", pending:"Confirm your email address.", simulated:"Local simulation · no email was sent.",
      queued:"A confirmation link was generated for this demo.", resend:"Resend email", edit:"Edit my email address",
      receipt:"View simulated email", confirm:"Confirm my email address", verified:"Address confirmed in the simulation",
      expired:"Link expired. Request a new link.", blocked:"Confirm your account email before publishing.",
      public:"Verify public email (optional)", unlisted:"The public email is hidden until confirmed.",
      emailLabel:"Account email address", password:"Password", start:"Continue to business setup",
      provider:"The provider confirms the address (simulated scenario)", cooldown:"Wait before requesting another link.",
      save:"Save", sponsored:"Simulate sponsored publication", sponsoredDone:"Sponsored publication simulated.",
      editRequired:"Enter your account email address.", subject:"Confirm your email address — BUUURT",
      body:"Welcome to BUUURT! To secure your account and use all BUUURT features, please confirm your email address.",
      expiry:"This link is valid for 24 hours.", ignore:"If you did not sign up, you can ignore this email.",
      signature:"The BUUURT team"
    }
  };
  const words = lang => copy[lang] || copy.nl;
  function email(value) {
    const address = String(value || "").trim();
    const input = document.createElement("input");
    input.type = "email";
    input.required = true;
    input.value = address;
    return address === input.value && input.checkValidity() ? address : "";
  }
  function phone(value,country="NL") {
    let input=String(value || "").trim();
    if (!/^\+?[\d\s().-]+$/.test(input)) return null;
    if (input.startsWith("00")) input="+"+input.slice(2).trimStart();
    const result=window.libphonenumber?.parsePhoneNumberFromString(input,{defaultCountry:country,extract:false});
    return result?.isValid() ? result : null;
  }
  return {words,email,phone};
})();
