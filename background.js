chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "fetchImage") {
    fetch(request.url)
      .then(response => response.blob())
      .then(blob => {
        const reader = new FileReader();
        reader.onloadend = () => {
          sendResponse({ dataUrl: reader.result });
        };
        reader.onerror = () => {
          sendResponse({ error: "Failed to convert blob to Data URL." });
        };
        reader.readAsDataURL(blob);
      })
      .catch(error => {
        console.error("Fetch error:", error);
        sendResponse({ error: error.message });
      });

    return true;
  }
});