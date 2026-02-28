console.log("🔥 Naukri simple auto-answer running");

/* ---------- helpers ---------- */
function normalize(text) {
  return text?.toLowerCase().replace(/\s+/g, " ").trim();
}

function getQuestion() {
  const nodes = document.querySelectorAll(
    ".chatbot_MessageContainer li.botItem span"
  );
  if (!nodes.length) return null;
  return normalize(nodes[nodes.length - 1].innerText);
}

function getInput() {
  return document.querySelector(
    '.chatbot_SendMessageContainer [contenteditable="true"]'
  );
}

/* ---------- messaging ---------- */
function save(question, answer) {
  chrome.runtime.sendMessage({ type: "SAVE", question, answer }, res =>
    console.log("📥 save response:", res)
  );
}

function load(cb) {
  chrome.runtime.sendMessage({ type: "GET" }, cb);
}

/* ---------- state ---------- */
let lastQuestion = null;
let lastAnswer = null;

/* ---------- autofill ---------- */
function autofill() {
  const q = getQuestion();
  const input = getInput();
  if (!q || !input) return;

  load(map => {
    if (!map[q]) return;

    if (input.innerText.trim()) return; // do not overwrite if already typed

    input.innerText = map[q];
    input.dispatchEvent(new Event("input", { bubbles: true }));
    console.log("✅ Auto-filled:", q);
  });
}

/* ---------- save on ENTER key ---------- */
document.addEventListener(
  "keydown",
  e => {
    if (e.key !== "Enter") return;
    const q = getQuestion();
    const input = getInput();
    if (!q || !input) return;

    const ans = input.innerText.trim();
    if (!ans) return;

    save(q, ans);
    lastAnswer = ans;
    lastQuestion = q;
  },
  true
);

/* ---------- observe new messages for autofill ---------- */
new MutationObserver(() => {
  autofill();
}).observe(document.body, { childList: true, subtree: true });

setTimeout(autofill, 1500); // initial fill
