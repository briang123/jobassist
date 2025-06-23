(function(){
  // ===== selector-utils.js =====

  function getSelector(el) {
    if (!(el instanceof Element)) return '';
    if (el.tagName === 'HTML' || el.tagName === 'BODY' || el.closest('#dev-inspector-panel')) return '';

    const tag = el.tagName.toLowerCase();
    let text = el.textContent?.trim();
    if (text && text.length > 0 && text.length < 200) {
      text = text.replace(/[*?]/g, '').trim();
      return `${tag}:contains("${text}")`; // This is not valid for querySelector, we'll handle that next
    }

    let path = [];
    while (el.nodeType === Node.ELEMENT_NODE) {
      let sel = el.nodeName.toLowerCase();
      let sib = el, nth = 1;
      while ((sib = sib.previousElementSibling)) {
        if (sib.nodeName.toLowerCase() === sel) nth++;
      }
      if (nth !== 1) sel += `:nth-of-type(${nth})`;
      path.unshift(sel);
      el = el.parentNode;
    }
    return path.join(' > ');
  }

  // ===== panel-ui.js =====
  function createInspectorPanel() {
    const existingPanel = document.getElementById('dev-inspector-panel');
    if (existingPanel) existingPanel.remove();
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
        <strong style="flex:1; color:#fff;">Dev‑Inspector</strong>
        <button id="toggle-mode" style="color:#fff; background:#555; border:none; padding:4px 8px; border-radius:3px; cursor:pointer;">Mode: Click</button>
        <button id="clear-log" style="color:#fff; background:#555; border:none; padding:4px 8px; border-radius:3px; cursor:pointer;">Clear</button>
        <button id="export-log" style="color:#fff; background:#555; border:none; padding:4px 8px; border-radius:3px; cursor:pointer;">Export</button>
        <button id="import-log" style="color:#fff; background:#555; border:none; padding:4px 8px; border-radius:3px; cursor:pointer;">Import</button>
        <button id="close-dev" style="color:#fff; background:#555; border:none; padding:4px 8px; border-radius:3px; cursor:pointer;">✖</button>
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
    .dev-inspector-hover {
      outline: 2px dashed #ff9800 !important;
      cursor: pointer;
      position: relative !important;
      z-index: 2147483647 !important;
    }
    .dev-inspector-active {
      outline: 2px solid #ffeb3b !important;
      background-color: rgba(255, 235, 59, 0.1) !important;
      box-shadow: 0 0 0 2px rgba(255, 235, 59, 0.2) inset !important;
    }
      .log-entry {
        background: #2a2a2a; padding:6px;
        margin-bottom:4px; border-radius:3px;
        display:flex; flex-wrap:wrap; align-items:center; gap:6px;
        cursor: grab;
      }
      .log-entry.duplicate {
        background: #8a1f1f;
      }
      .log-entry.hovered {
        border: 2px dashed #ff9800;
      }
      .log-text {
        flex:1; min-width: 40%; word-break: break-word;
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

  function autoScanLabels(addEntry) {
    const candidates = document.querySelectorAll('label, div, span, p, h1, h2, h3, h4, h5, h6');
    const seen = new Set();
    candidates.forEach(labelEl => {
      const text = labelEl.textContent?.trim();
      if (!text || text.length > 200 || text.length < 2) return;
      const input = labelEl.closest('div')?.querySelector('input, select, textarea');
      if (input && !labelEl.closest('#dev-inspector-panel')) {
        const sel = getSelector(labelEl);
        if (sel && !seen.has(sel)) {
          seen.add(sel);
          addEntry(sel, labelEl);
        }
      }
    });
  }

  function setupLogEntryClicks() {
    document.getElementById('log-container')?.addEventListener('click', e => {
      const logEntry = e.target.closest('.log-entry');
      if (!logEntry) return;
      const sel = logEntry.querySelector('.log-text:nth-of-type(2)')?.textContent;
      if (!sel) return;
      document.querySelectorAll('.dev-inspector-active').forEach(el => el.classList.remove('dev-inspector-active'));
      try {
        const el = document.querySelector(sel);
        if (el) el.classList.add('dev-inspector-active');
      } catch (err) {
        console.warn('Invalid selector', sel);
      }
    });
  }

  function setupMainPageHoverToLog() {
    document.body.addEventListener('mouseover', e => {
      const allEntries = document.querySelectorAll('.log-entry');
      allEntries.forEach(entry => entry.classList.remove('hovered'));
      const el = e.target;
      const sel = getSelector(el);
      if (!sel) return;
      const matchEntry = Array.from(allEntries).find(entry => {
        const txt = entry.querySelector('.log-text:nth-of-type(2)')?.textContent;
        return txt === sel;
      });
      if (matchEntry) matchEntry.classList.add('hovered');
    });
    document.body.addEventListener('mouseout', e => {
      const allEntries = document.querySelectorAll('.log-entry');
      allEntries.forEach(entry => entry.classList.remove('hovered'));
    });
  }

  function setupLogEntryHoverHighlight() {
    const logContainer = document.getElementById('log-container');
    if (!logContainer) return;

    logContainer.addEventListener('mouseover', e => {
    const logEntry = e.target.closest('.log-entry');
    if (!logEntry) return;

    // Get selector from log entry (2nd .log-text div)
    const sel = logEntry.querySelector('.log-text:nth-of-type(2)')?.textContent;
    if (!sel) return;

    try {
      const el = document.querySelector(sel);
      if (el) el.classList.add('dev-inspector-hover');
    } catch {
      // Invalid selector; ignore
    }
    });

    logContainer.addEventListener('mouseout', e => {
    const logEntry = e.target.closest('.log-entry');
    if (!logEntry) return;

    const sel = logEntry.querySelector('.log-text:nth-of-type(2)')?.textContent;
    if (!sel) return;

    try {
      const el = document.querySelector(sel);
      if (el) el.classList.remove('dev-inspector-hover');
    } catch {
      // Invalid selector; ignore
    }
    });
  }


  // Highlight main page element when hovering over log-entry in side panel
  function setupLogEntryHoverToMainPage() {
      const logContainer = document.getElementById('log-container');
      if (!logContainer) return;

      logContainer.addEventListener('mouseover', e => {
          const logEntry = e.target.closest('.log-entry');
          if (!logEntry) return;

          // Prevent hiding the inspector when hovering over it
          if (document.getElementById('dev-inspector-panel').contains(e.relatedTarget)) return;

          // Get the value of the second .log-text div in the log entry
          const sel = logEntry.querySelector('.log-text:nth-of-type(2)')?.textContent;
          if (!sel) return;

          // Clear current hover from all page elements
          document.querySelectorAll('.dev-inspector-hover').forEach(el => el.classList.remove('dev-inspector-hover'));

          // Find all elements that match the `sel` text anywhere in their textContent
          const elementsToHighlight = [...document.querySelectorAll('*')].filter(el => el.textContent.includes(sel));

          // Highlight the matching elements
          elementsToHighlight.forEach(element => {
              element.classList.add('dev-inspector-hover');
          });
      });

      logContainer.addEventListener('mouseout', e => {
          const logEntry = e.target.closest('.log-entry');
          if (!logEntry) return;

          // Clear hover from highlighted elements
          document.querySelectorAll('.dev-inspector-hover').forEach(el => el.classList.remove('dev-inspector-hover'));
      });
  }
  

  // ===== inspector-logic.js =====
  function setupInspectorLogic(panel) {
    const logContainer = panel.querySelector('#log-container');

    new Sortable(logContainer, { animation: 150 });

    function cleanKey(text) {
      return text.toLowerCase().replace(/[^a-z ]/g, '').trim().replace(/\s+/g, '_');
    }

    function getKeyCounter(baseKey) {
      const existing = Array.from(logContainer.querySelectorAll('.log-entry'));
      let count = 0;
      existing.forEach(entry => {
        const k = entry.children[0].textContent.trim();
        if (k.startsWith(baseKey)) count++;
      });
      return count + 1;
    }

    function addEntry(sel, el, mappedKey = null) {
      if (!sel) return;

      const entry = document.createElement('div');
      entry.className = 'log-entry';

      const keyEl = document.createElement('div');
      keyEl.className = 'log-text';
      keyEl.contentEditable = true;
      const autoKeyRaw = sel.split(':contains("')[1]?.split('")')[0] || '';
      const cleaned = cleanKey(autoKeyRaw);
      const baseKey = (cleaned.length > 0 && cleaned.length <= 25) ? cleaned : 'new_key';
      const counter = getKeyCounter(baseKey);
      keyEl.textContent = `${baseKey}_${counter}`;

      const selEl = document.createElement('div');
      selEl.className = 'log-text';
      selEl.contentEditable = true;
      selEl.textContent = sel;

      const save = () => {
        const entries = Array.from(logContainer.querySelectorAll('.log-entry'));
        const map = {};
        entries.forEach(entry => {
          const key = entry.children[0].textContent.trim();
          const selector = entry.children[1].textContent.trim();
          if (key && selector) map[key] = selector;
        });
        localStorage.setItem('__selectorMap', JSON.stringify(map));
      };

      selEl.addEventListener('blur', save);
      selEl.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault(); selEl.blur();
        }
      });

      const copy = document.createElement('button');
      copy.className = 'log-btn';
      copy.textContent = 'Copy';
      copy.onclick = () => navigator.clipboard.writeText(selEl.textContent);

      const remove = document.createElement('button');
      remove.className = 'log-btn';
      remove.textContent = 'Remove';
      remove.onclick = () => {
        entry.remove();
        el.classList.remove('dev-inspector-highlight');
        save();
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
  setupLogEntryClicks();
  setupMainPageHoverToLog();
  setupLogEntryHoverToMainPage();
  setupLogEntryHoverHighlight();
  const { addEntry, logContainer } = setupInspectorLogic(panel);

  const toggleBtn = panel.querySelector('#toggle-mode');
  let mode = 'click';
  toggleBtn.onclick = () => {
    mode = (mode === 'click') ? 'focus' : 'click';
    toggleBtn.textContent = `Mode: ${mode.charAt(0).toUpperCase() + mode.slice(1)}`;
  };

  panel.querySelector('#clear-log').onclick = () => {
    logContainer.innerHTML = '';
    localStorage.removeItem('__selectorMap');
  };

  panel.querySelector('#export-log').onclick = () => {
    const entries = Array.from(logContainer.querySelectorAll('.log-entry'));
    const map = {};
    entries.forEach(entry => {
      const key = entry.children[0].textContent.trim();
      const selector = entry.children[1].textContent.trim();
      if (map[key]) {
        let i = 1;
        while (map[`${key}_${i}`]) i++;
        map[`${key}_${i}`] = selector;
      } else {
        map[key] = selector;
      }
    });
    const blob = new Blob([JSON.stringify(map, null, 2)], { type: 'application/json' });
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
    document.removeEventListener('click', handler, true);
    document.removeEventListener('focusin', handler, true);
    document.removeEventListener('mouseover', hoverHandler, true);
    document.removeEventListener('mouseout', hoverOutHandler, true);
    document.querySelectorAll('.dev-inspector-highlight')
      .forEach(x => x.classList.remove('dev-inspector-highlight'));
    document.querySelectorAll('.dev-inspector-hover')
      .forEach(x => x.classList.remove('dev-inspector-hover'));
  };

  function handler(ev) {
    if (panel.contains(ev.target)) return;
    if (mode === 'click' && ev.type !== 'click') return;
    if (mode === 'focus' && ev.type !== 'focusin') return;

    ev.preventDefault();
    ev.stopPropagation();

    const el = ev.target;
    const sel = getSelector(el);
    addEntry(sel, el);
  }

  function hoverHandler(ev) {
    if (panel.contains(ev.target)) return;
    ev.target.classList.add('dev-inspector-hover');
  }

  function hoverOutHandler(ev) {
    ev.target.classList.remove('dev-inspector-hover');
  }

  document.addEventListener('click', handler, true);
  document.addEventListener('focusin', handler, true);
  document.addEventListener('mouseover', hoverHandler, true);
  document.addEventListener('mouseout', hoverOutHandler, true);

  // Auto-select label/input pairs
  autoScanLabels(addEntry);

  alert('🎯 Dev‑Inspector active! Click or focus elements to inspect.');
})();
