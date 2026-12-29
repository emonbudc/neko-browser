/* VWB Auto Fill v1.8.8 — dwavwb.gov.bd. Overlay সাবমিট বাটন owner ক্লিকেই btnSave চাপে।
   Mapping: owner-এর saved page (VWB.zip, 2026-12-25) থেকে exact id/name/value.
   Label দিয়ে খোঁজা সম্পূর্ণ বাদ — য়/ড় Unicode variant-এ label match ভাঙত। */
(() => {
if (window.__vwbVersion === "1.9.1" && document.getElementById("vwb-overlay")) { window.__vwbShowOverlay && window.__vwbShowOverlay(); return; }
window.__vwbVersion = "1.9.1";
document.getElementById("vwb-overlay")?.remove();
document.getElementById("vwb-list-copy")?.remove();
document.getElementById("vwb-pdf-download")?.remove();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => (s || "").replace(/\s+/g, " ").trim();
const bn2en = s => (s || "").replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d));
const digits = s => bn2en(String(s || "")).replace(/\D/g, "");
const $id = id => document.getElementById(id);
/* বালুয়া ২৯ গ্রাম→ওয়ার্ড: Repdoc BDRIS Tools correction.php (2026-12-25) */
const WARDS = {"বাগবাড়ী": "1", "কুশারঘোপ": "1", "চক সৈয়দপুর": "1", "জনার্দনপুর": "1", "মোকন্দপুর": "1", "রাখালগাছী": "1", "দীঘিরপাড়া": "2", "দাউদপুর": "2", "আগাবরগাছা": "2", "কর্ণীপাড়া": "2", "পুরকায়েত": "2", "গবারপাড়া": "3", "ছোট বালুয়া": "3", "উত্তর আটকরিয়া": "4", "ঝিনারপাড়া": "4", "দক্ষিণ আটকরিয়া": "5", "বামুনিয়া": "5", "উত্তর দিঘলকান্দি": "6", "বালুয়াপাড়া": "6", "হাড়িয়াকান্দি": "6", "পাতিলাকুড়া": "7", "রশিদপুর": "7", "রশিনাবাড়ী": "7", "ধর্মকুল": "8", "পুগলিয়া": "8", "মহিষাবাড়ী": "8", "নগরপাড়া": "9", "বড় বালুয়া": "9", "সমজাতাইড়": "9", "কর্নিপাড়া": "2", "কর্ণিপাড়া": "2", "উত্তর আটকড়িয়া": "4", "দক্ষিণ আটকড়িয়া": "5", "দক্ষিন আটকড়িয়া": "5", "দক্ষিন আটকরিয়া": "5", "গবার পাড়া": "3", "গবারপাড়া": "3", "ছোটবালুয়া": "3", "বড়বালুয়া": "9", "বামুনিয়া": "5", "ধর্মকূল": "8"};
const normVillage=s=>(s||"").trim().replace(/\s+/g,"").replace(/ড়/g,"র").replace(/য়/g,"য").replace(/ণ/g,"ন").replace(/ী/g,"ি").replace(/ূ/g,"ু");
const WARDS_NORM={}; Object.entries(WARDS).forEach(([k,v])=>WARDS_NORM[normVillage(k)]=v);
const wardForVillage=v=>WARDS[(v||"").trim()]||WARDS_NORM[normVillage(v)]||"";

function fire(el){ ["input","change","blur"].forEach(t=>el.dispatchEvent(new Event(t,{bubbles:true}))); }
function setVal(id, value){
  const el=$id(id); if(!el||value===undefined||value===null||value==="") return false;
  const proto = el.tagName==="TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto,"value")?.set;
  setter ? setter.call(el,String(value)) : (el.value=String(value));
  fire(el);
  return el.value===String(value);
}
function setSelect(id, value){
  const el=$id(id); if(!el||el.tagName!=="SELECT") return false;
  if(![...el.options].some(o=>o.value===String(value))) return false;
  el.value=String(value); fire(el);
  return el.value===String(value);
}
async function waitSelect(id, value, ms=6000){
  const t0=Date.now();
  while(Date.now()-t0<ms){ if(setSelect(id,value)) return true; await sleep(100); }
  return false;
}
function setRadio(name, value){
  const el=document.querySelector(`input[type=radio][name="${name}"][value="${value}"]`);
  if(!el) return false;
  if(!el.checked) el.click();
  fire(el);
  return el.checked;
}
function tick(id){
  const el=$id(id); if(!el) return false;
  if(!el.checked) el.click();
  fire(el);
  return el.checked;
}

/* বেসিক ডিফল্ট — exact id/name/value (saved page থেকে যাচাই করা) */
async function fillDefaults(report){
  const ok=(name,cond)=>{ (cond?report.ok:report.miss).push(name); };
  ok("ধর্ম=ইসলাম", setSelect("ddReligion","1"));
  ok("স্বামী", setRadio("guardianType","1"));
  /* বর্তমান ঠিকানা বিভাগ/জেলা/উপজেলা/ইউনিয়ন hidden preset: 50/10/1095/109510 */
  ok("পোস্ট অফিস", setVal("tbPresentPostalCode","বালুয়াহাট-৫৮২৬"));
  ok("সরকারি সুবিধা=না", setRadio("isAnyGovsubsidy","0"));
  ok("বৈবাহিক=বিবাহিত", setSelect("ddMaritalStatus","1"));
  ok("স্থায়ী আয়=হ্যাঁ", setRadio("permanentIncome","1"));
  ok("পরিবার=৪", setSelect("ddFamilymember","4"));
  ok("পেশা=দিনমজুর", setSelect("ddFamilyOccuption","3"));
  ok("শৌচাগার=আছে", setRadio("hasToilet","1"));
  ok("গ্রামে বিদ্যুৎ=আছে", setRadio("hasElectricityInVill","1"));
  ok("বাড়িতে বিদ্যুৎ=আছে", setRadio("hasElectricity","1"));
  ok("পাখা=আছে", setRadio("hasFan","1"));
  ok("টিউবওয়েল=আছে", setRadio("hasTubewell","1"));
  ok("দেয়াল=টিন", setSelect("ddHomeWallType","5"));
  ok("জমি=৫ শতকের নিচে", setSelect("ddLandSize","1"));
  ok("কিশোরী=নাই", setRadio("childGoToSchool","0"));
  ok("অবিবাহিত মেয়ে=নাই", setRadio("hasUnmarriedGirl","0"));
  ok("প্রতিবন্ধী=নাই", setRadio("hasAbnormalChild","0"));
  ok("এসিড=নাই", setRadio("hasAcidSurvivor","0"));
  ok("প্রবাসী=না", setRadio("isMigrantWoman","0"));
  /* পেমেন্ট: 2=মোবাইল ব্যাংকিং, onchange provider list load করে */
  ok("পেমেন্ট=মোবাইল ব্যাংকিং", setSelect("ddApplicantPaymentType","2"));
  ok("অঙ্গীকার", tick("guarantee"));
  ok("সম্মতি", tick("agreement"));
  return report;
}

function toast(text){
  const el=document.createElement("div");
  el.textContent=text;
  el.style.cssText="position:fixed;right:12px;bottom:12px;z-index:2147483647;max-width:calc(100vw - 24px);box-sizing:border-box;background:rgba(15,23,42,.72);backdrop-filter:blur(16px) saturate(160%);-webkit-backdrop-filter:blur(16px) saturate(160%);border:1px solid rgba(255,255,255,.35);color:#fff;padding:10px 16px;border-radius:16px;font:600 13px 'Anek Bangla','Noto Sans Bengali',sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.28)";
  (document.body||document.documentElement).appendChild(el); setTimeout(()=>el.remove(),12000);
}
const isFormPage = () => !!$id("formApplicant") && !!$id("tbIdentificationNumber");

