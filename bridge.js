window.addEventListener('message', (e) => {
    console.log('[SLACK BRIDGE] Message received:', e.data);
  if (e.source !== window || e.data?.type !== 'SG_CHECK_ANGER') return;
  console.log('[SLACK BRIDGE] Checking anger for message:', e.data.text);
  chrome.runtime.sendMessage({ type: 'CHECK_ANGER', text: e.data.text }, (response) => {
    window.postMessage({ type: 'SG_ANGER_RESULT', angry: response?.angry ?? false }, '*');
  });
});