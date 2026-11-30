"use strict";

window.merchantEmailReview = (() => {
  const key="buuurt-email-review:v1";
  const DAY=86400000, COOLDOWN=30000, HOUR=3600000;
  function read() {
    try {return JSON.parse(sessionStorage.getItem(key)) || {};} catch {return {};}
  }
  function save(state) {
    sessionStorage.setItem(key,JSON.stringify(state));
    window.dispatchEvent(new Event("merchantemailchange"));
  }
  // Preserve typed spelling. Domain comparison is case-insensitive.
  function identity(email) {
    const normalized=merchantContact.email(email);
    const at=normalized.lastIndexOf("@");
    return normalized.slice(0,at+1)+normalized.slice(at+1).toLowerCase();
  }
  function status(kind,now=Date.now()) {
    const record=read()[kind];
    if (!record?.email) return "missing";
    if (record.verified===true) return "verified";
    return record.expires<=now ? "expired" : "pending";
  }
  function issue(record,now) {
    return {...record,verified:false,token:crypto.randomUUID(),expires:now+DAY};
  }
  function account(address,provider="email",providerVerified=false,now=Date.now()) {
    const email=merchantContact.email(address);
    if (!email) return false;
    const state=read();
    // Provider proof is entered explicitly by the reviewer. This never performs OAuth.
    const proof=providerVerified===true && ["google","facebook","apple"].includes(provider);
    if (identity(state.account?.email)===identity(email) && (!proof || state.account.verified)) return true;
    state.account=proof ? {email,verified:true,provider,proof:"simulated-provider"} : issue({email,provider},now);
    save(state);
    return true;
  }
  function publicAddress(address,now=Date.now()) {
    const email=merchantContact.email(address);
    if (!email) return false;
    const state=read();
    if (status("account")==="verified" && identity(email)===identity(state.account.email)) return true;
    if (identity(state.public?.email)===identity(email)) return true;
    state.public=issue({email},now);
    save(state);
    return true;
  }
  function resend(kind,now=Date.now()) {
    const state=read();
    const record=state[kind];
    if (!["account","public"].includes(kind) || !record?.email || record.verified) return false;
    const sent=(state.resends || []).filter(at=>now-at<HOUR);
    if (sent.length>=5 || (sent.length && now-sent.at(-1)<COOLDOWN)) return false;
    state[kind]=issue(record,now);
    state.resends=[...sent,now];
    save(state);
    return true;
  }
  function confirm(kind,token,now=Date.now()) {
    if (!["account","public"].includes(kind) || !token) return false;
    const state=read(),record=state[kind];
    if (record?.token!==token || record.verified || record.expires<=now) return false;
    state[kind]={email:record.email,verified:true,proof:"simulated-link",provider:record.provider};
    save(state);
    return true;
  }
  function publicVisible(address) {
    const value=identity(address),state=read();
    return Boolean(value && ["account","public"].some(kind=>status(kind)==="verified" && identity(state[kind].email)===value));
  }
  function clearPublic() {
    const state=read();
    if (!state.public) return;
    delete state.public;
    save(state);
  }
  return {read,account,publicAddress,clearPublic,status,resend,confirm,publicVisible,canPublish:()=>status("account")==="verified"};
})();