let defaultsDone=false;
async function runDefaults(force){
  if(defaultsDone && !force) return "আগেই অটোফিল হয়েছে";
  if(!isFormPage()) return "ফর্ম পাইনি এই পেজে";
  if(!force && ($id("tbIdentificationNumber").value || $id("tbApplicantNameBan").value)){
    return "আগে থেকে তথ্য আছে";
  }
  defaultsDone=true;
  const report={ok:[],miss:[]};
  await fillDefaults(report);
  const msg="অটোফিল: "+report.ok.length+" ঘর"+(report.miss.length?" | বাকি: "+report.miss.join(", "):"");
  return msg;
}
let defaultsPromise=null;
function autoFillOnLoad(){
  return new Promise(resolve=>{
    let started=false;
    const tryStart=()=>{
      if(started) return true;
      if(!isFormPage()) return false;
      started=true; observer.disconnect(); clearInterval(timer);
      showOverlay();
      runDefaults(false).then(()=>resolve());
      return true;
    };
    const observer=new MutationObserver(()=>tryStart());
    observer.observe(document.documentElement,{childList:true,subtree:true});
    const timer=setInterval(tryStart,100);
    tryStart();
    setTimeout(()=>{observer.disconnect();clearInterval(timer);resolve();},30000);
  });
}
defaultsPromise=autoFillOnLoad().catch(()=>{});
/* overlay dwavwb পেজে সাথে সাথে; applicant-list পেজে overlay নয় (owner নির্দেশ v1.8.8)
   — তালিকায় শুধু ডায়ালগের ডাউনলোড আইকন থাকবে, ভাসমান বাটনও নয় */
const isApplicantList=()=>/applicant-list/.test(location.pathname);
function ensureOverlay(){
  try{
    if(isApplicantList()){
      document.getElementById("vwb-overlay")?.remove();
      document.getElementById("vwb-list-copy")?.remove();
      showBulkBar();
    }else if(!document.getElementById("vwb-overlay")) showOverlay();
    ensurePrintDownloadButton();
  }catch(e){}
}
window.__vwbShowOverlay=ensureOverlay;
ensureOverlay();
setInterval(ensureOverlay,1000);

async function fillManual(report,d){
  const ok=(name,cond)=>{ (cond?report.ok:report.miss).push(name); };
  /* Relay familyMembers (random 2/4/5/6) overrides fixed default 4. */
  const familyMembers=digits(d.familyMembers);
  if(["2","4","5","6"].includes(familyMembers)) ok("পরিবার="+familyMembers, setSelect("ddFamilymember",familyMembers));
  if(d.nameBn) ok("নাম (বাংলা)", setVal("tbApplicantNameBan",d.nameBn));
  if(d.father) ok("পিতার নাম", setVal("tbFatherName",d.father));
  if(d.mother) ok("মাতার নাম", setVal("tbMotherName",d.mother));
  const rel=String(d.relationType||d.guardianType||d.relation||"").trim();
  const isGuardian=/অভিভাবক|guardian|^2$/i.test(rel);
  const guardianName=d.guardian||d.husband||"";
  if(rel||guardianName) ok(isGuardian?"অভিভাবক":"স্বামী", setRadio("guardianType",isGuardian?"2":"1"));
  if(guardianName) ok(isGuardian?"অভিভাবকের নাম":"স্বামীর নাম", setVal("tbParentsName",guardianName));
  if(d.mobile) ok("মোবাইল", setVal("tbMobileNumber",digits(d.mobile)));
  const ward=digits(d.ward)||wardForVillage(d.village);
  if(ward) ok("ওয়ার্ড", setSelect("ddWardPresent",ward));
  if(d.village){
    ok("গ্রাম", setVal("tbVillagePresent",d.village));
    ok("বাড়ির ঠিকানা", setVal("tbPresentAddress",d.village));
  }
  setVal("tbPresentPostalCode","বালুয়াহাট-৫৮২৬");
  /* স্থায়ী ঠিকানা: sameAsPresent click (copyPresentAddress) তারপর যাচাই, না হলে সরাসরি */
  const same=$id("sameAsPresent");
  if(same){ if(same.checked) same.click(); await sleep(80); same.click(); await sleep(120); }
  if(!$id("tbVillage")?.value){
    setSelect("ddDivision","50"); setSelect("ddDistrict","10");
    setSelect("ddUpazila","1095"); setSelect("ddUnion","109510");
    if(ward) setSelect("ddWard",ward);
    if(d.village){ setVal("tbVillage",d.village); setVal("tbPermanentAddress",d.village); }
    setVal("tbPermanentPostalCode","বালুয়াহাট-৫৮২৬");
  }
  ok("স্থায়ী ঠিকানা", !!$id("tbVillage")?.value);
  /* পেমেন্ট provider: বিকাশ=1, রকেট=2, নগদ=30 (applicant-mfs-validation.js) */
  setSelect("ddApplicantPaymentType","2");
  const providerId=/নগদ|nagad/i.test(d.provider||"")?"30":"1";
  ok("মোবাইল ব্যাংকিং প্রদানকারী", await waitSelect("ddApplicantMbp",providerId));
  const acct=digits(d.paymentNumber||d.accountNumber||d.mobile);
  if(acct) ok("হিসাব নং", setVal("accountNo",acct));
  /* হিসাবের নাম readonly, English নাম থেকে auto — তবু নিশ্চিত করো */
  if(d.nameEn && $id("applicantAccountName") && !$id("applicantAccountName").value)
    setVal("applicantAccountName",d.nameEn);
}

async function fillAll(d, verify){
  const report={ok:[],miss:[]};
  if(defaultsPromise) await defaultsPromise;
  let nid=digits(d.nid); const dob=(d.dob||"").slice(0,10);
  if(nid.length===13 && /^\d{4}/.test(dob)) nid=dob.slice(0,4)+nid;
  if(nid) (setVal("tbIdentificationNumber",nid)?report.ok:report.miss).push("NID");
  if(dob) (setVal("tbDob",dob)?report.ok:report.miss).push("জন্মতারিখ");
  if(d.nameEn) (setVal("tbApplicantNameEng",d.nameEn)?report.ok:report.miss).push("নাম (ইংরেজী)");

  let verifyMsg="";
  if(verify){
    const btn=$id("btnGetNid");
    if(btn){ btn.click(); verifyMsg="যাচাই বাটনে ক্লিক হয়েছে। ";
      for(let i=0;i<80;i++){ await sleep(100);
        if(/মিলেছে|ইতিমধ্যে আবেদন|দুঃখিত/.test(norm(document.body?.textContent))) break; } }
    else verifyMsg="যাচাই বাটন পাইনি — হাতে ক্লিক করুন। ";
    /* যাচাইয়ে ফর্ম খালি হলে আবার বসাও */
    if(nid && !$id("tbIdentificationNumber").value) setVal("tbIdentificationNumber",nid);
    if(dob && !$id("tbDob").value) setVal("tbDob",dob);
    if(d.nameEn && !$id("tbApplicantNameEng").value) setVal("tbApplicantNameEng",d.nameEn);
    await fillDefaults(report);
  }
  await fillManual(report,d);
  if(d.tickDeclarations!==false){ tick("guarantee"); tick("agreement"); }

  const miss=[...new Set(report.miss)];
  return verifyMsg+"পূরণ শেষ: "+report.ok.length+" ঘর বসেছে।"+
    (miss.length?"\nহাতে দেখুন: "+miss.join(", "):"\nসব ঘর বসেছে।")+
    "\nসব ঠিক থাকলে overlay-র সাবমিট বাটন চাপুন।";
}

