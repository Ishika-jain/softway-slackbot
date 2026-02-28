console.log('%c[SLACK SimpleGrammarly] Loaded!', 'color: green; font-weight: bold; font-size: 14px;');

const COOLDOWN_SECONDS = 45;
let cooldownActive = false;

// ── Anger Check via Gemini (through background) ─────────────────
async function isAngry(text) {
  return new Promise((resolve) => {
    console.log('%c[SLACK GEMINI] 📤 Sending to Gemini...', 'color: #36C5F0; font-weight: bold;', text);
    
    chrome.runtime.sendMessage(
      { type: 'CHECK_ANGER', text: text },
      (response) => {
        console.log('%c[SLACK GEMINI] 📥 Got response callback', 'color: #36C5F0; font-weight: bold;');
        
        if (chrome.runtime.lastError) {
          console.error('%c[SLACK GEMINI] ❌ Chrome error:', 'color: red; font-weight: bold;', chrome.runtime.lastError);
          resolve(false);
          return;
        }
        
        console.log('%c[SLACK GEMINI] ✅ Response data:', 'color: #36C5F0; font-weight: bold;', response);
        resolve(response?.angry ?? false);
      }
    );

    setTimeout(() => {
      console.warn('%c[SLACK GEMINI] ⏱️ Timeout after 10s - resolving false', 'color: orange; font-weight: bold;');
      resolve(false);
    }, 10000);
  });
}
// ── Find Send Button ────────────────────────────────────────────
function getSendButton() {
  return document.querySelector('[data-qa="texty_send_btn"]')
    || document.querySelector('button[aria-label="Send message"]')
    || [...document.querySelectorAll('button')].find(b => b.innerText.includes('Send'));
}

// ── Cooldown Timer ──────────────────────────────────────────────
function startCooldown() {
  if (cooldownActive) return;
  cooldownActive = true;

  const sendBtn = getSendButton();

  // Disable send button
  if (sendBtn) {
    sendBtn.disabled = true;
    sendBtn.style.opacity = '0.4';
    sendBtn.style.cursor = 'not-allowed';
  }

  // Create banner
  let banner = document.getElementById('sg-anger-banner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'sg-anger-banner';
    banner.style.cssText = `
      position: fixed;
      bottom: 80px;
      left: 50%;
      transform: translateX(-50%);
      background: #ff4444;
      color: white;
      padding: 12px 24px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: bold;
      z-index: 99999;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      text-align: center;
      font-family: sans-serif;
    `;
    document.body.appendChild(banner);
  }

  let remaining = COOLDOWN_SECONDS;

  const tick = () => {
    banner.textContent = `😤 Angry message detected! Sending blocked for ${remaining}s — take a breath.`;
  };
  tick();

  const interval = setInterval(() => {
    remaining--;
    tick();

    if (remaining <= 0) {
      clearInterval(interval);
      cooldownActive = false;

      // Re-enable send button
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.style.opacity = '';
        sendBtn.style.cursor = '';
      }

      // Remove banner
      banner.remove();
      console.log('%c[SLACK] ✅ Cooldown over, send re-enabled.', 'color: green;');
    }
  }, 1000);
}

// ── Slack Input Setup ───────────────────────────────────────────
function getSlackInput() {
  const selectors = [
    'div.ql-editor[data-qa="texty_input"]',
    'div.ql-editor[contenteditable="true"]',
    'div[role="textbox"][contenteditable="true"]'
  ];
  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el && el.offsetParent !== null) return el;
  }
  return null;
}

function attachListeners(chatInput) {
  if (chatInput.__slackLogged) return;
  chatInput.__slackLogged = true;

  console.log('%c[SLACK] ✅ Listeners attached!', 'color: #36C5F0; font-weight: bold;');

  chatInput.addEventListener('keydown', async (e) => {
    const text = chatInput.innerText || chatInput.textContent || '';

    // Check on space or Enter
    if (e.key === ' ' || e.key === 'Enter') {
      console.log('%c[SLACK INPUT] ✏️', 'color: #E01E5A; font-weight: bold;', text.trim());

      if (text.trim().length > 0 && !cooldownActive) {
      console.log('[SLACK SHUCK] ', text.trim());

        const angry = await isAngry(text.trim());
        console.log('%c[SLACK YUCK] ✏️', angry);

        if (angry) {
          console.log('%c[SLACK ANGER] 🔥 Angry message detected!', 'color: red; font-weight: bold;');
          startCooldown();
        }
      }
    }

    // Block Cmd/Ctrl+Enter if cooldown active
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      if (cooldownActive) {
        e.preventDefault();
        e.stopImmediatePropagation();
        console.log('%c[SLACK SEND BLOCKED] 🚫', 'color: red; font-weight: bold;');
      } else {
        console.log('%c[SLACK SEND] 🚀', 'color: #2EB67D; font-weight: bold;', text.trim());
      }
    }
  }, true);

  chatInput.addEventListener('paste', (e) => {
    const pasted = e.clipboardData.getData('text');
    console.log('%c[SLACK PASTE] 📋', 'color: #9B1C1C; font-weight: bold;', pasted);
  }, true);
}

// ── Init ────────────────────────────────────────────────────────
const initial = getSlackInput();
if (initial) attachListeners(initial);

const observer = new MutationObserver(() => {
  const el = getSlackInput();
  if (el && !el.__slackLogged) attachListeners(el);
});

observer.observe(document.documentElement, { childList: true, subtree: true });
