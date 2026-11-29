"use strict";

window.merchantHours = (() => {
  const minutes = value => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) ?
    Number(value.slice(0,2))*60+Number(value.slice(3)) : NaN;
  function intervals(slots) {
    return slots.map(([start,end])=>{
      const a=minutes(start), b=minutes(end);
      return [a,b<a?b+1440:b];
    }).sort((a,b)=>a[0]-b[0]);
  }
  function dayIssue(day) {
    if (!["open","closed"].includes(day?.status)) return "day";
    if (day.status==="closed") return "";
    if (!day.slots?.length || (day.frequency==="fortnightly" && !day.first)) return "hours";
    const spans=intervals(day.slots);
    return spans.some(([start,end],i)=>!Number.isFinite(start+end) || start===end ||
      (i>0 && start<spans[i-1][1])) ? "hours" : "";
  }
  function conflicts(days) {
    const conflicting=new Set();
    for (let i=0;i<7;i++) {
      const next=(i+1)%7;
      const a=days[i], b=days[next];
      if (a?.status!=="open" || b?.status!=="open" || dayIssue(a) || dayIssue(b)) continue;
      const end=intervals(a.slots).at(-1)[1], start=intervals(b.slots)[0][0];
      if (end>start+1440) {conflicting.add(i);conflicting.add(next);}
    }
    return conflicting;
  }
  function summary(day,lang) {
    const labels={
      fr:["À renseigner","Fermé","Une semaine sur deux","Chaque mois","Premier|Deuxième|Troisième|Quatrième|Dernier","lendemain"],
      nl:["Nog in te vullen","Gesloten","Om de week","Elke maand","Eerste|Tweede|Derde|Vierde|Laatste","volgende dag"],
      en:["Not set","Closed","Every other week","Every month","First|Second|Third|Fourth|Last","next day"]
    }[lang];
    if (day?.status==="closed") return labels[1];
    if (dayIssue(day)) return labels[0];
    let text=day.slots.map(([start,end])=>start+" – "+end+(end<start?" ("+labels[5]+")":"")).join(" / ");
    if (day.frequency==="fortnightly") text+=" · "+labels[2]+" · "+day.first;
    if (day.frequency==="monthly") text+=" · "+labels[3]+" · "+labels[4].split("|")[Number(day.ordinal||1)-1];
    return text;
  }
  return {dayIssue,conflicts,summary};
})();
