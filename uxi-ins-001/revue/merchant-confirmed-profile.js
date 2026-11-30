"use strict";

window.merchantConfirmedProfile = (() => {
  function read(key) {
    try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; }
  }
  const key = demo => "buuurt-confirmed-profile" + (demo ? "-demo" : "");
  function confirm(registration) {
    const {state:basic, point} = read(registration.draftKey("basic")) || {};
    const about = read(registration.draftKey("about"));
    if (!registration.basicValid(basic,point) || !about ||
        !Object.values(registration.aboutChecks(about)).every(Boolean)) return;
    const current=read(key(registration.demo));
    sessionStorage.setItem(key(registration.demo),JSON.stringify({id:current?.id || crypto.randomUUID(),basic,about}));
  }
  return { read:demos=>read(key(demos)), confirm, key };
})();
