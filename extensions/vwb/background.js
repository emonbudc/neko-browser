/* VWB Auto Fill v1.8.9 background — relay + সাইলেন্ট কপি।
   সাবমিট সফল হলে content শুধু বার্তা পাঠায়; এখান থেকে ব্যাকগ্রাউন্ডে
   আবেদন তালিকা fetch → নাম+মোবাইল/NID মিল → viewApplicant কপি →
   standalone HTML → ড্যাশবোর্ডে upload। ব্রাউজারে কিছুই দেখা যায় না। */
const RELAY = "https://vwb.repdoc.xyz/";
const LIST_URL = "https://dwavwb.gov.bd/vwb/union/applicant-list";
/* কপি প্রিন্ট/PDF এক পেজ A4 ফিট (v1.8.3) */
const COPY_FIT_CSS = "@font-face{font-family:'Nikosh';src:local('Nikosh'),url('https://vwb.repdoc.xyz/nikosh.php') format('truetype');font-display:swap}body,body *:not(.fa):not(.fas):not(.far):not(.fab):not([class*='fa-']){font-family:'Nikosh','Noto Sans Bengali','Anek Bangla',sans-serif!important}@page{size:210mm 297mm;margin:8mm}body{font-size:11px!important;line-height:1.3!important}body *{box-sizing:border-box}h1,h2,h3,h4,h5,h6,.title1,.vwb-main-title{font-size:19px!important;font-weight:700!important;line-height:1.2!important;margin:4px 0 2px!important;padding:1px 0!important;text-align:center!important}h3.title1{font-size:20px!important;text-align:center!important;color:#666!important;opacity:.9!important;background:transparent!important}.form-group{margin:0 0 2px!important}label,.col-form-label{font-size:11px!important;line-height:1.28!important;padding:1px 4px!important;margin:0!important}.row{margin:0!important}[class*=col-]{padding-left:4px!important;padding-right:4px!important}.p-3{padding:4px!important}.my-2{margin-top:2px!important;margin-bottom:2px!important}table{width:100%!important;margin:0!important}td,th{font-size:11px!important;line-height:1.28!important;padding:1px 4px!important}img{max-height:95px!important;width:auto!important;max-width:100%!important}.vwb-created-by{text-align:right!important;font-weight:700!important;font-size:12px!important;margin-top:14px!important;color:#111!important;clear:both}@media print{html,body{margin:0!important;padding:0!important}button,.no-print{display:none!important}}";
const CREATED_BY_HTML = '<div class="vwb-created-by" style="text-align:right;font-weight:700;font-size:12px;margin-top:14px;color:#111">Created by : Md Abdullah Al Emon</div>';
const RETRY_MIN = [0.5, 2, 5]; // ৩০সে / ২মি / ৫মি

const bn2en = s => (s || "").replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d));
const digits = s => bn2en(String(s || "")).replace(/\D/g, "");
const norm = s => (s || "").replace(/\s+/g, " ").trim();
const stripTags = html => norm(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " "));

async function storeToken(token, nameBn, mobile) {
  if (!token) return;
  const { vwbTokens = [] } = await chrome.storage.local.get("vwbTokens");
  const now = Date.now();
  const kept = vwbTokens.filter(t => t.exp > now && t.token !== token).slice(-49);
  kept.push({ token, nameBn: nameBn || "", mobile4: digits(mobile).slice(-4), exp: now + 7 * 864e5 });
  await chrome.storage.local.set({ vwbTokens: kept });
}
async function tokenFor(nameBn, mobile4) {
  const { vwbTokens = [] } = await chrome.storage.local.get("vwbTokens");
  const now = Date.now();
  const hit = [...vwbTokens].reverse().find(t => t.exp > now &&
    ((nameBn && t.nameBn && norm(t.nameBn) === norm(nameBn)) || (mobile4 && t.mobile4 === mobile4)));
  return hit ? hit.token : "";
}

async function postStatus(token, result, note) {
  try {
    await fetch(RELAY + "?action=status", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, result, note: note || "" })
    });
  } catch (e) {}
}

