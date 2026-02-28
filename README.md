# Simple Grammarly Logger (Chrome Extension)

Logs every keystroke and input event from any editable field on a page.

## Install (Developer Mode)

1. Open `chrome://extensions`
2. Enable "Developer mode" (top right toggle)
3. Click "Load unpacked" and select this folder

## Test

1. **Reload the extension**: On chrome://extensions, click the reload icon on the extension card
2. **Open any page** (Teams, Gmail, Google Docs, etc.)
3. **Click the extension icon** in the Chrome toolbar — you'll see a popup showing "Extension Active"
4. **Type in any input field or text area** on the page
5. **Check the logs**:
   - In the **popup**: Click the extension icon again, scroll the logs
   - In **DevTools Console** (Cmd+Option+I): Look for `[KEY]` and `[INPUT]` logs in blue and purple

## How It Works

- **content.js**: Runs on every page and listens for `keydown` and `input` events. Logs the key pressed and active element to the browser console.
- **background.js**: Receives and stores logs (up to 100 recent entries).
- **popup.html/popup.js**: Shows recent logs in the extension popup.

All logs also appear in the **page DevTools Console**.

# Simple Grammarly Logger

Logs the full document text to the Extension Host console on each edit.

How to run
- Open this folder in VS Code
- Press F5 to launch the Extension Development Host
- Edit a file; view the output in the Debug Console (Extension Host)



// {
//   "manifest_version": 3,
//   "name": "Simple Grammarly Logger",
//   "version": "0.0.1",
//   "description": "Logs typed text from inputs, textareas and contenteditable elements to the console.",
//   "host_permissions": ["<all_urls>"],
//   "background": {
//     "service_worker": "background.js"
//   },
//   "action": {
//     "default_popup": "popup.html",
//     "default_title": "SimpleGrammarly Logger"
//   },
//   "content_scripts": [
//     {
//       "matches": ["<all_urls>"],
//       "js": ["content.js"],
//       "run_at": "document_start",
//       "all_frames": true
//     }
//   ]
// }
# softway-slackbot