/* ---- আবেদন কপি সেভ (standalone HTML) ---- */
const NIKOSH_FACE="@font-face{font-family:'Nikosh';src:local('Nikosh'),url('https://vwb.repdoc.xyz/nikosh.php') format('truetype');font-display:swap}";
let nikoshPromise=null;
function ensureNikosh(){if(!nikoshPromise){nikoshPromise=(async()=>{try{if(!document.getElementById("vwb-nikosh-face")){const st=document.createElement("style");st.id="vwb-nikosh-face";st.textContent="@font-face{font-family:'Nikosh';src:local('Nikosh'),url('"+chrome.runtime.getURL("fonts/Nikosh.ttf")+"') format('truetype');font-display:swap}";document.head.appendChild(st);}await Promise.race([Promise.all([document.fonts.load("16px Nikosh","বাংলা"),document.fonts.load("700 16px Nikosh","বাংলা")]),sleep(3000)]);}catch(e){}})();}return nikoshPromise;}
const COPY_FIT_CSS="@font-face{font-family:'Nikosh';src:local('Nikosh'),url('https://vwb.repdoc.xyz/nikosh.php') format('truetype');font-display:swap}body,body *:not(.fa):not(.fas):not(.far):not(.fab):not([class*='fa-']){font-family:'Nikosh','Noto Sans Bengali','Anek Bangla',sans-serif!important}*{-webkit-print-color-adjust:economy!important;print-color-adjust:economy!important}@page{size:210mm 297mm;margin:8mm}body{font-size:11px!important;line-height:1.3!important}body *{box-sizing:border-box}h1,h2,h3,h4,h5,h6,.title1,.vwb-main-title{font-size:19px!important;font-weight:700!important;line-height:1.2!important;margin:4px 0 2px!important;padding:1px 0!important;text-align:center!important}h3.title1{font-size:20px!important;text-align:center!important;color:#666!important;opacity:.9!important;background:transparent!important}.form-group{margin:0 0 2px!important}label,.col-form-label{font-size:11px!important;line-height:1.28!important;padding:1px 4px!important;margin:0!important}.row{margin:0!important}[class*=col-]{padding-left:4px!important;padding-right:4px!important}.p-3{padding:4px!important}.my-2{margin-top:2px!important;margin-bottom:2px!important}table{width:100%!important;margin:0!important}td,th{font-size:11px!important;line-height:1.28!important;padding:1px 4px!important}img{max-height:95px!important;width:auto!important;max-width:100%!important}.vwb-created-by{text-align:right!important;font-weight:700!important;font-size:12px!important;margin-top:14px!important;color:#111!important;clear:both}@media print{html,body{margin:0!important;padding:0!important}button,.no-print{display:none!important}*{color:#111!important;background:transparent!important}h3.title1{color:#666!important;opacity:.9!important}}";
const CREATED_BY_HTML='<div class="vwb-created-by" style="text-align:right;font-weight:700;font-size:12px;margin-top:14px;color:#111">Created by : Md Abdullah Al Emon</div>';
function collectCSS(){let css="",links="";for(const sh of document.styleSheets){try{for(const r of sh.cssRules)css+=r.cssText+"\n";}catch(e){if(sh.href)links+=`<link rel="stylesheet" href="${sh.href}">\n`;}}return{css,links};}
async function inlineImages(root){await Promise.all([...root.querySelectorAll("img")].map(async img=>{try{const src=img.getAttribute("src");if(!src||src.startsWith("data:"))return;const res=await fetch(new URL(src,location.href).href,{credentials:"include"});if(!res.ok)return;const blob=await res.blob();const data=await new Promise(ok=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=()=>ok(null);fr.readAsDataURL(blob);});if(data)img.setAttribute("src",data);}catch(e){}}));}
function download(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
function tagMainTitle(root){
  root.querySelectorAll("*").forEach(el=>{
    if(!el.children.length&&norm(el.textContent)==="ভিডব্লিউবি") el.classList.add("vwb-main-title");
  });
}
async function saveHTML(scope,isFull){
  const clone=scope.cloneNode(true);clone.querySelectorAll("script,button,.no-print,#vwb-overlay").forEach(e=>e.remove());tagMainTitle(clone);
  await inlineImages(clone);const{css,links}=collectCSS();
  const name=(norm(scope.textContent).match(/নাম[:\s]*([^\n]{2,40})/)||[])[1]||"";
  const file="vwb-copy"+(name?"-"+norm(name).replace(/[\\/:*?"<>|\s]+/g,"_").slice(0,40):"")+"-"+new Date().toISOString().slice(0,10)+".html";
  const html="<!DOCTYPE html>\n<html lang=\"bn\"><head><meta charset=\"utf-8\"><title>VWB আবেদন কপি</title>\n"+links+
    "<style>body{font-family:'Nikosh','Noto Sans Bengali',sans-serif;background:#fff;margin:16px;color:#111}table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 8px}@media print{body{margin:0}}\n"+css+COPY_FIT_CSS+"</style></head><body>\n"+
    (isFull?clone.innerHTML:clone.outerHTML)+"\n"+CREATED_BY_HTML+"\n</body></html>";
  download(new Blob([html],{type:"text/html;charset=utf-8"}),file);
  return "কপি সেভ হয়েছে: "+file+"\nঅফলাইনে খুলবে; Ctrl+P দিয়ে PDF করা যাবে।";
}
async function copySave(d){
  const pageText=norm(document.body.textContent);
  const isCopy=/ভিডব্লিউবি চক্রে অন্তর্ভুক্তির আবেদন/.test(pageText)&&!document.querySelector(".dataTables_wrapper");
  if(isCopy) return saveHTML(document.body,true);
  const dialog=[...document.querySelectorAll(".modal.show,.modal.in,[role=dialog],.swal2-popup,.modal-dialog")]
    .find(x=>x.offsetParent!==null&&norm(x.textContent).length>200);
  if(dialog) return saveHTML(dialog,false);
  const query=d.nameBn||d.nid||""; if(!query) return "তালিকায় খুঁজতে popup-এ নাম বা NID দিন, অথবা কপি/ডায়ালগ খুলে আবার চাপুন।";
  const qd=digits(query);
  const findRow=()=>[...document.querySelectorAll("table tbody tr")].find(r=>{const t=norm(r.textContent);return (qd.length>=10&&digits(t).includes(qd.slice(-10)))||(query.length>=3&&t.includes(query));});
  let row=findRow();
  if(!row){const box=document.querySelector(".dataTables_filter input,input[type=search]");
    if(box){box.value=qd.length>=10?qd:query;box.dispatchEvent(new Event("input",{bubbles:true}));box.dispatchEvent(new Event("keyup",{bubbles:true}));for(let i=0;i<30&&!row;i++){await sleep(100);row=findRow();}}}
  if(!row) return "এই পেজে আবেদনকারী মিলল না। তালিকার সার্চে নাম/NID লিখে সারি এনে আবার চাপুন।";
  row.scrollIntoView({block:"center"});row.style.outline="3px solid #1a7f37";
  const btn=[...row.querySelectorAll("a,button")].find(a=>/view|দেখুন|তথ্য|বিস্তারিত/i.test(norm(a.textContent)+" "+(a.title||""))||a.querySelector("i.fa-eye,.fa-eye,svg"));
  if(!btn) return "সারি পেয়েছি (সবুজ দাগ), view বাটন চিনতে পারিনি — চোখ আইকনে ক্লিক করে আবার চাপুন।";
  btn.click();for(let i=0;i<30;i++){await sleep(100);if(document.querySelector('.modal.show,.modal.in,[role=dialog]'))break;}
  const dlg=[...document.querySelectorAll(".modal.show,.modal.in,[role=dialog],.modal-dialog")]
    .find(x=>x.offsetParent!==null&&norm(x.textContent).length>200);
  if(dlg) return saveHTML(dlg,false);
  return "ডায়ালগ নিশ্চিত হতে পারিনি — ডায়ালগ দেখা গেলে আবার “কপি সেভ” চাপুন।";
}

/* ---- Floating glass overlay: draggable, reload, white fill / green submit ---- */
let relayData = {};
function makeDraggable(box, handle){
  let sx=0, sy=0, ox=0, oy=0, dragging=false;
  handle.style.cursor="grab"; handle.style.touchAction="none";
  handle.addEventListener("pointerdown",e=>{
    if(e.target.closest("button,input")) return;
    dragging=true; sx=e.clientX; sy=e.clientY;
    const r=box.getBoundingClientRect(); ox=r.left; oy=r.top;
    box.style.left=ox+"px"; box.style.top=oy+"px"; box.style.transform="none";
    handle.setPointerCapture(e.pointerId); handle.style.cursor="grabbing";
  });
  handle.addEventListener("pointermove",e=>{
    if(!dragging) return;
    const r=box.getBoundingClientRect();
    const x=Math.min(Math.max(0,ox+e.clientX-sx),innerWidth-r.width);
    const y=Math.min(Math.max(0,oy+e.clientY-sy),innerHeight-r.height);
    box.style.left=x+"px"; box.style.top=y+"px";
  });
  const stop=()=>{dragging=false;handle.style.cursor="grab";};
  handle.addEventListener("pointerup",stop);
  handle.addEventListener("pointercancel",stop);
  handle.addEventListener("dblclick",e=>{
    if(e.target.closest("button,input")) return;
    box.style.left="50%"; box.style.top="12px"; box.style.transform="translateX(-50%)";
  });
}
const GLASS="background:rgba(15,23,42,.66);backdrop-filter:blur(20px) saturate(170%);-webkit-backdrop-filter:blur(20px) saturate(170%);border:1px solid rgba(255,255,255,.38);box-shadow:0 12px 36px rgba(2,6,23,.38),inset 0 1px 0 rgba(255,255,255,.35)";
/* v1.9.1: ডেটা লোড হলে সব তথ্য overlay-র নিচে প্যানেলে (owner নির্দেশ)।
   পরিচিত ফিল্ডে বাংলা লেবেল, বাকি ফিল্ড যেমন আছে; token/গোপন কী দেখানো হয় না। */
const DATA_LABELS=[["nameBn","নাম (বাংলা)"],["nameEn","নাম (ইংরেজী)"],["nid","NID"],["dob","জন্মতারিখ"],["father","পিতার নাম"],["mother","মাতার নাম"],["husband","স্বামীর নাম"],["guardian","অভিভাবকের নাম"],["relationType","সম্পর্ক"],["guardianType","সম্পর্ক"],["relation","সম্পর্ক"],["mobile","মোবাইল"],["village","গ্রাম"],["ward","ওয়ার্ড"],["provider","প্রদানকারী"],["paymentNumber","হিসাব নং"],["accountNumber","হিসাব নং"],["paymentAccount","হিসাব নং"],["familyMembers","পরিবারের সদস্য"],["tickDeclarations","অঙ্গীকার টিক"]];
function showDataPanel(box,d){
  const panel=box&&box.querySelector("#vwb-data");
  if(!panel) return;
  panel.textContent="";
  if(!d||typeof d!=="object"){ panel.style.display="none"; return; }
  const seen=new Set(), rows=[];
  const push=(k,label)=>{
    if(seen.has(k)) return; seen.add(k);
    const v=d[k];
    if(v===undefined||v===null||v==="") return;
    rows.push([label, typeof v==="boolean"?(v?"হ্যাঁ":"না"):typeof v==="object"?JSON.stringify(v):String(v)]);
  };
  DATA_LABELS.forEach(([k,l])=>push(k,l));
  Object.keys(d).forEach(k=>{ if(!/token|password|secret|cookie|otp/i.test(k)) push(k,k); });
  if(!rows.length){ panel.style.display="none"; return; }
  const head=document.createElement("div");
  head.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px";
  const title=document.createElement("span");
  title.textContent="লোড হওয়া তথ্য ("+rows.length+")";
  title.style.cssText="font-weight:700;font-size:12.5px";
  const toggle=document.createElement("button");
  toggle.type="button"; toggle.textContent="লুকাও";
  toggle.style.cssText="flex:none;border:0;border-radius:99px;padding:3px 10px;background:rgba(255,255,255,.18);color:#fff;font:600 11.5px 'Anek Bangla',sans-serif;cursor:pointer";
  head.append(title,toggle);
  const body=document.createElement("div");
  rows.forEach(([label,value])=>{
    const row=document.createElement("div");
    const b=document.createElement("b");
    b.textContent=label+": ";
    b.style.cssText="font-weight:600;opacity:.78";
    row.append(b,document.createTextNode(value));
    body.appendChild(row);
  });
  toggle.onclick=()=>{
    const hidden=body.style.display==="none";
    body.style.display=hidden?"":"none";
    toggle.textContent=hidden?"লুকাও":"দেখাও";
  };
  panel.append(head,body);
  panel.style.display="block";
}
function showOverlay(){
  if(/applicant-list/.test(location.pathname)) return;
  if(document.getElementById("vwb-overlay")) return;
  const box=document.createElement("div");
  box.id="vwb-overlay"; box.className="no-print";
  /* v1.9.1 মোবাইল ফিক্স: আগের 99px radius + বড় কন্ট্রোল মোবাইলে ৩ সারিতে ভেঙে
     বিশাল গোল হয়ে যেত। এখন compact এক সারি (≤320px-এও আঁটে), radius 20px,
     খালি status সারি লুকানো, লম্বা status-এ max-height+scroll। */
  box.style.cssText="position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:2147483647;color:#fff;padding:8px;border-radius:20px;font:600 14px 'Anek Bangla','Noto Sans Bengali',sans-serif;display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center;width:max-content;max-width:min(420px,calc(100vw - 16px));box-sizing:border-box;"+GLASS;
  box.innerHTML=`
    <style>#vwb-overlay #vwb-status:empty{display:none}</style>
    <button id="vwb-reload" title="রিলোড" aria-label="রিলোড" style="flex:none;width:36px;height:36px;padding:0;border:0;border-radius:99px;background:rgba(255,255,255,.16);color:#fff;cursor:pointer;display:grid;place-items:center">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>
    </button>
    <input id="vwb-code" inputmode="numeric" maxlength="3" placeholder="কোড" aria-label="রিলে কোড" style="flex:none;width:64px;height:36px;padding:4px 6px;box-sizing:border-box;border:2px solid rgba(255,255,255,.9);border-radius:99px;background:#fff;color:#0b2a5b;font:800 17px 'Anek Bangla',sans-serif;text-align:center;letter-spacing:2px;outline:none">
    <button id="vwb-go" style="flex:none;height:36px;padding:0 12px;border:0;border-radius:99px;background:#fff;color:#0b2a5b;font:700 14px 'Anek Bangla',sans-serif;white-space:nowrap;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.2)">পূরণ + যাচাই</button>
    <button id="vwb-submit" style="flex:none;height:36px;padding:0 12px;border:0;border-radius:99px;background:#16a34a;color:#fff;font:700 14px 'Anek Bangla',sans-serif;white-space:nowrap;cursor:pointer;box-shadow:0 2px 10px rgba(22,163,74,.45)">সাবমিট</button>
    <span id="vwb-status" style="flex:1 1 100%;text-align:center;font-size:12px;font-weight:400;white-space:pre-wrap;max-height:32vh;overflow:auto"></span>
    <div id="vwb-data" style="display:none;flex:1 1 100%;box-sizing:border-box;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:8px 10px;font-size:12.5px;font-weight:400;line-height:1.55;text-align:left;word-break:break-word;max-height:45vh;overflow:auto"></div>`;
  (document.body||document.documentElement).appendChild(box);
  makeDraggable(box,box);
  const input=box.querySelector("#vwb-code"), btn=box.querySelector("#vwb-go"), submitBtn=box.querySelector("#vwb-submit"), st=box.querySelector("#vwb-status");
  box.querySelector("#vwb-reload").onclick=()=>location.reload();
  input.addEventListener("input",()=>{input.value=input.value.replace(/[০-৯]/g,d=>"০১২৩৪৫৬৭৮৯".indexOf(d)).replace(/\D/g,"").slice(0,3);});
  async function go(){
    const code=input.value;
    if(!/^[1-9]\d\d$/.test(code)){st.textContent="৩ ডিজিটের কোড দিন।";input.focus();return;}
    btn.disabled=true; st.textContent="তথ্য আনছি…"; showDataPanel(box,null);
    try{
      const j=await chrome.runtime.sendMessage({type:"VWB_RELAY_GET",code});
      if(!j||!j.ok){st.textContent=j&&j.error==="rate_limited"?"বেশি চেষ্টা হয়েছে, ১ মিনিট পর আবার।":"কোড পাওয়া যায়নি — মেয়াদ শেষ বা আগেই ব্যবহার হয়েছে।";return;}
      const d=j.data||{};
      relayToken=j.status_token||""; relayData=d; submittedSent=false; watchSubmitted();
      showDataPanel(box,d);
      if(!d.paymentNumber&&(d.accountNumber||d.paymentAccount))d.paymentNumber=d.accountNumber||d.paymentAccount;
      st.textContent=(d.nameBn||"")+" — পূরণ + যাচাই…";
      const result=await fillAll(d,true);
      st.textContent=result;
      const pageText=norm(document.body?.textContent);
      if(/ইতিমধ্যে আবেদন/.test(pageText)) sendStatus("verify_failed","এই চক্রে আগেই আবেদন করা হয়েছে");
      else if(/জাতীয় পরিচয়পত্রের তথ্য মিলেছে|তথ্য মিলেছে/.test(pageText)) sendStatus("verify_ok");
      else sendStatus("taken");
      input.value="";
    }catch(e){st.textContent="হলো না: "+e.message;}
    finally{btn.disabled=false;}
  }
  btn.onclick=go;
  submitBtn.onclick=()=>submitForm(st,submitBtn,btn);
  input.addEventListener("keydown",e=>{if(e.key==="Enter")go();});
}
function submitForm(st,submitBtn,btn){
  const save=$id("btnSave");
  if(!save){if(st)st.textContent="সাবমিট বাটন পাইনি এই পেজে।";return "সাবমিট বাটন পাইনি।";}
  if(!$id("tbIdentificationNumber")?.value){if(st)st.textContent="আগে পূরণ + যাচাই করুন — NID ঘর খালি।";return "আগে পূরণ + যাচাই করুন।";}
  if(submitBtn)submitBtn.disabled=true; if(btn)btn.disabled=true;
  if(st)st.textContent="সাবমিট হচ্ছে…";
  watchSubmitted();
  save.click();
  setTimeout(()=>{if(submitBtn)submitBtn.disabled=false;if(btn)btn.disabled=false;},8000);
  return "সাবমিট হচ্ছে…";
}

/* ---- তালিকা পেজ: কপি PDF ডাউনলোড (এক পেজ A4, v4 পদ্ধতি) + ড্যাশবোর্ডে জমা ---- */
async function buildCopyHtml(scope,isFull){
  const clone=scope.cloneNode(true);
  clone.querySelectorAll("script,button,.no-print,#vwb-overlay,#vwb-list-copy,#vwb-bulk").forEach(e=>e.remove());tagMainTitle(clone);
  await inlineImages(clone);const{css,links}=collectCSS();
  return "<!DOCTYPE html>\n<html lang=\"bn\"><head><meta charset=\"utf-8\"><title>VWB আবেদন কপি</title>\n"+links+
    "<style>body{font-family:'Nikosh','Noto Sans Bengali',sans-serif;background:#fff;margin:16px;color:#111}table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 8px}@media print{body{margin:0}}\n"+css+COPY_FIT_CSS+"</style></head><body>\n"+
    (isFull?clone.innerHTML:clone.outerHTML)+"\n"+CREATED_BY_HTML+"\n</body></html>";
}
function copyScope(){
  const details=document.querySelector("#errorMessageModal.show #dvInformationDetails")
    ||document.querySelector(".modal.show #dvInformationDetails,#dvInformationDetails");
  if(details&&norm(details.textContent).length>100) return details;
  const dialog=[...document.querySelectorAll(".modal.show,.modal.in,[role=dialog],.modal-dialog")]
    .find(x=>x.offsetParent!==null&&norm(x.textContent).length>200);
  if(dialog) return dialog;
  const pageText=norm(document.body?.textContent);
  if(/ভিডব্লিউবি চক্রে অন্তর্ভুক্তির আবেদন/.test(pageText)&&!document.querySelector(".dataTables_wrapper")) return document.body;
  return null;
}
function applicantName(scope){
  const label=[...scope.querySelectorAll("label")].find(l=>norm(l.textContent).includes("আবেদনকারীর নাম (বাংলা)"));
  const fromLabel=label?.parentElement?.querySelectorAll("label")[1]?.textContent.trim();
  if(fromLabel) return norm(fromLabel);
  return norm((norm(scope.textContent).match(/নাম[:\s]*([^\n]{2,40})/)||[])[1]||"");
}
function fitCSS(S){
  return S+"{font-size:11px!important;line-height:1.3!important;color:#111}"
  +S+","+S+" *:not(.fa):not(.fas):not(.far):not(.fab):not([class*='fa-']){font-family:'Nikosh','Noto Sans Bengali','Anek Bangla',sans-serif!important}"
  +S+" *{box-sizing:border-box}"
  +S+" h1,"+S+" h2,"+S+" h3,"+S+" h4,"+S+" h5,"+S+" h6,"+S+" .title1,"+S+" .vwb-main-title{font-size:19px!important;font-weight:700!important;line-height:1.2!important;margin:4px 0 2px!important;padding:1px 0!important;text-align:center!important}"
  +S+" h3.title1{font-size:20px!important;text-align:center!important;color:#666!important;opacity:.9!important;background:transparent!important}"
  +S+" .form-group{margin:0 0 2px!important}"
  +S+" label,"+S+" .col-form-label{font-size:11px!important;line-height:1.28!important;padding:1px 4px!important;margin:0!important}"
  +S+" .row{margin:0!important}"
  +S+" [class*=col-]{padding-left:4px!important;padding-right:4px!important}"
  +S+" .p-3{padding:4px!important}"
  +S+" .my-2{margin-top:2px!important;margin-bottom:2px!important}"
  +S+" table{width:100%!important;margin:0!important}"
  +S+" td,"+S+" th{font-size:11px!important;line-height:1.28!important;padding:1px 4px!important}"
  +S+" img{max-height:95px!important;width:auto!important;max-width:100%!important}"
  +S+" button,"+S+" .no-print{display:none!important}";
}
/* v4-এর A4 শিট: 794x1123px, কমপ্যাক্ট লেআউট + স্কেল-ফিটে পুরো কপি এক পেজে।
   Extension-এ CDN লাইব্রেরি (html2canvas/jsPDF) চলবে না (MV3/CSP), তাই
   SVG foreignObject -> canvas -> নিজস্ব PDF রাইটার; প্রিন্ট ডায়লগ নেই। */
/* PDF রেন্ডারার: SVG foreignObject -> canvas Chrome-এ canvas taint করে,
   toBlob SecurityError দেয় — v1.8.3-এ তাই PDF ব্যর্থ হয়ে HTML fallback নামত।
   এখন কপির তথ্য সরাসরি canvas-এ আঁকা হয় (শিরোনাম/ঘর/টেবিল/ছবি),
   এক পেজ A4-তে স্কেল-ফিট; বাইরের লাইব্রেরি/প্রিন্ট ডায়লগ নেই। */
function extractCopyBlocks(scope){
  const blocks=[]; let labels=[];
  const flush=()=>{ for(let i=0;i<labels.length;i+=2)
      blocks.push(labels[i+1]!==undefined?{t:"pair",a:labels[i],b:labels[i+1]}:{t:"text",a:labels[i]});
    labels=[]; };
  scope.querySelectorAll("h1,h2,h3,h4,h5,h6,label,table,p,li,img").forEach(el=>{
    if(el.closest("table")&&el.tagName!=="TABLE") return;
    if(el.closest("h1,h2,h3,h4,h5,h6")&&!/^H[1-6]$/.test(el.tagName)) return;
    if(el.tagName==="IMG"){ if(!blocks.some(b=>b.t==="img")){flush();blocks.push({t:"img",src:el.getAttribute("src")||""});} return; }
    if(el.tagName==="TABLE"){ flush();
      const rows=[...el.querySelectorAll("tr")].map(tr=>[...tr.querySelectorAll("th,td")].map(c=>norm(c.textContent))).filter(r=>r.some(Boolean));
      if(rows.length) blocks.push({t:"table",rows}); return; }
    const text=norm(el.textContent); if(!text) return;
    if(/^H[1-6]$/.test(el.tagName)){ flush(); blocks.push({t:/ভিডব্লিউবি চক্রে/.test(text)?"title":"section",a:text}); }
    else if(el.tagName==="LABEL") labels.push(text);
    else { flush(); blocks.push({t:"text",a:text}); }
  });
  flush();
  return blocks;
}
function wrapLines(ctx,text,maxW){
  const words=String(text).split(/\s+/).filter(Boolean); const lines=[]; let line="";
  for(const w of words){ const t=line?line+" "+w:w;
    if(ctx.measureText(t).width<=maxW||!line) line=t; else {lines.push(line);line=w;} }
  if(line) lines.push(line);
  return lines.length?lines:[""];
}
async function copyToA4Canvas(scope){
  const clone=scope.cloneNode(true);
  clone.querySelectorAll("script,button,.fa-print,.no-print,#vwb-overlay,#vwb-list-copy,#vwb-bulk,#vwb-pdf-download").forEach(e=>e.remove());
  await inlineImages(clone);
  const blocks=extractCopyBlocks(clone);
  if(!blocks.length) throw new Error("কপির তথ্য পাওয়া যায়নি");
  /* ছবি শুধু data-URI হলে আঁকা হবে — cross-origin ছবি canvas taint করবে */
  let photo=null;
  const imgBlock=blocks.find(b=>b.t==="img");
  if(imgBlock&&/^data:/.test(imgBlock.src)){
    photo=await new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=imgBlock.src;});
  }
  const W=1240,H=1754,M=47 /* 8mm লক (1240×8/210) */,CW=W-M*2;
  const canvas=document.createElement("canvas"); canvas.width=W; canvas.height=H;
  const ctx=canvas.getContext("2d");
  await ensureNikosh();
  const FONT="'Nikosh','Noto Sans Bengali','Anek Bangla',sans-serif";
  /* দুই পাস: আগে মাপ, বেশি লম্বা হলে স্কেল কমিয়ে এক পেজে ফিট */
  function layout(scale,draw){
    let y=M; const S=n=>Math.round(n*scale);
    ctx.textBaseline="top";
    const text=(str,x,yy,maxW,size,bold,color,align)=>{
      ctx.font=(bold?"700 ":"400 ")+S(size)+"px "+FONT; ctx.fillStyle=color||"#111";
      const lines=wrapLines(ctx,str,maxW); const lh=S(size)*1.35;
      if(draw) lines.forEach((ln,i)=>{ ctx.textAlign=align||"left";
        ctx.fillText(ln,align==="center"?x+maxW/2:align==="right"?x+maxW:x,yy+i*lh); });
      return lines.length*lh;
    };
    /* জোড়া ঘর দুই কলামে প্যাক করা হয় */
    let pairBuf=[];
    const flushPairs=()=>{
      for(let i=0;i<pairBuf.length;i+=2){
        const row=pairBuf.slice(i,i+2); const colW=row.length>1?CW/2:CW;
        let rh=0;
        row.forEach((pr,j)=>{
          const x=M+j*colW, lw=colW*0.42, vw=colW-lw-8;
          const h1=text(pr.a,x,y,lw,21,true,"#333");
          const h2=text(pr.b,x+lw+8,y,vw,21,false,"#111");
          rh=Math.max(rh,h1,h2);
        });
        if(draw){ ctx.strokeStyle="#e2e2e2"; ctx.lineWidth=1;
          ctx.beginPath(); ctx.moveTo(M,y+rh+S(4)); ctx.lineTo(M+CW,y+rh+S(4)); ctx.stroke(); }
        y+=rh+S(9);
      }
      pairBuf=[];
    };
    for(const b of blocks){
      if(b.t==="pair"){ pairBuf.push(b); continue; }
      flushPairs();
      if(b.t==="title"){ if(draw) ctx.globalAlpha=0.9;
        const h=text(b.a,M,y,CW,38,true,"#666","center")+S(18);
        if(draw){ text(b.a,M,y+S(9),CW,38,true,"#666","center"); ctx.globalAlpha=1; }
        y+=h+S(10); }
      else if(b.t==="section"){ y+=S(8);
        const h=text(b.a,M,y,CW,34,true,"#0b2a5b","center");
        if(draw){ ctx.strokeStyle="#0b2a5b"; ctx.lineWidth=2;
          ctx.beginPath(); ctx.moveTo(M,y+h+S(3)); ctx.lineTo(M+CW,y+h+S(3)); ctx.stroke(); }
        y+=h+S(12); }
      else if(b.t==="img"){ if(photo&&draw){ const pw=S(190),ph=pw*photo.height/Math.max(1,photo.width);
          ctx.drawImage(photo,M+CW-pw,y,pw,Math.min(ph,S(240))); }
        if(photo) y+=Math.min(S(190)*photo.height/Math.max(1,photo.width),S(240))+S(8); }
      else if(b.t==="table"){
        const cols=Math.max(...b.rows.map(r=>r.length));
        const weights=Array.from({length:cols},(_,c)=>Math.min(40,Math.max(6,...b.rows.map(r=>(r[c]||"").length))));
        const tot=weights.reduce((a,c)=>a+c,0); const widths=weights.map(w=>CW*w/tot);
        for(const r of b.rows){ let rh=0; const cells=[];
          r.forEach((c,j)=>{ ctx.font="400 "+S(20)+"px "+FONT;
            const lines=wrapLines(ctx,c,widths[j]-S(14)); cells.push(lines);
            rh=Math.max(rh,lines.length*S(20)*1.35); });
          rh+=S(10); let x=M;
          cells.forEach((lines,j)=>{ if(draw){ ctx.strokeStyle="#bbb"; ctx.lineWidth=1;
              ctx.strokeRect(x,y,widths[j],rh); ctx.font="400 "+S(20)+"px "+FONT; ctx.fillStyle="#111"; ctx.textAlign="left";
              lines.forEach((ln,i)=>ctx.fillText(ln,x+S(7),y+S(5)+i*S(20)*1.35)); }
            x+=widths[j]; });
          y+=rh; }
        y+=S(10); }
      else if(b.t==="text"){ y+=text(b.a,M,y,CW,21,false,"#111")+S(8); }
    }
    flushPairs();
    y+=S(14);
    y+=text("Created by : Md Abdullah Al Emon",M,y,CW,22,true,"#111","right");
    return y;
  }
  let scale=1; const avail=H-M*2;
  for(let i=0;i<6;i++){ const h=layout(scale,false)-M;
    if(h<=avail) break; scale*=avail/h; }
  ctx.fillStyle="#ffffff"; ctx.fillRect(0,0,W,H);
  layout(scale,true);
  return canvas;
}
function jpegPdfBlob(canvas){
  return new Promise((resolve,reject)=>{
    canvas.toBlob(async b=>{
      if(!b){reject(new Error("PDF ছবি বানানো গেল না"));return;}
      try{
        const jpg=new Uint8Array(await b.arrayBuffer());
        const enc=new TextEncoder();
        const parts=[]; let len=0; const offsets=[];
        const push=u8=>{parts.push(u8);len+=u8.length;};
        const pushText=t=>push(enc.encode(t));
        pushText("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
        const obj=(n,body)=>{offsets[n]=len;pushText(n+" 0 obj\n"+body+"\nendobj\n");};
        obj(1,"<< /Type /Catalog /Pages 2 0 R >>");
        obj(2,"<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
        obj(3,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>");
        offsets[4]=len;
        pushText("4 0 obj\n<< /Type /XObject /Subtype /Image /Width "+canvas.width+" /Height "+canvas.height
          +" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+jpg.length+" >>\nstream\n");
        push(jpg); pushText("\nendstream\nendobj\n");
        const content="q 595.28 0 0 841.89 0 0 cm /Im0 Do Q";
        obj(5,"<< /Length "+content.length+" >>\nstream\n"+content+"\nendstream");
        const xrefAt=len;
        let xref="xref\n0 6\n0000000000 65535 f \n";
        for(let i=1;i<=5;i++) xref+=String(offsets[i]).padStart(10,"0")+" 00000 n \n";
        pushText(xref+"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n"+xrefAt+"\n%%EOF");
        resolve(new Blob(parts,{type:"application/pdf"}));
      }catch(e){reject(e);}
    },"image/jpeg",0.92);
  });
}
/* প্রিন্ট বাটনের পেজ হুবহু PDF (v1.8.7): হাতে-আঁকা লেআউট নয়।
   #dvInformationDetails clone করে পেজের নিজের CSS-এই print-isolate করা হয়,
   তারপর background chrome.debugger Page.printToPDF দিয়ে ব্রাউজারের নিজের
   প্রিন্ট রেন্ডারারেই PDF বানায় — Ctrl+P-র হুবহু ফল, ডায়ালগ ছাড়া।
   পুরো লেআউট uniform scale-এ এক পেজ A4-তে ফিট (অনুপাত/সাজ একই থাকে)। */
async function printExactPdfBlob(scope){
  const src=(scope.id==="dvInformationDetails")?scope
    :(scope.querySelector&&scope.querySelector("#dvInformationDetails"))||scope;
  const clone=src.cloneNode(true);
  clone.querySelectorAll("script,button,.fa-print,.no-print,#vwb-overlay,#vwb-list-copy,#vwb-bulk,#vwb-pdf-download").forEach(e=>e.remove());
  tagMainTitle(clone);
  clone.removeAttribute("id");
  const root=document.createElement("div"); root.id="vwb-print-root";
  /* লক করা প্রিন্ট সেটিং (v1.8.10, owner নির্দেশ): A4 210×297mm, মার্জিন
     চারদিকে 8mm, scale ফিক্সড 0.68 — কনটেন্টের উচ্চতা অনুযায়ী আর বদলায় না।
     scale 0.68-এ print layout প্রস্থ ~1078px (194mm÷0.68), নমুনা কপি মেপে
     এক পেজে ফিট যাচাই করা। আসল লক background-এও আছে (msg.scale উপেক্ষা)। */
  root.style.cssText="position:fixed;left:-10000px;top:0;width:1078px;background:#fff;visibility:hidden;z-index:-1";
  const createdBy=document.createElement("div");
  createdBy.className="vwb-created-by";
  createdBy.textContent="Created by : Md Abdullah Al Emon";
  createdBy.style.cssText="text-align:right;font-weight:700;font-size:15px;margin-top:18px;color:#111;clear:both";
  clone.appendChild(createdBy);
  root.appendChild(clone);
  const style=document.createElement("style"); style.id="vwb-print-style";
  style.textContent="#vwb-print-root,#vwb-print-root *:not(.fa):not(.fas):not(.far):not(.fab):not([class*='fa-']){font-family:'Nikosh','Noto Sans Bengali','Anek Bangla',sans-serif!important}"
    +"#vwb-print-root h1,#vwb-print-root h2,#vwb-print-root h3,#vwb-print-root h4,#vwb-print-root h5,#vwb-print-root h6,#vwb-print-root .title1,#vwb-print-root .vwb-main-title{font-size:28px!important;font-weight:700!important;line-height:1.2!important;margin:10px 0 4px!important;padding:2px 0!important;text-align:center!important}"
    +"#vwb-print-root h3.title1{font-size:25px!important;color:#666!important;opacity:.9!important;background:transparent!important}"
    +"@page{size:210mm 297mm;margin:8mm}"
    +"@media print{html,body{margin:0!important;padding:0!important;background:#fff!important}"
    +"body>*:not(#vwb-print-root){display:none!important}"
    +"#vwb-print-root{position:static!important;left:auto!important;width:100%!important;visibility:visible!important}"
    +"html,body,#vwb-print-root,#vwb-print-root *,#vwb-print-root *::before,#vwb-print-root *::after"
    +"{-webkit-print-color-adjust:economy!important;print-color-adjust:economy!important}"
    +"#vwb-print-root *{color:#111!important;background:transparent!important}"
    +"#vwb-print-root h3.title1{color:#666!important;opacity:.9!important}}";
  document.head.appendChild(style);
  document.body.appendChild(root);
  /* ব্যাকগ্রাউন্ড গ্রাফিক্স ছাড়া PDF (v1.8.7, owner সংশোধন): কোনো inline রং-জমানো নয়,
     printBackground:false + print-color-adjust:economy — শিরোনাম/বারের রঙিন ভরাট আসবে না। */
  try{
    await Promise.all([...root.querySelectorAll("img")].map(img=>img.complete?Promise.resolve()
      :new Promise(ok=>{img.onload=img.onerror=()=>ok();setTimeout(ok,3000);})));
    await ensureNikosh();
    await sleep(60);
    /* scale লক: ডায়নামিক হিসাব বাদ, সব কপিতে একই ফিক্সড 0.68 */
    const r=await chrome.runtime.sendMessage({type:"VWB_PRINT_PDF",scale:0.68});
    if(!r||!r.ok||!r.data) throw new Error((r&&r.message)||"প্রিন্ট PDF হলো না");
    const bin=atob(r.data); const bytes=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++) bytes[i]=bin.charCodeAt(i);
    if(String.fromCharCode(...bytes.subarray(0,4))!=="%PDF") throw new Error("PDF ডেটা ঠিক নেই");
    return new Blob([bytes],{type:"application/pdf"});
  }finally{ root.remove(); style.remove(); }
}
async function downloadCopyPdf(scope){
  const name=applicantName(scope);
  const base="VWB-কপি"+(name?"-"+name.replace(/[\\/:*?"<>|]/g,""):"")+"-"+new Date().toISOString().slice(0,10);
  try{
    download(await printExactPdfBlob(scope),base+".pdf");
    return {file:base+".pdf",exact:true};
  }catch(e){
    /* debugger attach ব্যর্থ হলে (যেমন DevTools খোলা) আগের canvas পদ্ধতি fallback */
    const canvas=await copyToA4Canvas(scope);
    download(await jpegPdfBlob(canvas),base+".pdf");
    return {file:base+".pdf",exact:false,reason:e.message};
  }
}
/* তথ্য ডায়ালগে প্রিন্ট বাটনের জায়গায় PDF ডাউনলোড আইকন (v1.8.7, owner নির্দেশ):
   প্রিন্ট আইকন <a class="fa fa-print fa-3x" onclick="PrintElem()"> সরিয়ে ঠিক
   ওই জায়গায় একই মাপের ডাউনলোড আইকন বসে; ক্লিকে sendCopyFromPage() (এক পেজ PDF
   ডাউনলোড + ড্যাশবোর্ডে কপি জমা)। ডায়ালগ AJAX-এ প্রতিবার নতুন করে আসে,
   তাই ensureOverlay-র ১ সেকেন্ড watcher-এই প্রতিবার খুঁজে বসানো হয়। */
function ensurePrintDownloadButton(){
  document.querySelectorAll("a.fa-print, .fa-print").forEach(icon=>{
    const parent=icon.parentElement; if(!parent) return;
    if(parent.querySelector("#vwb-pdf-download")) return;
    const b=document.createElement("a");
    b.id="vwb-pdf-download"; b.href="#"; b.className="fa fa-download fa-3x no-print";
    b.title="কপি PDF ডাউনলোড"; b.setAttribute("aria-label","কপি PDF ডাউনলোড");
    b.style.cssText="color:#1a7f37;cursor:pointer;text-decoration:none;vertical-align:middle";
    b.addEventListener("click",async ev=>{
      ev.preventDefault(); ev.stopPropagation();
      if(b.dataset.busy) return; b.dataset.busy="1";
      const old=b.className; b.className="fa fa-spinner fa-spin fa-3x no-print";
      try{ b.title=await sendCopyFromPage(); }catch(e){ b.title="হলো না: "+e.message; }
      b.className=old; delete b.dataset.busy;
    });
    icon.insertAdjacentElement("afterend",b);
    icon.style.display="none"; /* প্রিন্ট বাটন বাদ — ডাউনলোড আইকনই ওর জায়গায় */
  });
}
function showListCopyButton(){
  if(document.getElementById("vwb-list-copy")) return;
  const b=document.createElement("button");
  b.id="vwb-list-copy"; b.className="no-print"; b.textContent="কপি PDF ডাউনলোড";
  b.style.cssText="position:fixed;top:76px;left:50%;transform:translateX(-50%);z-index:2147483647;color:#fff;padding:10px 20px;border-radius:99px;font:700 14px 'Anek Bangla','Noto Sans Bengali',sans-serif;cursor:pointer;"+GLASS;
  (document.body||document.documentElement).appendChild(b);
  makeDraggable(b,b);
  b.onclick=async()=>{
    b.disabled=true; b.textContent="PDF বানাচ্ছি…";
    b.textContent=await sendCopyFromPage();
    setTimeout(()=>{b.disabled=false;b.textContent="কপি PDF ডাউনলোড";},6000);
  };
}
async function sendCopyFromPage(){
    const scope=copyScope();
    if(!scope) return "আগে সারির চোখ আইকনে তথ্য ডায়ালগ খুলুন";
    const name=applicantName(scope);
    let pdfMsg="";
    try{
      const res=await downloadCopyPdf(scope);
      pdfMsg=res.exact?"PDF ডাউনলোড হয়েছে (প্রিন্ট পেজের হুবহু, এক পেজ)"
        :"PDF ডাউনলোড হয়েছে (fallback লেআউট: "+res.reason+")";
    }catch(e){
      /* PDF ব্যর্থ হলে v4-এর মতোই HTML fallback — খুলে Ctrl+P দিলে এক পেজ */
      try{
        const html=await buildCopyHtml(scope,scope===document.body);
        download(new Blob([html],{type:"text/html;charset=utf-8"}),
          "VWB-কপি"+(name?"-"+name.replace(/[\\/:*?"<>|]/g,""):"")+"-"+new Date().toISOString().slice(0,10)+".html");
        pdfMsg="PDF হলো না ("+e.message+"), HTML ডাউনলোড হয়েছে";
      }catch(e2){ return "হলো না: "+e.message; }
    }
    /* ড্যাশবোর্ডে ২ বছরের কপি জমা আগের মতোই চলবে (টোকেন/নাম মিললে) */
    try{
      const html=await buildCopyHtml(scope,scope===document.body);
      const r=await chrome.runtime.sendMessage({type:"VWB_LIST_COPY",nameBn:name,mobile:"",html});
      if(r&&r.ok) return pdfMsg+" + কপি জমা হয়েছে";
    }catch(e){}
    return pdfMsg;
}


/* ---- সব কপি এক ক্লিকে (v1.9.0, owner নির্দেশ): তালিকার প্রতিটি সারির চোখ
   আইকন একে একে খুলে PDF ডাউনলোড + ড্যাশবোর্ডে কপি জমা, পেজ বদলে
   পরের পেজেও চলবে। অগ্রগতি সংখ্যা + থামাও বাটনসহ। ---- */
const bulk={running:false,stop:false,done:0,failed:0,total:0};
function bulkTotal(){
  const info=norm($id("tableApplicant_info")?.textContent);
  const m=info.match(/of\s+([\d,]+)\s+entries/i)||info.match(/মোট\s*([\d,০-৯]+)/);
  return m?parseInt(bn2en(m[1]).replace(/,/g,""),10)||0:0;
}
function bulkRows(){
  return [...document.querySelectorAll('#tableApplicant tbody a[onclick*="viewApplicantInfo"]')]
    .map(a=>({a,id:(a.getAttribute("onclick").match(/\d+/)||[])[0]||""}))
    .filter(r=>r.id);
}
function bulkUi(){
  const bar=$id("vwb-bulk"); if(!bar) return;
  const btn=bar.querySelector("#vwb-bulk-go"), st=bar.querySelector("#vwb-bulk-status"),
        stop=bar.querySelector("#vwb-bulk-stop");
  if(btn){ btn.disabled=bulk.running; btn.textContent=bulk.running?"ডাউনলোড হচ্ছে…":"সব কপি ডাউনলোড"; }
  if(stop) stop.style.display=bulk.running?"":"none";
  if(st) st.textContent=bulk.running||bulk.done||bulk.failed
    ? bulk.done+"/"+(bulk.total||"?")+(bulk.failed?" • ব্যর্থ "+bulk.failed:"") : "";
}
function showBulkBar(){
  if(!isApplicantList()||document.getElementById("vwb-bulk")) return;
  const bar=document.createElement("div");
  bar.id="vwb-bulk"; bar.className="no-print";
  bar.style.cssText="position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:2147483647;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;padding:8px 10px;border-radius:20px;width:max-content;max-width:calc(100vw - 16px);box-sizing:border-box;color:#fff;font:600 14px 'Anek Bangla','Noto Sans Bengali',sans-serif;background:rgba(15,23,42,.66);backdrop-filter:blur(20px) saturate(170%);-webkit-backdrop-filter:blur(20px) saturate(170%);border:1px solid rgba(255,255,255,.38);box-shadow:0 12px 36px rgba(2,6,23,.38),inset 0 1px 0 rgba(255,255,255,.35)";
  bar.innerHTML='<span id="vwb-bulk-status"></span>'
    +'<button id="vwb-bulk-stop" style="display:none;border:0;border-radius:99px;padding:8px 16px;background:rgba(255,255,255,.92);color:#0b2a5b;font:700 14px inherit;cursor:pointer">থামাও</button>'
    +'<button id="vwb-bulk-go" style="border:0;border-radius:99px;padding:8px 18px;background:#1a7f37;color:#fff;font:700 14px inherit;cursor:pointer">সব কপি ডাউনলোড</button>';
  (document.body||document.documentElement).appendChild(bar);
  bar.querySelector("#vwb-bulk-go").onclick=()=>runBulkDownload();
  bar.querySelector("#vwb-bulk-stop").onclick=()=>{bulk.stop=true;};
  bulkUi();
}
async function waitModalCopy(prevSig,ms=10000){
  const t0=Date.now();
  while(Date.now()-t0<ms){
    const d=document.querySelector("#errorMessageModal.show #dvInformationDetails")
      ||document.querySelector(".modal.show #dvInformationDetails");
    if(d&&norm(d.textContent).length>100){
      const sig=norm(d.textContent).slice(0,300);
      if(sig!==prevSig) return d;
    }
    await sleep(200);
  }
  return null;
}
function closeModal(){
  const modal=document.querySelector("#errorMessageModal.show,.modal.show");
  const x=modal?.querySelector('[data-dismiss="modal"],.close,button.close');
  if(x) x.click();
}
async function runBulkDownload(){
  if(bulk.running) return;
  bulk.running=true; bulk.stop=false; bulk.done=0; bulk.failed=0;
  bulk.total=bulkTotal(); bulkUi();
  const seen=new Set();
  try{
    while(!bulk.stop){
      const rows=bulkRows().filter(r=>!seen.has(r.id));
      if(!rows.length){
        const next=$id("tableApplicant_next");
        if(!next||next.classList.contains("disabled")) break;
        const firstBefore=bulkRows()[0]?.id;
        next.click();
        const t0=Date.now();
        while(Date.now()-t0<6000&&bulkRows()[0]?.id===firstBefore) await sleep(200);
        if(bulkRows()[0]?.id===firstBefore) break;
        continue;
      }
      for(const row of rows){
        if(bulk.stop) break;
        seen.add(row.id);
        const prev=norm(document.querySelector("#dvInformationDetails")?.textContent).slice(0,300);
        row.a.click();
        const scope=await waitModalCopy(prev);
        if(!scope){ bulk.failed++; }
        else{
          const msg=await sendCopyFromPage();
          if(/ডাউনলোড হয়েছে/.test(msg)) bulk.done++; else bulk.failed++;
        }
        bulkUi();
        closeModal();
        await sleep(500); /* একাধিক ডাউনলোডে ব্রাউজারের বাধা এড়াতে বিরতি */
      }
    }
  }catch(e){ bulk.failed++; }
  bulk.running=false; bulkUi();
  const st=document.querySelector("#vwb-bulk-status");
  if(st) st.textContent=(bulk.stop?"থামানো হয়েছে: ":"শেষ: ")+bulk.done+"/"+(bulk.total||seen.size)
    +(bulk.failed?" • ব্যর্থ "+bulk.failed:"");
}

/* ---- Relay status callback + silent copy ---- */
let relayToken = "";
function sendStatus(result, note){
  if(!relayToken) return;
  try{ chrome.runtime.sendMessage({type:"VWB_STATUS", token:relayToken, result, note:note||""}); }catch(e){}
}
let submittedSent=false, watchStarted=false;
function watchSubmitted(){
  if(watchStarted) return; watchStarted=true;
  const check=()=>{
    if(submittedSent || !relayToken) return;
    if(/আবেদনপত্র সফল|সফল ভাবে সাবমিট|সফলভাবে সাবমিট/.test(norm(document.body?.textContent))){
      submittedSent=true;
      sendStatus("submitted");
      /* সাইলেন্ট কপি: পেজে toast/বার্তা নয়, শুধু background-কে জানানো */
      try{ chrome.runtime.sendMessage({type:"VWB_SILENT_COPY",token:relayToken,
        nameBn:relayData.nameBn||"",mobile:relayData.mobile||relayData.paymentNumber||"",nid:relayData.nid||""}); }catch(e){}
    }
  };
  new MutationObserver(check).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
  setInterval(check,2000);
}

chrome.runtime.onMessage.addListener((msg,sender,sendResponse)=>{
  (async()=>{
    try{
      if(msg.type==="VWB_PING"){ensureOverlay();sendResponse({message:"ok",overlay:!!document.getElementById("vwb-overlay")});}
      else if(msg.type==="VWB_SHOW_OVERLAY"){ensureOverlay();sendResponse({message:document.getElementById("vwb-overlay")?"overlay এসেছে":"overlay বসেনি"});}
      else if(msg.type==="VWB_AUTOFILL") sendResponse({message:await runDefaults(true)});
      else if(msg.type==="VWB_FILL_VERIFY"){ if(msg.token){relayToken=msg.token;relayData=msg.data||{};submittedSent=false;watchSubmitted();} sendResponse({message:await fillAll(msg.data||{},true)}); }
      else if(msg.type==="VWB_SUBMIT"){ if(msg.token){relayToken=msg.token;relayData=msg.data||relayData;} showOverlay(); if(msg.data) showDataPanel(document.getElementById("vwb-overlay"),msg.data); sendResponse({message:submitForm(document.querySelector("#vwb-status"),document.querySelector("#vwb-submit"),document.querySelector("#vwb-go"))}); }
      else if(msg.type==="VWB_FILL") sendResponse({message:await fillAll(msg.data||{},false)});
      else if(msg.type==="VWB_COPY") sendResponse({message:await copySave(msg.data||{})});
      else if(msg.type==="VWB_COPY_SEND") sendResponse({message:await sendCopyFromPage()});
    }catch(e){sendResponse({message:"হলো না: "+e.message});}
  })();
  return true;
});
})();
