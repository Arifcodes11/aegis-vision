"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k,f){try{const v=JSON.parse(localStorage.getItem(k));return v??f}catch{return f}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{/* quota/private mode: demo keeps working in-memory */}}};
const clone=v=>JSON.parse(JSON.stringify(v));
const D=window.AEGIS_DATA;
/* Stored data is untrusted: validate shape, whitelist enums, cap sizes before use. */
const SEVERITIES=["Critical","High","Medium","Low"], STATUSES=["New","Acknowledged","Dispatched","Resolved"],
 RULE_TYPES=["Restricted zone","Crowd density","Unattended object","Camera health"], CAM_IDS=["CAM-01","CAM-02","CAM-03","CAM-04"];
const cleanStr=(v,max)=>String(v??"").trim().slice(0,max);
const oneOf=(v,list,fallback)=>list.includes(v)?v:fallback;
const cleanDate=v=>{const d=new Date(v);return isNaN(d)?new Date().toISOString():d.toISOString()};
const cleanZone=z=>(z&&typeof z==="object"&&cleanStr(z.name,60))?{id:cleanStr(z.id,32)||"ZN-"+Math.random().toString(36).slice(2,7),
 name:cleanStr(z.name,60),type:oneOf(z.type,RULE_TYPES,"Restricted zone"),camera:oneOf(z.camera,CAM_IDS,"CAM-01"),
 threshold:cleanStr(z.threshold,40)||"—",severity:oneOf(z.severity,SEVERITIES,"Medium"),enabled:z.enabled!==false,updated:cleanDate(z.updated)}:null;
const cleanIncident=i=>(i&&typeof i==="object"&&cleanStr(i.type,60))?{id:cleanStr(i.id,32)||"INC-"+Math.random().toString(36).slice(2,7),
 type:cleanStr(i.type,60),zone:cleanStr(i.zone,60),camera:oneOf(i.camera,CAM_IDS,"CAM-01"),
 severity:oneOf(i.severity,SEVERITIES,"Medium"),detail:cleanStr(i.detail,200),status:oneOf(i.status,STATUSES,"New"),
 simulated:true,created:cleanDate(i.created),resolvedAt:i.resolvedAt?cleanDate(i.resolvedAt):null}:null;
