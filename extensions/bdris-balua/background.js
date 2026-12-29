// BDRIS extension service worker: rewrite the table request's length
// parameter (default 100; content script pills choose 100/200/500).
function setLengthRule(n) {
  if ([100, 200, 500].indexOf(n) === -1) n = 100;
  chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [1],
    addRules: [{
      id: 1,
      priority: 1,
      action: {
        type: "redirect",
        redirect: { regexSubstitution: "\\1" + n }
      },
      condition: {
        regexFilter:
          "^(https://bdris\\.gov\\.bd/api/[^?]*search[^#]*[?&]length=)\\d+",
        resourceTypes: ["xmlhttprequest"]
      }
    }]
  });
}

chrome.runtime.onInstalled.addListener(function () { setLengthRule(100); });
chrome.runtime.onStartup.addListener(function () { setLengthRule(100); });
setLengthRule(100);

chrome.runtime.onMessage.addListener(function (msg) {
  if (msg && msg.bdrisPageLen) setLengthRule(Number(msg.bdrisPageLen));
});

// Redraw the DataTable in the page's MAIN world so the new page
// length applies via Ajax without a reload.
chrome.runtime.onMessage.addListener(function (msg, sender) {
  if (!msg || !msg.bdrisRedraw || !sender.tab) return;
  var n = Number(msg.bdrisPageLen) || 100;
  chrome.scripting.executeScript({
    target: { tabId: sender.tab.id },
    world: "MAIN",
    func: function (len) {
      try {
        var jq = window.jQuery;
        if (!jq || !jq.fn.DataTable) return;
        jq("table.dataTable, table.dt-table").each(function () {
          try {
            if (jq.fn.DataTable.isDataTable(this)) {
              jq(this).DataTable().page.len(len).draw(false);
            }
          } catch (e) {}
        });
      } catch (e) {}
    },
    args: [n]
  }).catch(function () {});
});
