const box = document.getElementById('intercept');
const saved = document.getElementById('saved');
chrome.storage.local.get({ interceptPdfs: true }).then(v => { box.checked = v.interceptPdfs; });
box.addEventListener('change', async () => {
  await chrome.storage.local.set({ interceptPdfs: box.checked });
  saved.classList.add('on');
  setTimeout(() => saved.classList.remove('on'), 1200);
});

const remember = document.getElementById('remember');
chrome.storage.local.get({ rememberPosition: true }).then(v => { remember.checked = v.rememberPosition !== false; });
remember.addEventListener('change', async () => {
  await chrome.storage.local.set({ rememberPosition: remember.checked });
  saved.classList.add('on'); setTimeout(() => saved.classList.remove('on'), 1200);
});
document.getElementById('forget').addEventListener('click', () => {
  try { localStorage.removeItem('askds.pos'); } catch {}
  document.getElementById('forgot').textContent = 'Done. All saved positions are cleared.';
});
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove('preload')));

// If the theme or colour is changed in the reader while this page is open, follow it.
window.addEventListener('storage', (e) => {
  if (e.key !== 'askds.theme' && e.key !== 'askds.hue') return;
  const read = (k, d) => { try { const v = localStorage.getItem('askds.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } };
  const t = read('theme', 'system');
  document.documentElement.classList.toggle('light', t === 'light' || (t === 'system' && !matchMedia('(prefers-color-scheme: dark)').matches));
  const shift = { violet: 0, magenta: 50, rose: 90, amber: 150, emerald: -105, teal: -75, ocean: -40 };
  document.documentElement.style.setProperty('--hs', (shift[read('hue', 'violet')] || 0) + 'deg');
});

/* ---------- updates: check GitHub only on click; "Update now" reloads the extension from its folder ---------- */
const REPO = 'sitarampujyam/ask-llm';
const current = chrome.runtime.getManifest().version;
document.getElementById('curVer').textContent = current;
const updMsg = document.getElementById('updMsg');
const checkBtn = document.getElementById('checkUpd');
const steps = document.getElementById('updSteps');
const newer = (a, b) => {   // is a newer than b? (1.10.0 > 1.9.0)
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; }
  return false;
};
checkBtn.addEventListener('click', async () => {
  checkBtn.disabled = true; updMsg.className = 'desc'; updMsg.textContent = 'Checking…';
  try {
    const r = await fetch(`https://raw.githubusercontent.com/${REPO}/main/manifest.json`, { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    const latest = (await r.json()).version;
    if (newer(latest, current)) {
      updMsg.className = 'desc new';
      updMsg.innerHTML = '';
      updMsg.append(`Version ${latest} is available. `);
      const a = document.createElement('a'); a.href = `https://github.com/${REPO}/blob/main/CHANGELOG.md`; a.target = '_blank'; a.textContent = "See what's new";
      updMsg.append(a, '.');
      steps.hidden = false;
    } else {
      updMsg.className = 'desc good'; updMsg.textContent = `You're on the latest version (${current}).`;
      steps.hidden = true;
    }
  } catch {
    updMsg.textContent = "Couldn't reach GitHub. Check your connection and try again.";
  }
  checkBtn.disabled = false;
});
document.getElementById('applyUpd').addEventListener('click', () => chrome.runtime.reload());