const cleanAudit=a=>(a&&typeof a==="object"&&cleanStr(a.action,200))?{id:cleanStr(a.id,40),action:cleanStr(a.action,200),at:cleanDate(a.at)}:null;
const cleanList=(v,fn,cap,seed)=>{const list=Array.isArray(v)?v.map(fn).filter(Boolean).slice(0,cap):[];return list.length?list:clone(seed)};
let zones=cleanList(store.get("aegis_zones",null),cleanZone,100,D.seedZones);
let incidents=cleanList(store.get("aegis_incidents",null),cleanIncident,200,D.seedIncidents);
let audit=cleanList(store.get("aegis_audit",null),cleanAudit,200,[]);
let cams=clone(D.cameras).map(c=>({...c,online:true,fps:24+Math.round(Math.random()*6),latency:38+Math.round(Math.random()*40)}));
let editingZone=null, blurOn=false;
const save=()=>{store.set("aegis_zones",zones);store.set("aegis_incidents",incidents);store.set("aegis_audit",audit)};
function toast(m){const t=$("#toast");t.textContent=m;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,3400)}
function log(action){audit.unshift({id:"AUD-"+Date.now(),action:cleanStr(action,200),at:new Date().toISOString()});audit=audit.slice(0,200);save();renderAudit()}
const fmtTime=iso=>{const d=new Date(iso);return isNaN(d)?"—":d.toLocaleString([],{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"})};
const sevRank={Critical:0,High:1,Medium:2,Low:3};

/* theme */
document.documentElement.dataset.theme=oneOf(store.get("aegis_theme","dark"),["dark","light"],"dark");
$("#themeToggle").onclick=()=>{const n=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=n;store.set("aegis_theme",n);toast(n==="dark"?"Dark theme on":"Light theme on")};

/* navigation */
function enter(){ $("#landing").hidden=true;$("#console").hidden=false;window.scrollTo({top:0});renderAll();log("Opened operations console") }
function exit(){ stopWebcam();$("#console").hidden=true;$("#landing").hidden=false;window.scrollTo({top:0}) }
$$("[data-enter]").forEach(b=>b.onclick=enter);
$("#exitConsole").onclick=exit;
$("#brandHome").onclick=e=>{e.preventDefault();exit()};
$("#sideNav").addEventListener("click",e=>{const b=e.target.closest("[data-view]");if(!b)return;
  $$("#sideNav button").forEach(x=>x.classList.toggle("active",x===b));
  $$("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==b.dataset.view);renderAll();});

/* cameras */
function camHTML(c){
  const density=Math.round(c.people/c.capacity*100);
  return `<article class="cam ${c.online?"":"cam-paused"}" data-cam="${esc(c.id)}">
   <div class="cam-scene scene-${Math.min(3,Math.max(0,Number(c.scene)||0))}">
     <div class="cam-figure" style="bottom:18%"><i></i><b></b></div>
     <div class="cam-figure f2" style="bottom:26%"><i></i><b></b></div>
     <div class="detect-box" style="bottom:34%;width:44px;height:56px"><span>PERSON · ANON</span></div>
     <div class="scanline"></div>
   </div>
   <div class="cam-top"><span>${esc(c.id)} · ${esc(c.name).toUpperCase()}</span><span class="rec">${c.online?"● REC":"■ OFFLINE"}</span></div>
   <div class="cam-meta"><span data-meta>${c.online?`${c.fps} FPS · ${c.latency}ms`:"NO SIGNAL"}</span><span>${c.people} PEOPLE · ${density}% DENSITY</span></div>
  </article>`;
}
function renderCams(){
  const html=cams.map(camHTML).join("");
  $("#heroCams").innerHTML=html;$("#overviewCams").innerHTML=html;$("#consoleCams").innerHTML=html;
  $("#statPeople").textContent=cams.reduce((a,c)=>a+(c.online?c.people:0),0);
  $("#healthBody").innerHTML=cams.map(c=>`<tr><td class="mono">${esc(c.id)}</td><td>${esc(c.zone)}</td>
    <td>${c.online?'<span class="risk-Low">● Online</span>':'<span class="risk-Critical">● Offline</span>'}</td>
    <td>${c.uptime}%</td><td>${c.online?c.fps:"—"}</td><td>${c.online?c.latency+"ms":"—"}</td><td>${c.online?c.people:0}</td>
    <td><button class="btn small-btn" data-toggle-cam="${esc(c.id)}">${c.online?"Pause feed":"Resume feed"}</button></td></tr>`).join("");
  renderHeatmap();
}
function renderHeatmap(){
  $("#heatmap").innerHTML=cams.map(c=>{const d=Math.round(c.people/c.capacity*100);
    const cls=d>=75?"hot":d>=50?"warm":d>=30?"mild":"cool";
    return `<div class="heat ${cls}"><strong>${esc(c.zone)}</strong><span class="heat-n">${c.online?c.people:0}</span><small>${c.online?d+"% of capacity":"offline"}</small></div>`}).join("");
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-toggle-cam]");if(!b)return;
  const c=cams.find(x=>x.id===b.dataset.toggleCam);c.online=!c.online;
  log(`${c.id} feed ${c.online?"resumed":"paused"} (demo)`);renderAll();toast(`${c.id} ${c.online?"back online":"paused"} (demo)`);});
setInterval(()=>{ if(document.hidden)return; $("#heroClock").textContent=new Date().toLocaleTimeString();
  cams.forEach(c=>{if(!c.online)return;c.fps=23+Math.round(Math.random()*7);c.latency=34+Math.round(Math.random()*46);
    c.people=Math.max(0,Math.min(c.capacity,c.people+Math.round(Math.random()*4-2)))});
  if(!$("#console").hidden||!$("#landing").hidden)renderCams();
},2600);

/* KPIs + incidents */
function incidentHTML(i){
  const next={New:["Acknowledge","Acknowledged"],Acknowledged:["Dispatch team (simulated)","Dispatched"],Dispatched:["Resolve","Resolved"]}[i.status];
  return `<article class="alert ${esc(i.severity.toLowerCase())} ${i.status==="Resolved"?"resolved":""}">
   <div><h4>${esc(i.type)} <span class="tag tag-red">SIMULATED</span> <span class="pill ${esc(i.status)}">${esc(i.status)}</span></h4>
   <p>${esc(i.detail)}</p><p class="mono">${esc(i.id)} · ${esc(i.camera)} · ${esc(i.zone)} · ${esc(i.severity)} · ${fmtTime(i.created)}${i.resolvedAt?" · resolved "+fmtTime(i.resolvedAt):""}</p></div>
   <div class="alert-actions">${next?`<button class="btn small-btn ${i.status==="New"?"btn-danger":"btn-primary"}" data-incident="${esc(i.id)}" data-next="${next[1]}">${next[0]}</button>`:""}${i.status!=="Resolved"?`<button class="btn small-btn" data-incident="${esc(i.id)}" data-next="Resolved">Resolve</button>`:""}</div></article>`;
}
function renderIncidents(){
  const open=incidents.filter(i=>i.status!=="Resolved").length;
  $("#incidentBadge").textContent=open;
  $("#overviewIncidents").innerHTML=incidents.slice(0,3).map(incidentHTML).join("")||'<p class="empty">No incidents yet.</p>';
  const f=$("#incidentFilter").value;
  const list=incidents.filter(i=>!f||i.status===f);
  $("#incidentList").innerHTML=list.map(incidentHTML).join("");
  $("#incidentEmpty").hidden=list.length>0;
  const online=cams.filter(c=>c.online).length, people=cams.reduce((a,c)=>a+(c.online?c.people:0),0);
  const avgUptime=(cams.reduce((a,c)=>a+c.uptime,0)/cams.length).toFixed(1);
  $("#kpis").innerHTML=`
   <div class="kpi cyan"><small>PEOPLE COUNTED (DEMO)</small><strong>${people}</strong><span class="muted">across ${online} online zones</span></div>
   <div class="kpi red"><small>OPEN INCIDENTS</small><strong>${open}</strong><span class="muted">simulated workflow</span></div>
   <div class="kpi green"><small>CAMERAS ONLINE</small><strong>${online}/${cams.length}</strong><span class="muted">avg uptime ${avgUptime}% (30d)</span></div>
   <div class="kpi amber"><small>ACTIVE RULES</small><strong>${zones.filter(z=>z.enabled).length}</strong><span class="muted">of ${zones.length} zones &amp; rules</span></div>`;
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-incident]");if(!b)return;
  const i=incidents.find(x=>x.id===b.dataset.incident);if(!i||!STATUSES.includes(b.dataset.next))return;
  i.status=b.dataset.next;if(i.status==="Resolved")i.resolvedAt=new Date().toISOString();
  save();log(`Incident ${i.id} → ${i.status}`);renderAll();toast(`${i.id} marked ${i.status}`);});
$("#incidentFilter").onchange=renderIncidents;

const SIMS={
 intrusion:{type:"Restricted-zone intrusion",severity:"Critical",detail:"Restricted-zone boundary crossed (simulated event)"},
 unattended:{type:"Unattended object",severity:"Medium",detail:"Object dwell exceeded threshold (simulated event)"},
 crowd:{type:"Crowd surge",severity:"High",detail:"Crowd density crossed rule threshold (simulated event)"},
 offline:{type:"Camera offline",severity:"High",detail:"Camera heartbeat lost (simulated event)"}};
function simulate(kind){
  const cam=cams[Math.floor(Math.random()*cams.length)], s=SIMS[kind]||SIMS.intrusion;
  if(kind==="offline")cam.online=false;
  if(kind==="crowd")cam.people=Math.min(cam.capacity,Math.round(cam.capacity*.9));
  const inc={id:"INC-"+Math.floor(7000+Math.random()*2999),type:s.type,zone:cam.zone,camera:cam.id,severity:s.severity,detail:s.detail,status:"New",simulated:true,created:new Date().toISOString(),resolvedAt:null};
  incidents.unshift(inc);incidents=incidents.slice(0,200);save();log(`Simulated event: ${s.type} at ${cam.id} (${cam.zone})`);renderAll();
  toast(`⚠ Simulated: ${s.type} — ${cam.zone} (${cam.id})`);
}
$("#runSimTop").onclick=()=>simulate($("#simType").value);
$("#runSim").onclick=()=>simulate($("#simType2").value);

/* zones CRUD */
function renderZones(){
  const q=$("#zoneSearch").value.toLowerCase(), t=$("#zoneType").value, sort=$("#zoneSort").value;
  let list=zones.filter(z=>(!t||z.type===t)&&(!q||(z.name+z.type+z.camera).toLowerCase().includes(q)));
  list.sort((a,b)=>sort==="name"?a.name.localeCompare(b.name):sort==="updated"?new Date(b.updated)-new Date(a.updated):sevRank[a.severity]-sevRank[b.severity]);
  $("#zoneBody").innerHTML=list.map(z=>`<tr><td><strong>${esc(z.name)}</strong><br><span class="mono muted">${esc(z.id)}</span></td><td>${esc(z.type)}</td><td class="mono">${esc(z.camera)}</td><td>${esc(z.threshold)}</td>
   <td class="risk-${esc(z.severity)}">${esc(z.severity)}</td>
   <td><button class="btn small-btn" data-zone-toggle="${esc(z.id)}" aria-pressed="${z.enabled}">${z.enabled?"● Enabled":"○ Disabled"}</button></td>
   <td class="row"><button class="btn small-btn" data-zone-edit="${esc(z.id)}">Edit</button><button class="btn small-btn" data-zone-del="${esc(z.id)}">Remove</button></td></tr>`).join("");
  $("#zoneEmpty").hidden=list.length>0;
}
["zoneSearch","zoneType","zoneSort"].forEach(id=>$("#"+id).addEventListener("input",renderZones));
function openZoneModal(z){editingZone=z?z.id:null;$("#zoneModalTitle").textContent=z?"Edit zone / rule":"Add zone / rule";
  const f=$("#zoneForm");f.reset();if(z){f.name.value=z.name;f.type.value=z.type;f.camera.value=z.camera;f.threshold.value=z.threshold;f.severity.value=z.severity}
  $("#zoneModal").hidden=false;f.name.focus()}
$("#zoneAdd").onclick=()=>openZoneModal(null);
$("#zoneCancel").onclick=()=>$("#zoneModal").hidden=true;
$("#zoneModal").addEventListener("click",e=>{if(e.target.id==="zoneModal")e.target.hidden=true});
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("#zoneModal").hidden=true});
$("#zoneForm").onsubmit=e=>{e.preventDefault();const f=e.target;
  const data={name:cleanStr(f.name.value,60),type:oneOf(f.type.value,RULE_TYPES,"Restricted zone"),
    camera:oneOf(f.camera.value,CAM_IDS,"CAM-01"),threshold:cleanStr(f.threshold.value,40),
    severity:oneOf(f.severity.value,SEVERITIES,"Medium"),updated:new Date().toISOString()};
  if(data.name.length<2||!data.threshold){toast("Zone name (2–60 chars) and threshold are required");return}
  if(editingZone){const z=zones.find(z=>z.id===editingZone);if(!z){toast("That rule no longer exists");return}
    Object.assign(z,data);log(`Zone/rule updated: ${data.name}`)}
  else{if(zones.length>=100){toast("Demo limit reached (100 rules) — remove one first");return}
    zones.unshift({id:"ZN-"+String(Date.now()).slice(-4),enabled:true,...data});log(`Zone/rule added: ${data.name}`)}
  save();$("#zoneModal").hidden=true;renderAll();toast("Zone / rule saved")};
