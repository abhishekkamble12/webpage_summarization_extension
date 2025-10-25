// Check API key when popup opens
checkApiKey();

document.getElementById("settings").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

async function checkApiKey() {
  const status = document.getElementById("status");
  const { geminiapikey } = await chrome.storage.sync.get(["geminiapikey"]);
  if (!geminiapikey) {
    status.textContent = "⚠️ Please set your API key in settings first!";
    status.style.color = 'red';
    return false;
  }
  return true;
}

document.getElementById("summarize").addEventListener("click", async () => {
  const status = document.getElementById("status");
  const summaryBox = document.getElementById("summary");
  
  // Check API key first
  const hasApiKey = await checkApiKey();
  if (!hasApiKey) {
    chrome.runtime.openOptionsPage();
    return;
  }
  
  status.textContent = "⏳ Getting page content...";
  status.style.color = 'black';
  summaryBox.value = "";

  // Get API key for the request
  const { geminiapikey } = await chrome.storage.sync.get(["geminiapikey"]);

  // get active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  console.log("Popup: Target tab ID:", tab.id); // Added for debugging

  if (!tab.id) {
    status.textContent = "❌ No active tab found.";
    console.error("Popup: No active tab found.");
    return;
  }

  try {
    // Inject content script programmatically
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });
    console.log("Popup: Content script injected successfully.");
  } catch (e) {
    status.textContent = `❌ Failed to inject content script: ${e.message}`;
    console.error("Popup: Failed to inject content script:", e);
    return;
  }

  chrome.tabs.sendMessage(tab.id, { action: "getpagecontent" }, async (response) => {
    if (!response) {
      status.textContent = "❌ No response from content script. Is it running?";
      console.error("Popup: No response from content script.");
      return;
    }
    if (!response.pagecontent) {
      status.textContent = "❌ Content script responded, but no page content found.";
      console.error("Popup: Content script responded, but pagecontent is missing.", response);
      return;
    }

    status.textContent = "🧠 Generating answer...";
    try {
      const summary = await getGeminiSummary(geminiapikey, response.pagecontent);
      summaryBox.value = summary;
      status.textContent = "✅ Done!";
    } catch (err) {
      status.textContent = "❌ " + err.message;
    }
  });
});

async function getGeminiSummary(apiKey, content) {
  // Use the correct endpoint and model
const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `Please provide a concise, easy-to-read summary of the following text:\n\n${content}`
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 2000 // Increased max output tokens for longer summaries
      }
    })
  });

  const data = await res.json();

  if (!res.ok) {
    console.error("Gemini API error:", data);
    throw new Error(data.error?.message || "Gemini API request failed.");
  }

  const summary = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!summary) {
    console.error("Gemini API response missing summary:", data);
    throw new Error("Could not extract summary from Gemini API response. Please check the browser's console for the full API response to debug.");
  }

  return summary;
}
