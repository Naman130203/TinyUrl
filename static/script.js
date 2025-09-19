document.addEventListener('DOMContentLoaded', function() {
    const urlInput = document.getElementById('urlInput');
    const shortenBtn = document.getElementById('shortenBtn');
    const result = document.getElementById('result');
    const error = document.getElementById('error');
    const shortUrl = document.getElementById('shortUrl');
    const originalUrl = document.getElementById('originalUrl');
    const copyBtn = document.getElementById('copyBtn');
    const totalUrls = document.getElementById('totalUrls');
    const recentList = document.getElementById('recentList');
    const errorMessage = document.getElementById('errorMessage');

    // Load stats on page load
    loadStats();

    // Shorten URL functionality
    shortenBtn.addEventListener('click', shortenUrl);
    urlInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            shortenUrl();
        }
    });

    // Copy URL functionality
    copyBtn.addEventListener('click', copyToClipboard);

    async function shortenUrl() {
        const url = urlInput.value.trim();
        
        if (!url) {
            showError('Please enter a URL');
            return;
        }

        if (!isValidUrl(url)) {
            showError('Please enter a valid URL');
            return;
        }

        shortenBtn.textContent = 'Shortening...';
        shortenBtn.disabled = true;

        try {
            const response = await fetch('/shorten', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ url: url })
            });

            const data = await response.json();

            if (response.ok) {
                showResult(data.short_url, data.original_url);
                urlInput.value = '';
                loadStats(); // Refresh stats
            } else {
                showError(data.error || 'An error occurred');
            }
        } catch (err) {
            showError('Network error. Please try again.');
        } finally {
            shortenBtn.textContent = 'Shorten';
            shortenBtn.disabled = false;
        }
    }

    function showResult(shortUrlValue, originalUrlValue) {
        shortUrl.value = shortUrlValue;
        originalUrl.textContent = originalUrlValue;
        result.classList.remove('hidden');
        error.classList.add('hidden');
        
        // Smooth scroll to result
        result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function showError(message) {
        errorMessage.textContent = message;
        error.classList.remove('hidden');
        result.classList.add('hidden');
        
        // Hide error after 5 seconds
        setTimeout(() => {
            error.classList.add('hidden');
        }, 5000);
    }

    function copyToClipboard() {
        shortUrl.select();
        shortUrl.setSelectionRange(0, 99999); // For mobile devices
        
        try {
            document.execCommand('copy');
            const originalText = copyBtn.textContent;
            copyBtn.textContent = 'Copied!';
            copyBtn.style.background = 'rgba(76, 175, 80, 0.3)';
            
            setTimeout(() => {
                copyBtn.textContent = originalText;
                copyBtn.style.background = 'rgba(255,255,255,0.2)';
            }, 2000);
        } catch (err) {
            console.error('Failed to copy: ', err);
        }
    }

    async function loadStats() {
        try {
            const response = await fetch('/stats');
            const data = await response.json();
            
            totalUrls.textContent = data.total_urls;
            displayRecentUrls(data.recent_urls);
        } catch (err) {
            console.error('Failed to load stats:', err);
        }
    }

    function displayRecentUrls(urls) {
        if (urls.length === 0) {
            recentList.innerHTML = '<p style="text-align: center; color: #666; font-style: italic;">No URLs shortened yet</p>';
            return;
        }

        const urlsHtml = urls.reverse().map(([code, url]) => {
            const shortLink = window.location.origin + '/' + code;
            const displayUrl = url.length > 50 ? url.substring(0, 50) + '...' : url;
            
            return `
                <div class="url-item">
                    <a href="${shortLink}" class="url-short" target="_blank">/${code}</a>
                    <div class="url-original" title="${url}">${displayUrl}</div>
                </div>
            `;
        }).join('');

        recentList.innerHTML = urlsHtml;
    }

    function isValidUrl(string) {
        try {
            // Add protocol if missing for validation
            const url = string.startsWith('http') ? string : 'http://' + string;
            new URL(url);
            return true;
        } catch (_) {
            return false;
        }
    }

    // Add some animations
    urlInput.addEventListener('focus', function() {
        this.style.transform = 'scale(1.02)';
    });

    urlInput.addEventListener('blur', function() {
        this.style.transform = 'scale(1)';
    });
});