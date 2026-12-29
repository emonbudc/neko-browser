const $=id=>document.getElementById(id);
const WARDS={"বাগবাড়ী": "1", "কুশারঘোপ": "1", "চক সৈয়দপুর": "1", "জনার্দনপুর": "1", "মোকন্দপুর": "1", "রাখালগাছী": "1", "দীঘিরপাড়া": "2", "দাউদপুর": "2", "আগাবরগাছা": "2", "কর্ণীপাড়া": "2", "পুরকায়েত": "2", "গবারপাড়া": "3", "ছোট বালুয়া": "3", "উত্তর আটকরিয়া": "4", "ঝিনারপাড়া": "4", "দক্ষিণ আটকরিয়া": "5", "বামুনিয়া": "5", "উত্তর দিঘলকান্দি": "6", "বালুয়াপাড়া": "6", "হাড়িয়াকান্দি": "6", "পাতিলাকুড়া": "7", "রশিদপুর": "7", "রশিনাবাড়ী": "7", "ধর্মকুল": "8", "পুগলিয়া": "8", "মহিষাবাড়ী": "8", "নগরপাড়া": "9", "বড় বালুয়া": "9", "সমজাতাইড়": "9", "কর্নিপাড়া": "2", "কর্ণিপাড়া": "2", "উত্তর আটকড়িয়া": "4", "দক্ষিণ আটকড়িয়া": "5", "দক্ষিন আটকড়িয়া": "5", "দক্ষিন আটকরিয়া": "5", "গবার পাড়া": "3", "গবারপাড়া": "3", "ছোটবালুয়া": "3", "বড়বালুয়া": "9", "বামুনিয়া": "5", "ধর্মকূল": "8"};
const normVillage=s=>(s||"").trim().replace(/\s+/g,"").replace(/ড়/g,"র").replace(/য়/g,"য").replace(/ণ/g,"ন").replace(/ী/g,"ি").replace(/ূ/g,"ু");
const WARDS_NORM={}; Object.entries(WARDS).forEach(([k,v])=>WARDS_NORM[normVillage(k)]=v);
const wardForVillage=v=>WARDS[(v||"").trim()]||WARDS_NORM[normVillage(v)]||"";
$("villages").innerHTML=Object.keys(WARDS).map(v=>`<option value="${v}">`).join("");
$("village").addEventListener("change",()=>{const w=wardForVillage($("village").value);if(w)$("ward").value=w;});
function data(){const d={};["nid","dob","nameBn","nameEn","father","mother","husband","guardian","relationType","mobile","village","ward","provider","paymentNumber"].forEach(k=>d[k]=$(k).value.trim());d.tickDeclarations=$("tickDeclarations").checked;if(!d.ward)d.ward=wardForVillage(d.village);return d;}
function status(t){$("status").textContent=t;}
let relayToken="";
async function send(type){
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  if(!tab?.url?.startsWith("https://dwavwb.gov.bd/")){status("আগে dwavwb.gov.bd পেজ খুলুন।");return;}
  status("চলছে…");
  try{
    let res;
    try{res=await chrome.tabs.sendMessage(tab.id,{type,data:data(),token:relayToken});}
    catch(e){await chrome.scripting.executeScript({target:{tabId:tab.id},files:["content.js"]});res=await chrome.tabs.sendMessage(tab.id,{type,data:data(),token:relayToken});}
    status(res?.message||"শেষ। পেজে যাচাই করুন।");
  }catch(e){status("হলো না: "+e.message);}
}
async function relayFill(){
  const code=$("relayCode").value.replace(/\D/g,"");
  if(!/^[1-9]\d\d$/.test(code)){status("৩ ডিজিটের সিরিয়াল নম্বর দিন।");return;}
  status("রিলে থেকে তথ্য আনছি…");
  try{
    const r=await fetch("https://vwb.repdoc.xyz/?action=get&code="+code);
    const j=await r.json();
    if(!j.ok){status(j.error==="rate_limited"?"বেশি চেষ্টা হয়েছে, ১ মিনিট পর আবার।":"সিরিয়াল পাওয়া যায়নি — মেয়াদ শেষ বা আগেই ব্যবহার হয়েছে।");return;}
    const d=j.data||{}; if(!d.paymentNumber&&(d.accountNumber||d.paymentAccount))d.paymentNumber=d.accountNumber||d.paymentAccount;
    Object.keys(d).forEach(k=>{if($(k)&&typeof d[k]!=="object")$(k).value=d[k];});
    if(d.tickDeclarations!==undefined)$("tickDeclarations").checked=!!d.tickDeclarations;
    $("village").dispatchEvent(new Event("change"));
    relayToken=j.status_token||""; status((d.nameBn||"")+" — পূরণ + যাচাই…");
    await send("VWB_FILL_VERIFY");
    if(j.status_token){try{await fetch("https://vwb.repdoc.xyz/?action=status",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:j.status_token,result:"taken"})});}catch(e){}}
  }catch(e){status("রিলে সার্ভারে পৌঁছানো যায়নি: "+e.message);}
}
$("relayFill").onclick=relayFill;
$("relayCode").addEventListener("keydown",e=>{if(e.key==="Enter")relayFill();});
$("fillVerify").onclick=()=>send("VWB_FILL_VERIFY");
$("fillOnly").onclick=()=>send("VWB_FILL");
$("copySave").onclick=()=>send("VWB_COPY_SEND");
$("submitBtn").onclick=()=>send("VWB_SUBMIT");
$("openForm").onclick=()=>chrome.tabs.create({url:"https://dwavwb.gov.bd/vwb/applicant/vgd/form/user"});
$("openList").onclick=()=>chrome.tabs.create({url:"https://dwavwb.gov.bd/vwb/union/applicant-list"});
$("loadJson").onclick=()=>{try{const d=JSON.parse($("json").value);Object.keys(d).forEach(k=>{if($(k)&&typeof d[k]!=="object")$(k).value=d[k];});if(d.tickDeclarations!==undefined)$("tickDeclarations").checked=!!d.tickDeclarations;$("village").dispatchEvent(new Event("change"));status("JSON ঘরে বসেছে। এখন “পূরণ + যাচাই” চাপুন।");}catch(e){status("JSON ঠিক নেই: "+e.message);}};

(async()=>{try{
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  if(!tab?.url?.includes("dwavwb.gov.bd"))return;
  let fresh=false;
  try{const r=await chrome.tabs.sendMessage(tab.id,{type:"VWB_PING"}); if(!r?.overlay) await chrome.tabs.sendMessage(tab.id,{type:"VWB_SHOW_OVERLAY"});}
  catch(e){fresh=true;await chrome.scripting.executeScript({target:{tabId:tab.id},files:["content.js"]});await chrome.tabs.sendMessage(tab.id,{type:"VWB_SHOW_OVERLAY"});}
  if(fresh){const r=await chrome.tabs.sendMessage(tab.id,{type:"VWB_AUTOFILL"});if(r?.message)status(r.message);}
  else status("");
}catch(e){status("পেজে extension পৌঁছায়নি: "+e.message+" — পেজ reload করুন");}})();
