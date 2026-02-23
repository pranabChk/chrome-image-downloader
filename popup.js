// বাটনে ক্লিক ইভেন্ট যুক্ত করা হচ্ছে
document.getElementById('downloadBtn').addEventListener('click', async () => {
  const statusDiv = document.getElementById('status');
  statusDiv.innerText = 'ছবি খোঁজা হচ্ছে...';

  // বর্তমান অ্যাক্টিভ ট্যাবটি বের করা হচ্ছে
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // অ্যাক্টিভ ট্যাবে 'grabImages' ফাংশনটি রান করানো হচ্ছে
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    function: grabImages
  }, (injectionResults) => {
    // যদি কোনো ফলাফল না আসে
    if (!injectionResults || injectionResults.length === 0) {
      statusDiv.innerText = 'কোনো ছবি পাওয়া যায়নি বা পেজটি সম্পূর্ণ লোড হয়নি।';
      return;
    }

    const imageUrls = injectionResults[0].result;

    if (imageUrls && imageUrls.length > 0) {
      statusDiv.innerText = `মোট ${imageUrls.length} টি ছবি পাওয়া গেছে। ডাউনলোড শুরু হচ্ছে...`;
      
      // প্রতিটি ছবির URL ধরে ব্যাকগ্রাউন্ডে ডাউনলোড শুরু করা
      imageUrls.forEach(url => {
        chrome.downloads.download({ url: url });
      });

      setTimeout(() => {
        statusDiv.innerText = 'ডাউনলোড প্রক্রিয়া সম্পন্ন হয়েছে! আপনার ডাউনলোড ফোল্ডার চেক করুন।';
      }, 1500);
    } else {
      statusDiv.innerText = 'এই পেজে কোনো ডাউনলোডযোগ্য ছবি নেই।';
    }
  });
});

// এই ফাংশনটি মূল ওয়েব পেজের ভেতরে রান করে সব ছবির লিংক খুঁজে আনবে
function grabImages() {
  const images = document.querySelectorAll('img');
  const urls = [];
  
  images.forEach(img => {
    // শুধুমাত্র সঠিক http/https লিংকগুলো নেওয়া হচ্ছে (base64 বা ফাকা সোর্স বাদ দিতে)
    if (img.src && img.src.startsWith('http')) {
      urls.push(img.src);
    }
  });
  
  // একই ছবি বারবার যেন ডাউনলোড না হয়, তাই ডুপ্লিকেট লিংকগুলো বাদ দিয়ে ইউনিক লিংকগুলো রিটার্ন করা হচ্ছে
  return [...new Set(urls)];
}