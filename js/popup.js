document.getElementById('scanButton').addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const activeTab = tabs[0];

    chrome.scripting.executeScript({
      target: { tabId: activeTab.id },
      files: ['js/jsQR.js', 'js/content.js']
    });
  });
});


chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const resultDiv = document.getElementById('result');
  if (message.qrData) {
    resultDiv.innerHTML = `<p>${message.qrData.join('<br>')}</p>`;
  } else if (message.error) {
    resultDiv.innerHTML = `<p style="color: red;">${message.error}</p>`;
  }
});