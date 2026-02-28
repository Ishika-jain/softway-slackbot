// Store logs in memory
let logs = [];
const MAX_LOGS = 50;

// Listen for messages from content script via background
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg && msg.type === 'log') {
    addLog(msg);
  }
});

function addLog(logData) {
  const timestamp = new Date().toLocaleTimeString();
  const entry = `[${timestamp}] ${logData.text || JSON.stringify(logData)}`;
  logs.unshift(entry); // add to top
  if (logs.length > MAX_LOGS) logs.pop();
  updateDisplay();
}

function updateDisplay() {
  const logsDiv = document.getElementById('logs');
  if (logs.length === 0) {
    logsDiv.innerHTML = '<div class="log-entry" style="color: #999;">No logs yet. Start typing on the page...</div>';
    return;
  }
  logsDiv.innerHTML = logs.map(log => `<div class="log-entry">${escapeHtml(log)}</div>`).join('');
  logsDiv.scrollTop = 0;
}

function clearLogs() {
  logs = [];
  updateDisplay();
}

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
  return text.replace(/[&<>"]/g, m => map[m]);
}

// Try to sync logs from background service worker
chrome.runtime.sendMessage({ type: 'getLogs' }, (response) => {
  if (response && response.logs) {
    logs = response.logs.slice(0, MAX_LOGS);
    updateDisplay();
  }
});