document.addEventListener("click",e=>{
  const t=e.target.closest("[data-zone-toggle]"),ed=e.target.closest("[data-zone-edit]"),del=e.target.closest("[data-zone-del]");
  if(t){const z=zones.find(x=>x.id===t.dataset.zoneToggle);if(z){z.enabled=!z.enabled;save();log(`Rule ${z.name} ${z.enabled?"enabled":"disabled"}`);renderAll()}}
  if(ed){const z=zones.find(x=>x.id===ed.dataset.zoneEdit);if(z)openZoneModal(z)}
  if(del){const z=zones.find(x=>x.id===del.dataset.zoneDel);if(z){zones=zones.filter(x=>x.id!==del.dataset.zoneDel);save();log(`Zone/rule removed: ${z.name}`);renderAll();toast("Zone / rule removed")}}
});
$("#zoneReset").onclick=()=>{zones=clone(D.seedZones);incidents=clone(D.seedIncidents);cams.forEach(c=>c.online=true);save();log("Demo data reset");renderAll();toast("Demo data reset to seed")};

/* analytics */
function bars(el,rows,cls=""){const safeCls=oneOf(cls,["","red","amber"],"");
  const clean=rows.map(([k,v])=>[k,Math.max(0,Number(v)||0)]);const max=Math.max(1,...clean.map(r=>r[1]));
  el.innerHTML=clean.map(([k,v])=>`<div class="bar-row"><span>${esc(k)}</span><div class="bar-track"><div class="bar-fill ${safeCls}" style="width:${Math.round(v/max*100)}%"></div></div><strong>${v}</strong></div>`).join("")||'<p class="muted">No data yet.</p>'}
