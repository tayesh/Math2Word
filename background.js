// Initialize context menu
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "copy-mathml-word",
    title: "Copy as Word Equation",
    contexts: ["all"]
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "copy-mathml-word" && tab.id) {
    ensureContentScriptAndSendMessage(tab.id, { action: "copy_equation" });
  }
});

// Handle keyboard shortcuts
chrome.commands.onCommand.addListener((command) => {
  if (command === "copy-equation-shortcut") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (tab && tab.id && !tab.url.startsWith("chrome://")) {
        ensureContentScriptAndSendMessage(tab.id, { action: "copy_equation" });
      }
    });
  }
});

/**
 * Ensures the content script is injected into the tab before sending a message.
 * This prevents the "Receiving end does not exist" error.
 */
async function ensureContentScriptAndSendMessage(tabId, message) {
  try {
    // Attempt to ping the content script
    await chrome.tabs.sendMessage(tabId, { action: "ping" });
    // If ping succeeds, send the actual message
    await chrome.tabs.sendMessage(tabId, message);
  } catch (error) {
    // If ping fails, inject the script manually
    console.log("Injecting content script into tab", tabId);
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tabId },
        files: ["content.js"]
      });
      // Small delay to ensure script initialization
      setTimeout(() => {
        chrome.tabs.sendMessage(tabId, message).catch(err => {
          console.error("Failed to send message after injection:", err.message);
        });
      }, 100);
    } catch (injectError) {
      console.error("Injection failed:", injectError.message);
    }
  }
}
