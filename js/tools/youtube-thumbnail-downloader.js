document.addEventListener('DOMContentLoaded', () => {
  const urlInput = document.getElementById('yt-url-input');
  const fetchBtn = document.getElementById('fetch-btn');
  const errorMsg = document.getElementById('error-msg');
  const resultsArea = document.getElementById('thumbnail-results');
  const thumbnailImg = document.getElementById('thumbnail-img');
  const downloadBtn = document.getElementById('download-btn-hd');

  function extractVideoID(url) {
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[7].length === 11) ? match[7] : false;
  }

  function fetchThumbnail() {
    const url = urlInput.value.trim();
    if (!url) {
      showError('Please enter a YouTube video URL.');
      return;
    }

    const videoId = extractVideoID(url);
    
    if (!videoId) {
      showError('Invalid YouTube URL. Please make sure it is a valid video link.');
      return;
    }

    // Hide error if present
    errorMsg.style.display = 'none';

    // Build thumbnail URL (max resolution)
    const thumbUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    
    // Set image source
    thumbnailImg.src = thumbUrl;
    
    // For download, we unfortunately can't force cross-origin download directly via 'a download' 
    // without a backend proxy, but we can open it in a new tab or attempt to fetch as blob if CORS allows.
    // YouTube img server doesn't send CORS headers, so standard 'download' attribute doesn't work directly 
    // (it opens in new tab). That is standard for client-side YT thumbnail downloaders.
    downloadBtn.href = thumbUrl;
    
    // Show results
    resultsArea.style.display = 'block';
    
    // Scroll to results
    resultsArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.style.display = 'block';
    resultsArea.style.display = 'none';
  }

  // Event Listeners
  fetchBtn.addEventListener('click', fetchThumbnail);
  
  urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      fetchThumbnail();
    }
  });
  
  // Auto-fetch if pasted
  urlInput.addEventListener('paste', () => {
    // slight delay to let the pasted text populate the input
    setTimeout(fetchThumbnail, 100);
  });
});
