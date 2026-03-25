(() => {
  const originalFetch = window.fetch;
  window.fetch = function(url, options) {
    let urlStr;
    if (typeof url === 'string') {
      urlStr = url;
    } else if (url && typeof url === 'object') {
      urlStr = url.url || url.href || String(url);
    } else {
      urlStr = String(url);
    }

    if (urlStr.startsWith('chrome-extension://')) {
      return Promise.resolve(new Response('{}', {
        status: 200,
        statusText: 'OK',
        headers: { 'Content-Type': 'application/json' }
      }));
    }

    return originalFetch.call(this, url, options);
  };

  const OriginalXHR = window.XMLHttpRequest;
  const originalOpen = OriginalXHR.prototype.open;
  const originalSend = OriginalXHR.prototype.send;

  OriginalXHR.prototype.open = function(method, url, ...args) {
    this._extensionBypassUrl = url;
    return originalOpen.call(this, method, url, ...args);
  };

  OriginalXHR.prototype.send = function(data) {
    const url = this._extensionBypassUrl || '';
    if (!url.startsWith('chrome-extension://')) {
      return originalSend.call(this, data);
    }

    setTimeout(() => {
      Object.defineProperty(this, 'readyState', { value: 4, configurable: true });
      Object.defineProperty(this, 'status', { value: 200, configurable: true });
      Object.defineProperty(this, 'statusText', { value: 'OK', configurable: true });
      Object.defineProperty(this, 'responseText', { value: '{}', configurable: true });
      Object.defineProperty(this, 'response', { value: '{}', configurable: true });
      if (typeof this.onreadystatechange === 'function') this.onreadystatechange();
      if (typeof this.onload === 'function') this.onload();
    }, 10);
  };
})();
