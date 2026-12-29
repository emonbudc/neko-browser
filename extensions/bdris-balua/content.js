// BDRIS PDF Download — নীল প্রিন্ট বাটনের পাশে সরাসরি PDF ডাউনলোড বাটন।
// পেজের নিজের ফ্লোই ব্যবহার করে: /admin/new-certificate/check → VALID হলে
// /admin/new-certificate/print থেকে PDF এনে ডাউনলোড করে (নতুন ট্যাব খোলে না)।
(function () {
  "use strict";

  var BLUE_BTN = "a.certificate_collector_info";
  var MARK = "data-bdris-dl-added";

  function getCsrf() {
    var scripts = document.querySelectorAll("script");
    for (var i = 0; i < scripts.length; i++) {
      var m = /const csrf\s*=\s*"([^"]+)"/.exec(scripts[i].textContent || "");
      if (m) return m[1];
    }
    return "";
  }

  function sanitize(name) {
    return name
      .replace(/[\\/:*?"<>|]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 180);
  }

  // সারি থেকে ফাইলের নাম: "ApplicationID - নাম পিতার নাম মাতার নাম.pdf"
  // কলামের ক্রম লিস্টভেদে বদলায়, তাই ধরন দেখে বাছাই: ৯-ডিজিটের আইডি,
  // তারপর প্রথম তিনটি বাংলা-লেখা সেল (নাম, পিতা, মাতা)।
  function fileNameFor(row) {
    var cells = Array.prototype.map.call(
      row.querySelectorAll("td"),
      function (td) { return (td.textContent || "").replace(/\s+/g, " ").trim(); }
    );
    var appId = "";
    var names = [];
    cells.forEach(function (text) {
      if (!appId && /^\d{9}$/.test(text)) appId = text;
      else if (names.length < 3 && /[ঀ-৿]/.test(text) && text.length <= 60) {
        names.push(text);
      }
    });
    if (appId && names.length) {
      return sanitize(appId + " - " + names.join(" ")) + ".pdf";
    }
    if (appId) return appId + ".pdf";
    return location.pathname.indexOf("/dr/") !== -1
      ? "death_certificate.pdf"
      : "birth_certificate.pdf";
  }

  // বাটনের আইকন এক্সটেনশনের ভেতরেই বসানো (inline SVG) —
  // পেজের আইকন ফন্টের উপর নির্ভর করে না।
  var ICONS = {
    download:
      "<svg width='20' height='20' viewBox='0 0 24 24' style='vertical-align:middle'>" +
      "<circle cx='12' cy='12' r='11' fill='#1a9e4b'/>" +
      "<path d='M12 5v8m0 0l-3.5-3.5M12 13l3.5-3.5' stroke='#fff' stroke-width='2.2' " +
      "fill='none' stroke-linecap='round' stroke-linejoin='round'/>" +
      "<path d='M6 17.5h12' stroke='#fff' stroke-width='2.2' stroke-linecap='round'/></svg>",
    hourglass_top:
      "<svg width='20' height='20' viewBox='0 0 24 24' style='vertical-align:middle'>" +
      "<circle cx='12' cy='12' r='11' fill='#e67e22'/>" +
      "<path d='M12 7v5l3.5 2' stroke='#fff' stroke-width='2.2' fill='none' " +
      "stroke-linecap='round' stroke-linejoin='round'/></svg>",
    check:
      "<svg width='20' height='20' viewBox='0 0 24 24' style='vertical-align:middle'>" +
      "<circle cx='12' cy='12' r='11' fill='#1a9e4b'/>" +
      "<path d='M7 12.5l3.2 3.2L17 9' stroke='#fff' stroke-width='2.4' fill='none' " +
      "stroke-linecap='round' stroke-linejoin='round'/></svg>",
    print:
      "<svg width='20' height='20' viewBox='0 0 24 24' style='vertical-align:middle'>" +
      "<circle cx='12' cy='12' r='11' fill='#4350d2'/>" +
      "<path d='M8 8V5.5h8V8' stroke='#fff' stroke-width='1.8' fill='none'/>" +
      "<rect x='5.5' y='8' width='13' height='6.5' rx='1.2' fill='none' " +
      "stroke='#fff' stroke-width='1.8'/>" +
      "<rect x='8' y='12.5' width='8' height='6' fill='#fff'/></svg>",
    reject:
      "<svg width='20' height='20' viewBox='0 0 24 24' style='vertical-align:middle'>" +
      "<circle cx='12' cy='12' r='11' fill='#c0392b'/>" +
      "<path d='M8.5 8.5l7 7M15.5 8.5l-7 7' stroke='#fff' stroke-width='2.4' " +
      "stroke-linecap='round'/></svg>",
    duplicate:
      "<svg width='20' height='20' viewBox='0 0 24 24' style='vertical-align:middle'>" +
      "<circle cx='12' cy='12' r='11' fill='#d97706'/>" +
      "<text x='12' y='16.5' text-anchor='middle' font-size='13' " +
      "font-weight='800' fill='#fff'>!</text></svg>",
    correct:
      "<svg width='20' height='20' viewBox='0 0 24 24' style='vertical-align:middle'>" +
      "<circle cx='12' cy='12' r='11' fill='#0e7490'/>" +
      "<path d='M15.5 6.5l2 2L10 16H8v-2l7.5-7.5z' fill='#fff'/></svg>",
    register:
      "<svg width='20' height='20' viewBox='0 0 24 24' style='vertical-align:middle'>" +
      "<circle cx='12' cy='12' r='11' fill='#7c3aed'/>" +
      "<path d='M7 12.5l3.2 3.2L17 9' stroke='#fff' stroke-width='2.4' " +
      "fill='none' stroke-linecap='round' stroke-linejoin='round'/></svg>",
    combo:
      "<svg width='20' height='20' viewBox='0 0 24 24' style='vertical-align:middle'>" +
      "<circle cx='12' cy='12' r='11' fill='#e67e22'/>" +
      "<text x='12' y='16.5' text-anchor='middle' font-size='12' " +
      "font-weight='700' fill='#fff'>৳</text></svg>"
  };

  function setIcon(btn, icon) {
    btn.innerHTML = ICONS[icon] || ICONS[btn.dataset.icon || "download"];
    if (btn.dataset.label) {
      btn.innerHTML +=
        " <span style='vertical-align:middle'>" + btn.dataset.label + "</span>";
    }
  }

  // পেজের নিজের ফ্লো: check → VALID হলে print endpoint থেকে PDF blob।
  async function fetchCertificateBlob(encryptedId) {
    var headers = { "X-Requested-With": "XMLHttpRequest" };
    var csrf = getCsrf();
    if (csrf) headers["X-CSRF-TOKEN"] = csrf;

    var checkRes = await fetch(
      "/admin/new-certificate/check?data=" + encodeURIComponent(encryptedId),
      { credentials: "same-origin", headers: headers }
    );
    var check = await checkRes.json().catch(function () { return null; });
    if (!check || check.error === true) {
      throw new Error(
        (check && check.message) || "সার্টিফিকেট প্রিন্টের অনুমতি যাচাই ব্যর্থ হয়েছে।"
      );
    }

    var pdfRes = await fetch(
      "/admin/new-certificate/print?data=" + encodeURIComponent(encryptedId),
      { credentials: "same-origin" }
    );
    if (!pdfRes.ok) throw new Error("PDF আসেনি (HTTP " + pdfRes.status + ")।");
    var blob = await pdfRes.blob();
    var type = pdfRes.headers.get("Content-Type") || "";
    if (type.indexOf("pdf") === -1 && blob.size < 10000) {
      throw new Error("সার্ভার PDF দেয়নি — সেশন শেষ হয়ে থাকতে পারে, পেজ রিফ্রেশ করে আবার চেষ্টা করুন।");
    }
    return blob;
  }

  // সরাসরি প্রিন্ট: নতুন ট্যাব না খুলে লুকানো iframe-এ PDF বসিয়ে
  // প্রিন্ট ডায়ালগ খোলা হয়।
  async function printPdf(btn) {
    if (btn.dataset.busy) return;
    btn.dataset.busy = "1";
    setIcon(btn, "hourglass_top");
    try {
      var blob = await fetchCertificateBlob(btn.dataset.encryptedId);
      var url = URL.createObjectURL(blob);
      var frame = document.createElement("iframe");
      // আকার শূন্য হলে Chrome-এর PDF প্লাগইন চালু হয় না, প্রিন্টের বদলে
      // ডাউনলোড হয়ে যায় — তাই আসল আকার দিয়ে অদৃশ্য রাখা হলো।
      frame.style.cssText =
        "position:fixed;top:0;left:0;width:100%;height:100%;" +
        "border:0;visibility:hidden;z-index:-1";
      frame.src = url;
      frame.onload = function () {
        setTimeout(function () {
          try {
            frame.contentWindow.focus();
            frame.contentWindow.print();
          } catch (e) {
            window.open(url, "_blank");
          }
        }, 800);
      };
      document.body.appendChild(frame);
      setTimeout(function () {
        frame.remove();
        URL.revokeObjectURL(url);
      }, 60000);
      setIcon(btn, "check");
      setTimeout(function () { setIcon(btn, btn.dataset.icon || "print"); }, 2000);
    } catch (err) {
      setIcon(btn, btn.dataset.icon || "print");
      alert("প্রিন্ট হয়নি: " + (err && err.message ? err.message : err));
    } finally {
      delete btn.dataset.busy;
    }
  }


  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      ta.remove();
      done();
    }
  }

  // ডাউনলোড টিক + কাজের লগ (localStorage)
  function downloadedSet() {
    try { return JSON.parse(localStorage.getItem("bdrisDownloaded") || "[]"); }
    catch (e) { return []; }
  }
  function markDownloaded(id) {
    if (!id) return;
    var arr = downloadedSet();
    if (arr.indexOf(id) === -1) {
      arr.push(id);
      if (arr.length > 2000) arr = arr.slice(-2000);
      try { localStorage.setItem("bdrisDownloaded", JSON.stringify(arr)); }
      catch (e) {}
    }
    logWork("download");
    paintDownloadTicks();
  }
  function paintDownloadTicks() {
    var set = downloadedSet();
    document.querySelectorAll(".bdris-pdf-download-btn").forEach(
      function (b) {
        if (set.indexOf(b.dataset.encryptedId) === -1) return;
        if (b.nextElementSibling &&
            b.nextElementSibling.className === "bdris-dl-tick") return;
        var tick = document.createElement("span");
        tick.className = "bdris-dl-tick";
        tick.textContent = "✓";
        tick.title = "আগে ডাউনলোড করা হয়েছে";
        tick.style.cssText =
          "display:inline-flex;width:16px;height:16px;border-radius:50%;" +
          "background:#1a9e4b;color:#fff;font-size:11px;font-weight:800;" +
          "align-items:center;justify-content:center;margin-left:3px;" +
          "vertical-align:middle";
        b.insertAdjacentElement("afterend", tick);
      });
  }
  function workLog() {
    var today = new Date().toDateString();
    try {
      var log = JSON.parse(localStorage.getItem("bdrisWorkLog") || "{}");
      if (log.date !== today) log = { date: today };
      return log;
    } catch (e) { return { date: today }; }
  }
  function logWork(kind) {
    var log = workLog();
    log[kind] = (log[kind] || 0) + 1;
    try { localStorage.setItem("bdrisWorkLog", JSON.stringify(log)); }
    catch (e) {}
    paintWorkLog();
  }
  function paintWorkLog() {
    var el = document.getElementById("bdris-worklog");
    if (!el) return;
    var log = workLog();
    el.textContent =
      "আজকের কাজ: রেজিস্টার " + (log.register || 0) +
      " · সংশোধন " + (log.correct || 0) +
      " · ফি/গ্রহণ " + (log.payment || 0) +
      " · বাতিল " + (log.reject || 0) +
      " · ডাউনলোড " + (log.download || 0);
  }

  async function downloadPdf(btn) {
    if (btn.dataset.busy) return;
    var encryptedId = btn.dataset.encryptedId;
    var row = btn.closest("tr");
    btn.dataset.busy = "1";
    setIcon(btn, "hourglass_top");
    try {
      // চেয়ারম্যানের আইডি + জন্ম তালিকা: প্রতিলিপি সরাসরি ডাউনলোড
      if (hasRegisterPermission() &&
          location.pathname.indexOf("/admin/br/applications") !== -1) {
        var done = await protolipiDownload(btn);
        if (done) {
          markDownloaded(encryptedId);
          setIcon(btn, "check");
          setTimeout(function () { setIcon(btn, "download"); }, 2000);
          return;
        }
        showResultPopup("⚠️ BRN মেলেনি",
          "এই আবেদনের নিবন্ধন নম্বর খুঁজে পাওয়া যায়নি (পুরনো রেজিস্টার " +
          "হতে পারে)। অফিসিয়াল PDF ডাউনলোড করা হচ্ছে।", "#d97706");
      }
      var blob = await fetchCertificateBlob(encryptedId);
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = btn.dataset.fileName ||
        (row ? fileNameFor(row) : "certificate.pdf");
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      markDownloaded(encryptedId);

      setIcon(btn, "check");
      setTimeout(function () { setIcon(btn, "download"); }, 2000);
    } catch (err) {
      setIcon(btn, "download");
      alert("PDF ডাউনলোড হয়নি: " + (err && err.message ? err.message : err));
    } finally {
      delete btn.dataset.busy;
    }
  }

  function addButtons() {
    document.querySelectorAll(BLUE_BTN + ":not([" + MARK + "])").forEach(function (blue) {
      blue.setAttribute(MARK, "1");
      // অ্যাকশন কলাম সরু — আইকন যোগ হলে সারি ভেঙে তিন লাইন হয়ে যায়,
      // তাই সেলটা এক লাইনে (nowrap) রাখা হলো।
      var cell = blue.closest("td");
      if (cell) cell.style.whiteSpace = "nowrap";
      var encryptedId = blue.getAttribute("data-encryptedId") || "";

      // নীল বাটনটা বদলে সরাসরি প্রিন্ট বাটন: পুরনোটা নতুন ট্যাবে PDF
      // খুলত, এটা ক্লিকেই প্রিন্ট ডায়ালগ খোলে।
      blue.style.display = "none";
      var printBtn = document.createElement("a");
      printBtn.href = "javascript:void(0)";
      printBtn.title = "সার্টিফিকেট প্রিন্ট";
      printBtn.className = "bdris-pdf-print-btn";
      printBtn.style.cssText =
        "cursor:pointer;display:inline-block;vertical-align:middle;line-height:1";
      printBtn.dataset.encryptedId = encryptedId;
      printBtn.dataset.icon = "print";
      printBtn.innerHTML = ICONS.print;
      printBtn.addEventListener("click", function (e) {
        e.preventDefault();
        printPdf(printBtn);
      });
      blue.insertAdjacentElement("afterend", printBtn);

      var btn = document.createElement("a");
      btn.href = "javascript:void(0)";
      btn.title = "PDF ডাউনলোড";
      btn.className = "bdris-pdf-download-btn";
      btn.style.cssText =
        "color:#1a9e4b;margin-left:4px;cursor:pointer;display:inline-block;" +
        "vertical-align:middle;line-height:1";
      btn.dataset.encryptedId = encryptedId;
      btn.dataset.icon = "download";
      btn.innerHTML = ICONS.download;
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        downloadPdf(btn);
      });
      printBtn.insertAdjacentElement("afterend", btn);
      arrangeRow(blue.closest("tr"));
    });
  }


  function arrangeRow(row) {
    if (!row) return;
    var combo = row.querySelector(".bdris-combo-btn");
    var printBtn = row.querySelector(".bdris-pdf-print-btn");
    var dlBtn = row.querySelector(".bdris-pdf-download-btn");
    if (combo && printBtn) combo.insertAdjacentElement("afterend", printBtn);
    var anchor = printBtn || combo;
    if (anchor && dlBtn) anchor.insertAdjacentElement("afterend", dlBtn);
  }

  // পেজের নিজের const থেকে URL পড়া (লিস্টভেদে receive URL বদলায়)।
  function getPageConst(name) {
    var scripts = document.querySelectorAll("script");
    var re = new RegExp("const " + name + "\\s*=\\s*\"([^\"]+)\"");
    for (var i = 0; i < scripts.length; i++) {
      var m = re.exec(scripts[i].textContent || "");
      if (m) return m[1].replace(/\\\//g, "/");
    }
    return "";
  }

  function ajaxHeaders() {
    var headers = { "X-Requested-With": "XMLHttpRequest" };
    var csrf = getCsrf();
    if (csrf) headers["X-CSRF-TOKEN"] = csrf;
    return headers;
  }

  async function postForm(url, params) {
    var headers = ajaxHeaders();
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    var res = await fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: headers,
      body: new URLSearchParams(params).toString()
    });
    var data = await res.json().catch(function () { return null; });
    if (!res.ok || !data || data.error === true || data.success === false) {
      throw new Error((data && data.message) || ("HTTP " + res.status));
    }
    return data;
  }

  // ফি + গ্রহণ পপআপ
  function showComboPopup(name, amountText, onConfirm, paymentOnly) {
    closeComboPopup();
    var overlay = document.createElement("div");
    overlay.id = "bdris-combo-overlay";
    overlay.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:99999;" +
      "display:flex;align-items:center;justify-content:center";
    overlay.innerHTML =
      "<div style='background:#fff;border-radius:12px;padding:22px 26px;" +
      "max-width:360px;width:90%;text-align:center;font-family:inherit'>" +
      "<div style='font-size:17px;font-weight:700;margin-bottom:6px'>" +
      (paymentOnly ? "ফি আদায়" : "ফি আদায় + আবেদন গ্রহণ") + "</div>" +
      "<div style='color:#444;margin-bottom:4px'></div>" +
      "<div style='font-size:26px;font-weight:800;color:#e67e22;" +
      "margin:8px 0'></div>" +
      "<div style='color:#666;font-size:13px;margin-bottom:16px'>" +
      (paymentOnly ? "নগদ ফি আদায় হবে"
                   : "এক ক্লিকে ফি আদায় (নগদ) ও আবেদনপত্র গ্রহণ দুটোই হবে") +
      "</div>" +
      "<button id='bdris-combo-ok' style='background:#1a9e4b;color:#fff;" +
      "border:0;border-radius:8px;padding:10px 18px;font-size:15px;" +
      "font-weight:700;cursor:pointer;margin-right:8px'>নিশ্চিত করুন</button>" +
      "<button id='bdris-combo-cancel' style='background:#eee;color:#333;" +
      "border:0;border-radius:8px;padding:10px 18px;font-size:15px;" +
      "cursor:pointer'>বাতিল</button></div>";
    overlay.querySelectorAll("div")[2].textContent = name || "";
    overlay.querySelectorAll("div")[3].textContent = amountText;
    document.body.appendChild(overlay);
    overlay.querySelector("#bdris-combo-cancel").addEventListener(
      "click", closeComboPopup);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeComboPopup();
    });
    overlay.querySelector("#bdris-combo-ok").addEventListener(
      "click", function () {
        var okBtn = overlay.querySelector("#bdris-combo-ok");
        okBtn.disabled = true;
        okBtn.textContent = "হচ্ছে…";
        onConfirm();
      });
  }

  function closeComboPopup() {
    var o = document.getElementById("bdris-combo-overlay");
    if (o) o.remove();
  }


  function showResultPopup(title, body, color) {
    closeComboPopup();
    var overlay = document.createElement("div");
    overlay.id = "bdris-combo-overlay";
    overlay.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:99999;" +
      "display:flex;align-items:center;justify-content:center";
    overlay.innerHTML =
      "<div style='background:#fff;border-radius:12px;padding:22px 26px;" +
      "max-width:380px;width:90%;text-align:center;font-family:inherit'>" +
      "<div style='font-size:19px;font-weight:800;margin-bottom:8px'></div>" +
      "<div style='color:#444;margin-bottom:16px;white-space:pre-line;" +
      "text-align:left;max-height:55vh;overflow:auto'></div>" +
      "<button style='background:#1a9e4b;color:#fff;border:0;" +
      "border-radius:8px;padding:10px 22px;font-size:15px;font-weight:700;" +
      "cursor:pointer'>ঠিক আছে</button></div>";
    var titleEl = overlay.querySelectorAll("div")[1];
    titleEl.textContent = title;
    titleEl.style.color = color;
    overlay.querySelectorAll("div")[2].textContent = body;
    document.body.appendChild(overlay);
    overlay.querySelector("button").addEventListener("click", closeComboPopup);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeComboPopup();
    });
  }

  // রিলোড ছাড়া আবেদনের বর্তমান স্ট্যাটাস আনা
  async function fetchAppStatus(encryptedId) {
    try {
      var res = await fetch(
        "/api/application/details?data=" + encodeURIComponent(encryptedId),
        { credentials: "same-origin", headers: ajaxHeaders() }
      );
      var data = await res.json().catch(function () { return null; });
      if (!data) return "";
      return data.status || data.applicationStatus ||
        (data.data && (data.data.status || data.data.applicationStatus)) || "";
    } catch (e) {
      return "";
    }
  }

  function markRowStatus(btn, status) {
    var row = btn.closest("tr");
    if (row && status) {
      row.querySelectorAll("td").forEach(function (td) {
        if (td.children.length === 0 &&
            (td.textContent.trim() === "APPLIED" ||
             td.textContent.trim() === "RECEIVED")) {
          td.textContent = status;
        }
      });
    }
    btn.style.pointerEvents = "none";
    btn.style.opacity = "0.55";
    btn.title = "স্ট্যাটাস: " + (status || "সম্পন্ন");
  }

  async function comboClick(btn) {
    if (btn.dataset.busy) return;
    btn.dataset.busy = "1";
    setIcon(btn, "hourglass_top");
    var encryptedId = btn.dataset.encryptedId;
    try {
      var chargeRes = await fetch(
        "/api/payment/app-charge?data=" + encodeURIComponent(encryptedId),
        { credentials: "same-origin", headers: ajaxHeaders() }
      );
      var charge = await chargeRes.json().catch(function () { return null; });
      if (!chargeRes.ok || !charge || charge.error === true) {
        throw new Error((charge && charge.message) ||
          "ফি-র পরিমাণ আনা যায়নি।");
      }
      var amountText = "৳ " + charge.amount +
        (charge.currency && charge.currency !== "BDT"
          ? " " + charge.currency : "");
      setIcon(btn, "combo");
      var paymentOnly = btn.dataset.receive !== "1";
      showComboPopup(btn.dataset.name, amountText, async function () {
        try {
          var payUrl = getPageConst("appPaymentReceiveUrl") ||
            "/api/payment/receive";
          await postForm(payUrl, {
            data: encryptedId,
            paymentType: "PAYMENT_AT_REGISTRAR",
            discountGiven: "false",
            discountAmount: "",
            discountSharokNo: "",
            discountSharokDate: "",
            chalanNo: "",
            chalanDate: "",
            chalanPaymentType: "CASH",
            chalanBank: "",
            chalanDistrict: "",
            chalanBankBranch: ""
          });
          if (!paymentOnly) {
            var receiveUrl = getPageConst("appReceiveUrl");
            if (!receiveUrl) throw new Error("গ্রহণের URL পাওয়া যায়নি।");
            await postForm(
              receiveUrl + "?data=" + encodeURIComponent(encryptedId), {});
          }
          var status = await fetchAppStatus(encryptedId);
          markRowStatus(btn, status);
          if (status === "POSSIBLE_DUPLICATE") {
            showResultPopup("⚠️ Possible Duplicate এসেছে",
              (btn.dataset.name || "") + " — ফি আদায় (" + amountText +
              ") হয়েছে, কিন্তু আবেদনটি Possible Duplicate স্ট্যাটাসে " +
              "গেছে। যাচাই করে অনুমোদন লাগবে।", "#d97706");
          } else if (paymentOnly) {
            logWork("payment");
            showResultPopup("✅ ফি আদায় হয়েছে",
              (btn.dataset.name || "") + " — ফি আদায় (" + amountText +
              ") সম্পন্ন।" + (status ? " স্ট্যাটাস: " + status : ""),
              "#1a9e4b");
          } else if (status === "RECEIVED" || status === "REGISTERED") {
            logWork("payment");
            showResultPopup("✅ রিসিভ হয়েছে",
              (btn.dataset.name || "") + " — ফি আদায় (" + amountText +
              ") ও আবেদনপত্র গ্রহণ সম্পন্ন। স্ট্যাটাস: " + status,
              "#1a9e4b");
          } else {
            showResultPopup("✅ সম্পন্ন",
              (btn.dataset.name || "") + " — ফি আদায় (" + amountText +
              ") ও গ্রহণ সম্পন্ন।" +
              (status ? " স্ট্যাটাস: " + status : ""), "#1a9e4b");
          }
        } catch (err) {
          var status2 = await fetchAppStatus(encryptedId);
          markRowStatus(btn, status2);
          showResultPopup("❌ সম্পন্ন হয়নি",
            (err && err.message ? err.message : err) +
            (status2 ? " বর্তমান স্ট্যাটাস: " + status2 : ""),
            "#c0392b");
        }
      }, paymentOnly);
    } catch (err) {
      setIcon(btn, "combo");
      alert("ফি-র পরিমাণ আনা যায়নি: " +
        (err && err.message ? err.message : err));
    } finally {
      delete btn.dataset.busy;
    }
  }

  // পেমেন্ট (payment) ও গ্রহণ (pan_tool) দুটো আইকনই থাকলে বদলে
  // একটা কম্বো বাটন — এক ক্লিকে দুটো কাজ, ফি পপআপে দেখায়।
  function addComboButtons() {
    document.querySelectorAll("a.payment:not([" + MARK + "])")
      .forEach(function (payLink) {
        var row = payLink.closest("tr");
        if (!row) return;
        var receiveIcon = row.querySelector("i.app_receive");
        payLink.setAttribute(MARK, "1");
        payLink.style.display = "none";
        if (receiveIcon) {
          var receiveLink = receiveIcon.closest("a");
          if (receiveLink) receiveLink.style.display = "none";
        }
        var cell = payLink.closest("td");
        if (cell) cell.style.whiteSpace = "nowrap";
        var btn = document.createElement("a");
        btn.href = "javascript:void(0)";
        btn.title = receiveIcon ? "ফি আদায় + আবেদন গ্রহণ (এক ক্লিকে)"
                                : "ফি আদায় (এক ক্লিকে)";
        btn.dataset.receive = receiveIcon ? "1" : "0";
        btn.className = "bdris-combo-btn";
        btn.style.cssText =
          "cursor:pointer;display:inline-block;vertical-align:middle;" +
          "line-height:1";
        btn.dataset.encryptedId =
          payLink.getAttribute("data-encryptedId") || "";
        btn.dataset.name = payLink.getAttribute("data-name") || "";
        btn.dataset.icon = "combo";
        btn.innerHTML = ICONS.combo;
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          comboClick(btn);
        });
        payLink.insertAdjacentElement("afterend", btn);
        arrangeRow(row);
      });
  }



  function makeIconButton(icon, title, className) {
    var b = document.createElement("a");
    b.href = "javascript:void(0)";
    b.title = title;
    b.className = className;
    b.style.cssText =
      "cursor:pointer;display:inline-block;vertical-align:middle;line-height:1";
    b.dataset.icon = icon;
    b.innerHTML = ICONS[icon];
    return b;
  }

  function rowPersonName(row) {
    var cells = row.querySelectorAll("td");
    for (var i = 0; i < cells.length; i++) {
      var t = cells[i].textContent.trim();
      if (/[\u0980-\u09FF]/.test(t) && t.length > 2) return t;
    }
    return "";
  }


  function pageConstTrue(name) {
    var scripts = document.querySelectorAll("script");
    var re = new RegExp(name + "\\s*=\\s*true");
    for (var i = 0; i < scripts.length; i++) {
      if (re.test(scripts[i].textContent || "")) return true;
    }
    return false;
  }

  function normalizeName(t) {
    return (t || "").replace(/\s+/g, " ").trim();
  }

  // রেজিস্টারের পর BRN বের করা: সিরিয়াল ধারাবাহিক, নাম মিলিয়ে যাচাই
  async function findBrnAfterRegister(details, fallbackName) {
    var personName = (details && details.personNameBn) || fallbackName;
    var dob = (details && details.personBirthDate) || "";
    var yearMatch = /(\d{4})/.exec(dob);
    var birthYear = yearMatch ? yearMatch[1] : "";
    if (!personName || !birthYear) return "";
    var seed = 125780;
    try {
      var saved = parseInt(localStorage.getItem("bdrisLastSerial") || "", 10);
      if (saved > seed) seed = saved;
    } catch (e) {}
    var target = normalizeName(personName);
    var targetDob = normalizeName(dob);
    var targetFather = normalizeName(details && details.fatherNameBn);
    var targetMother = normalizeName(details && details.motherNameBn);
    for (var base = seed + 1; base <= seed + 240; base += 8) {
      var batch = [];
      for (var i = 0; i < 8; i++) batch.push(base + i);
      var results = await Promise.all(batch.map(async function (serial) {
        var brn = birthYear + "101951" +
          ("0000000" + serial).slice(-7);
        try {
          var res = await fetch("/api/br/info/ubrn/" + brn, {
            credentials: "same-origin", headers: ajaxHeaders()
          });
          if (!res.ok) return null;
          var data = await res.json().catch(function () { return null; });
          if (data && normalizeName(data.personNameBn) === target &&
              (!targetDob ||
               normalizeName(data.personBirthDate) === targetDob) &&
              ((!targetFather && !targetMother) ||
               (targetFather &&
                normalizeName(data.fatherNameBn) === targetFather) ||
               (targetMother &&
                normalizeName(data.motherNameBn) === targetMother))) {
            return { brn: brn, serial: serial };
          }
        } catch (e) {}
        return null;
      }));
      for (var j = 0; j < results.length; j++) {
        if (results[j]) {
          try {
            localStorage.setItem("bdrisLastSerial",
              String(results[j].serial));
          } catch (e) {}
          return results[j].brn;
        }
      }
    }
    return "";
  }

  // আবেদন -> BRN ক্যাশ (রেজিস্টারের সময় সেভ হয়, ডাউনলোডে কাজে লাগে)
  function cacheBrn(encryptedId, brn) {
    if (!encryptedId || !brn) return;
    try {
      var map = JSON.parse(localStorage.getItem("bdrisBrnCache") || "{}");
      map[encryptedId] = brn;
      var keys = Object.keys(map);
      if (keys.length > 500) delete map[keys[0]];
      localStorage.setItem("bdrisBrnCache", JSON.stringify(map));
    } catch (e) {}
  }
  function cachedBrn(encryptedId) {
    try {
      var map = JSON.parse(localStorage.getItem("bdrisBrnCache") || "{}");
      return map[encryptedId] || "";
    } catch (e) { return ""; }
  }

  // ডাউনলোডের জন্য BRN খোঁজা: শেষ জানা সিরিয়াল থেকে দুই দিকেই
  // (সদ্য রেজিস্টার করাগুলো কাছাকাছি থাকে), নাম+জন্ম তারিখ+অভিভাবক মিলিয়ে
  async function findBrnForDownload(details, fallbackName) {
    var personName = (details && details.personNameBn) || fallbackName;
    var dob = (details && details.personBirthDate) || "";
    var yearMatch = /(\d{4})/.exec(dob);
    var birthYear = yearMatch ? yearMatch[1] : "";
    if (!personName || !birthYear) return "";
    var seed = 125780;
    try {
      var saved = parseInt(localStorage.getItem("bdrisLastSerial") || "", 10);
      if (saved > seed) seed = saved;
    } catch (e) {}
    var target = normalizeName(personName);
    var targetDob = normalizeName(dob);
    var targetFather = normalizeName(details && details.fatherNameBn);
    var targetMother = normalizeName(details && details.motherNameBn);
    var serials = [];
    for (var d = 0; d <= 600; d++) {
      if (seed - d > 0) serials.push(seed - d);
      if (d > 0 && d <= 240) serials.push(seed + d);
    }
    for (var base = 0; base < serials.length; base += 8) {
      var batch = serials.slice(base, base + 8);
      var results = await Promise.all(batch.map(async function (serial) {
        var brn = birthYear + "101951" + ("0000000" + serial).slice(-7);
        try {
          var res = await fetch("/api/br/info/ubrn/" + brn, {
            credentials: "same-origin", headers: ajaxHeaders()
          });
          if (!res.ok) return null;
          var data = await res.json().catch(function () { return null; });
          if (data && normalizeName(data.personNameBn) === target &&
              (!targetDob ||
               normalizeName(data.personBirthDate) === targetDob) &&
              ((!targetFather && !targetMother) ||
               (targetFather &&
                normalizeName(data.fatherNameBn) === targetFather) ||
               (targetMother &&
                normalizeName(data.motherNameBn) === targetMother))) {
            return brn;
          }
        } catch (e) {}
        return null;
      }));
      for (var j = 0; j < results.length; j++) {
        if (results[j]) return results[j];
      }
    }
    return "";
  }

  // চেয়ারম্যানের আইডিতে ডাউনলোড = প্রতিলিপি সরাসরি ডাউনলোড (ফর্ম ছাড়া):
  // BRN বের করে রেকর্ড এনে Repdoc-এর ব্রিজ পেজে পাঠানো হয়, সেখান থেকে
  // প্রতিলিপি PDF নিজে নিজে ডাউনলোড হয়। BRN না মিললে অফিসিয়াল PDF।
  async function protolipiDownload(btn) {
    var details = await fetchAppDetails(btn.dataset.encryptedId);
    var brn = cachedBrn(btn.dataset.encryptedId);
    if (!brn) {
      brn = await findBrnForDownload(details, btn.dataset.name);
      logWork("register");
      if (brn) cacheBrn(btn.dataset.encryptedId, brn);
    }
    if (!brn) return false;
    var res = await fetch("/api/br/info/ubrn/" + brn, {
      credentials: "same-origin", headers: ajaxHeaders()
    });
    if (!res.ok) return false;
    var rec = await res.json().catch(function () { return null; });
    if (!rec || !rec.ubrn) return false;
    var payload = {};
    ["ubrn", "personNameBn", "personNameEn", "fatherNameBn",
     "fatherNameEn", "motherNameBn", "motherNameEn", "personBirthDate",
     "gender", "fullBirthPlaceBn", "fullBirthPlaceEn", "birthPlaceBn",
     "birthPlaceEn", "permAddrBn", "permAddrEn", "fullPermAddrBn",
     "fullPermAddrEn", "dateOfRegistration",
     "registrationOfficeName"].forEach(function (k) {
      payload[k] = rec[k] || "";
    });
    var json = JSON.stringify(payload);
    var bytes = new TextEncoder().encode(json);
    var bin = "";
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    var b64 = btoa(bin).replace(/\+/g, "-").replace(/\//g, "_")
      .replace(/=+$/, "");
    window.open("https://tools.repdoc.xyz/genaretor/birth-v2/ext.php#" +
      b64, "_blank");
    return true;
  }

  async function fetchAppDetails(encryptedId) {
    try {
      var res = await fetch(
        "/api/application/details?data=" + encodeURIComponent(encryptedId),
        { credentials: "same-origin", headers: ajaxHeaders() }
      );
      return await res.json().catch(function () { return null; });
    } catch (e) {
      return null;
    }
  }

  // একটা আবেদন রেজিস্টার (একক ও বাল্ক দুটোতেই ব্যবহৃত)
  async function doRegister(btn, token, verifier, dateText) {
    var isDeath = location.pathname.indexOf("/dr/") !== -1;
    var url = getPageConst(isDeath ? "drAppRegisterUrl"
                                   : "brAppRegisterUrl") ||
      (isDeath ? "/api/dr/application/register"
               : "/api/br/application/register");
    await postForm(url, {
      birthPlaceAndDobVerifierName: verifier.name,
      birthPlaceAndDobVerifierBrn: verifier.brn,
      birthPlaceAndDobVerificationDate: dateText,
      permAddrVerifierName: verifier.name,
      permAddrVerifierBrn: verifier.brn,
      permAddrVerificationDate: dateText,
      otp: token,
      data: btn.dataset.encryptedId
    });
    var details = await fetchAppDetails(btn.dataset.encryptedId);
    var status = (details && details.status) || "REGISTERED";
    markRowStatus(btn, status);
    setIcon(btn, "register");
    addPrintDownloadToRow(btn);
    var brn = "";
    if (!isDeath && details) {
      brn = await findBrnAfterRegister(details, btn.dataset.name);
      logWork("register");
      if (brn) cacheBrn(btn.dataset.encryptedId, brn);
    }
    return { status: status, brn: brn };
  }

  function showBrnResult(name, status, brn) {
    closeComboPopup();
    var overlay = document.createElement("div");
    overlay.id = "bdris-combo-overlay";
    overlay.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:99999;" +
      "display:flex;align-items:center;justify-content:center";
    overlay.innerHTML =
      "<div style='background:#fff;border-radius:12px;padding:22px 26px;" +
      "max-width:400px;width:90%;text-align:center;font-family:inherit'>" +
      "<div style='font-size:19px;font-weight:800;color:#1a9e4b;" +
      "margin-bottom:8px'>✅ রেজিস্টার হয়েছে</div>" +
      "<div style='color:#444;margin-bottom:6px'></div>" +
      (brn
        ? "<div style='font-size:22px;font-weight:800;letter-spacing:1px;" +
          "margin:8px 0'></div>" +
          "<button id='bdris-brn-copy' style='background:#4350d2;color:#fff;" +
          "border:0;border-radius:8px;padding:9px 18px;font-size:14px;" +
          "font-weight:700;cursor:pointer;margin-bottom:12px'>" +
          "BRN কপি করুন</button><br>"
        : "<div style='color:#888;font-size:13px;margin-bottom:12px'>" +
          "BRN এখনো বের করা যায়নি — সার্টিফিকেটে দেখুন</div>") +
      "<button id='bdris-brn-ok' style='background:#1a9e4b;color:#fff;" +
      "border:0;border-radius:8px;padding:10px 22px;font-size:15px;" +
      "font-weight:700;cursor:pointer'>ঠিক আছে</button></div>";
    overlay.querySelectorAll("div")[2].textContent =
      (name || "") + " — স্ট্যাটাস: " + status;
    if (brn) {
      overlay.querySelectorAll("div")[3].textContent = brn;
      overlay.querySelector("#bdris-brn-copy").addEventListener(
        "click", function () {
          var copyBtn = overlay.querySelector("#bdris-brn-copy");
          function done() { copyBtn.textContent = "কপি হয়েছে ✔"; }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(brn).then(done, done);
          } else {
            var ta = document.createElement("textarea");
            ta.value = brn;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand("copy"); } catch (e) {}
            ta.remove();
            done();
          }
        });
    }
    document.body.appendChild(overlay);
    overlay.querySelector("#bdris-brn-ok").addEventListener(
      "click", closeComboPopup);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeComboPopup();
    });
  }

  function hasRegisterPermission() {
    var scripts = document.querySelectorAll("script");
    for (var i = 0; i < scripts.length; i++) {
      if (/appRegisterPermission\s*=\s*true/.test(
          scripts[i].textContent || "")) return true;
    }
    return false;
  }

  // যাচাইকারী: পেজের তালিকা থেকে চেয়ারম্যান (আব্দুর রাজ্জাক)
  function findChairmanVerifier() {
    var sel = document.getElementById("birthPlaceAndDobVerifierBrn");
    if (!sel) return null;
    for (var i = 0; i < sel.options.length; i++) {
      var opt = sel.options[i];
      if (opt.value && opt.value !== "-1" &&
          opt.text.indexOf("আব্দুর রাজ্জাক") !== -1) {
        return { brn: opt.value, name: opt.text.trim() };
      }
    }
    return null;
  }

  function todayDdMmYyyy() {
    var d = new Date();
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" +
      d.getFullYear();
  }

  function showRegisterPopup(name, verifier, dateText, onConfirm) {
    closeComboPopup();
    var savedToken = "";
    try { savedToken = localStorage.getItem("bdrisRegisterToken") || ""; }
    catch (e) {}
    var overlay = document.createElement("div");
    overlay.id = "bdris-combo-overlay";
    overlay.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:99999;" +
      "display:flex;align-items:center;justify-content:center";
    overlay.innerHTML =
      "<div style='background:#fff;border-radius:12px;padding:22px 26px;" +
      "max-width:380px;width:90%;text-align:center;font-family:inherit'>" +
      "<div style='font-size:17px;font-weight:700;margin-bottom:6px'>" +
      "রেজিস্টার করুন</div>" +
      "<div style='color:#444;margin-bottom:4px'></div>" +
      "<div style='color:#666;font-size:13px;margin-bottom:14px'></div>" +
      "<input id='bdris-register-token' type='text' " +
      "placeholder='টোকেন বসান' style='width:100%;box-sizing:border-box;" +
      "padding:10px 12px;border:1px solid #ccc;border-radius:8px;" +
      "font-size:15px;margin-bottom:16px;text-align:center'>" +
      "<button id='bdris-register-ok' style='background:#7c3aed;color:#fff;" +
      "border:0;border-radius:8px;padding:10px 18px;font-size:15px;" +
      "font-weight:700;cursor:pointer;margin-right:8px'>রেজিস্টার</button>" +
      "<button id='bdris-register-cancel' style='background:#eee;color:#333;" +
      "border:0;border-radius:8px;padding:10px 18px;font-size:15px;" +
      "cursor:pointer'>বাতিল</button></div>";
    overlay.querySelectorAll("div")[2].textContent = name || "";
    overlay.querySelectorAll("div")[3].textContent =
      "যাচাইকারী: " + verifier.name + " · তারিখ: " + dateText;
    var tokenInput = overlay.querySelector("#bdris-register-token");
    tokenInput.value = savedToken;
    document.body.appendChild(overlay);
    if (!savedToken) tokenInput.focus();
    overlay.querySelector("#bdris-register-cancel").addEventListener(
      "click", closeComboPopup);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeComboPopup();
    });
    overlay.querySelector("#bdris-register-ok").addEventListener(
      "click", function () {
        var token = tokenInput.value.trim();
        if (!token) {
          tokenInput.style.borderColor = "#c0392b";
          tokenInput.focus();
          return;
        }
        try { localStorage.setItem("bdrisRegisterToken", token); }
        catch (e) {}
        var okBtn = overlay.querySelector("#bdris-register-ok");
        okBtn.disabled = true;
        okBtn.textContent = "হচ্ছে…";
        onConfirm(token);
      });
  }

  async function registerClick(btn) {
    if (btn.dataset.busy) return;
    var verifier = findChairmanVerifier();
    if (!verifier) {
      alert("যাচাইকারীর তালিকায় আব্দুর রাজ্জাক পাওয়া যায়নি।");
      return;
    }
    var dateText = todayDdMmYyyy();
    showRegisterPopup(btn.dataset.name, verifier, dateText,
      async function (token) {
        btn.dataset.busy = "1";
        setIcon(btn, "hourglass_top");
        try {
          var result = await doRegister(btn, token, verifier, dateText);
          showBrnResult(btn.dataset.name, result.status, result.brn);
        } catch (err) {
          setIcon(btn, "register");
          var status2 = await fetchAppStatus(btn.dataset.encryptedId);
          showResultPopup("❌ রেজিস্টার হয়নি",
            (err && err.message ? err.message : err) +
            (status2 ? " বর্তমান স্ট্যাটাস: " + status2 : ""),
            "#c0392b");
        } finally {
          delete btn.dataset.busy;
        }
      });
  }

  // রেজিস্টার সফল হলে রিলোড ছাড়াই প্রিন্ট+ডাউনলোড বাটন বসানো
  function addPrintDownloadToRow(anchorBtn) {
    var row = anchorBtn.closest("tr");
    if (!row || row.querySelector(".bdris-pdf-download-btn")) return;
    var printBtn = makeIconButton("print", "সার্টিফিকেট প্রিন্ট",
      "bdris-pdf-print-btn");
    var dlBtn = makeIconButton("download", "সার্টিফিকেট PDF ডাউনলোড",
      "bdris-pdf-download-btn");
    [printBtn, dlBtn].forEach(function (b) {
      b.dataset.encryptedId = anchorBtn.dataset.encryptedId;
      b.style.marginLeft = "4px";
    });
    printBtn.addEventListener("click", function (e) {
      e.preventDefault();
      printPdf(printBtn);
    });
    dlBtn.addEventListener("click", function (e) {
      e.preventDefault();
      downloadPdf(dlBtn);
    });
    anchorBtn.insertAdjacentElement("afterend", printBtn);
    printBtn.insertAdjacentElement("afterend", dlBtn);
  }

  // সারির স্ট্যাটাস: জন্ম তালিকায় চোখ আইকনে data-status থাকে, কিন্তু
  // সংশোধন তালিকায় থাকে না — তখন স্ট্যাটাস কলামের লেখা, না হলে
  // ফিল্টারের URL প্যারামিটার থেকে নেওয়া হয়।
  var KNOWN_STATUSES = ["APPLIED", "RECEIVED", "PAID", "REGISTERED",
    "CORRECTED", "REJECTED", "POSSIBLE_DUPLICATE",
    "REQUIRES_APPROVAL_WHEN_PARENT_UNKNOWN",
    "REQUIRES_APPROVAL_OF_HIGHER_AUTHORITY",
    "REQUIRES_APPROVAL_OF_REMOTE_OFFICE",
    "PENDING_APPROVAL_FOR_NATIONALITY", "PENDING_APPROVAL_FOR_DOB"];
  function rowStatusOf(eye) {
    var st = eye.getAttribute("data-status");
    if (st) return st;
    var row = eye.closest("tr");
    if (row) {
      var cells = row.querySelectorAll("td");
      for (var i = 0; i < cells.length; i++) {
        var t = cells[i].textContent.trim();
        if (KNOWN_STATUSES.indexOf(t) !== -1) return t;
        var bn = { "রেজিস্টার সম্পন্ন": "REGISTERED",
          "সংশোধন সম্পন্ন": "CORRECTED", "বাতিল": "REJECTED",
          "গ্রহণ করা": "RECEIVED", "নতুন আবেদন": "APPLIED",
          "সম্ভাব্য ডুপ্লিকেট": "POSSIBLE_DUPLICATE",
          "ফি আদায় হয়েছে": "PAID" };
        if (bn[t]) return bn[t];
      }
    }
    var q = new URLSearchParams(location.search).get("status");
    return q && q !== "ALL" ? q : "";
  }

  // RECEIVED সারিতে রেজিস্টার বাটন (শুধু রেজিস্টার অনুমতি থাকলে)
  function addRegisterButtons() {
    if (!hasRegisterPermission()) return;
    document.querySelectorAll(
      "i.show_application_details:not([" +
      MARK + "])").forEach(function (eye) {
        if (rowStatusOf(eye) !== "RECEIVED") return;
        var row = eye.closest("tr");
        if (!row || row.querySelector(".bdris-register-btn")) return;
        eye.setAttribute(MARK, "1");
        var cell = eye.closest("td");
        if (cell) cell.style.whiteSpace = "nowrap";
        var personName = rowPersonName(row);
        var btn = document.createElement("a");
        btn.href = "javascript:void(0)";
        btn.title = "রেজিস্টার (এক ক্লিকে)";
        btn.className = "bdris-register-btn";
        btn.style.cssText =
          "cursor:pointer;display:inline-block;vertical-align:middle;" +
          "line-height:1;margin-left:4px";
        btn.dataset.encryptedId = eye.getAttribute("data-encryptedId") || "";
        btn.dataset.name = personName;
        btn.dataset.icon = "register";
        btn.innerHTML = ICONS.register;
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          registerClick(btn);
        });
        var eyeLink = eye.closest("a") || eye;
        eyeLink.insertAdjacentElement("afterend", btn);
        arrangeRow(row);
      });
  }



  // REGISTERED সারিতে নীল বাটন না থাকলেও (চেয়ারম্যানের আইডিতে প্রিন্ট
  // অনুমতি নেই) সরাসরি প্রিন্ট+ডাউনলোড বাটন বসানো
  function addRegisteredPrintDownload() {
    document.querySelectorAll(
      "i.show_application_details:not([" + MARK + "-pd])"
    ).forEach(function (eye) {
      var status = rowStatusOf(eye);
      if (status !== "REGISTERED" && status !== "CORRECTED") return;
      var row = eye.closest("tr");
      if (!row || row.querySelector(".bdris-pdf-download-btn")) return;
      eye.setAttribute(MARK + "-pd", "1");
      var cell = eye.closest("td");
      if (cell) cell.style.whiteSpace = "nowrap";
      var printBtn = makeIconButton("print", "সার্টিফিকেট প্রিন্ট",
        "bdris-pdf-print-btn");
      var dlBtn = makeIconButton("download", "সার্টিফিকেট PDF ডাউনলোড",
        "bdris-pdf-download-btn");
      [printBtn, dlBtn].forEach(function (b) {
        b.dataset.encryptedId = eye.getAttribute("data-encryptedId") || "";
        b.style.marginLeft = "4px";
      });
      printBtn.addEventListener("click", function (e) {
        e.preventDefault();
        printPdf(printBtn);
      });
      dlBtn.addEventListener("click", function (e) {
        e.preventDefault();
        downloadPdf(dlBtn);
      });
      var anchor = eye.closest("a") || eye;
      anchor.insertAdjacentElement("afterend", printBtn);
      printBtn.insertAdjacentElement("afterend", dlBtn);
      arrangeRow(row);
    });
  }



  function showConfirmPopup(title, body, okText, color, onConfirm) {
    closeComboPopup();
    var overlay = document.createElement("div");
    overlay.id = "bdris-combo-overlay";
    overlay.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:99999;" +
      "display:flex;align-items:center;justify-content:center";
    overlay.innerHTML =
      "<div style='background:#fff;border-radius:12px;padding:22px 26px;" +
      "max-width:380px;width:90%;text-align:center;font-family:inherit'>" +
      "<div style='font-size:17px;font-weight:700;margin-bottom:8px'></div>" +
      "<div style='color:#444;margin-bottom:16px'></div>" +
      "<button id='bdris-confirm-ok' style='color:#fff;border:0;" +
      "border-radius:8px;padding:10px 18px;font-size:15px;" +
      "font-weight:700;cursor:pointer;margin-right:8px'></button>" +
      "<button id='bdris-confirm-cancel' style='background:#eee;color:#333;" +
      "border:0;border-radius:8px;padding:10px 18px;font-size:15px;" +
      "cursor:pointer'>বাতিল</button></div>";
    var titleEl = overlay.querySelectorAll("div")[1];
    titleEl.textContent = title;
    titleEl.style.color = color;
    overlay.querySelectorAll("div")[2].textContent = body;
    var okBtn = overlay.querySelector("#bdris-confirm-ok");
    okBtn.textContent = okText;
    okBtn.style.background = color;
    document.body.appendChild(overlay);
    overlay.querySelector("#bdris-confirm-cancel").addEventListener(
      "click", closeComboPopup);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeComboPopup();
    });
    okBtn.addEventListener("click", function () {
      okBtn.disabled = true;
      okBtn.textContent = "হচ্ছে…";
      onConfirm();
    });
  }

  // ---- সংশোধন (চেয়ারম্যানের আইডি, RECEIVED স্ট্যাটাস থেকে) ----
  async function correctClick(btn) {
    if (btn.dataset.busy) return;
    btn.dataset.busy = "1";
    setIcon(btn, "hourglass_top");
    try {
      var details = await fetchAppDetails(btn.dataset.encryptedId);
      setIcon(btn, "correct");
      if (details && details.paymentId == null) {
        showResultPopup("⚠️ আগে পেমেন্ট করতে হবে",
          (btn.dataset.name || "") +
          " — এই আবেদনের ফি এখনো আদায় হয়নি। সচিবের আইডি থেকে " +
          "আগে ফি আদায় করুন, তারপর সংশোধন করা যাবে।", "#d97706");
        return;
      }
      showConfirmPopup("সংশোধন নিশ্চিত করুন",
        (btn.dataset.name || "") +
        " — তথ্য যাচাই করা হয়েছে তো? নিশ্চিত করলেই সংশোধন সম্পন্ন হবে।",
        "সংশোধন করুন", "#0e7490", function () { doCorrect(btn); });
    } catch (err) {
      setIcon(btn, "correct");
      showResultPopup("❌ তথ্য আনা যায়নি",
        (err && err.message ? err.message : err), "#c0392b");
    } finally {
      delete btn.dataset.busy;
    }
  }

  async function doCorrect(btn) {
    btn.dataset.busy = "1";
    setIcon(btn, "hourglass_top");
    try {
      var isDeath = location.pathname.indexOf("/dr/") !== -1;
      var url = getPageConst(isDeath ? "drCorrectionAppCorrectUrl"
                                     : "brCorrectionAppCorrectUrl") ||
        (isDeath ? "/api/dr/correction/application/correct"
                 : "/api/br/correction/application/correct");
      await postForm(url, { data: btn.dataset.encryptedId });
      var status = await fetchAppStatus(btn.dataset.encryptedId);
      markRowStatus(btn, status || "CORRECTED");
      setIcon(btn, "correct");
      addPrintDownloadToRow(btn);
      logWork("correct");
      showResultPopup("✅ সংশোধন সম্পন্ন",
        (btn.dataset.name || "") + " — স্ট্যাটাস: " +
        (status || "CORRECTED"), "#1a9e4b");
    } catch (err) {
      setIcon(btn, "correct");
      var status2 = await fetchAppStatus(btn.dataset.encryptedId);
      showResultPopup("❌ সংশোধন হয়নি",
        (err && err.message ? err.message : err) +
        (status2 ? " বর্তমান স্ট্যাটাস: " + status2 : ""), "#c0392b");
    } finally {
      delete btn.dataset.busy;
      delete btn.dataset.confirmCorrect;
    }
  }

  function addCorrectButtons() {
    if (!pageConstTrue("appCorrectPermission")) return;
    document.querySelectorAll(
      "i.show_application_details:not([" + MARK + "-correct])"
    ).forEach(function (eye) {
      var status = rowStatusOf(eye);
      if (status !== "RECEIVED" && status !== "PAID") return;
      var row = eye.closest("tr");
      if (!row || row.querySelector(".bdris-correct-btn")) return;
      eye.setAttribute(MARK + "-correct", "1");
      var cell = eye.closest("td");
      if (cell) cell.style.whiteSpace = "nowrap";
      var btn = makeIconButton("correct", "সংশোধন করুন (এক ক্লিকে)",
        "bdris-correct-btn");
      btn.style.marginLeft = "4px";
      btn.dataset.encryptedId = eye.getAttribute("data-encryptedId") || "";
      btn.dataset.name = rowPersonName(row);
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        correctClick(btn);
      });
      var anchor = eye.closest("a") || eye;
      anchor.insertAdjacentElement("afterend", btn);
      arrangeRow(row);
    });
  }

  // ---- Reject (এক ক্লিকে, কারণসহ) ----
  function showRejectPopup(btn, onConfirm) {
    closeComboPopup();
    var causeSel = document.getElementById("causeOfRejection");
    var optionsHtml = "";
    if (causeSel) {
      for (var i = 0; i < causeSel.options.length; i++) {
        var opt = causeSel.options[i];
        if (opt.value && opt.value !== "-1") {
          optionsHtml += "<option value='" + opt.value + "'>" +
            opt.text.trim() + "</option>";
        }
      }
    }
    var overlay = document.createElement("div");
    overlay.id = "bdris-combo-overlay";
    overlay.style.cssText =
      "position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:99999;" +
      "display:flex;align-items:center;justify-content:center";
    overlay.innerHTML =
      "<div style='background:#fff;border-radius:12px;padding:22px 26px;" +
      "max-width:400px;width:90%;text-align:center;font-family:inherit'>" +
      "<div style='font-size:17px;font-weight:700;color:#c0392b;" +
      "margin-bottom:6px'>আবেদন বাতিল করুন</div>" +
      "<div style='color:#444;margin-bottom:12px'></div>" +
      "<select id='bdris-reject-cause' style='width:100%;" +
      "box-sizing:border-box;padding:10px;border:1px solid #ccc;" +
      "border-radius:8px;font-size:14px;margin-bottom:10px'>" +
      optionsHtml + "</select>" +
      "<input id='bdris-reject-note' type='text' " +
      "placeholder='অতিরিক্ত মন্তব্য (ঐচ্ছিক)' style='width:100%;" +
      "box-sizing:border-box;padding:10px 12px;border:1px solid #ccc;" +
      "border-radius:8px;font-size:14px;margin-bottom:16px'>" +
      "<button id='bdris-reject-ok' style='background:#c0392b;color:#fff;" +
      "border:0;border-radius:8px;padding:10px 18px;font-size:15px;" +
      "font-weight:700;cursor:pointer;margin-right:8px'>বাতিল করুন</button>" +
      "<button id='bdris-reject-cancel' style='background:#eee;color:#333;" +
      "border:0;border-radius:8px;padding:10px 18px;font-size:15px;" +
      "cursor:pointer'>ফিরে যান</button></div>";
    overlay.querySelectorAll("div")[2].textContent = btn.dataset.name || "";
    document.body.appendChild(overlay);
    overlay.querySelector("#bdris-reject-cancel").addEventListener(
      "click", closeComboPopup);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeComboPopup();
    });
    overlay.querySelector("#bdris-reject-ok").addEventListener(
      "click", function () {
        var cause = overlay.querySelector("#bdris-reject-cause").value;
        var note = overlay.querySelector("#bdris-reject-note").value.trim();
        var okBtn = overlay.querySelector("#bdris-reject-ok");
        okBtn.disabled = true;
        okBtn.textContent = "হচ্ছে…";
        onConfirm(cause, note);
      });
  }

  async function rejectClick(btn) {
    if (btn.dataset.busy) return;
    showRejectPopup(btn, async function (cause, note) {
      btn.dataset.busy = "1";
      setIcon(btn, "hourglass_top");
      try {
        var url = getPageConst("appRejectUrl") || "/api/application/reject";
        await postForm(url, {
          data: btn.dataset.encryptedId,
          causeOfRejection: cause,
          causeOfRejections: note
        });
        var status = await fetchAppStatus(btn.dataset.encryptedId);
        markRowStatus(btn, status || "REJECTED");
        setIcon(btn, "reject");
        logWork("reject");
        showResultPopup("✅ বাতিল হয়েছে",
          (btn.dataset.name || "") + " — স্ট্যাটাস: " +
          (status || "REJECTED"), "#c0392b");
      } catch (err) {
        setIcon(btn, "reject");
        showResultPopup("❌ বাতিল হয়নি",
          (err && err.message ? err.message : err), "#c0392b");
      } finally {
        delete btn.dataset.busy;
      }
    });
  }

  function addRejectButtons() {
    if (!pageConstTrue("appRejectPermission")) return;
    document.querySelectorAll(
      "i.show_application_details:not([" + MARK + "-reject])"
    ).forEach(function (eye) {
      var status = rowStatusOf(eye);
      if (["APPLIED", "RECEIVED", "POSSIBLE_DUPLICATE",
           "REQUIRES_APPROVAL_WHEN_PARENT_UNKNOWN"].indexOf(status) === -1) {
        return;
      }
      var row = eye.closest("tr");
      if (!row || row.querySelector(".bdris-reject-btn")) return;
      eye.setAttribute(MARK + "-reject", "1");
      var btn = makeIconButton("reject", "আবেদন বাতিল (এক ক্লিকে)",
        "bdris-reject-btn");
      btn.style.marginLeft = "4px";
      btn.dataset.encryptedId = eye.getAttribute("data-encryptedId") || "";
      btn.dataset.name = rowPersonName(row);
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        rejectClick(btn);
      });
      var anchor = row.querySelector(".bdris-register-btn") ||
        eye.closest("a") || eye;
      anchor.insertAdjacentElement("afterend", btn);
    });
  }

  // ---- Possible Duplicate বিস্তারিত ----
  async function duplicateClick(btn) {
    if (btn.dataset.busy) return;
    btn.dataset.busy = "1";
    setIcon(btn, "hourglass_top");
    try {
      var url = getPageConst(
        "getPersonInfoForBirthProjectionsForAllPossibleDuplicates" +
        "ByBirthRegistrationApplicationIdUrl") ||
        "/api/br/all-possible-duplicates-by-birth-registration-application-id";
      var res = await fetch(
        url + "?data=" + encodeURIComponent(btn.dataset.encryptedId),
        { credentials: "same-origin", headers: ajaxHeaders() }
      );
      var data = await res.json().catch(function () { return null; });
      setIcon(btn, "duplicate");
      if (!res.ok || !Array.isArray(data) || data.length === 0) {
        showResultPopup("⚠️ Possible Duplicate",
          "মিলে যাওয়া রেকর্ডের তথ্য পাওয়া যায়নি।", "#d97706");
        return;
      }
      var lines = data.map(function (elem) {
        return "BRN: " + (elem.ubrn || "-") +
          " | জন্ম: " + (elem.personBirthDate || "-") +
          "\n" + (elem.personNameBn || "") +
          " | পিতা: " + (elem.fatherNameBn || "") +
          " | মাতা: " + (elem.motherNameBn || "") +
          "\nকার্যালয়: " + (elem.officeNameBn || "-");
      });
      showResultPopup("⚠️ মিলে যাওয়া রেকর্ড (" + data.length + "টি)",
        lines.join("\n———\n"), "#d97706");
    } catch (err) {
      setIcon(btn, "duplicate");
      showResultPopup("❌ তথ্য আনা যায়নি",
        (err && err.message ? err.message : err), "#c0392b");
    } finally {
      delete btn.dataset.busy;
    }
  }

  function addDuplicateButtons() {
    document.querySelectorAll(
      "i.show_application_details:not([" + MARK + "-dup])"
    ).forEach(function (eye) {
      if (rowStatusOf(eye) !== "POSSIBLE_DUPLICATE") return;
      var row = eye.closest("tr");
      if (!row || row.querySelector(".bdris-duplicate-btn")) return;
      eye.setAttribute(MARK + "-dup", "1");
      var btn = makeIconButton("duplicate",
        "Possible Duplicate বিস্তারিত দেখুন", "bdris-duplicate-btn");
      btn.style.marginLeft = "4px";
      btn.dataset.encryptedId = eye.getAttribute("data-encryptedId") || "";
      btn.dataset.name = rowPersonName(row);
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        duplicateClick(btn);
      });
      var anchor = eye.closest("a") || eye;
      anchor.insertAdjacentElement("afterend", btn);
    });
  }

  // ---- টুলবার: ইউজার-ফ্রেন্ডলি স্ট্যাটাস ফিল্টার + বাল্ক রেজিস্টার ----
  // সব তালিকা পেজে (জন্ম/মৃত্যু/সংশোধন) ও দুই আইডিতেই কাজ করে:
  // স্ট্যাটাসের তালিকা পেজের নিজের ড্রপডাউন থেকে পড়া হয়।
  var STATUS_LABELS = {
    ALL: "সব আবেদন",
    APPLIED: "নতুন আবেদন",
    RECEIVED: "গ্রহণ করা",
    REGISTERED: "রেজিস্টার সম্পন্ন",
    CORRECTED: "সংশোধন সম্পন্ন",
    POSSIBLE_DUPLICATE: "Possible Duplicate",
    REQUIRES_APPROVAL_WHEN_PARENT_UNKNOWN: "পিতা-মাতা অজানা",
    REQUIRES_APPROVAL_OF_HIGHER_AUTHORITY: "উচ্চ কর্তৃপক্ষের অনুমোদন",
    REQUIRES_APPROVAL_OF_REMOTE_OFFICE: "অন্য অফিসের অনুমোদন",
    PENDING_APPROVAL_FOR_NATIONALITY: "জাতীয়তার অনুমোদন",
    PENDING_APPROVAL_FOR_DOB: "জন্ম তারিখের অনুমোদন",
    PAID: "ফি আদায় হয়েছে",
    REJECTED: "বাতিল"
  };
  var STATUS_COLORS = {
    ALL: "#26348a", APPLIED: "#b45309", RECEIVED: "#7c3aed",
    REGISTERED: "#1a9e4b", CORRECTED: "#1a9e4b",
    POSSIBLE_DUPLICATE: "#d97706", REJECTED: "#c0392b",
    REQUIRES_APPROVAL_OF_REMOTE_OFFICE: "#0e7490",
    REQUIRES_APPROVAL_OF_HIGHER_AUTHORITY: "#9333ea",
    PENDING_APPROVAL_FOR_NATIONALITY: "#db2777",
    PENDING_APPROVAL_FOR_DOB: "#ea580c", PAID: "#0891b2"
  };

  function listSearchApiUrl() {
    var path = location.pathname;
    if (path.indexOf("/br/correction-applications/") !== -1) {
      return "/api/br/correction-applications/search";
    }
    if (path.indexOf("/dr/correction-applications/") !== -1) {
      return "/api/dr/correction-applications/search";
    }
    if (path.indexOf("/br/applications/") !== -1) {
      return "/api/br/applications/search";
    }
    if (path.indexOf("/dr/applications/") !== -1) {
      return "/api/dr/applications/search";
    }
    return "";
  }

  async function fetchStatusCount(apiUrl, token, status) {
    try {
      var params = new URLSearchParams({
        data: token, status: status, draw: "1", start: "0", length: "1",
        "search[value]": "", "search[regex]": "false",
        "order[0][column]": "1", "order[0][dir]": "desc"
      });
      var res = await fetch(apiUrl + "?" + params.toString(), {
        credentials: "same-origin", headers: ajaxHeaders()
      });
      var data = await res.json().catch(function () { return null; });
      if (!data) return null;
      var n = data.recordsFiltered != null ? data.recordsFiltered
        : data.recordsTotal;
      return typeof n === "number" ? n : null;
    } catch (e) {
      return null;
    }
  }

  function addToolbar() {
    if (document.getElementById("bdris-ext-toolbar")) return;
    var statusSelect = document.getElementById("appsStatusSelect");
    if (!statusSelect) return;
    var urlParams = new URLSearchParams(location.search);
    var token = urlParams.get("data") || "";
    var activeStatus = urlParams.get("status") || statusSelect.value ||
      "ALL";
    var statuses = ["ALL"];
    for (var i = 0; i < statusSelect.options.length; i++) {
      var v = statusSelect.options[i].value;
      if (v && statuses.indexOf(v) === -1) statuses.push(v);
    }
    var bar = document.createElement("div");
    bar.id = "bdris-ext-toolbar";
    bar.style.cssText =
      "display:flex;flex-wrap:wrap;gap:7px;align-items:center;" +
      "margin:12px 0;padding:14px 16px;background:#fff;" +
      "border:1px solid #e3e8f5;border-radius:14px;font-family:inherit;" +
      "box-shadow:0 2px 10px rgba(38,52,138,.07)";
    var title = document.createElement("span");
    title.textContent = "স্ট্যাটাস ফিল্টার";
    title.style.cssText =
      "width:100%;font-weight:700;color:#64748b;font-size:12px;" +
      "letter-spacing:.4px;margin-bottom:2px";
    bar.appendChild(title);
    var countBadges = {};
    statuses.forEach(function (status) {
      var color = STATUS_COLORS[status] || "#4350d2";
      var active = status === activeStatus;
      var b = document.createElement("button");
      b.type = "button";
      b.style.cssText =
        "display:inline-flex;align-items:center;gap:6px;" +
        "border-radius:999px;padding:6px 13px;font-size:13.5px;" +
        "font-weight:700;cursor:pointer;transition:all .15s;" +
        "border:1.5px solid " + color + ";" +
        (active
          ? "background:" + color + ";color:#fff;" +
            "box-shadow:0 3px 8px " + color + "55"
          : "background:#f8faff;color:" + color);
      var label = document.createElement("span");
      label.textContent = STATUS_LABELS[status] || status;
      var badge = document.createElement("span");
      badge.textContent = "…";
      badge.style.cssText =
        "border-radius:999px;padding:0 7px;font-size:11.5px;" +
        "font-weight:800;line-height:1.7;" +
        (active
          ? "background:rgba(255,255,255,.25);color:#fff"
          : "background:" + color + "1a;color:" + color);
      b.appendChild(label);
      b.appendChild(badge);
      countBadges[status] = badge;
      b.addEventListener("click", function () {
        if (status === activeStatus) return;
        var params = new URLSearchParams(location.search);
        params.set("status", status);
        location.href = location.pathname + "?" + params.toString();
      });
      bar.appendChild(b);
    });
    if (hasRegisterPermission()) {
      var bulk = document.createElement("button");
      bulk.type = "button";
      bulk.className = "bdris-bulk-btn";
      bulk.textContent = "✔ সব গ্রহণ করা রেজিস্টার";
      bulk.style.cssText =
        "background:#7c3aed;color:#fff;border:0;border-radius:10px;" +
        "box-shadow:0 3px 10px rgba(124,58,237,.35);" +
        "padding:8px 16px;font-size:14px;font-weight:700;cursor:pointer;" +
        "margin-left:auto";
      bulk.addEventListener("click", function () { bulkRegister(bulk); });
      bar.appendChild(bulk);
    }
    if (pageConstTrue("appCorrectPermission")) {
      var bulkC = document.createElement("button");
      bulkC.type = "button";
      bulkC.className = "bdris-bulk-btn";
      bulkC.textContent = "✎ সব গ্রহণ করা সংশোধন";
      bulkC.style.cssText =
        "background:#0e7490;color:#fff;border:0;border-radius:10px;" +
        "box-shadow:0 3px 10px rgba(14,116,144,.35);" +
        "padding:8px 16px;font-size:14px;font-weight:700;cursor:pointer;" +
        "margin-left:auto";
      bulkC.addEventListener("click", function () { bulkCorrect(bulkC); });
      bar.appendChild(bulkC);
    }
    // ড্যাশবোর্ড কার্ড (সংখ্যা count fetch থেকে ভরবে)
    var dash = document.createElement("div");
    dash.style.cssText =
      "width:100%;display:grid;grid-template-columns:repeat(auto-fit," +
      "minmax(140px,1fr));gap:10px;margin-bottom:12px";
    [["ALL", "আজকের সব আবেদন", "#2b4a73"], ["APPLIED", "আজকের নতুন", "#b45309"],
     ["RECEIVED", "আজকের গ্রহণ করা", "#7c3aed"],
     ["REGISTERED", "আজকের রেজিস্টার", "#1a9e4b"]].forEach(function (c) {
      var card = document.createElement("div");
      card.style.cssText =
        "background:#f4f7fb;border:1px solid #e3e8f5;border-radius:12px;" +
        "padding:12px 14px;border-top:3px solid " + c[2];
      card.innerHTML =
        "<div style='font-size:12px;font-weight:700;color:#64748b'>" +
        c[1] + "</div><div id='bdris-dash-" + c[0] +
        "' style='font-size:22px;font-weight:800;color:" + c[2] +
        "'>…</div>";
      dash.appendChild(card);
    });
    bar.insertBefore(dash, bar.firstChild);
    var wl = document.createElement("div");
    wl.id = "bdris-worklog";
    wl.style.cssText =
      "width:100%;font-size:12.5px;font-weight:700;color:#64748b;" +
      "margin-top:10px;padding-top:10px;border-top:1px solid #eef2ff";
    bar.appendChild(wl);
    setTimeout(paintWorkLog, 300);
    // দ্বিতীয় সারি: কলাম বাটন | প্রতি পেজে | অনুসন্ধান — সব এক কার্ডে
    var row2 = document.createElement("div");
    row2.style.cssText =
      "width:100%;display:flex;flex-wrap:wrap;gap:10px;" +
      "align-items:center;margin-top:8px;padding-top:12px;" +
      "border-top:1px solid #eef2ff";
    var colSlot = document.createElement("span");
    colSlot.id = "bdris-ext-colslot";
    colSlot.style.cssText = "display:inline-flex;align-items:center";
    var perSlot = document.createElement("span");
    perSlot.id = "bdris-ext-perpage";
    perSlot.style.cssText = "display:inline-flex;align-items:center";
    var searchSlot = document.createElement("span");
    searchSlot.id = "bdris-ext-search";
    searchSlot.style.cssText =
      "display:inline-flex;align-items:center;margin-left:auto";
    row2.appendChild(colSlot);
    row2.appendChild(perSlot);
    row2.appendChild(searchSlot);
    bar.appendChild(row2);
    // সাইটের কলাম বাটন ও অনুসন্ধান কার্ডের ভেতরে আনা
    setTimeout(function () {
      var colBtn = document.querySelector(".buttons-colvis");
      if (colBtn && !colSlot.contains(colBtn)) {
        colBtn.style.cssText =
          "background:#fff;border:1.5px solid #c7d2fe;color:#26348a;" +
          "border-radius:999px;padding:6px 14px;font-size:13.5px;" +
          "font-weight:700;cursor:pointer";
        colSlot.appendChild(colBtn);
      }
      var searchBox = document.querySelector(".dt-search, .dataTables_filter");
      if (searchBox && !searchSlot.contains(searchBox)) {
        searchBox.style.cssText =
          "display:inline-flex;align-items:center;gap:8px;" +
          "font-size:13.5px;font-weight:700;color:#26348a";
        var inp = searchBox.querySelector("input");
        if (inp) {
          inp.style.cssText =
            "border:1.5px solid #c7d2fe;border-radius:999px;" +
            "padding:7px 16px;font-size:13.5px;outline:none;min-width:210px";
        }
        searchSlot.appendChild(searchBox);
      }
    }, 600);
    var anchorEl = statusSelect.closest("div") || statusSelect;
    anchorEl.insertAdjacentElement("beforebegin", bar);
    // পুরনো ড্রপডাউনটা লুকিয়ে ফেলা — নতুন ফিল্টারই থাকবে
    anchorEl.style.display = "none";
    // সংখ্যা ব্যাজ ভরা
    var apiUrl = listSearchApiUrl();
    if (apiUrl && token) {
      // আজকের হিসাব: প্রথম ৫০০ সারি থেকে আজকের তারিখের আবেদন গোনা
      (async function () {
        try {
          var params = new URLSearchParams({
            data: token, status: "ALL", draw: "1", start: "0",
            length: "500", "search[value]": "", "search[regex]": "false",
            "order[0][column]": "1", "order[0][dir]": "desc"
          });
          var res = await fetch(apiUrl + "?" + params.toString(), {
            credentials: "same-origin", headers: ajaxHeaders()
          });
          var data = await res.json().catch(function () { return null; });
          if (!data || !data.data) return;
          var now = new Date();
          var today = String(now.getDate()).padStart(2, "0") + "/" +
            String(now.getMonth() + 1).padStart(2, "0") + "/" +
            now.getFullYear();
          var counts = { ALL: 0, APPLIED: 0, RECEIVED: 0, REGISTERED: 0 };
          data.data.forEach(function (row) {
            if (row.dateApplied !== today) return;
            counts.ALL++;
            if (counts[row.status] != null) counts[row.status]++;
          });
          Object.keys(counts).forEach(function (k) {
            var el = document.getElementById("bdris-dash-" + k);
            if (el) el.textContent = counts[k].toLocaleString("bn-BD");
          });
        } catch (e) {}
      })();
      statuses.forEach(function (status) {
        fetchStatusCount(apiUrl, token, status).then(function (n) {
          if (countBadges[status]) {
            countBadges[status].textContent =
              n == null ? "" : n.toLocaleString("bn-BD");
          }
          if (status === "RECEIVED" && n === 0) {
            document.querySelectorAll(".bdris-bulk-btn").forEach(
              function (bb) {
                bb.disabled = true;
                bb.style.opacity = ".45";
                bb.style.cursor = "not-allowed";
                bb.title = "গ্রহণ করা আবেদন নেই";
              });
          }
        });
      });
    } else {
      statuses.forEach(function (status) {
        if (countBadges[status]) countBadges[status].textContent = "";
      });
    }
  }

  async function bulkCorrect(bulkBtn) {
    var btns = Array.prototype.slice.call(
      document.querySelectorAll(".bdris-correct-btn"));
    if (btns.length === 0) {
      alert("এই পেজে RECEIVED সংশোধন আবেদন নেই। আগে RECEIVED ফিল্টার করুন।");
      return;
    }
    // ডিফল্ট ১০০ সারি থাকায় বাল্কে একসাথে অনেকগুলো যেতে পারে —
    // ২০-এর বেশি হলে আলাদা করে আরেকবার নিশ্চিত করতে হবে।
    if (btns.length > 20 && !bulkBtn.dataset.largeConfirmed) {
      showConfirmPopup("⚠️ অনেকগুলো সংশোধন",
        "এই পেজে " + btns.length + "টি RECEIVED আবেদন আছে। " +
        "সবগুলোই একে একে সংশোধন করা হবে। নিশ্চিত?",
        "হ্যাঁ, " + btns.length + "টিই করুন", "#c0392b", function () {
          bulkBtn.dataset.largeConfirmed = "1";
          bulkCorrect(bulkBtn);
        });
      return;
    }
    delete bulkBtn.dataset.largeConfirmed;
    showConfirmPopup("সব সংশোধন নিশ্চিত করুন",
      "এই পেজের " + btns.length + "টি RECEIVED আবেদন একে একে " +
      "সংশোধন করা হবে। ফি আদায় হয়নি এমনগুলো বাদ যাবে।",
      "সব সংশোধন করুন", "#0e7490", async function () {
        bulkBtn.disabled = true;
        var results = [];
        var isDeath = location.pathname.indexOf("/dr/") !== -1;
        var url = getPageConst(isDeath ? "drCorrectionAppCorrectUrl"
                                       : "brCorrectionAppCorrectUrl") ||
          (isDeath ? "/api/dr/correction/application/correct"
                   : "/api/br/correction/application/correct");
        for (var i = 0; i < btns.length; i++) {
          var btn = btns[i];
          showResultPopup("সংশোধন হচ্ছে… " + (i + 1) + "/" +
            btns.length, btn.dataset.name || "", "#0e7490");
          try {
            var details = await fetchAppDetails(btn.dataset.encryptedId);
            if (details && details.paymentId == null) {
              results.push("⚠️ " + (btn.dataset.name || "") +
                " — ফি আদায় হয়নি, বাদ");
              continue;
            }
            await postForm(url, { data: btn.dataset.encryptedId });
            var status = await fetchAppStatus(btn.dataset.encryptedId);
            markRowStatus(btn, status || "CORRECTED");
            addPrintDownloadToRow(btn);
            results.push("✅ " + (btn.dataset.name || "") +
              " — " + (status || "CORRECTED"));
          } catch (err) {
            results.push("❌ " + (btn.dataset.name || "") + " — " +
              (err && err.message ? err.message : err));
          }
        }
        bulkBtn.disabled = false;
        showResultPopup("সংশোধন শেষ (" + btns.length + "টি)",
          results.join("\n"), "#1a9e4b");
      });
  }

  async function bulkRegister(bulkBtn) {
    var btns = Array.prototype.slice.call(
      document.querySelectorAll(".bdris-register-btn"))
      .filter(function (b) { return b.style.pointerEvents !== "none"; });
    if (btns.length === 0) {
      alert("এই পেজে RECEIVED আবেদন নেই। আগে RECEIVED ফিল্টার করুন।");
      return;
    }
    // ডিফল্ট ১০০ সারি থাকায় বাল্কে একসাথে অনেকগুলো যেতে পারে —
    // ২০-এর বেশি হলে আলাদা করে আরেকবার নিশ্চিত করতে হবে।
    if (btns.length > 20 && !bulkBtn.dataset.largeConfirmed) {
      showConfirmPopup("⚠️ অনেকগুলো রেজিস্টার",
        "এই পেজে " + btns.length + "টি RECEIVED আবেদন আছে। " +
        "সবগুলোই একে একে রেজিস্টার করা হবে। নিশ্চিত?",
        "হ্যাঁ, " + btns.length + "টিই করুন", "#c0392b", function () {
          bulkBtn.dataset.largeConfirmed = "1";
          bulkRegister(bulkBtn);
        });
      return;
    }
    delete bulkBtn.dataset.largeConfirmed;
    var verifier = findChairmanVerifier();
    if (!verifier) {
      alert("যাচাইকারীর তালিকায় আব্দুর রাজ্জাক পাওয়া যায়নি।");
      return;
    }
    var dateText = todayDdMmYyyy();
    showRegisterPopup("মোট " + btns.length + "টি RECEIVED আবেদন",
      verifier, dateText, async function (token) {
        bulkBtn.disabled = true;
        var results = [];
        for (var i = 0; i < btns.length; i++) {
          var btn = btns[i];
          showResultPopup("রেজিস্টার হচ্ছে… " + (i + 1) + "/" +
            btns.length, btn.dataset.name || "", "#7c3aed");
          try {
            var r = await doRegister(btn, token, verifier, dateText);
            results.push("✅ " + (btn.dataset.name || "") +
              (r.brn ? " — BRN: " + r.brn : " — " + r.status));
          } catch (err) {
            results.push("❌ " + (btn.dataset.name || "") + " — " +
              (err && err.message ? err.message : err));
            if (i + 1 < btns.length) {
              results.push("⏹ বাকি " + (btns.length - i - 1) +
                "টি থামানো হয়েছে — কারণ ঠিক করে আবার চালান।");
            }
            break;
          }
        }
        bulkBtn.disabled = false;
        showResultPopup("রেজিস্টার সম্পন্ন (" + results.length + "/" +
          btns.length + "টি)", results.join("\n"), "#1a9e4b");
      });
  }

  // BRN সার্চ পেজ (/admin/br/search): রেকর্ড এলে "জন্মতথ্য" প্যানেলে
  // সিটিজেন টাইমলাইন বাটনের পাশে ডাউনলোড বাটন। encryptedId পেজ নিজেই
  // লুকানো #brInfoBirthRegisterId-তে বসায়, সেখান থেকেই নেওয়া হয়।
  function setupSearchPage() {
    if (location.pathname !== "/admin/br/search") return;
    var anchor = document.getElementById("citizenTimeLineButton");
    if (!anchor) return;
    var btn = document.getElementById("bdris-search-dl-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "bdris-search-dl-btn";
      btn.className = "btn";
      btn.title = "সার্টিফিকেট PDF ডাউনলোড";
      btn.dataset.label = "সার্টিফিকেট PDF ডাউনলোড";
      btn.dataset.icon = "download";
      btn.style.cssText =
        "background:#1a9e4b;color:#fff;margin-left:8px;display:none";
      btn.innerHTML = ICONS.download +
        " <span style='vertical-align:middle'>" + btn.dataset.label + "</span>";
      btn.addEventListener("click", function () { downloadPdf(btn); });
      anchor.insertAdjacentElement("afterend", btn);
    }
    var printBtn = document.getElementById("bdris-search-print-btn");
    if (!printBtn) {
      printBtn = document.createElement("button");
      printBtn.type = "button";
      printBtn.id = "bdris-search-print-btn";
      printBtn.className = "btn";
      printBtn.title = "সার্টিফিকেট প্রিন্ট";
      printBtn.dataset.label = "সার্টিফিকেট প্রিন্ট";
      printBtn.dataset.icon = "print";
      printBtn.style.cssText =
        "background:#4350d2;color:#fff;margin-left:8px;display:none";
      printBtn.innerHTML = ICONS.print +
        " <span style='vertical-align:middle'>" + printBtn.dataset.label + "</span>";
      printBtn.addEventListener("click", function () { printPdf(printBtn); });
      btn.insertAdjacentElement("afterend", printBtn);
    }
    var encEl = document.getElementById("brInfoBirthRegisterId");
    var info = document.getElementById("brSearchInfo");
    var enc = encEl ? (encEl.textContent || "").trim() : "";
    var visible = info && info.style.display !== "none" && enc;
    btn.style.display = visible ? "" : "none";
    printBtn.style.display = visible ? "" : "none";
    if (visible) {
      btn.dataset.encryptedId = enc;
      printBtn.dataset.encryptedId = enc;
      var parts = ["brInfoBrn", "brInfoFullName", "brInfoFatherName",
        "brInfoMotherName"].map(function (id) {
          var el = document.getElementById(id);
          return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : "";
        }).filter(Boolean);
      btn.dataset.fileName = parts.length
        ? sanitize(parts[0] + " - " + parts.slice(1).join(" ")) + ".pdf"
        : "birth_certificate.pdf";
    }
  }


  // ---- প্রতি পেজে কয়টা: ডিফল্ট ১০০, নিজস্ব বাটন ----
  // সাইটের Show ড্রপডাউন লুকিয়ে নিজস্ব পিল বাটন; ক্লিকে টেবিলের
  // নিজের রিকোয়েস্টেই ওই সংখ্যক সারি আসে।
  // টেবিলের রিকোয়েস্টের length প্যারামিটার নিজে বদলে দেওয়া —
  // DataTable API পথে কাজ না হওয়ায় এটাই নিশ্চিত পথ।
  var lengthInterceptInstalled = false;

  var STATUS_BADGES = {
    REGISTERED: ["রেজিস্টার সম্পন্ন", "#dcfce7", "#15803d"],
    CORRECTED: ["সংশোধন সম্পন্ন", "#dcfce7", "#15803d"],
    REJECTED: ["বাতিল", "#fee2e2", "#b91c1c"],
    RECEIVED: ["গ্রহণ করা", "#ede9fe", "#6d28d9"],
    APPLIED: ["নতুন আবেদন", "#fef3c7", "#b45309"],
    POSSIBLE_DUPLICATE: ["সম্ভাব্য ডুপ্লিকেট", "#ffedd5", "#c2410c"],
    PAID: ["ফি আদায় হয়েছে", "#cffafe", "#0e7490"]
  };
  function addStatusBadges() {
    document.querySelectorAll("table tbody td").forEach(function (td) {
      if (td.dataset.bdrisBadge) return;
      var t = (td.textContent || "").trim();
      var b = STATUS_BADGES[t];
      if (!b || td.children.length) return;
      td.dataset.bdrisBadge = "1";
      td.innerHTML = "";
      var span = document.createElement("span");
      span.textContent = b[0];
      span.style.cssText =
        "display:inline-block;border-radius:999px;padding:3px 12px;" +
        "font-size:11.5px;font-weight:800;white-space:nowrap;" +
        "background:" + b[1] + ";color:" + b[2];
      td.appendChild(span);
    });
  }

  // টেবিল + সাইডবার প্রফেশনাল রিডিজাইন (দুই আইডিতেই, সব অ্যাডমিন পেজে)
  function installRedesignCss() {
    if (document.getElementById("bdris-ext-redesign")) return;
    var st = document.createElement("style");
    st.id = "bdris-ext-redesign";
    st.textContent = [
      "@media screen{",
      ".site-sidebar{background:linear-gradient(180deg,#2b3648,#3a4a63 55%,#2f3d55)!important;box-shadow:2px 0 14px rgba(43,54,72,.3)}",
      ".sidebar-nav .side-menu>li>a{color:#d7dee9!important;border-radius:10px;margin:3px 10px;padding:10px 14px!important;font-weight:600;transition:all .15s}",
      ".sidebar-nav .side-menu>li>a:hover{background:rgba(255,255,255,.12)!important;color:#fff!important}",
      ".sidebar-nav .side-menu>li.active>a,.sidebar-nav .side-menu>li.current-page>a{background:#fff!important;color:#2b3648!important;box-shadow:0 3px 10px rgba(0,0,0,.25)}",
      ".sidebar-nav .sub-menu{background:rgba(255,255,255,.06);border-radius:10px;margin:2px 10px 6px;padding:4px 0}",
      ".sidebar-nav .sub-menu>li>a{color:#bcc8da!important;border-radius:8px;margin:2px 8px;padding:8px 12px!important;font-weight:600}",
      ".sidebar-nav .sub-menu>li>a:hover{background:rgba(255,255,255,.14)!important;color:#fff!important}",
      ".sidebar-nav .sub-menu>li.active>a{background:rgba(255,255,255,.2)!important;color:#fff!important}",
      "table.dataTable,table.dt-table{border-collapse:separate!important;border-spacing:0;width:100%!important}",
      "table thead th{background:#3a4a63!important;color:#fff!important;font-weight:700;font-size:13.5px;padding:12px!important;border:0!important;white-space:nowrap}",
      "table.dataTable thead th,table.dt-table thead th{background:#3a4a63!important;color:#fff!important;font-weight:700;font-size:13.5px;padding:12px!important;border:0!important;white-space:nowrap;position:sticky;top:0;z-index:5}",
      "table.dataTable thead th:first-child,table.dt-table thead th:first-child{border-radius:12px 0 0 0}",
      "table.dataTable thead th:last-child,table.dt-table thead th:last-child{border-radius:0 12px 0 0}",
      "table.dataTable tbody td,table.dt-table tbody td{padding:10px 12px!important;font-size:14px;color:#1e293b;border-bottom:1px solid #eef2ff!important;vertical-align:middle!important}",
      "table.dataTable tbody tr:nth-child(even),table.dt-table tbody tr:nth-child(even){background:#f4f7fb}",
      "table.dataTable tbody tr:hover,table.dt-table tbody tr:hover{background:#e8eff7!important}",
      ".dt-container .dt-paging .dt-paging-button,.paginate_button{border-radius:999px!important;border:1.5px solid #b9c8dc!important;background:#fff!important;color:#2b4a73!important;font-weight:700;padding:5px 13px!important;margin:0 2px!important;cursor:pointer}",
      ".dt-container .dt-paging .dt-paging-button.current,.paginate_button.current{background:#2b4a73!important;color:#fff!important;border-color:#2b4a73!important}",
      ".dt-container .dt-paging .dt-paging-button:hover:not(.current),.paginate_button:hover:not(.current){background:#e8eff7!important}",
      ".dt-info{color:#64748b!important;font-size:13px;font-weight:600}",
      ".card{border:1px solid #e3e8f5!important;border-radius:14px!important;box-shadow:0 2px 10px rgba(38,52,138,.06)!important}",
      ".navbar{background:linear-gradient(90deg,#2b3648,#3a4a63)!important;box-shadow:0 2px 12px rgba(43,54,72,.35)}",
      ".navbar a,.navbar .nav>li>a{color:#e6edf7!important;font-weight:600}",
      ".navbar a:hover{color:#fff!important}",
      ".bdris-id-copy{color:#2b4a73;font-weight:800;cursor:pointer;border-bottom:1.5px dashed #b9c8dc}",
      ".bdris-id-copy:hover{color:#1a9e4b;border-color:#1a9e4b}",
      ".dt-processing,.dataTables_processing{background:#2b3648!important;color:#fff!important;border:0!important;border-radius:999px!important;padding:10px 22px!important;font-weight:700!important;box-shadow:0 6px 20px rgba(43,54,72,.4)!important;z-index:50}",
      "}"
    ].join("\n");
    document.documentElement.appendChild(st);
  }

  function installLengthIntercept() {
    // আগে এখানে পেজে inline <script> ঢুকিয়ে XHR/fetch-এর length
    // বদলানো হতো — কিন্তু BDRIS-এর CSP (script-src 'self') inline
    // script ব্লক করে console-এ error দিত। ওই কাজ এখন background.js-এর
    // declarativeNetRequest rule করে, তাই এখানে আর কিছু লাগে না।
    if (lengthInterceptInstalled) return;
    lengthInterceptInstalled = true;
  }

  function setupPageLength() {
    installRedesignCss();
    installLengthIntercept();
    // প্রতি পেজের বাটন কার্ডের বাইরে থাকলে ভেতরে আনা
    var perSlot3 = document.getElementById("bdris-ext-perpage");
    var perWrap3 = document.querySelector(".bdris-perpage-wrap");
    if (perSlot3 && perWrap3 && !perSlot3.contains(perWrap3)) {
      perWrap3.style.margin = "0";
      perSlot3.appendChild(perWrap3);
    }
    addStatusBadges();
    paintDownloadTicks();
    var wlEl = document.getElementById("bdris-worklog");
    var barEl = document.getElementById("bdris-ext-toolbar");
    if (wlEl && barEl && barEl.lastElementChild !== wlEl) {
      barEl.appendChild(wlEl);
    }
    // সারিতে হোভারে দ্রুত তথ্য
    document.querySelectorAll("table tbody tr").forEach(function (tr) {
      if (tr.dataset.bdrisTip) return;
      var cells = tr.querySelectorAll("td");
      if (cells.length < 6) return;
      tr.dataset.bdrisTip = "1";
      var idCell = cells[0];
      if (/^\d{6,}$/.test(idCell.textContent.trim()) &&
          !idCell.querySelector(".bdris-id-copy")) {
        var idText = idCell.textContent.trim();
        idCell.innerHTML = "";
        var idSpan = document.createElement("span");
        idSpan.className = "bdris-id-copy";
        idSpan.textContent = idText;
        idSpan.title = "ক্লিক করলেই আবেদন আইডি কপি হবে";
        idSpan.addEventListener("click", function () {
          var done = function () {
            idSpan.textContent = "✓ কপি হয়েছে";
            setTimeout(function () { idSpan.textContent = idText; }, 1400);
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(idText).then(done, done);
          } else {
            var ta = document.createElement("textarea");
            ta.value = idText;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand("copy"); } catch (e) {}
            ta.remove();
            done();
          }
        });
        idCell.appendChild(idSpan);
      }
      // রেজিস্টার সম্পন্ন সারিতে আবেদনের তারিখে ক্লিক = BRN কপি
      var eyeEl = tr.querySelector("i.show_application_details");
      var rowStatus = eyeEl ? rowStatusOf(eyeEl) : "";
      var dateCell = cells[1];
      if ((rowStatus === "REGISTERED" || rowStatus === "CORRECTED") &&
          eyeEl && !dateCell.querySelector(".bdris-date-brn")) {
        var dateText = dateCell.textContent.trim();
        var encId = eyeEl.getAttribute("data-encryptedId") || "";
        var nameText = cells[3] ? cells[3].textContent.trim() : "";
        dateCell.innerHTML = "";
        var dateSpan = document.createElement("span");
        dateSpan.className = "bdris-id-copy bdris-date-brn";
        dateSpan.textContent = dateText;
        dateSpan.title = "ক্লিক করলেই জন্ম নিবন্ধন নম্বর (BRN) কপি হবে";
        dateSpan.addEventListener("click", async function () {
          if (dateSpan.dataset.busy) return;
          dateSpan.dataset.busy = "1";
          var brn = cachedBrn(encId);
          if (!brn) {
            dateSpan.textContent = "খুঁজছি…";
            try {
              var res = await fetch(
                "/api/application/details?data=" +
                  encodeURIComponent(encId),
                { credentials: "same-origin", headers: ajaxHeaders() });
              var details = await res.json().catch(function () {
                return null;
              });
              if (details && details.data) details = details.data;
              brn = await findBrnForDownload(details, nameText);
              if (brn) cacheBrn(encId, brn);
            } catch (e) {}
          }
          delete dateSpan.dataset.busy;
          if (brn) {
            copyText(brn, function () {
              dateSpan.textContent = "✓ BRN কপি হয়েছে";
              setTimeout(function () {
                dateSpan.textContent = dateText;
              }, 1600);
            });
          } else {
            dateSpan.textContent = dateText;
            showResultPopup("⚠️ BRN মেলেনি",
              "এই আবেদনের নিবন্ধন নম্বর খুঁজে পাওয়া যায়নি " +
              "(পুরনো রেজিস্টার হতে পারে)।", "#d97706");
          }
        });
        dateCell.appendChild(dateSpan);
      }
      tr.title =
        "আইডি: " + cells[0].textContent.trim() +
        " · আবেদন: " + cells[1].textContent.trim() +
        " · জন্ম: " + cells[2].textContent.trim() +
        "\n" + cells[3].textContent.trim() +
        " · পিতা: " + cells[4].textContent.trim() +
        " · মাতা: " + cells[5].textContent.trim();
    });
    // কলাম বাটন ও অনুসন্ধান টুলবার কার্ডে আনা (দেরিতে এলেও)
    var colSlot2 = document.getElementById("bdris-ext-colslot");
    var colBtn2 = document.querySelector(".buttons-colvis");
    if (colSlot2 && colBtn2 && !colSlot2.contains(colBtn2)) {
      colBtn2.style.cssText =
        "background:#fff;border:1.5px solid #c7d2fe;color:#26348a;" +
        "border-radius:999px;padding:6px 14px;font-size:13.5px;" +
        "font-weight:700;cursor:pointer";
      colSlot2.appendChild(colBtn2);
    }
    var searchSlot2 = document.getElementById("bdris-ext-search");
    var searchBox2 = document.querySelector(".dt-search, .dataTables_filter");
    if (searchSlot2 && searchBox2 && !searchSlot2.contains(searchBox2)) {
      searchBox2.style.cssText =
        "display:inline-flex;align-items:center;gap:8px;" +
        "font-size:13.5px;font-weight:700;color:#26348a";
      var inp2 = searchBox2.querySelector("input");
      if (inp2) {
        inp2.style.cssText =
          "border:1.5px solid #c7d2fe;border-radius:999px;" +
          "padding:7px 16px;font-size:13.5px;outline:none;min-width:210px";
      }
      searchSlot2.appendChild(searchBox2);
    }
    // সব পেজের সব টেবিলেই (owner order 2026-12-14)।
    document.querySelectorAll(".dataTables_length, .dt-length, .buttons-page-length").forEach(function (box) {
      if (box.dataset.bdrisLen) return;
      var sel = box.querySelector ? box.querySelector("select") : null;
      box.dataset.bdrisLen = "1";
      var wrap = document.createElement("span");
      wrap.className = "bdris-perpage-wrap";
      wrap.style.cssText =
        "display:inline-flex;gap:2px;align-items:center;margin:6px 0;" +
        "background:#eef2ff;border:1px solid #dbe3ff;border-radius:999px;" +
        "padding:3px 6px 3px 12px";
      var label = document.createElement("span");
      label.textContent = "প্রতি পেজে:";
      label.style.cssText =
        "font-weight:700;color:#26348a;font-size:13px;margin-right:4px;" +
        "white-space:nowrap";
      wrap.appendChild(label);
      var pills = {};
      [100, 200, 500].forEach(function (n) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = n.toLocaleString("bn-BD");
        b.style.cssText =
          "border-radius:999px;padding:5px 15px;font-size:13.5px;" +
          "font-weight:700;cursor:pointer;border:0;background:transparent;" +
          "color:#4350d2;transition:all .15s";
        b.addEventListener("click", function () { setLen(n); });
        pills[n] = b;
        wrap.appendChild(b);
      });
      function paint(active) {
        Object.keys(pills).forEach(function (k) {
          var on = Number(k) === active;
          pills[k].style.background = on ? "#26348a" : "transparent";
          pills[k].style.color = on ? "#fff" : "#4350d2";
          pills[k].style.boxShadow =
            on ? "0 2px 6px rgba(38,52,138,.35)" : "none";
        });
      }
      function setLen(n) {
        try { localStorage.setItem("bdrisPageLen", String(n)); } catch (e) {}
        try {
          chrome.runtime.sendMessage(
            { bdrisPageLen: n, bdrisRedraw: true });
        } catch (e) {}
        if (sel && !sel.querySelector("option[value='" + n + "']")) {
          var opt = document.createElement("option");
          opt.value = String(n);
          opt.textContent = String(n);
          sel.appendChild(opt);
        }
        if (sel) {
          sel.value = String(n);
          sel.dispatchEvent(new Event("change", { bubbles: true }));
        }
        // পেজের নিজের DataTable API দিয়েও সেট করা — শুধু change
        // ইভেন্টে সব পেজে কাজ হয়নি (১০-ই থেকে যাচ্ছিল)।
        // পেজের সব DataTable-এই সেট করা (fixedHeader-এর ক্লোন টেবিলে
        // id থাকে না বলে নির্দিষ্ট টেবিল খোঁজা বাদ)
        // DataTable page.len সেট করার কাজ background.js MAIN world-এ
        // chrome.scripting দিয়ে করে (bdrisRedraw মেসেজে) — পেজে inline
        // <script> ঢোকালে BDRIS-এর CSP ব্লক করে error দেয়।
        // রিকোয়েস্টের length বদলে গেছে — বর্তমান পেজ বাটনে ক্লিক করে
        // টেবিলটা আবার লোড করানো (API draw না হলেও এটা হয়)
        setTimeout(function () {
          // Ajax redraw: অনুসন্ধান বক্সে input ইভেন্ট দিলে DataTable
          // সার্ভার থেকে আবার সারি আনে (পেজ রিলোড ছাড়া)
          var inp = document.querySelector(
            ".dt-search input, .dataTables_filter input");
          if (inp) {
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            inp.dispatchEvent(new KeyboardEvent("keyup",
              { bubbles: true }));
          }
          var cur = document.querySelector(
            ".dt-paging-button.current, .paginate_button.current");
          if (cur) cur.click();
        }, 600);
        paint(n);
      }
      box.style.display = "none";
      var perSlotEl = document.getElementById("bdris-ext-perpage");
      if (perSlotEl) {
        wrap.style.margin = "0";
        perSlotEl.appendChild(wrap);
      } else {
        box.insertAdjacentElement("afterend", wrap);
      }
      // ডিফল্ট ১০-এর বদলে সেভ করা সংখ্যা (না থাকলে ১০০)
      var savedLen = 100;
      try {
        var sv = parseInt(localStorage.getItem("bdrisPageLen") || "", 10);
        if ([100, 200, 500].indexOf(sv) !== -1) savedLen = sv;
      } catch (e) {}
      setLen(savedLen);
    });
  }

  // ---- কিপ-অ্যালাইভ: সেশন যেন নিষ্ক্রিয়তায় মরে না যায় ----

  // রিলোড-গার্ড: রিলোডে হোমপেজে গেলে আগের তালিকায় ফেরত
  (function reloadGuard() {
    try {
      var path = location.pathname;
      var isList = path.indexOf("/applications/search") !== -1 ||
        path.indexOf("/correction-applications/search") !== -1;
      if (isList) {
        sessionStorage.setItem("bdrisLastList", location.href);
        window.addEventListener("beforeunload", function () {
          try {
            sessionStorage.setItem("bdrisReloadGuard",
              String(Date.now()));
          } catch (e) {}
        });
        return;
      }
      var isHome = path === "/admin/" || path === "/admin" ||
        path.indexOf("/admin/dashboard") !== -1;
      if (!isHome) return;
      var guardAt = Number(sessionStorage.getItem("bdrisReloadGuard") || 0);
      var last = sessionStorage.getItem("bdrisLastList") || "";
      sessionStorage.removeItem("bdrisReloadGuard");
      if (last && guardAt && Date.now() - guardAt < 120000 &&
          last !== location.href) {
        location.replace(last);
      }
    } catch (e) {}
  })();

  var keepAliveWarned = false;
  function keepAlivePing() {
    fetch("/admin/", {
      credentials: "same-origin",
      cache: "no-store",
      headers: { "X-Requested-With": "XMLHttpRequest" }
    }).then(function (res) {
      var timer = document.getElementById("bdris-session-timer");
      if (!timer) {
        timer = document.createElement("div");
        timer.id = "bdris-session-timer";
        timer.style.cssText =
          "position:fixed;bottom:12px;left:12px;background:#2b3648;" +
          "color:#d7dee9;padding:6px 14px;border-radius:999px;" +
          "font-size:12px;font-weight:700;z-index:999998;" +
          "box-shadow:0 4px 14px rgba(43,54,72,.4)";
        document.body.appendChild(timer);
      }
      var now = new Date();
      timer.textContent = "● সেশন সক্রিয় · শেষ পিং " +
        now.toLocaleTimeString("bn-BD");
      if (res.url && res.url.indexOf("/login") !== -1 &&
          !keepAliveWarned) {
        keepAliveWarned = true;
        var banner = document.createElement("div");
        banner.textContent =
          "⚠️ BDRIS সেশন শেষ হয়ে গেছে — আবার লগইন করুন। (বন্ধ করতে ক্লিক)";
        banner.title = "বন্ধ করুন";
        banner.addEventListener("click", function () {
          banner.remove();
          keepAliveWarned = false;
        });
        banner.style.cssText =
          "position:fixed;top:12px;left:50%;transform:translateX(-50%);" +
          "background:#c0392b;color:#fff;padding:10px 18px;" +
          "border-radius:8px;font-weight:700;z-index:999999;" +
          "box-shadow:0 4px 16px rgba(0,0,0,.3);cursor:pointer";
        document.body.appendChild(banner);
      }
    }).catch(function () {});
  }
  setInterval(keepAlivePing, 30 * 1000);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) keepAlivePing();
  });

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(function () {
      scheduled = false;
      try { addButtons(); } catch (e) {}
  try { addRegisteredPrintDownload(); } catch (e) {}
      try { addRegisteredPrintDownload(); } catch (e) {}
      try { addComboButtons(); } catch (e) {}
  try { addRegisterButtons(); } catch (e) {}
  try { addCorrectButtons(); } catch (e) {}
      try { addCorrectButtons(); } catch (e) {}
  try { addRejectButtons(); } catch (e) {}
  try { addDuplicateButtons(); } catch (e) {}
  try { addToolbar(); } catch (e) {}
      try { addRejectButtons(); } catch (e) {}
      try { addDuplicateButtons(); } catch (e) {}
      try { addToolbar(); } catch (e) {}
      try { addRegisterButtons(); } catch (e) {}
      try { setupSearchPage(); } catch (e) {}
  try { setupPageLength(); } catch (e) {}
      try { setupPageLength(); } catch (e) {}
    }, 300);
  }

  try { addButtons(); } catch (e) {}
  try { addRegisteredPrintDownload(); } catch (e) {}
  try { addComboButtons(); } catch (e) {}
  try { addRegisterButtons(); } catch (e) {}
  try { addCorrectButtons(); } catch (e) {}
  try { addRejectButtons(); } catch (e) {}
  try { addDuplicateButtons(); } catch (e) {}
  try { addToolbar(); } catch (e) {}
  try { setupSearchPage(); } catch (e) {}
  try { setupPageLength(); } catch (e) {}
  new MutationObserver(schedule).observe(document.body, {
    childList: true,
    subtree: true
  });
})();
