console.log("Content script loaded and running!"); // Added for debugging
chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.action === "getpagecontent") {
    let pageContent = "";
    if (document.body && document.body.innerText) {
      pageContent = document.body.innerText; // Summarize entire page
    } else {
      pageContent = "Error: Could not retrieve page content. Document body or innerText not available.";
      console.error("Content script: document.body or innerText not available.");
    }
    sendResponse({ pagecontent: pageContent });
  }
});