function renderAnalytics(){
  bars($("#chartZone"),cams.map(c=>[c.zone,c.online?c.people:0]));
  bars($("#chartHour"),D.crowdByHour.map((v,h)=>[String(h).padStart(2,"0")+":00",v]).filter((_,h)=>h%3===0));
  const types={};incidents.forEach(i=>types[i.type]=(types[i.type]||0)+1);
  bars($("#chartType"),Object.entries(types),"red");
  const st={};incidents.forEach(i=>st[i.status]=(st[i.status]||0)+1);
  bars($("#chartStatus"),Object.entries(st),"amber");
  const done=incidents.filter(i=>i.resolvedAt);
  const avg=done.length?Math.round(done.reduce((a,i)=>a+(new Date(i.resolvedAt)-new Date(i.created))/60000,0)/done.length):0;
  $("#responseStat").textContent=done.length?`Avg resolution time: ${avg} min across ${done.length} resolved incident(s)`:"No resolved incidents yet — resolve one to measure response time.";
}

/* audit + export */
function renderAudit(){
  $("#auditList").innerHTML=audit.map(a=>`<div class="audit-item"><span>${esc(a.action)}</span><time>${fmtTime(a.at)}</time></div>`).join("");
  $("#auditEmpty").hidden=audit.length>0;
}
$("#auditClear").onclick=()=>{audit=[];save();renderAudit();toast("Audit log cleared")};
function download(name,content,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type}));
  a.download=name;a.rel="noopener";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
