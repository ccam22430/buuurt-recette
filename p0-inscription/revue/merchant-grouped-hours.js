"use strict";

window.mountGroupedHours = (views,state,save,afterSave) => {
  const copy={
    fr:["Lun Mar Mer Jeu Ven Sam Dim","Lundi Mardi Mercredi Jeudi Vendredi Samedi Dimanche","Sélectionnez les jours ayant les mêmes horaires.","Fermé ces jours-là","Ouverture","Fermeture","+ Ajouter une plage horaire","Supprimer","Enregistrer ces horaires","Jours restant à renseigner","Modifier","Sélectionnez au moins un jour.","Vérifiez les plages horaires. Les heures doivent être différentes et les plages ne doivent pas se chevaucher.","Deux plages se chevauchent entre des jours consécutifs.","Horaires enregistrés.","Chaque semaine","Une semaine sur deux","Chaque mois","Date de première ouverture","Occurrence dans le mois","Fréquence","Impossible d’enregistrer les horaires."],
    nl:["Ma Di Wo Do Vr Za Zo","Maandag Dinsdag Woensdag Donderdag Vrijdag Zaterdag Zondag","Selecteer de dagen met dezelfde openingstijden.","Gesloten op deze dagen","Opening","Sluiting","+ Voeg een tijdvak toe","Verwijder","Sla deze openingstijden op","Nog in te vullen dagen","Bewerken","Selecteer minstens één dag.","Controleer de tijden. Begin en einde moeten verschillen en tijdvakken mogen niet overlappen.","Tijdvakken op opeenvolgende dagen overlappen.","Openingstijden opgeslagen.","Elke week","Om de week","Elke maand","Eerste openingsdatum","Week van de maand","Frequentie","De openingstijden konden niet worden opgeslagen."],
    en:["Mon Tue Wed Thu Fri Sat Sun","Monday Tuesday Wednesday Thursday Friday Saturday Sunday","Select the days with the same opening hours.","Closed on these days","Opening","Closing","+ Add a time slot","Remove","Save these opening hours","Days left to complete","Edit","Select at least one day.","Check the time slots. Start and end must differ and slots must not overlap.","Time slots on consecutive days overlap.","Opening hours saved.","Every week","Every other week","Every month","First opening date","Occurrence in the month","Frequency","Opening hours could not be saved."]
  };
  const initial=()=>({status:"open",slots:[["09:00","18:00"]],frequency:"weekly",first:"",ordinal:"1"});
  const stored=state.hoursDraft;
  const selected=new Set((stored?.selected || []).filter(i=>Number.isInteger(i) && i>=0 && i<7));
  let draft=stored?.day?.slots?.length ? {...initial(),...structuredClone(stored.day)} : initial();
  let outcome=null;
  const panels=new Map(views.map(view=>[view,view.querySelector(".hours")]));
  const times=Array.from({length:96},(_,i)=>String(Math.floor(i/4)).padStart(2,"0")+":"+String(i%4*15).padStart(2,"0"));
  const options=(entries,value)=>entries.map(([id,label])=>'<option value="'+id+'"'+(id===value?" selected":"")+">"+label+"</option>").join("");
  const timeOptions=value=>options([...new Set([...times,value].filter(time=>/^\d{2}:\d{2}$/.test(time)))].sort().map(time=>[time,time]),value);
  const dateValue=value=>/^\d{4}-\d{2}-\d{2}$/.test(value || "")?value:"";

  function render(view) {
    const c=copy[view.lang], labels=c[1].split(" ");
    const isClosed=draft.status==="closed";
    const remaining=state.days.filter(day=>!day.status).length;
    const visibleDays=state.days.map((day,i)=>Boolean(day.status) &&
      (!state.discoveryPrefill || state.hoursEdited?.includes(i) ||
       JSON.stringify(day)!==JSON.stringify(state.discoveryPrefill.days?.[i])));
    panels.get(view).innerHTML=
      '<p>'+c[2]+'</p><div class="hours-picker" role="group" aria-label="'+c[2]+'">'+c[0].split(" ").map((name,i)=>
        '<button type="button" data-hour-action="toggle" data-index="'+i+'" aria-label="'+labels[i]+'" aria-pressed="'+selected.has(i)+'">'+name+'</button>').join("")+'</div>'+
      '<label class="hours-closed"><input type="checkbox" data-hour-field="closed"'+(isClosed?" checked":"")+'> '+c[3]+'</label>'+
      (isClosed?"":draft.slots.map(([start,end],i)=>'<div class="hours-slot"><label>'+c[4]+'<select data-hour-slot="'+i+'" data-time-index="0">'+
        timeOptions(start)+'</select></label><label>'+c[5]+'<select data-hour-slot="'+i+'" data-time-index="1">'+timeOptions(end)+'</select></label>'+
        (draft.slots.length>1?'<button type="button" data-hour-action="remove" data-index="'+i+'">'+c[7]+'</button>':"")+'</div>').join("")+
        '<button type="button" data-hour-action="add">'+c[6]+'</button>'+
        '<details class="hours-frequency"'+(draft.frequency!=="weekly"?" open":"")+'><summary>'+c[20]+'</summary><select aria-label="'+c[20]+'" data-hour-field="frequency">'+
        options([["weekly",c[15]],["fortnightly",c[16]],["monthly",c[17]]],draft.frequency)+'</select>'+
        (draft.frequency==="fortnightly"?'<label>'+c[18]+'<input type="date" data-hour-field="first" value="'+dateValue(draft.first)+'"></label>':"")+
        (draft.frequency==="monthly"?'<label>'+c[19]+'<select data-hour-field="ordinal">'+options([1,2,3,4,5].map(i=>[String(i),String(i)]),draft.ordinal)+'</select></label>':"")+'</details>')+
      '<button type="button" class="hours-save" data-hour-action="save">'+c[8]+'</button>'+
      '<p role="status" class="hours-result"'+(outcome!==null && outcome!==14?' data-hours-error="true"':'')+'>'+(outcome===null?"":c[outcome])+'</p>'+
      '<p class="hours-remaining"'+(visibleDays.some(Boolean)?'':' hidden')+'>'+c[9]+' : <strong>'+remaining+'</strong></p><ol class="hours-summary"'+(visibleDays.some(Boolean)?'':' hidden')+'>'+labels.map((name,i)=>
        '<li'+(visibleDays[i]?'':' hidden')+'><strong>'+name+'</strong><span></span><button type="button" data-hour-action="edit" data-index="'+i+'">'+c[10]+'</button></li>').join("")+'</ol>';
    panels.get(view).querySelectorAll(".hours-summary li").forEach((row,i)=>{
      row.querySelector("span").textContent=merchantHours.summary(state.days[i],view.lang);
      row.querySelector("button").setAttribute("aria-label",c[10]+" "+labels[i]);
    });
  }
  function refresh(view,selector) {
    views.forEach(render);
    afterSave();
    if (selector) panels.get(view).querySelector(selector)?.focus({preventScroll:true});
  }
  function persistDraft() {
    state.hoursDraft={selected:[...selected],day:structuredClone(draft)};
    if (!save()) outcome=21;
  }
  function saveGroup() {
    if (!selected.size) return 11;
    if (merchantHours.dayIssue(draft)) return 12;
    const next=state.days.slice();
    const first= draft.frequency==="fortnightly" && draft.status==="open" ? new Date(draft.first+"T00:00:00Z") : null;
    if (first && (!Number.isFinite(+first) || !selected.has((first.getUTCDay()+6)%7))) return 12;
    for (const i of selected) {
      const day={...draft,slots:draft.status==="open"?draft.slots.map(slot=>[...slot]):[]};
      if (first) {
        const date=new Date(+first);
        date.setUTCDate(date.getUTCDate()+(i-(first.getUTCDay()+6)%7+7)%7);
        day.first=date.toISOString().slice(0,10);
      }
      next[i]=day;
    }
    if ([...merchantHours.conflicts(next)].some(i=>selected.has(i))) return 13;
    const previous=state.days;
    const previousEdited=state.hoursEdited;
    const previousDraft=state.hoursDraft;
    state.days=next;
    state.hoursEdited=[...new Set([...(previousEdited || []),...selected])];
    delete state.hoursDraft;
    if (!save()) {
      state.days=previous;
      state.hoursEdited=previousEdited;
      state.hoursDraft=previousDraft;
      return 21;
    }
    selected.clear();
    draft=initial();
    return 14;
  }
  for (const [view,panel] of panels) {
    panel.addEventListener("change",event=>{
      const input=event.target;
      const field=input.dataset.hourField;
      if (input.dataset.hourSlot!==undefined) draft.slots[Number(input.dataset.hourSlot)][Number(input.dataset.timeIndex)]=input.value;
      else if (field==="closed") draft.status=input.checked?"closed":"open";
      else if (field) draft[field]=input.value;
      else return;
      outcome=null;
      persistDraft();
      if (field==="closed" || field==="frequency") refresh(view,'[data-hour-field="'+field+'"]');
      else {
        for (const other of views) if (other!==view) render(other);
        const notice=panel.querySelector(".hours-result");
        notice.textContent=outcome===21 ? copy[view.lang][21] : "";
        notice.toggleAttribute("data-hours-error",outcome===21);
      }
    });
    panel.addEventListener("click",event=>{
      const button=event.target.closest("[data-hour-action]");
      if (!button) return;
      const action=button.dataset.hourAction, i=Number(button.dataset.index);
      outcome=null;
      if (action==="toggle") {
        if (!selected.size && !state.hoursDraft && state.discoveryPrefill?.days?.[i]?.status) {
          draft={...initial(),...structuredClone(state.days[i])};
          if (!draft.slots.length) draft.slots=initial().slots;
        }
        selected.has(i)?selected.delete(i):selected.add(i);
      }
      if (action==="edit") {
        selected.clear();selected.add(i);
        const day=state.days[i];
        draft=day.status?{...initial(),...structuredClone(day)}:initial();
        if (!draft.slots.length) draft.slots=initial().slots;
      }
      if (action==="add") draft.slots.push(["14:00","18:00"]);
      if (action==="remove") draft.slots.splice(i,1);
      if (action==="save") outcome=saveGroup();
      else persistDraft();
      const picker='[data-hour-action="toggle"]';
      refresh(view,action==="edit"||action==="toggle"?picker+'[data-index="'+i+'"]':action==="save"&&outcome===14?picker:
        '[data-hour-action="'+(action==="remove"?"add":action)+'"]');
      if (action==="edit") panel.querySelector(".hours-picker").scrollIntoView({block:"nearest"});
    });
    render(view);
  }
};
