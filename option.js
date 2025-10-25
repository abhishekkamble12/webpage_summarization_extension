document.addEventListener('DOMContentLoaded', () => {
  // Load saved key
  chrome.storage.sync.get(['geminiapikey'], (data) => {
    if (data.geminiapikey) {
      document.getElementById('geminiapikey').value = data.geminiapikey;
    }
  });

  // Save key
  document.getElementById('save').addEventListener('click', () => {
    const key = document.getElementById('geminiapikey').value.trim();
    chrome.storage.sync.set({ geminiapikey: key }, () => {
      const statusElement = document.getElementById('status');
      statusElement.textContent = key ? '✅ Saved successfully!' : '❌ Please enter a valid key.';
      statusElement.style.display = 'block'; // Ensure it's visible
      setTimeout(() => {
        statusElement.textContent = '';
        statusElement.style.display = 'none'; // Hide after a few seconds
      }, 3000); // Hide after 3 seconds
    });
  });
});