const csvCell=v=>{let t=String(v??"");if(/^[=+\-@\t\r]/.test(t.trimStart()))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'};
$("#exportJson").onclick=()=>{download("aegis-vision-incident-report.json",JSON.stringify({product:"Aegis Vision",exportedAt:new Date().toISOString(),note:"Synthetic demo data; simulated incidents; no biometric identification.",cameras:cams,zones,incidents,audit},null,2),"application/json");log("Exported incident report (JSON)");toast("JSON report downloaded")};
$("#exportCsv").onclick=()=>{const rows=[["id","type","zone","camera","severity","status","simulated","created","resolvedAt"],...incidents.map(i=>[i.id,i.type,i.zone,i.camera,i.severity,i.status,i.simulated,i.created,i.resolvedAt||""])];
  download("aegis-vision-incidents.csv",rows.map(r=>r.map(csvCell).join(",")).join("\n"),"text/csv");log("Exported incidents (CSV)");toast("CSV downloaded")};

/* webcam + upload detection (detection only, on-device) */
let stream=null,detectTimer=null;
const detector=("FaceDetector" in window)?new window.FaceDetector({fastMode:true}):null;
function drawBoxes(canvas,boxes,srcW,srcH,label){
  const stage=canvas.parentElement;canvas.width=stage.clientWidth;canvas.height=stage.clientHeight;
  const ctx=canvas.getContext("2d");ctx.clearRect(0,0,canvas.width,canvas.height);
  const scale=Math.min(canvas.width/srcW,canvas.height/srcH),ox=(canvas.width-srcW*scale)/2,oy=(canvas.height-srcH*scale)/2;
  boxes.forEach(b=>{const x=ox+b.x*scale,y=oy+b.y*scale,w=b.width*scale,h=b.height*scale;
    if(blurOn){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.filter="blur(14px)";ctx.fillStyle="rgba(120,140,160,.92)";ctx.fillRect(x-8,y-8,w+16,h+16);ctx.restore()}
    ctx.strokeStyle="#22d3ee";ctx.lineWidth=2.5;ctx.strokeRect(x,y,w,h);
    ctx.fillStyle="#22d3ee";ctx.font="bold 11px ui-monospace,monospace";ctx.fillText(label,x,Math.max(12,y-6));});
}
async function detectOn(source,canvas,statusEl){
  if(!(source.videoWidth||source.naturalWidth))return null;
  if(!detector){statusEl.textContent="Status: FaceDetector API not available in this browser — use Simulated markers. No identity is inferred.";return null}
  try{const faces=await detector.detect(source);
    const boxes=faces.map(f=>f.boundingBox);
    drawBoxes(canvas,boxes,source.videoWidth||source.naturalWidth,source.videoHeight||source.naturalHeight,blurOn?"FACE · BLURRED":"FACE · ANON");
    statusEl.textContent=`Status: ${boxes.length} face(s) detected — count & boxes only, no identity, nothing stored.`;
    return boxes.length;
  }catch{statusEl.textContent="Status: detection unavailable for this frame — nothing stored or transmitted.";return null}
}
$("#blurToggle").onclick=()=>{blurOn=!blurOn;$("#blurToggle").textContent=`Privacy blur: ${blurOn?"ON":"OFF"}`;$("#blurToggle").setAttribute("aria-pressed",blurOn);toast(`Privacy blur ${blurOn?"on — detected faces pixelated":"off"}`)};
$("#webcamStart").onclick=async()=>{
  if(stream)return;$("#webcamStart").disabled=true;
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false});
    const v=$("#webcamVideo");v.srcObject=stream;await v.play();$("#webcamEmpty").hidden=true;
    $("#webcamStart").disabled=true;$("#webcamStop").disabled=false;
    $("#webcamStatus").textContent=detector?"Status: camera live — detecting on-device…":"Status: camera live. FaceDetector API unavailable here — use Simulated markers.";
    log("Webcam detection started (on-device)");
    clearInterval(detectTimer);detectTimer=setInterval(()=>{if(stream)detectOn(v,$("#webcamCanvas"),$("#webcamStatus"))},900);
  }catch{$("#webcamStart").disabled=false;$("#webcamStatus").textContent="Status: camera permission denied or unavailable. Simulated markers still work.";toast("Camera unavailable — try Simulated markers")}
};
function stopWebcam(){clearInterval(detectTimer);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
  const v=$("#webcamVideo");if(v)v.srcObject=null;$("#webcamEmpty").hidden=false;
  $("#webcamStart").disabled=false;$("#webcamStop").disabled=true;
  const c=$("#webcamCanvas");c.getContext("2d").clearRect(0,0,c.width,c.height);
  $("#webcamStatus").textContent="Status: camera stopped. No frames were stored."}
