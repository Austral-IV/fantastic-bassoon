(() => {
  const api = typeof browser !== "undefined" && browser.storage ? browser : chrome;

  const toPromise = (fn) => new Promise((resolve, reject) => {
    try {
      fn((result) => {
        const runtime = api.runtime || chrome.runtime;
        const err = runtime?.lastError;
        if (err) {
          reject(err);
          return;
        }
        resolve(result);
      });
    } catch (error) {
      reject(error);
    }
  });

  async function getBlockedMap() {
    const key = VINEGAR_DATA.storageKey;
    const data = await toPromise((cb) => api.storage.sync.get([key], cb));
    return data[key] || {};
  }

  async function setBlockedMap(map) {
    const key = VINEGAR_DATA.storageKey;
    await toPromise((cb) => api.storage.sync.set({ [key]: map }, cb));
  }

  async function getCustomRules() {
    const key = VINEGAR_DATA.customRulesKey;
    const data = await toPromise((cb) => api.storage.sync.get([key], cb));
    return data[key] || [];
  }

  async function setCustomRules(rules) {
    const key = VINEGAR_DATA.customRulesKey;
    await toPromise((cb) => api.storage.sync.set({ [key]: rules }, cb));
  }

  async function getThemeDark() {
    const key = VINEGAR_DATA.themeKey;
    const data = await toPromise((cb) => api.storage.sync.get([key], cb));
    return data[key] !== false;
  }

  async function setThemeDark(isDark) {
    const key = VINEGAR_DATA.themeKey;
    await toPromise((cb) => api.storage.sync.set({ [key]: isDark }, cb));
  }

  globalThis.VINEGAR_STORAGE = {
    getBlockedMap,
    setBlockedMap,
    getCustomRules,
    setCustomRules,
    getThemeDark,
    setThemeDark
  };
})();
