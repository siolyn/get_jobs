(() => {
  function getEncryptPsValue() {
    try {
      if (window.Sign && window.Sign.encryptPs) {
        return window.Sign.encryptPs;
      }
    } catch (e) {}
    return 'FALLBACK_VALUE';
  }

  const OriginalXHR = window.XMLHttpRequest;
  window.XMLHttpRequest = function() {
    const xhr = new OriginalXHR();
    const originalOpen = xhr.open;
    const originalSend = xhr.send;
    let requestUrl = '';
    let requestMethod = '';

    xhr.open = function(method, url, ...args) {
      requestUrl = url;
      requestMethod = method;
      return originalOpen.call(this, method, url, ...args);
    };

    xhr.send = function(data) {
      const urlMatch = requestUrl.indexOf('/wapi/zpCommon/toggle/all') !== -1;
      const dataMatch = data && data.toString().indexOf('9E2145704D3D49648DD85D6DDAC1CF0D') !== -1;
      const shouldIntercept = urlMatch && dataMatch && requestMethod.toUpperCase() === 'POST';

      if (!shouldIntercept) {
        return originalSend.call(this, data);
      }

      const encryptPsValue = getEncryptPsValue();
      const fakeResponse = {
        code: 0,
        message: 'success',
        zpData: {
          nd_result_13912_number_1: {
            result: encryptPsValue
          }
        }
      };

      setTimeout(() => {
        try {
          Object.defineProperty(xhr, 'readyState', { value: 4, writable: false, configurable: true });
          Object.defineProperty(xhr, 'status', { value: 200, writable: false, configurable: true });
          Object.defineProperty(xhr, 'statusText', { value: 'OK', writable: false, configurable: true });
          Object.defineProperty(xhr, 'responseText', {
            value: JSON.stringify(fakeResponse),
            writable: false,
            configurable: true
          });
          Object.defineProperty(xhr, 'response', {
            value: JSON.stringify(fakeResponse),
            writable: false,
            configurable: true
          });
          if (typeof xhr.onreadystatechange === 'function') xhr.onreadystatechange();
          if (typeof xhr.onload === 'function') xhr.onload();
        } catch (e) {}
      }, 50);
    };

    return xhr;
  };

  const originalFetch = window.fetch;
  window.fetch = function(url, options) {
    const urlStr = typeof url === 'string' ? url : url.url || '';
    const urlMatch = urlStr.indexOf('/wapi/zpCommon/toggle/all') !== -1;
    const bodyMatch = options && options.body &&
      options.body.toString().indexOf('9E2145704D3D49648DD85D6DDAC1CF0D') !== -1;
    const methodMatch = options && options.method && options.method.toUpperCase() === 'POST';

    if (!(urlMatch && bodyMatch && methodMatch)) {
      return originalFetch.call(this, url, options);
    }

    const encryptPsValue = getEncryptPsValue();
    const fakeResponse = {
      code: 0,
      message: 'success',
      zpData: {
        nd_result_13912_number_1: {
          result: encryptPsValue
        }
      }
    };

    return Promise.resolve(new Response(JSON.stringify(fakeResponse), {
      status: 200,
      statusText: 'OK',
      headers: { 'Content-Type': 'application/json' }
    }));
  };
})();