$("#webcamStop").onclick=()=>{stopWebcam();log("Webcam detection stopped")};
window.addEventListener("pagehide",stopWebcam);
$("#webcamSimulate").onclick=()=>{
  const boxes=[{x:120,y:70,width:110,height:130},{x:330,y:95,width:90,height:110}];
  drawBoxes($("#webcamCanvas"),boxes,560,320,blurOn?"SIMULATED · BLURRED":"SIMULATED MARKER");
  $("#webcamStatus").textContent="Status: 2 simulated markers shown (demo) — not real detection, no identity.";
  log("Simulated detection markers shown")};
let uploadURL=null;
const UPLOAD_TYPES=["image/png","image/jpeg","image/webp","image/gif"], MAX_UPLOAD=8*1024*1024;
function clearUpload(){const img=$("#uploadImg");img.hidden=true;img.removeAttribute("src");
  if(uploadURL){URL.revokeObjectURL(uploadURL);uploadURL=null}
  $("#uploadEmpty").hidden=false;$("#uploadClear").disabled=true;$("#uploadInput").value="";
  const c=$("#uploadCanvas");c.getContext("2d").clearRect(0,0,c.width,c.height)}
$("#uploadInput").onchange=e=>{const file=e.target.files[0];if(!file)return;
  if(!UPLOAD_TYPES.includes(file.type)){e.target.value="";$("#uploadStatus").textContent="Status: only PNG, JPEG, WebP or GIF images are accepted.";toast("Unsupported image type");return}
  if(file.size>MAX_UPLOAD){e.target.value="";$("#uploadStatus").textContent="Status: image too large — max 8 MB.";toast("Image too large (max 8 MB)");return}
  if(uploadURL)URL.revokeObjectURL(uploadURL);uploadURL=URL.createObjectURL(file);
  const img=$("#uploadImg");img.src=uploadURL;img.hidden=false;$("#uploadEmpty").hidden=true;$("#uploadClear").disabled=false;
  img.onerror=()=>{clearUpload();$("#uploadStatus").textContent="Status: that file could not be read as an image."};
  img.onload=async()=>{
    if(img.naturalWidth>8000||img.naturalHeight>8000||img.naturalWidth*img.naturalHeight>40000000){
      clearUpload();$("#uploadStatus").textContent="Status: image dimensions too large (max 8000×8000).";toast("Image dimensions too large");return}
    const n=await detectOn(img,$("#uploadCanvas"),$("#uploadStatus"));
    if(n===null){drawBoxes($("#uploadCanvas"),[{x:img.naturalWidth*.38,y:img.naturalHeight*.22,width:img.naturalWidth*.24,height:img.naturalHeight*.3}],img.naturalWidth,img.naturalHeight,"SIMULATED MARKER");
      $("#uploadStatus").textContent="Status: FaceDetector unavailable — simulated marker shown for workflow demo. No identity inferred."}
    log("Image analysed on-device (detection only)")}};
$("#uploadClear").onclick=()=>{clearUpload();$("#uploadStatus").textContent="Status: cleared. Image was never uploaded."};

function renderAll(){renderCams();renderIncidents();renderZones();renderAnalytics();renderAudit()}
save();renderAll();
