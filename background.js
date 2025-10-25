// Check if API key exists when extension is installed or updated
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install' || details.reason === 'update') {
    checkApiKey();
  }
});

// Listen for messages from popup or other parts of the extension
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'checkApiKey') {
    checkApiKey().then(sendResponse);
    return true; // Required to use sendResponse asynchronously
  }
});

// Function to check if API key exists
async function checkApiKey() {
  const data = await chrome.storage.sync.get(['geminiapikey']);
  if (!data.geminiapikey) {
    // Open options page to set API key
    chrome.runtime.openOptionsPage();
    return { hasApiKey: false };
  }
  return { hasApiKey: true };
}
