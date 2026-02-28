console.log("🟢 Background worker loaded");

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {

  if (!msg || !msg.type) return;
  if (msg.type === "SAVE") {

    if (!msg.question || !msg.answer) {
      sendResponse({ ok: false, error: "Invalid data" });
      return;
    }

    chrome.storage.sync.get(["qa"], (res) => {
      const qa = res.qa || {};

      qa[msg.question] = msg.answer;

      chrome.storage.sync.set({ qa }, () => {
        console.log("💾 Saved:", msg.question, msg.answer);
        sendResponse({ ok: true });
      });
    });

    return true; // required for async
  }

  if (msg.type === "GET") {

    chrome.storage.sync.get(["qa"], (res) => {
      sendResponse(res.qa || {});
    });

    return true;
  }

  if (msg.type === "TEST") {
    console.log("📩 Message received:", msg);
    sendResponse({ ok: true });
  }

});