function rowApplicantId(rowHtml) {
  const m = rowHtml.match(/loadApplicant\(\s*['"]?(\d+)['"]?\s*\)/)
    || rowHtml.match(/viewApplicant\/(\d+)/)
    || rowHtml.match(/data-(?:id|applicant-id|applicantid)\s*=\s*["'](\d+)["']/i);
  return m ? m[1] : "";
}

async function findApplicantId(job) {
  const res = await fetch(LIST_URL, { credentials: "include" });
  if (!res.ok) return "";
  const html = await res.text();
  if (/login|লগইন/i.test(html.slice(0, 4000)) && !/<table/i.test(html)) return "";
  const rows = html.match(/<tr[\s\S]*?<\/tr>/gi) || [];
  const nidD = digits(job.nid), mobD = digits(job.mobile);
  const matches = [];
  for (const row of rows) {
    const text = stripTags(row), textD = digits(text);
    const nidHit = nidD.length >= 10 && textD.includes(nidD.slice(-10));
    const nameHit = job.nameBn && text.includes(norm(job.nameBn));
    const mobHit = mobD.length >= 11 && textD.includes(mobD.slice(-11));
    if (nidHit || (nameHit && mobHit) || (nameHit && !mobD)) {
      const id = rowApplicantId(row);
      if (id) matches.push({ id, strong: nidHit || (nameHit && mobHit) });
    }
  }
  const strong = matches.filter(m => m.strong);
  if (strong.length === 1) return strong[0].id;
  if (strong.length > 1) return ""; // ভুল কপি ঠেকাতে
  return matches.length === 1 ? matches[0].id : "";
}

async function inlineImages(html, base) {
  const srcs = [...html.matchAll(/<img[^>]+src\s*=\s*["']([^"']+)["']/gi)].map(m => m[1]);
  for (const src of [...new Set(srcs)].slice(0, 8)) {
    if (src.startsWith("data:")) continue;
    try {
      const url = new URL(src, base).href;
      const r = await fetch(url, { credentials: "include" });
      if (!r.ok) continue;
      const buf = await r.arrayBuffer();
      if (buf.byteLength > 1500000) continue;
      let bin = "";
      const bytes = new Uint8Array(buf);
      for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
      const mime = r.headers.get("content-type") || "image/jpeg";
      html = html.split(src).join(`data:${mime};base64,${btoa(bin)}`);
    } catch (e) {}
  }
  return html;
}

async function fetchCopyHtml(id) {
  const url = "https://dwavwb.gov.bd/vwb/applicant/viewApplicant/" + id;
  const res = await fetch(url, { credentials: "include" });
  if (!res.ok) return "";
  let body = await res.text();
  if (stripTags(body).length < 200) return "";
  body = body.replace(/<script[\s\S]*?<\/script>/gi, "");
  body = body.replace(/>(\s*ভিডব্লিউবি\s*)</g, '><span class="vwb-main-title">$1</span><');
  body = await inlineImages(body, url);
  const isFull = /<html[\s>]/i.test(body);
  if (isFull) {
    let out = /<\/head>/i.test(body) ? body.replace(/<\/head>/i, "<style>" + COPY_FIT_CSS + "</style></head>") : body + "<style>" + COPY_FIT_CSS + "</style>";
    if (!out.includes("Created by : Md Abdullah Al Emon")) out = /<\/body>/i.test(out) ? out.replace(/<\/body>/i, CREATED_BY_HTML + "</body>") : out + CREATED_BY_HTML;
    return out;
  }
  return "<!DOCTYPE html>\n<html lang=\"bn\"><head><meta charset=\"utf-8\"><title>VWB আবেদন কপি</title>" +
    "<style>body{font-family:'Nikosh','Noto Sans Bengali',sans-serif;background:#fff;margin:16px;color:#111}" +
    "table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:4px 8px;text-align:left}" +
    "@media print{body{margin:0}button{display:none}}" + COPY_FIT_CSS + "</style></head><body>\n" + body + "\n" + CREATED_BY_HTML + "\n</body></html>";
}

async function uploadCopy(job, html, source) {
  const r = await fetch(RELAY + "?action=copy_upload", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      token: job.token, name: job.nameBn || "", mobile_last4: digits(job.mobile).slice(-4),
      source: source || "auto", html
    })
  });
  const j = await r.json().catch(() => null);
  return !!(j && j.ok);
}

async function trySilentCopy(job) {
  const id = await findApplicantId(job);
  if (!id) return false;
  const html = await fetchCopyHtml(id);
  if (!html) return false;
  return uploadCopy(job, html, "auto");
}

async function scheduleRetry(job, attempt) {
  const { vwbCopyJobs = {} } = await chrome.storage.local.get("vwbCopyJobs");
  vwbCopyJobs[job.token] = { ...job, attempt };
  await chrome.storage.local.set({ vwbCopyJobs });
  chrome.alarms.create("vwb-copy-" + job.token.slice(0, 12), { delayInMinutes: RETRY_MIN[attempt] });
}

async function runCopyJob(job, attempt) {
  let ok = false;
  try { ok = await trySilentCopy(job); } catch (e) {}
  if (ok) {
    const { vwbCopyJobs = {} } = await chrome.storage.local.get("vwbCopyJobs");
    delete vwbCopyJobs[job.token];
    await chrome.storage.local.set({ vwbCopyJobs });
    return;
  }
  if (attempt < RETRY_MIN.length) await scheduleRetry(job, attempt + 1);
  else await postStatus(job.token, "copy_pending");
}

chrome.alarms.onAlarm.addListener(async alarm => {
  if (!alarm.name.startsWith("vwb-copy-")) return;
  const { vwbCopyJobs = {} } = await chrome.storage.local.get("vwbCopyJobs");
  const job = Object.values(vwbCopyJobs).find(j => alarm.name === "vwb-copy-" + j.token.slice(0, 12));
  if (job) runCopyJob(job, job.attempt || 1);
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    try {
      if (msg.type === "VWB_RELAY_GET") {
        const r = await fetch(RELAY + "?action=get&code=" + encodeURIComponent(msg.code));
        const j = await r.json();
        if (j && j.ok && j.status_token) storeToken(j.status_token, j.data && j.data.nameBn, j.data && j.data.mobile);
        sendResponse(j);
      } else if (msg.type === "VWB_STATUS") {
        await postStatus(msg.token, msg.result, msg.note);
        sendResponse({ ok: true });
      } else if (msg.type === "VWB_STORE_TOKEN") {
        await storeToken(msg.token, msg.nameBn, msg.mobile);
        sendResponse({ ok: true });
      } else if (msg.type === "VWB_SILENT_COPY") {
        const job = { token: msg.token, nameBn: msg.nameBn || "", mobile: msg.mobile || "", nid: msg.nid || "" };
        if (job.token) runCopyJob(job, 0);
        sendResponse({ ok: true });
      } else if (msg.type === "VWB_PRINT_PDF") {
        /* প্রিন্ট পেজ হুবহু PDF: ব্রাউজারের নিজের প্রিন্ট রেন্ডারার (Page.printToPDF),
           content আগে print-isolate করে scale হিসাব করে পাঠায় — এক পেজ A4। */
        const tabId = sender.tab && sender.tab.id;
        if (!tabId) { sendResponse({ ok: false, message: "ট্যাব পাওয়া যায়নি" }); return; }
        const target = { tabId };
        let attached = false;
        try {
          await chrome.debugger.attach(target, "1.3"); attached = true;
          /* লক করা ডিফল্ট প্রিন্ট সেটিং (v1.8.10, owner নির্দেশ): A4 ফিক্সড
             210×297mm, মার্জিন চারদিকে ফিক্সড 8mm, scale ফিক্সড 0.68।
             content যাই পাঠাক, এখানে msg.scale উপেক্ষা করা হয় — প্রতিবার
             হুবহু একই সেটিংয়ে PDF হবে, প্রিন্ট ডায়ালগে বদলানোর সুযোগ নেই
             (ডায়ালগই আসে না)। preferCSSPageSize:false — পেজের CSS-ও
             কাগজের মাপ বদলাতে পারবে না। */
          const r = await chrome.debugger.sendCommand(target, "Page.printToPDF", {
            landscape: false,
            paperWidth: 210 / 25.4, paperHeight: 297 / 25.4, /* A4 লক */
            marginTop: 8 / 25.4, marginBottom: 8 / 25.4,
            marginLeft: 8 / 25.4, marginRight: 8 / 25.4, /* 8mm লক */
            scale: 0.68, /* ফিক্সড স্কেল লক */
            printBackground: false, /* ব্যাকগ্রাউন্ড গ্রাফিক্স ছাড়া (v1.8.7, owner সংশোধন) */
            preferCSSPageSize: false,
            displayHeaderFooter: false
          });
          if (!r || !r.data) throw new Error("প্রিন্ট PDF ডেটা আসেনি");
          sendResponse({ ok: true, data: r.data });
        } catch (e) {
          sendResponse({ ok: false, message: e.message || "প্রিন্ট PDF হলো না" });
        } finally {
          if (attached) { try { await chrome.debugger.detach(target); } catch (e) {} }
        }
      } else if (msg.type === "VWB_LIST_COPY") {
        const token = msg.token || await tokenFor(msg.nameBn, digits(msg.mobile).slice(-4));
        if (!token) { sendResponse({ ok: false, error: "no_token" }); return; }
        const ok = await uploadCopy({ token, nameBn: msg.nameBn, mobile: msg.mobile }, msg.html, "list");
        sendResponse({ ok });
      } else {
        sendResponse({ ok: false, error: "unknown" });
      }
    } catch (e) {
      sendResponse({ ok: false, error: "network", message: e.message });
    }
  })();
  return true;
});

/* v1.8.1: extension reload/install-এর পর আগের খোলা dwavwb ট্যাবেও content script ঢোকাও,
   যাতে পেজ reload ছাড়াই overlay আসে। */
async function injectIntoOpenTabs(){
  try{
    const tabs=await chrome.tabs.query({url:["https://dwavwb.gov.bd/*","https://*.dwavwb.gov.bd/*","http://dwavwb.gov.bd/*"]});
    for(const t of tabs){ try{ await chrome.scripting.executeScript({target:{tabId:t.id},files:["content.js"]}); }catch(e){} }
  }catch(e){}
}
chrome.runtime.onInstalled.addListener(injectIntoOpenTabs);
chrome.runtime.onStartup.addListener(injectIntoOpenTabs);

/* v1.9.2: auto session ping — প্রতি ৩০ সেকেন্ডে dwavwb সেশন জীবিত রাখে */
async function vwbPing(){
  try{ await fetch("https://dwavwb.gov.bd/vwb/api/get-total-applicant",{credentials:"include"}); }catch(e){}
}
chrome.alarms.create("vwb-session-ping",{periodInMinutes:0.5});
chrome.alarms.onAlarm.addListener(a=>{ if(a.name==="vwb-session-ping") vwbPing(); });
