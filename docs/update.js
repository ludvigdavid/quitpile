// Loads the page again when a newer version is out: at start and when the app is opened again. Tries each version once.
(() => {
  if (!/\.github\.io$/.test(location.hostname)) return;
  const mine = document.currentScript.dataset.version;
  const look = async () => {
    try {
      const { version } = await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json();
      if (!/^\d+\.\d+\.\d+$/.test(version) || version === mine || sessionStorage.getItem('tried') === version) return;
      sessionStorage.setItem('tried', version);
      location.replace(location.pathname + '?v=' + version);
    } catch { /* offline */ }
  };
  look();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); });
})();
