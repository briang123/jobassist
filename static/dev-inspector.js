(function(){
  // ===== selector-utils.js =====
  function getSelector(el) {
    if (!(el instanceof Element)) return '';
    let path = [];
    while (el.nodeType === Node.ELEMENT_NODE) {
      let sel = el.nodeName.toLowerCase();
      if (el.id) {
        sel += '#' + el.id;
        path.unshift(sel);
        break;
      } else {
        let sib = el, nth = 1;
        while ((sib = sib.previousElementSibling)) {
          if (sib.nodeName.toLowerCase() === sel) nth++;
        }
        if (nth !== 1) sel += `:nth-of-type(${nth})`;
      }
      path.unshift(sel);
      el = el.parentNode;
    }
    return path.join(' > ');
  }

  // ===== panel-ui.js =====
  function createInspectorPanel() {
    const panel = document.createElement('div');
    panel.id = 'dev-inspector-panel';
    panel.style.cssText = `
      position: fixed; top: 0; right: 0;
      width: 450px; height: 100vh;
      background: #1e1e1e; color: #fff;
      font-family: Consolas, monospace; font-size: 13px;
      border-left: 1px solid #555;
      z-index: 9999999;
      display: flex; flex-direction: column;
      box-shadow: -3px 0 7px rgba(0,0,0,0.5);
    `;
    panel.innerHTML = `
      <div style="padding:8px; background:#333; display:flex; flex-wrap:wrap; gap:5px; align-items:center;">
        <strong style="flex:1;">Dev‑Inspector</strong>
        <button id="toggle-mode">Mode: Hover</button>
        <button id="clear-log">Clear</button>
        <button id="export-log">Export</button>
        <button id="import-log">Import</button>
        <button id="close-dev">✖</button>
      </div>
      <div id="log-container" style="flex:1; overflow:auto; padding:8px;"></div>
    `;
    document.body.appendChild(panel);
    return panel;
  }

  function injectInspectorStyles() {
    const style = document.createElement('style');
    style.innerHTML = `
      .dev-inspector-highlight {
        position: relative;
        outline: 2px solid #00BCD4 !important;
        background-color: rgba(0, 188, 212, 0.1) !important;
        box-shadow: 0 0 0 2px rgba(0, 188, 212, 0.2) inset !important;
        animation: flash-highlight 0.4s ease;
        transition: outline 0.2s ease;
      }
      @keyframes flash-highlight {
        0% { outline-color: #00BCD4; background-color: rgba(0,188,212,0.3); }
        50% { outline-color: #4DD0E1; background-color: rgba(0,188,212,0.15); }
        100% { outline-color: #00BCD4; background-color: rgba(0,188,212,0.1); }
      }
      .log-entry {
        background: #2a2a2a; padding:6px;
        margin-bottom:4px; border-radius:3px;
        display:flex; flex-wrap:wrap; align-items:center; gap:6px;
      }
      .log-text {
        flex:1; min-width: 40%; word-break: break-all;
        background:#444; padding:2px 4px; border-radius:3px;
      }
      .log-btn {
        padding:2px 6px; background:#0af; color:#000; border:none;
        border-radius:3px; cursor:pointer; font-size:12px;
      }
      .dev-inspector-tooltip {
        position: absolute; background: #333; color: #fff;
        font-size: 11px; padding: 2px 6px;
        border-radius: 3px; pointer-events: none;
        z-index: 999999999; font-family: monospace;
      }
    `;
    document.head.appendChild(style);
  }

  // ===== inspector-logic.js =====
  function setupInspectorLogic(panel) {
    const logContainer = panel.querySelector('#log-container');

    function addEntry(sel, el, mappedKey = null) {
      const entry = document.createElement('div');
      entry.className = 'log-entry';

      const keyEl = document.createElement('div');
      keyEl.className = 'log-text';
      keyEl.contentEditable = true;
      keyEl.textContent = mappedKey || 'new_key';

      const selEl = document.createElement('div');
      selEl.className = 'log-text';
      selEl.contentEditable = true;
      selEl.textContent = sel;

      const save = () => {
        const key = keyEl.textContent.trim();
        const selector = selEl.textContent.trim();
        if (!key || !selector) return;
        const map = JSON.parse(localStorage.getItem('__selectorMap') || '{}');
        map[key] = selector;
        localStorage.setItem('__selectorMap', JSON.stringify(map));

        const blob = new Blob([JSON.stringify(map, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `selector-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
        a.click();
      };

      [keyEl, selEl].forEach(el => {
        el.addEventListener('blur', save);
        el.addEventListener('keydown', e => {
          if (e.key === 'Enter') {
            e.preventDefault(); el.blur();
          }
        });
      });

      const copy = document.createElement('button');
      copy.className = 'log-btn';
      copy.textContent = 'Copy';
      copy.onclick = () => navigator.clipboard.writeText(selEl.textContent);

      const remove = document.createElement('button');
      remove.className = 'log-btn';
      remove.textContent = 'Remove';
      remove.onclick = () => {
        const key = keyEl.textContent.trim();
        const map = JSON.parse(localStorage.getItem('__selectorMap') || '{}');
        delete map[key];
        localStorage.setItem('__selectorMap', JSON.stringify(map));
        entry.remove();
      };

      entry.append(keyEl, selEl, copy, remove);
      logContainer.appendChild(entry);

      el.classList.add('dev-inspector-highlight');

      const rect = el.getBoundingClientRect();
      const tooltip = document.createElement('div');
      tooltip.className = 'dev-inspector-tooltip';
      tooltip.style.top = `${window.scrollY + rect.top}px`;
      tooltip.style.left = `${window.scrollX + rect.left}px`;
      let label = el.tagName.toLowerCase();
      if (el.id) label += `#${el.id}`;
      if (el.classList.length) label += '.' + [...el.classList].join('.')
      tooltip.textContent = label;
      document.body.appendChild(tooltip);
      setTimeout(() => tooltip.remove(), 1500);
    }

    return { addEntry, logContainer };
  }

  // ===== main.js =====
  const existing = document.getElementById('dev-inspector-panel');
  if (existing) existing.remove();
  document.querySelectorAll('.dev-inspector-highlight')
    .forEach(e => e.classList.remove('dev-inspector-highlight'));

  injectInspectorStyles();
  const panel = createInspectorPanel();
  const { addEntry, logContainer } = setupInspectorLogic(panel);

  let mode = 'hover';
  const toggleBtn = panel.querySelector('#toggle-mode');
  toggleBtn.onclick = () => {
    mode = (mode === 'hover') ? 'click' : 'hover';
    toggleBtn.textContent = `Mode: ${mode.charAt(0).toUpperCase() + mode.slice(1)}`;
  };

  panel.querySelector('#clear-log').onclick = () => {
    logContainer.innerHTML = '';
    localStorage.removeItem('__selectorMap');
  };

  panel.querySelector('#export-log').onclick = () => {
    const mappings = localStorage.getItem('__selectorMap') || '{}';
    const blob = new Blob([mappings], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'selector-mappings.json';
    a.click();
  };

  panel.querySelector('#import-log').onclick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const mappings = JSON.parse(evt.target.result);
          localStorage.setItem('__selectorMap', JSON.stringify(mappings));
          alert('✅ Mapping imported! Reload and inspect again.');
        } catch {
          alert('❌ Invalid JSON');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  panel.querySelector('#close-dev').onclick = () => {
    panel.remove();
    document.removeEventListener('mouseover', handler, true);
    document.removeEventListener('click', handler, true);
    document.querySelectorAll('.dev-inspector-highlight')
      .forEach(x => x.classList.remove('dev-inspector-highlight'));
  };

  function handler(ev) {
    if (mode === 'hover' && ev.type !== 'mouseover') return;
    if (mode === 'click' && ev.type !== 'click') return;
    ev.preventDefault();
    ev.stopPropagation();
    const el = ev.target;
    const sel = getSelector(el);
    addEntry(sel, el);
  }

  document.addEventListener('mouseover', handler, true);
  document.addEventListener('click', handler, true);

  alert('🎯 Dev‑Inspector active! Hover or click to inspect, based on Mode.');
})();
