(() => {
  const blockBlank = (type, url) => {
    try {
      console.warn('[BLOCKED]', type, url, '已阻止跳转到 about:blank');
    } catch (e) {}
    return false;
  };

  const originalHrefDescriptor = Object.getOwnPropertyDescriptor(Location.prototype, 'href');
  if (originalHrefDescriptor && originalHrefDescriptor.set) {
    Object.defineProperty(Location.prototype, 'href', {
      set: function(url) {
        if (String(url).includes('about:blank')) {
          blockBlank('location.href setter', url);
          return;
        }
        return originalHrefDescriptor.set.call(this, url);
      },
      get: originalHrefDescriptor.get,
      configurable: true,
      enumerable: true
    });
  }

  const originalReplace = window.location.replace.bind(window.location);
  window.location.replace = function(url) {
    if (String(url).includes('about:blank')) {
      blockBlank('window.location.replace', url);
      return;
    }
    return originalReplace(url);
  };

  const originalAssign = window.location.assign.bind(window.location);
  window.location.assign = function(url) {
    if (String(url).includes('about:blank')) {
      blockBlank('window.location.assign', url);
      return;
    }
    return originalAssign(url);
  };

  const originalDocReplace = document.location.replace.bind(document.location);
  document.location.replace = function(url) {
    if (String(url).includes('about:blank')) {
      blockBlank('document.location.replace', url);
      return;
    }
    return originalDocReplace(url);
  };

  const originalDocAssign = document.location.assign.bind(document.location);
  document.location.assign = function(url) {
    if (String(url).includes('about:blank')) {
      blockBlank('document.location.assign', url);
      return;
    }
    return originalDocAssign(url);
  };

  const originalOpen = window.open.bind(window);
  window.open = function(url, target, features) {
    if (String(url).includes('about:blank') && (target === '_self' || target === undefined)) {
      blockBlank('window.open', url);
      return null;
    }
    return originalOpen(url, target, features);
  };
})();
