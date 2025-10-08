function decodeImageUrl(imageUrl) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: "fetchImage", url: imageUrl }, (response) => {
      if (chrome.runtime.lastError || !response || response.error) {
        console.warn(`Could not fetch image ${imageUrl}:`, response?.error || chrome.runtime.lastError?.message);
        resolve(null);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, img.width, img.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        
        resolve(code ? code.data : null);
      };
      img.onerror = () => {
        console.warn(`Could not load image data for ${imageUrl}`);
        resolve(null);
      };
      img.src = response.dataUrl;
    });
  });
}

async function findAndDecodeQRCodes() {
  const images = Array.from(document.getElementsByTagName('img'));
  if (images.length === 0) {
    chrome.runtime.sendMessage({ error: "No images found on this page." });
    return;
  }
  const decodePromises = images
    .filter(img => img.src && img.naturalWidth > 40 && img.naturalHeight > 40)
    .map(img => decodeImageUrl(img.src));

  const results = await Promise.all(decodePromises);

  const uniqueResults = [...new Set(results.filter(data => data !== null))];

  if (uniqueResults.length > 0) {
    chrome.runtime.sendMessage({ qrData: uniqueResults });
  } else {
    chrome.runtime.sendMessage({ error: "No scannable QR codes found." });
  }
}

findAndDecodeQRCodes();