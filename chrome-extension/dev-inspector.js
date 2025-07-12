(function () {
  // ===== selector-utils.js =====

  // --- Element Inclusion/Exclusion Rules ---
  function isHidden(el) {
    if (!el) return true;
    const style = window.getComputedStyle(el);
    return style.display === 'none' || style.visibility === 'hidden';
  }

  function isDisabled(el) {
    return el && el.hasAttribute && el.hasAttribute('disabled');
  }

  function isReadOnly(el) {
    return el && el.hasAttribute && el.hasAttribute('readonly');
  }

  function isFileInput(el) {
    return el && el.tagName === 'INPUT' && el.type === 'file';
  }

  function isButtonLike(el) {
    if (!el) return false;
    if (el.tagName === 'BUTTON' || el.tagName === 'A') return true;
    if (el.tagName === 'INPUT') {
      const type = (el.type || '').toLowerCase();
      return type === 'button' || type === 'submit' || type === 'reset';
    }
    return false;
  }

  function isAriaHidden(el) {
    return el && el.getAttribute && el.getAttribute('aria-hidden') === 'true';
  }

  function isRecaptchaElement(el) {
    if (!el) return false;
    // Check self and ancestors
    let node = el;
    while (node && node !== document.body) {
      if (
        (node.classList &&
          (node.classList.contains('g-recaptcha') ||
            node.classList.contains('grecaptcha-badge'))) ||
        (node.id && (node.id === 'g-recaptcha' || node.id.startsWith('g-recaptcha-'))) ||
        (node.tagName === 'IFRAME' && node.src && node.src.includes('recaptcha'))
      ) {
        return true;
      }
      node = node.parentElement;
    }
    // Check for iframe children with recaptcha in src
    if (el.querySelector) {
      const iframes = el.querySelectorAll('iframe');
      for (const iframe of iframes) {
        if (iframe.src && iframe.src.includes('recaptcha')) return true;
      }
    }
    return false;
  }

  function isMappableInput(el) {
    if (!el) return false;
    if (
      isHidden(el) ||
      isDisabled(el) ||
      isReadOnly(el) ||
      isFileInput(el) ||
      isButtonLike(el) ||
      isAriaHidden(el) ||
      isRecaptchaElement(el)
    )
      return false;
    if (
      el.tagName === 'INPUT' ||
      el.tagName === 'SELECT' ||
      el.tagName === 'TEXTAREA' ||
      (el.getAttribute &&
        (el.getAttribute('role') === 'combobox' || el.getAttribute('role') === 'listbox'))
    )
      return true;
    return false;
  }

  function isUnmappableElement(el) {
    // General catch-all for unmappable
    return (
      isHidden(el) ||
      isDisabled(el) ||
      isReadOnly(el) ||
      isFileInput(el) ||
      isButtonLike(el) ||
      isAriaHidden(el) ||
      isRecaptchaElement(el)
    );
  }

  // Global variable to store selector mappings - persistent across panel recreations
  let selectorMappings = {};

  // Load existing mappings from localStorage
  try {
    const savedMappings = localStorage.getItem('__selectorMappings');
    if (savedMappings) {
      selectorMappings = JSON.parse(savedMappings);
    }
  } catch (e) {
    console.warn('Failed to load selector mappings from localStorage:', e);
  }

  // Global function to ensure mapping UI is properly set up
  let ensureMappingUI = null;

  // Debounce utility function
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Get JSON data from chrome storage
  function getJsonData() {
    return new Promise((resolve) => {
      if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
        // Fallback to localStorage
        const localJobData = localStorage.getItem('importedJobAppData');
        const localJsonData = localStorage.getItem('devInspectorJsonData');

        if (localJobData) {
          try {
            resolve(JSON.parse(localJobData));
          } catch (e) {
            console.warn('Failed to parse local job app data:', e);
            resolve(null);
          }
        } else if (localJsonData) {
          try {
            resolve(JSON.parse(localJsonData));
          } catch (e) {
            console.warn('Failed to parse local JSON data:', e);
            resolve(null);
          }
        } else {
          resolve(null);
        }
        return;
      }

      chrome.storage.local.get(['devInspectorJsonData', 'importedJobAppData'], (result) => {
        // Prioritize job app data if available, otherwise use regular JSON data
        if (result && result.importedJobAppData) {
          resolve(result.importedJobAppData);
        } else if (result && result.devInspectorJsonData) {
          resolve(result.devInspectorJsonData);
        } else {
          resolve(null);
        }
      });
    });
  }

  // Get value at path in nested object
  function getValueAtPath(obj, path) {
    if (!obj || !path) return undefined;
    if (typeof path !== 'string') {
      // If path is not a string, just return it (could be a direct value)
      console.warn('[dev-inspector] Mapping path is not a string:', path);
      return path;
    }
    const keys = path.split('.');
    let current = obj;
    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        return undefined;
      }
    }
    return current;
  }

  // Enhanced JSON search functionality
  function searchJsonData(obj, query, searchType = 'path') {
    if (!obj || !query) return [];

    const results = [];
    const searchValue = query.toLowerCase();

    function searchRecursive(current, path = '') {
      if (typeof current === 'object' && current !== null) {
        for (const [key, value] of Object.entries(current)) {
          const currentPath = path ? `${path}.${key}` : key;

          // Search by path/key
          if (searchType === 'path' && key.toLowerCase().includes(searchValue)) {
            results.push({
              path: currentPath,
              value: value,
              type: 'path_match',
            });
          }

          // Search by value
          if (
            searchType === 'value' &&
            typeof value === 'string' &&
            value.toLowerCase().includes(searchValue)
          ) {
            results.push({
              path: currentPath,
              value: value,
              type: 'value_match',
            });
          }

          // Search by both path and value
          if (searchType === 'both') {
            if (key.toLowerCase().includes(searchValue)) {
              results.push({
                path: currentPath,
                value: value,
                type: 'path_match',
              });
            }
            if (typeof value === 'string' && value.toLowerCase().includes(searchValue)) {
              results.push({
                path: currentPath,
                value: value,
                type: 'value_match',
              });
            }
          }

          // Recursively search nested objects
          if (typeof value === 'object' && value !== null) {
            searchRecursive(value, currentPath);
          }
        }
      }
    }

    searchRecursive(obj);
    return results;
  }

  // Global variables for panel state
  let panel = null;
  let logContainer = null;
  let addEntry = null;
  let isMappingVisible = false;
  let isJsonPreviewMax = false;
  let suppressNotifications = false;

  // Initialize the dev inspector
  function init() {
    injectHighlightStyles();
    // Remove existing panel if it exists
    const existing = document.getElementById('bat-panel');
    if (existing) existing.remove();
    document.querySelectorAll('.bat-highlight').forEach((e) => e.classList.remove('bat-highlight'));

    // Create and setup panel
    injectInspectorStyles();
    panel = createInspectorPanel();

    // Force theme via class instead of relying on media query
    const isLightMode = window.matchMedia('(prefers-color-scheme: light)').matches;
    if (isLightMode) {
      panel.classList.add('bat-light-theme');
    }

    logContainer = panel.querySelector('#log-container');

    // Setup core functionality
    setupLogEntryClicks();
    setupMainPageHoverToLog();
    setupLogEntryHoverHighlight();
    const inspectorLogic = setupInspectorLogic(panel);
    addEntry = inspectorLogic.addEntry;

    // Setup mapping functionality first (before button event listeners)
    setupMappingFunctionality();

    // Setup button event listeners
    setupButtonEventListeners();

    // Setup JSON data management
    setupJsonDataManagement();

    // Setup main click handler
    setupMainClickHandler();

    // Initialize state
    updateLogWatermark();
    ensureAllLoggedElementsHighlighted();

    // Check if we're on the job application site and auto-detect data
    detectAndImportJobAppData();

    // Expose for debug
    window.__devInspector = {
      showNotification: showNotification,
    };
  }

  // Dispose/cleanup when panel is closed
  function dispose() {
    if (panel) {
      panel.remove();
      panel = null;
      logContainer = null;
      addEntry = null;
      isMappingVisible = false;
      isJsonPreviewMax = false;
    }
    // Remove all highlights and notifications from the main page
    document.querySelectorAll('.bat-highlight').forEach((x) => x.classList.remove('bat-highlight'));
    document.querySelectorAll('.bat-hover').forEach((x) => x.classList.remove('bat-hover'));
    document.querySelectorAll('.bat-notification').forEach((notification) => notification.remove());
  }

  // Setup button event listeners
  function setupButtonEventListeners() {
    panel.querySelector('#scan-page-btn').onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      autoScanPage();
    };

    panel.querySelector('#clear-log').onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();

      // Remove all log entries but keep watermark
      logContainer.querySelectorAll('.log-entry').forEach((e) => e.remove());
      // Remove all highlights from main page elements
      document
        .querySelectorAll('.bat-highlight')
        .forEach((el) => el.classList.remove('bat-highlight'));
      updateLogWatermark();
      save();
      showNotification('Log cleared.', 'success');
    };

    panel.querySelector('#export-log').onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();

      const entries = Array.from(logContainer.querySelectorAll('.log-entry'));
      const map = {};
      entries.forEach((entry) => {
        const key = entry.querySelector('.log-key')?.value?.trim() || '';
        const selector = key; // Only one key per entry now
        if (map[key]) {
          let i = 1;
          while (map[`${key}_${i}`]) i++;
          map[`${key}_${i}`] = selector;
        } else {
          map[key] = selector;
        }
      });
      const blob = new Blob([JSON.stringify(map, null, 2)], {
        type: 'application/json',
      });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'selector-mappings.json';
      a.click();
    };

    panel.querySelector('#import-log').onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();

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

    panel.querySelector('#close-dev').onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();

      dispose();
    };

    const importBtn = panel.querySelector('#import-log');
    importBtn.addEventListener('click', () => {
      // Logic for importing log entries
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.json';
      fileInput.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (evt) => {
          try {
            const importedData = JSON.parse(evt.target.result);
            if (importedData.mappings) {
              selectorMappings = { ...selectorMappings, ...importedData.mappings };
              localStorage.setItem('__selectorMappings', JSON.stringify(selectorMappings));
            }
            if (importedData.log) {
              logContainer.innerHTML = importedData.log;
              // Re-attach listeners and highlights after importing
              updateLogWatermark();
              ensureAllLoggedElementsHighlighted();
              ensureMappingUI();
              showNotification('Log entries imported successfully.', 'success');
            }
          } catch {
            showNotification('Invalid or corrupted import file.', 'error');
          }
        };
        reader.readAsText(file);
      };
      fileInput.click();
    });

    const autofillBtn = panel.querySelector('#autofill-btn');
    autofillBtn.onclick = (e) => {
      console.log('[dev-inspector] Autofill button clicked', e.target);
      e.preventDefault();
      e.stopPropagation();
      autoFill();
    };

    const closeBtn = panel.querySelector('#close-dev');
    closeBtn.addEventListener('click', dispose);

    // Add localStorage import/export functionality
    const importLocalStorageBtn = panel.querySelector('#import-localstorage-btn');
    if (importLocalStorageBtn) {
      importLocalStorageBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        importWebsiteLocalStorage();
      });
    }

    const exportLocalStorageBtn = panel.querySelector('#export-localstorage-btn');
    if (exportLocalStorageBtn) {
      exportLocalStorageBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        exportToWebsiteLocalStorage();
      });
    }

    // Add job app data import/export functionality
    const importJobAppBtn = panel.querySelector('#import-jobapp-btn');
    if (importJobAppBtn) {
      importJobAppBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        detectAndImportJobAppData();
      });
    }

    const exportJobAppBtn = panel.querySelector('#export-jobapp-btn');
    if (exportJobAppBtn) {
      exportJobAppBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        exportJobAppDataToWebsite();
      });
    }
  }

  // Global function to update JSON preview - accessible from anywhere
  function updateJsonPreview() {
    const jsonPreview = document.querySelector('#json-preview');
    if (!jsonPreview) return;

    // Try chrome storage first, then fallback to localStorage
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['devInspectorJsonData', 'importedJobAppData'], (result) => {
        // Prioritize job app data if available, otherwise use regular JSON data
        let dataToShow = null;
        let dataSource = '';

        if (result && result.importedJobAppData) {
          dataToShow = result.importedJobAppData;
          dataSource = 'Job Application Data';
        } else if (result && result.devInspectorJsonData) {
          dataToShow = result.devInspectorJsonData;
          dataSource = 'Uploaded JSON Data';
        } else {
          // Fallback to localStorage
          const localJobData = localStorage.getItem('importedJobAppData');
          const localJsonData = localStorage.getItem('devInspectorJsonData');

          if (localJobData) {
            try {
              dataToShow = JSON.parse(localJobData);
              dataSource = 'Job Application Data (localStorage)';
            } catch (e) {
              console.warn('Failed to parse local job app data:', e);
            }
          } else if (localJsonData) {
            try {
              dataToShow = JSON.parse(localJsonData);
              dataSource = 'Uploaded JSON Data (localStorage)';
            } catch (e) {
              console.warn('Failed to parse local JSON data:', e);
            }
          }
        }

        if (dataToShow) {
          let pretty;
          try {
            pretty = JSON.stringify(dataToShow, null, 2);
            jsonPreview.value = pretty;
            // Show data source in a subtle way
            if (dataSource) {
              showNotification(`📊 Loaded: ${dataSource}`, 'info');
            }
          } catch {
            jsonPreview.value = 'It appears that you uploaded invalid JSON';
          }
        } else {
          jsonPreview.value = '';
        }
      });
    } else {
      // Use localStorage only
      const localJobData = localStorage.getItem('importedJobAppData');
      const localJsonData = localStorage.getItem('devInspectorJsonData');

      let dataToShow = null;
      let dataSource = '';

      if (localJobData) {
        try {
          dataToShow = JSON.parse(localJobData);
          dataSource = 'Job Application Data';
        } catch (e) {
          console.warn('Failed to parse local job app data:', e);
        }
      } else if (localJsonData) {
        try {
          dataToShow = JSON.parse(localJsonData);
          dataSource = 'Uploaded JSON Data';
        } catch (e) {
          console.warn('Failed to parse local JSON data:', e);
        }
      }

      if (dataToShow) {
        try {
          jsonPreview.value = JSON.stringify(dataToShow, null, 2);
          if (dataSource) {
            showNotification(`📊 Loaded: ${dataSource}`, 'info');
          }
        } catch {
          jsonPreview.value = '';
        }
      } else {
        jsonPreview.value = '';
      }
    }
  }

  // Global function to save JSON data - accessible from anywhere
  function saveJsonData(data) {
    // Save to both chrome storage and localStorage for redundancy
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ devInspectorJsonData: data }, () => {
        localStorage.setItem('devInspectorJsonData', JSON.stringify(data));
        showNotification('JSON data saved.', 'success');
        updateJsonPreview();
      });
    } else {
      localStorage.setItem('devInspectorJsonData', JSON.stringify(data));
      showNotification('JSON data saved to local storage.', 'success');
      updateJsonPreview();
    }
  }

  // Global function to clear JSON data - accessible from anywhere
  function clearJsonData() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.remove('devInspectorJsonData', () => {
        localStorage.removeItem('devInspectorJsonData');
        showNotification('JSON data cleared.', 'success');
        updateJsonPreview();
      });
    } else {
      localStorage.removeItem('devInspectorJsonData');
      showNotification('JSON data cleared from local storage.', 'success');
      updateJsonPreview();
    }
  }

  // Enhanced JSON data management with local storage fallback
  function setupJsonDataManagement() {
    const jsonSaveBtn = panel.querySelector('#save-json-btn');
    const jsonClearBtn = panel.querySelector('#clear-json-btn');
    const jsonReloadBtn = panel.querySelector('#json-reload-btn');
    const jsonPreview = panel.querySelector('#json-preview');

    jsonSaveBtn.addEventListener('click', () => {
      let text = jsonPreview.value.trim();
      if (!text) {
        showNotification('Paste or edit JSON data first.', 'warning');
        return;
      }
      try {
        const data = JSON.parse(text);
        saveJsonData(data);
      } catch {
        showNotification('Invalid JSON.', 'error');
      }
    });

    // Update: Only clear the preview textarea, do NOT remove JSON from storage
    jsonClearBtn.addEventListener('click', () => {
      jsonPreview.value = '';
      showNotification('JSON preview cleared. Data remains in storage.', 'info');
    });

    jsonReloadBtn.addEventListener('click', updateJsonPreview);
    updateJsonPreview();

    // Maximize/restore logic for JSON preview
    const jsonPreviewMaxBtn = panel.querySelector('#json-preview-max-btn');
    const jsonPreviewRestoreBtn = panel.querySelector('#json-preview-restore-btn');
    const jsonPreviewContainer = panel.querySelector('#json-preview-container');

    // Helper to show/hide all siblings of the preview container
    function setPanelContentVisibility(visible) {
      const jsonSection = panel.querySelector('#json-data-section');
      Array.from(jsonSection.children).forEach((child) => {
        if (child !== jsonPreviewContainer) {
          child.classList.toggle('hidden', !visible);
        }
      });
    }

    jsonPreviewMaxBtn.addEventListener('click', () => {
      isJsonPreviewMax = true;
      setPanelContentVisibility(false);
      jsonPreviewContainer.classList.add('maximized');
      jsonPreview.classList.add('maximized');
      jsonPreviewRestoreBtn.classList.add('visible');
      jsonPreviewMaxBtn.classList.add('invisible');
    });

    jsonPreviewRestoreBtn.addEventListener('click', () => {
      isJsonPreviewMax = false;
      setPanelContentVisibility(true);
      jsonPreviewContainer.classList.remove('maximized');
      jsonPreview.classList.remove('maximized');
      jsonPreviewRestoreBtn.classList.remove('visible');
      jsonPreviewMaxBtn.classList.remove('invisible');
    });

    // --- NEW: Save JSON on blur (when textarea loses focus) ---
    jsonPreview.addEventListener('blur', () => {
      let text = jsonPreview.value.trim();
      if (!text) return;
      try {
        const data = JSON.parse(text);
        saveJsonData(data);
        showNotification('JSON data saved (on blur).', 'success');
      } catch {
        showNotification('Invalid JSON. Changes not saved.', 'error');
      }
    });
  }

  // Setup mapping functionality
  function setupMappingFunctionality() {
    const toggleMappingBtn = panel.querySelector('#toggle-mapping-ui');
    const jsonSection = panel.querySelector('#json-data-section');

    // Ensure mapping UI is hidden by default when panel is created
    jsonSection.classList.remove('visible');
    panel.classList.remove('panel-expanded');

    toggleMappingBtn.addEventListener('click', () => {
      if (!isMappingVisible) {
        // Show mapping UI with animation
        jsonSection.classList.add('visible');
        panel.classList.add('panel-expanded');
        toggleMappingBtn.textContent = 'Hide Map';
        isMappingVisible = true;

        // Show all existing inline mapping inputs
        showInlineMappingInputs();
      } else {
        // Hide mapping UI with animation
        panel.classList.remove('panel-expanded');
        toggleMappingBtn.textContent = 'Map Data';
        isMappingVisible = false;

        // Hide all existing inline mapping inputs
        hideInlineMappingInputs();

        // Hide the section after animation completes
        setTimeout(() => {
          if (!isMappingVisible) {
            jsonSection.classList.remove('visible');
          }
        }, 300); // Match the transition duration
      }
    });

    // Function to show inline mapping inputs
    function showInlineMappingInputs() {
      // First, ensure all entries have mapping inputs
      enhanceLogEntriesWithMapping();
      // Then show all mapping inputs
      document.querySelectorAll('.mapping-inline').forEach((mappingDiv) => {
        mappingDiv.style.display = 'flex';
      });
    }

    // Expose globally for use after auto-scan
    window.showInlineMappingInputs = showInlineMappingInputs;

    // Function to hide inline mapping inputs
    function hideInlineMappingInputs() {
      document.querySelectorAll('.mapping-inline').forEach((mappingDiv) => {
        mappingDiv.style.display = 'none';
      });
    }

    // Inline mapping UI for each log entry
    async function enhanceLogEntriesWithMapping() {
      const jsonData = await getJsonData();
      document.querySelectorAll('.log-entry').forEach((entry) => {
        // Avoid duplicate mapping UI
        if (entry.querySelector('.mapping-inline')) return;

        // Find the key input, which now holds both selectors and text
        const keyInput = entry.querySelector('.log-key');
        if (!keyInput) return;
        const selector = keyInput.value; // This is our key now

        // Mapping UI container
        const mapDiv = document.createElement('div');
        mapDiv.className = 'mapping-inline';
        // Hide by default - only show when mapping is toggled on
        mapDiv.style.display = isMappingVisible ? 'flex' : 'none';

        // Data path input with search functionality
        const pathInput = document.createElement('input');
        pathInput.type = 'text';
        pathInput.placeholder = 'Data path or search...';
        pathInput.className = 'mapping-inline-input';
        pathInput.value = selectorMappings[selector] || '';

        // Search suggestions dropdown
        const suggestionsDropdown = document.createElement('div');
        suggestionsDropdown.className = 'mapping-suggestions';
        suggestionsDropdown.style.display = 'none';

        // Value preview
        const previewDiv = document.createElement('div');
        previewDiv.className = 'mapping-inline-preview';

        // Search type toggle button
        const searchToggleBtn = document.createElement('button');
        searchToggleBtn.className = 'btn-search-toggle';
        searchToggleBtn.innerHTML = '<i class="fa-solid fa-search"></i>';
        searchToggleBtn.title = 'Toggle search mode (Path/Value/Both)';
        let searchMode = 'both'; // path, value, both

        // Unlink button
        const unlinkBtn = document.createElement('button');
        unlinkBtn.className = 'btn-mapping-unlink';
        unlinkBtn.innerHTML = '<i class="fa-solid fa-unlink"></i>';
        unlinkBtn.title = 'Unmap this selector';

        // Function to save the mapping - THIS WAS MISSING
        const saveMapping = (path) => {
          const trimmedPath = path.trim();
          if (selectorMappings[selector] !== trimmedPath) {
            selectorMappings[selector] = trimmedPath;
            try {
              localStorage.setItem('__selectorMappings', JSON.stringify(selectorMappings));
              showNotification('Mapping saved.', 'success');
            } catch (e) {
              console.warn('Failed to save selector mappings to localStorage:', e);
              showNotification('Error saving mapping.', 'error');
            }
          }
        };

        // Debounced search function
        const debouncedSearch = debounce((query) => {
          if (!jsonData || !query || query.length < 2) {
            suggestionsDropdown.style.display = 'none';
            return;
          }

          const results = searchJsonData(jsonData, query, searchMode);

          if (results.length === 0) {
            suggestionsDropdown.style.display = 'none';
            return;
          }

          // Clear previous suggestions
          suggestionsDropdown.innerHTML = '';

          // Add suggestions (limit to 10 for performance)
          results.slice(0, 10).forEach((result) => {
            const suggestionItem = document.createElement('div');
            suggestionItem.className = 'suggestion-item';
            suggestionItem.innerHTML = `
              <div class="suggestion-path">${result.path}</div>
              <div class="suggestion-value">${typeof result.value === 'string' ? result.value : JSON.stringify(result.value)}</div>
              <div class="suggestion-type">${result.type}</div>
            `;

            suggestionItem.addEventListener('click', () => {
              pathInput.value = result.path;
              suggestionsDropdown.style.display = 'none';
              updatePreview();
              saveMapping(result.path); // Auto-save on click
            });

            suggestionsDropdown.appendChild(suggestionItem);
          });

          suggestionsDropdown.style.display = 'block';
        }, 300);

        // Debounced update for preview
        const updatePreview = debounce(() => {
          const path = pathInput.value.trim();
          const val = getValueAtPath(jsonData, path);
          previewDiv.textContent =
            val === undefined
              ? ''
              : typeof val === 'object'
                ? JSON.stringify(val, null, 2)
                : String(val);
        }, 200);

        // Input event handlers
        pathInput.addEventListener('input', (e) => {
          const query = e.target.value.trim();

          // If it looks like a dot notation path, don't search
          if (query.includes('.') && !query.includes(' ')) {
            suggestionsDropdown.style.display = 'none';
            updatePreview();
            return;
          }

          // Otherwise, search for suggestions
          debouncedSearch(query);
          updatePreview();
        });

        // Add save on Enter key press
        pathInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            saveMapping(pathInput.value);
            suggestionsDropdown.style.display = 'none'; // Hide suggestions after saving
          }
        });

        pathInput.addEventListener('focus', () => {
          const query = pathInput.value.trim();
          if (query.length >= 2) {
            debouncedSearch(query);
          }
        });

        // Close suggestions when clicking outside
        document.addEventListener('click', (e) => {
          if (!mapDiv.contains(e.target)) {
            suggestionsDropdown.style.display = 'none';
          }
        });

        // Search mode toggle
        searchToggleBtn.addEventListener('click', () => {
          const modes = ['path', 'value', 'both'];
          const currentIndex = modes.indexOf(searchMode);
          searchMode = modes[(currentIndex + 1) % modes.length];

          // Update button appearance
          const icons = {
            path: 'fa-route',
            value: 'fa-tag',
            both: 'fa-search',
          };
          searchToggleBtn.innerHTML = `<i class="fa-solid ${icons[searchMode]}"></i>`;
          searchToggleBtn.title = `Search mode: ${searchMode.charAt(0).toUpperCase() + searchMode.slice(1)}`;

          // Re-run search if there's a current query
          const query = pathInput.value.trim();
          if (query.length >= 2) {
            debouncedSearch(query);
          }
        });

        // Unlink event handler
        unlinkBtn.addEventListener('click', () => {
          pathInput.value = '';
          previewDiv.textContent = '';

          if (selectorMappings[selector]) {
            delete selectorMappings[selector];
            try {
              localStorage.setItem('__selectorMappings', JSON.stringify(selectorMappings));
              showNotification('Mapping removed.', 'success');
            } catch (e) {
              console.warn('Failed to save selector mappings to localStorage:', e);
              showNotification('Error removing mapping.', 'error');
            }
          }
        });

        // Initial preview
        updatePreview();

        mapDiv.appendChild(pathInput);
        mapDiv.appendChild(searchToggleBtn);
        mapDiv.appendChild(unlinkBtn);
        mapDiv.appendChild(suggestionsDropdown);
        mapDiv.appendChild(previewDiv);
        // The mapping div should be appended to the entry itself, not a child
        entry.appendChild(mapDiv);
      });
    }

    // Enhanced function to ensure mapping UI is properly set up
    async function ensureMappingUI() {
      await enhanceLogEntriesWithMapping();
      // If mapping is currently visible, make sure all inputs are shown
      if (isMappingVisible) {
        showInlineMappingInputs();
      }
    }

    // Assign to global variable for access from other functions
    window.ensureMappingUI = ensureMappingUI;

    // Use Promise-based timing instead of setTimeout for better control
    const enhanceMappingPromise = new Promise((resolve) => {
      // Initial enhancement after a short delay to ensure DOM is ready
      setTimeout(() => {
        ensureMappingUI().then(resolve);
      }, 100);
    });

    // Also enhance after adding/removing log entries with proper promise handling
    const origAddEntry = window.__devInspector && window.__devInspector.addEntry;
    if (origAddEntry) {
      window.__devInspector.addEntry = function (...args) {
        const res = origAddEntry.apply(this, args);
        // Use Promise-based enhancement instead of setTimeout
        ensureMappingUI();
        return res;
      };
    }

    // Also enhance mapping UI after initial scan with proper promise handling
    setTimeout(() => {
      ensureMappingUI();
    }, 500);

    // Expose the enhancement function for external use
    window.__devInspector = window.__devInspector || {};
    window.__devInspector.ensureMappingUI = ensureMappingUI;
  }

  // Setup main click handler
  function setupMainClickHandler() {
    // Remove any previous click handler to avoid duplicates
    if (window.__devInspectorClickHandler) {
      document.removeEventListener('click', window.__devInspectorClickHandler, true);
    }
    const handler = async function (ev) {
      // Only intercept clicks if in selection mode
      if (!window.__devInspectorSelecting) return;
      if (ev.target.closest('#bat-panel')) return;
      ev.preventDefault();
      ev.stopPropagation();
      // ... rest of the handler logic ...
      const target = ev.target;
      if (!target) return;
      // ... existing code ...
    };
    document.addEventListener('click', handler, true);
    window.__devInspectorClickHandler = handler;
  }

  function getSelector(el) {
    if (!(el instanceof Element)) return '';
    if (el.tagName === 'HTML' || el.tagName === 'BODY' || el.closest('#bat-panel')) return '';
    // For input-like fields, always use ID if present
    if (isMappableInput(el) && el.id) return `#${el.id}`;
    // For input-like fields without ID, generate a unique selector path using parent IDs and/or :nth-of-type
    if (isMappableInput(el)) {
      let path = [];
      let node = el;
      let foundId = false;
      while (node && node.nodeType === Node.ELEMENT_NODE && node !== document.body) {
        let sel = node.nodeName.toLowerCase();
        if (node.id && !foundId) {
          sel += `#${node.id}`;
          foundId = true;
        }
        let sib = node,
          nth = 1;
        while ((sib = sib.previousElementSibling)) {
          if (sib.nodeName.toLowerCase() === node.nodeName.toLowerCase()) nth++;
        }
        if (nth !== 1) sel += `:nth-of-type(${nth})`;
        path.unshift(sel);
        node = node.parentNode;
        if (foundId) break;
      }
      let selector = path.join(' > ');
      // If selector is not unique, append :nth-of-type to the element itself
      try {
        const matches = document.querySelectorAll(selector);
        if (matches.length > 1) {
          const parent = el.parentElement;
          if (parent) {
            const siblings = Array.from(parent.children).filter(
              (child) => child.nodeName === el.nodeName,
            );
            const index = siblings.indexOf(el);
            if (index !== -1) {
              selector += `:nth-of-type(${index + 1})`;
            }
          }
        }
      } catch (e) {}
      return selector;
    }
    // For non-input-like fields, fallback to previous logic (ID, class, path)
    if (el.id) return `#${el.id}`;
    let path = [];
    let node = el;
    let foundId = false;
    while (node && node.nodeType === Node.ELEMENT_NODE && node !== document.body) {
      let sel = node.nodeName.toLowerCase();
      if (node.id && !foundId) {
        sel += `#${node.id}`;
        foundId = true;
      } else if (node.className && typeof node.className === 'string') {
        const classes = node.className
          .trim()
          .split(/\s+/)
          .filter((cls) => cls !== 'bat-highlight' && cls !== 'bat-hover')
          .join('.');
        if (classes.length) sel += `.${classes}`;
      }
      let sib = node,
        nth = 1;
      while ((sib = sib.previousElementSibling)) {
        if (sib.nodeName.toLowerCase() === node.nodeName.toLowerCase()) nth++;
      }
      if (nth !== 1) sel += `:nth-of-type(${nth})`;
      path.unshift(sel);
      node = node.parentNode;
      if (foundId) break;
    }
    let selector = path.join(' > ');
    try {
      const matches = document.querySelectorAll(selector);
      if (matches.length > 1) {
        const parent = el.parentElement;
        if (parent) {
          const siblings = Array.from(parent.children).filter(
            (child) => child.nodeName === el.nodeName,
          );
          const index = siblings.indexOf(el);
          if (index !== -1) {
            selector += `:nth-of-type(${index + 1})`;
          }
        }
      }
    } catch (e) {}
    return selector;
  }

  // ===== panel-ui.js =====
  function createInspectorPanel() {
    const existingPanel = document.getElementById('bat-panel');
    if (existingPanel) existingPanel.remove();
    // Add local Font Awesome CSS to <head> if not present
    if (!document.getElementById('fa-cdn')) {
      const fa = document.createElement('link');
      fa.id = 'fa-cdn';
      fa.rel = 'stylesheet';
      fa.href = chrome.runtime.getURL('fontawesome/all.min.css');
      document.head.appendChild(fa);
    }
    const panel = document.createElement('div');
    panel.id = 'bat-panel';
    panel.className = 'bat-panel';
    panel.innerHTML = `
    <div class="panel-header">
      <strong class="panel-header-title">Job Application Assistant</strong>
      <button id="scan-page-btn" aria-label="Auto-scan page for fields" title="Auto-scan page for fields" class="btn btn-header"><i class="fa-solid fa-crosshairs"></i></button>
      <button id="autofill-btn" aria-label="Auto-fill mapped fields" title="Auto-fill mapped fields" class="btn btn-header"><i class="fa-solid fa-wand-magic-sparkles"></i></button>
      <button id="clear-log" aria-label="Clear all log entries" title="Clear all log entries" class="btn btn-header"><i class="fa-solid fa-trash"></i></button>
      <button id="export-log" aria-label="Export log entries" title="Export log entries to JSON file" class="btn btn-header"><i class="fa-solid fa-file-arrow-down"></i></button>
      <button id="import-log" aria-label="Import log entries" title="Import log entries from JSON file" class="btn btn-header"><i class="fa-solid fa-file-arrow-up"></i></button>
      <button id="import-jobapp-btn" aria-label="Import Job App Data" title="Import job application data from this site" class="btn btn-header"><i class="fa-solid fa-briefcase"></i></button>
      <button id="export-jobapp-btn" aria-label="Export Job App Data" title="Export job application data back to this site" class="btn btn-header"><i class="fa-solid fa-upload"></i></button>
      <button id="close-dev" aria-label="Close Dev Inspector" title="Close Dev Inspector" class="btn btn-header"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <div id="bat-callout" class="bat-callout"></div>
    <div class="selectors-bar">
      <strong class="selectors-title">Selectors</strong>
      <button id="toggle-mapping-ui" class="btn-mapping" aria-label="Show/Hide Data Mapping" title="Show/Hide Data Mapping">Map Data</button>
    </div>
    <div id="log-container" class="log-container"></div>
    <div id="json-data-section" class="json-data-section">
      <p class="json-data-desc">
        <span class="json-data-desc-text">Upload and map your JSON data. The 'key' is the data's unique identifier, and the 'selector' is the CSS selector for the corresponding element. Mapped data will auto-populate in the logger.</span>
      </p>
      <input type="file" id="json-upload" class="json-upload-hidden" accept=".json" />
      <div class="json-upload-bar">
        <button id="json-upload-btn" class="btn-upload" aria-label="Upload JSON" type="button"><i class="fa-solid fa-file-arrow-up"></i> Upload JSON</button>
        <span id="json-upload-filename" class="json-upload-filename"></span>
      </div>
      <div class="json-action-bar">
        <button id="save-json-btn" class="btn-save" aria-label="Save JSON" type="button"><i class="fa-solid fa-save"></i> Save</button>
        <button id="clear-json-btn" class="btn-clear" aria-label="Clear JSON" type="button"><i class="fa-solid fa-trash"></i> Clear</button>
        <button id="json-reload-btn" class="btn-reload" aria-label="Reload JSON" type="button"><i class="fa-solid fa-rotate-right"></i> Reload</button>
        <div class="json-action-spacer"></div>
        <button id="json-preview-max-btn" class="btn-preview-max" aria-label="Maximize JSON preview" title="Maximize JSON preview" type="button"><i id="json-preview-max-icon" class="fa-solid fa-up-right-and-down-left-from-center"></i></button>
      </div>
      <div id="json-preview-container" class="json-preview-container">
        <textarea id="json-preview" class="json-preview"></textarea>
        <button id="json-preview-restore-btn" class="btn-preview-restore" aria-label="Restore JSON preview" title="Restore JSON preview"><i id="json-preview-restore-icon" class="fa-solid fa-down-left-and-up-right-to-center"></i></button>
      </div>
    </div>
  `;
    document.body.appendChild(panel);
    // Ensure event listeners are attached after panel is in DOM
    const jsonUpload = panel.querySelector('#json-upload');
    const jsonUploadBtn = panel.querySelector('#json-upload-btn');
    const jsonUploadFilename = panel.querySelector('#json-upload-filename');
    if (!jsonUpload || !jsonUploadBtn) {
      showNotification('Upload button or file input not found in DOM.', 'error');
    } else {
      jsonUploadBtn.addEventListener('click', () => jsonUpload.click());
      jsonUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        jsonUploadFilename.textContent = file ? file.name : '';
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (evt) => {
          try {
            const data = JSON.parse(evt.target.result);
            // Use the global saveJsonData function
            saveJsonData(data);
          } catch {
            showNotification('Invalid JSON file.', 'error');
          }
        };
        reader.readAsText(file);
      });
    }

    // Set initial callout message
    setCalloutMessage();

    return panel;
  }

  // Helper to set the callout message based on mode
  function setCalloutMessage() {
    const callout = document.getElementById('bat-callout');
    if (!callout) return;

    // Check if we're on the job application site
    const isJobAppSite =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname.includes('jobassist') ||
      window.location.hostname.includes('job-app') ||
      window.location.pathname.includes('jobassist') ||
      window.location.pathname.includes('job-app');

    if (isJobAppSite) {
      callout.innerHTML = `
        <div style="color: #4CAF50; font-weight: bold; margin-bottom: 8px;">
          🎯 Job Application Site Detected!
        </div>
        <div style="font-size: 12px; color: #666;">
          Click on form fields to add them to the log. Use the briefcase button to import your job application data.
        </div>
      `;
    } else {
      callout.textContent =
        'Click on a form field (like a text box) or its label to add it to the log.';
    }
  }

  function injectInspectorStyles() {
    // Inject styles.css if not already present
    if (!document.getElementById('dev-inspector-css')) {
      const link = document.createElement('link');
      link.id = 'dev-inspector-css';
      link.rel = 'stylesheet';
      link.href = chrome.runtime.getURL('dev-inspector-styles.css');
      document.head.appendChild(link);
    }
  }

  function showNotification(message, type = 'info') {
    // Don't show notifications if they're suppressed during batch operations
    if (suppressNotifications) return;

    // NEW: Never show notifications if the active element or event target is inside the side panel
    const active = document.activeElement;
    if (
      (active && active.closest && active.closest('#bat-panel')) ||
      (window.event &&
        window.event.target &&
        window.event.target.closest &&
        window.event.target.closest('#bat-panel'))
    ) {
      return;
    }

    // Remove any existing notifications
    const existingNotification = document.querySelector('.bat-notification');
    if (existingNotification) {
      existingNotification.remove();
    }

    // Define colors based on notification type
    let backgroundColor;
    switch (type) {
      case 'error':
        backgroundColor = 'var(--color-notification-error)'; // design system
        break;
      case 'success':
        backgroundColor = 'var(--color-notification-success)'; // design system
        break;
      case 'warning':
        backgroundColor = 'var(--color-notification-warning)'; // design system
        break;
      case 'info':
      default:
        backgroundColor = 'var(--color-notification-info)'; // design system
        break;
    }

    const notification = document.createElement('div');
    notification.className = 'bat-notification';
    notification.style.backgroundColor = backgroundColor;

    // Create notification content container
    const contentContainer = document.createElement('div');
    contentContainer.className = 'bat-notification-content';
    contentContainer.textContent = message;

    // Create dismiss button
    const dismissButton = document.createElement('button');
    dismissButton.className = 'bat-notification-dismiss';
    dismissButton.innerHTML = '&times;'; // X symbol
    dismissButton.setAttribute('aria-label', 'Dismiss notification');
    dismissButton.title = 'Dismiss notification';

    // Store auto-dismiss timer reference
    let autoDismissTimer = null;

    // Function to remove notification
    const removeNotification = () => {
      if (autoDismissTimer) {
        clearTimeout(autoDismissTimer);
        autoDismissTimer = null;
      }
      if (notification && notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    };

    // Add click handler to dismiss button
    dismissButton.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation(); // Stop all other handlers
      removeNotification();
    });

    // Add click handler to entire notification (optional - for better UX)
    notification.addEventListener('click', (e) => {
      // Only dismiss if clicking on the notification itself, not on the dismiss button
      if (e.target === notification) {
        e.preventDefault();
        e.stopPropagation();
        removeNotification();
      }
    });

    // Append content and dismiss button to notification
    notification.appendChild(contentContainer);
    notification.appendChild(dismissButton);

    document.body.appendChild(notification);

    // Auto-remove after 3 seconds
    autoDismissTimer = setTimeout(() => {
      removeNotification();
    }, 3000);
  }

  function autoScanPage() {
    suppressNotifications = true;
    const seenKeys = new Set(
      Array.from(document.querySelectorAll('.log-entry .log-key')).map((entry) => entry.value),
    );
    let addedCount = 0;

    // Scan for all mappable inputs first
    document.querySelectorAll('input, select, textarea').forEach((input) => {
      if (isMappableInput(input)) {
        const selector = getSelector(input);
        if (selector && !seenKeys.has(selector)) {
          addEntry(selector, input, null, false);
          seenKeys.add(selector);
          addedCount++;

          // Now, try to find this input's corresponding label text
          let labelText = '';
          // 1. Check for a <label for="...">
          if (input.id) {
            const label = document.querySelector(`label[for="${input.id}"]`);
            if (label && typeof label.textContent === 'string') {
              labelText = label.textContent.trim().replace(/[*?:]/g, '');
            }
          }
          // 2. Check for a parent <label>
          if (!labelText) {
            const parentLabel = input.closest('label');
            if (parentLabel && typeof parentLabel.textContent === 'string') {
              labelText = parentLabel.textContent.trim().replace(/[*?:]/g, '');
            }
          }
          // 3. Check for aria-label or aria-labelledby
          if (!labelText) {
            labelText = input.getAttribute('aria-label');
          }
          if (!labelText && input.getAttribute('aria-labelledby')) {
            const labelEl = document.getElementById(input.getAttribute('aria-labelledby'));
            if (labelEl && typeof labelEl.textContent === 'string') {
              labelText = labelEl.textContent.trim().replace(/[*?:]/g, '');
            }
          }

          if (labelText && typeof labelText === 'string' && !seenKeys.has(labelText)) {
            addEntry(labelText, input, null, false);
            seenKeys.add(labelText);
            addedCount++;
          }
        }
      }
    });

    suppressNotifications = false;
    if (addedCount > 0) {
      showNotification(`Auto-scan complete: Added ${addedCount} new mapping keys.`, 'success');
      // Show mapping UI after scan
      const jsonSection = document.querySelector('#json-data-section');
      const panel = document.getElementById('bat-panel');
      const toggleMappingBtn = document.querySelector('#toggle-mapping-ui');
      if (jsonSection && panel && toggleMappingBtn) {
        jsonSection.classList.add('visible');
        panel.classList.add('panel-expanded');
        toggleMappingBtn.textContent = 'Hide Map';
        isMappingVisible = true;
      }
      if (typeof ensureMappingUI === 'function') ensureMappingUI();
      if (typeof window.showInlineMappingInputs === 'function') window.showInlineMappingInputs();
      if (typeof ensureAllLoggedElementsHighlighted === 'function')
        ensureAllLoggedElementsHighlighted();
    } else {
      showNotification('Auto-scan complete: No new mappable fields found.', 'info');
    }
  }

  function setupLogEntryClicks() {
    document.getElementById('log-container')?.addEventListener('click', (e) => {
      const logEntry = e.target.closest('.log-entry');
      if (!logEntry) return;

      const key = logEntry.querySelector('.log-key')?.value;
      if (!key) return;

      document.querySelectorAll('.bat-active').forEach((el) => el.classList.remove('bat-active'));

      try {
        if (/^[#.]|[:>\[\]]/.test(key)) {
          const el = document.querySelector(key);
          if (el) el.classList.add('bat-active');
        } else {
          highlightElementsByLabelText(key, true, 'bat-active');
        }
      } catch (err) {
        console.warn('Invalid key or error during highlight:', key, err);
      }
    });
  }

  function setupMainPageHoverToLog() {
    document.body.addEventListener('mouseover', (e) => {
      if (e.target.closest('#bat-panel')) return;
      if (isRecaptchaElement(e.target)) return;

      const allEntries = document.querySelectorAll('.log-entry');
      allEntries.forEach((entry) => entry.classList.remove('hovered'));
      document.querySelectorAll('.bat-hover').forEach((el) => el.classList.remove('bat-hover'));
      const el = e.target;
      const sel = getSelector(el);
      let matched = false;
      // Try selector-based match first
      const matchEntry = Array.from(allEntries).find((entry) => {
        const txt = entry.querySelector('.log-key')?.value?.trim();
        return txt === sel;
      });
      if (matchEntry) {
        matchEntry.classList.add('hovered');
        if (/^[#.]|[:>\[\]]/.test(sel)) {
          el.classList.add('bat-hover');
        } else {
          highlightElementsByLabelText(sel, true, 'bat-hover');
        }
        matched = true;
      }
      // If not matched by selector, try label-based match
      if (!matched && el.nodeType === Node.ELEMENT_NODE && el.textContent) {
        const labelText = el.textContent.trim().replace(/[*?:]/g, '');
        if (labelText.length > 0) {
          const labelMatchEntry = Array.from(allEntries).find((entry) => {
            const txt = entry.querySelector('.log-key')?.value?.trim();
            return txt === labelText;
          });
          if (labelMatchEntry) {
            labelMatchEntry.classList.add('hovered');
            highlightElementsByLabelText(labelText, true, 'bat-hover');
          }
        }
      }
    });
    document.body.addEventListener('mouseout', (e) => {
      if (e.target.closest('#bat-panel')) return;
      if (isRecaptchaElement(e.target)) return;

      const allEntries = document.querySelectorAll('.log-entry');
      allEntries.forEach((entry) => entry.classList.remove('hovered'));
      document.querySelectorAll('.bat-hover').forEach((el) => el.classList.remove('bat-hover'));
    });
  }

  function setupLogEntryHoverHighlight() {
    const logContainer = document.getElementById('log-container');
    if (!logContainer) return;

    logContainer.addEventListener('mouseover', (e) => {
      const logEntry = e.target.closest('.log-entry');
      if (!logEntry) {
        document.querySelectorAll('.bat-hover').forEach((el) => el.classList.remove('bat-hover'));
        return;
      }

      const key = logEntry.querySelector('.log-key')?.value?.trim();
      if (!key) return;

      try {
        document.querySelectorAll('.bat-hover').forEach((el) => el.classList.remove('bat-hover'));
        if (/^[#.]|[:>\[\]]/.test(key)) {
          // Selector-based: highlight all matching elements
          const matchedEls = document.querySelectorAll(key);
          matchedEls.forEach((el) => el.classList.add('bat-hover'));
        } else {
          // Label-based: highlight by label text
          highlightElementsByLabelText(key, true, 'bat-hover');
        }
      } catch (err) {
        // ignore invalid selector errors
      }
    });

    logContainer.addEventListener('mouseout', (e) => {
      const logEntry = e.target.closest('.log-entry');
      if (!logEntry) return;

      const key = logEntry.querySelector('.log-key')?.value?.trim();
      if (!key) return;

      document.querySelectorAll('.bat-hover').forEach((el) => el.classList.remove('bat-hover'));
      if (!/^[#.]|[:>\[\]]/.test(key)) {
        highlightElementsByLabelText(key, false, 'bat-hover');
      }
    });
  }

  // Highlight elements by label text and nearby inputs in text mode
  function highlightElementsByLabelText(labelText, addClass = true, className = 'bat-hover') {
    // Clear existing highlights first if adding
    if (addClass) {
      document.querySelectorAll(`.${className}`).forEach((el) => el.classList.remove(className));
    }
    if (!labelText || labelText.trim().length === 0) return;
    // Aggressive normalization: strip *, :, and ?
    const normalize = (str) =>
      str
        .replace(/\*/g, '')
        .replace(/:/g, '')
        .replace(/\?/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
    // Helper to get only direct text (excluding inner HTML)
    function getDirectText(el) {
      let text = '';
      for (const node of el.childNodes) {
        if (node.nodeType === Node.TEXT_NODE) {
          text += node.textContent;
        }
      }
      return text;
    }
    const normalizedKey = normalize(labelText);
    let foundMatch = false;
    let matchLog = null;
    const labelLike = document.querySelectorAll('label, span, div, p, h1, h2, h3, h4, h5, h6');
    labelLike.forEach((el) => {
      if (foundMatch) return;
      const mainTextOriginal = getDirectText(el) || '';
      const mainTextNormalized = normalize(mainTextOriginal);
      const isMatch = mainTextNormalized.includes(normalizedKey);
      if (isMatch) {
        matchLog = {
          mainTextOriginal,
          mainTextNormalized,
          sidePanelTextOriginal: labelText,
          sidePanelTextNormalized: normalizedKey,
          isMatched: true,
        };
        foundMatch = true;
        if (addClass) {
          el.classList.add(className);
        } else {
          el.classList.remove(className);
        }
      }
    });
  }

  // ===== inspector-logic.js =====
  function setupInspectorLogic(panel) {
    const logContainer = panel.querySelector('#log-container');

    new Sortable(logContainer, { animation: 150 });

    function cleanKey(text) {
      return text
        .toLowerCase()
        .replace(/[^a-z ]/g, '')
        .trim()
        .replace(/\s+/g, '_');
    }

    function getKeyCounter(baseKey) {
      const existingEntries = Array.from(logContainer.querySelectorAll('.log-entry'));
      let count = 0;
      existingEntries.forEach((entry) => {
        const k = entry.children[0].textContent.trim();
        if (k.startsWith(baseKey)) count++;
      });
      return count + 1;
    }

    function isDuplicateSelector(selector) {
      const existingEntries = Array.from(logContainer.querySelectorAll('.log-entry'));
      return existingEntries.some((entry) => {
        const existingSelector = entry.querySelector('.log-key')?.value?.trim() || '';
        return existingSelector === selector;
      });
    }

    function getHierarchicalPosition(newElement) {
      const existingEntries = Array.from(logContainer.querySelectorAll('.log-entry'));
      if (existingEntries.length === 0) return 0;

      // Get all elements that are currently in the log
      const loggedElements = [];
      existingEntries.forEach((entry) => {
        const key = entry.querySelector('.log-key')?.value;
        let element = null;
        if (key) {
          if (/^[#.]|[:>\[\]]/.test(key)) {
            // Selector-based
            try {
              element = document.querySelector(key);
            } catch (e) {}
          } else {
            // Label-based: find first label-like element whose text matches
            const labelLike = document.querySelectorAll(
              'label, span, div, p, h1, h2, h3, h4, h5, h6',
            );
            for (const el of labelLike) {
              if (el.textContent && el.textContent.trim().replace(/[*?:]/g, '') === key) {
                element = el;
                break;
              }
            }
          }
        }
        if (element) {
          loggedElements.push({ element, entry });
        }
      });

      if (loggedElements.length === 0) return 0;

      // Sort logged elements by their position in the DOM
      loggedElements.sort((a, b) => {
        const aRect = a.element.getBoundingClientRect();
        const bRect = b.element.getBoundingClientRect();
        if (Math.abs(aRect.top - bRect.top) > 10) {
          return aRect.top - bRect.top;
        }
        return aRect.left - bRect.left;
      });

      // Find where the new element should be inserted
      const newRect = newElement.getBoundingClientRect();
      for (let i = 0; i < loggedElements.length; i++) {
        const loggedRect = loggedElements[i].element.getBoundingClientRect();
        if (
          newRect.top < loggedRect.top - 10 ||
          (Math.abs(newRect.top - loggedRect.top) <= 10 && newRect.left < loggedRect.left)
        ) {
          return i;
        }
      }
      return loggedElements.length;
    }

    function addEntry(sel, el, mappedKey = null, showNotificationFlag = true) {
      if (typeof sel !== 'string' || !sel.trim()) return;
      sel = sel.trim();
      if (isDuplicateSelector(sel)) {
        if (showNotificationFlag) {
          showNotification('This element is already in the log.', 'warning');
        }
        return;
      }

      const entry = document.createElement('div');
      entry.className = 'log-entry';

      // The single "key" input for either selector or text
      const keyInput = document.createElement('textarea');
      keyInput.className = 'log-text log-key';
      keyInput.value = sel;
      keyInput.setAttribute('readonly', true); // Read-only by default

      // Create a wrapper for the key and its controls
      const keyWrapper = document.createElement('div');
      keyWrapper.className = 'log-key-wrapper';

      const removeBtn = document.createElement('button');
      removeBtn.className = 'log-btn log-btn-remove';
      removeBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
      removeBtn.title = 'Remove this entry';

      removeBtn.onclick = (event) => {
        if (event) {
          event.preventDefault();
          event.stopPropagation();
          if (event.stopImmediatePropagation) event.stopImmediatePropagation();
        }
        entry.remove();
        if (/^[#.]|[:>\[\]]/.test(sel)) {
          // Selector-based: remove highlight from all matching elements
          try {
            const elements = document.querySelectorAll(sel);
            elements.forEach((el) => el.classList.remove('bat-highlight'));
          } catch (e) {
            // Ignore invalid selectors
          }
        } else {
          // Label-based: always remove highlight by label text
          removeHighlightByLabelText(sel, 'bat-highlight');
        }
        updateLogWatermark();
        delete selectorMappings[sel]; // Also remove from mappings
        save(); // Save the state after removal
        // DO NOT show notification for side panel delete
      };

      keyWrapper.appendChild(keyInput);
      keyWrapper.appendChild(removeBtn);

      entry.appendChild(keyWrapper);

      // Auto-resize textarea functionality
      function autoResizeTA(ta) {
        ta.style.height = 'auto';
        ta.style.height = Math.min(ta.scrollHeight, 80) + 'px';
      }

      // Initial resize
      setTimeout(() => autoResizeTA(keyInput), 0);

      const logContainer = document.getElementById('log-container');
      const placeholder = document.querySelector('.log-watermark');
      // Determine the correct position for the new entry
      let insertIndex = null;
      if (el && typeof getHierarchicalPosition === 'function') {
        try {
          insertIndex = getHierarchicalPosition(el);
        } catch (e) {
          insertIndex = null;
        }
      }
      const entries = Array.from(logContainer.querySelectorAll('.log-entry'));
      if (placeholder && entries.length === 0) {
        logContainer.insertBefore(entry, placeholder);
      } else if (insertIndex !== null && insertIndex >= 0 && entries.length > 0) {
        if (insertIndex >= entries.length) {
          logContainer.appendChild(entry);
        } else {
          logContainer.insertBefore(entry, entries[insertIndex]);
        }
      } else {
        logContainer.appendChild(entry);
      }

      updateLogWatermark();
      ensureAllLoggedElementsHighlighted();
      if (isMappingVisible) {
        ensureMappingUI(); // Ensure mapping UI is added if panel is open
      }
      save(); // Save state after adding

      if (showNotificationFlag) {
        const preview = sel.length > 40 ? sel.slice(0, 37) + '...' : sel;
        showNotification(`Added: ${preview}`, 'success');
        // Log visual comparison table for label-like selectors
        if (!/^[#.]|[:>\[\]]/.test(sel)) {
          setTimeout(logLabelComparisonTable, 0);
        }
      }

      return entry;
    }

    return { addEntry, logContainer };
  }

  // Save function to persist log entries
  function save() {
    const logContainer = document.getElementById('log-container');
    if (!logContainer) return;
    const entries = Array.from(logContainer.querySelectorAll('.log-entry'));
    const map = {};
    entries.forEach((entry) => {
      const key = entry.querySelector('.log-key')?.value?.trim() || '';
      const selector = key; // Only one key per entry now
      if (key && selector) map[key] = selector;
    });
    localStorage.setItem('__selectorMap', JSON.stringify(map));
  }

  function updateLogWatermark() {
    const entries = logContainer.querySelectorAll('.log-entry');
    let watermark = logContainer.querySelector('#log-watermark') || createWatermark();
    const selectorsBar = document.querySelector('.selectors-bar');
    const clearLogBtn = document.querySelector('#clear-log');
    const exportLogBtn = document.querySelector('#export-log');

    if (entries.length === 0) {
      watermark.style.display = '';
      logContainer.classList.remove('has-entries');
      // Hide selectors bar when no entries
      if (selectorsBar) {
        selectorsBar.style.display = 'none';
      }
      // Hide clear log button when no entries
      if (clearLogBtn) {
        clearLogBtn.style.display = 'none';
      }
      // Hide export log button when no entries
      if (exportLogBtn) {
        exportLogBtn.style.display = 'none';
      }
    } else {
      watermark.style.display = 'none';
      logContainer.classList.add('has-entries');
      // Show selectors bar when entries exist
      if (selectorsBar) {
        selectorsBar.style.display = '';
      }
      // Show clear log button when entries exist
      if (clearLogBtn) {
        clearLogBtn.style.display = '';
      }
      // Show export log button when entries exist
      if (exportLogBtn) {
        exportLogBtn.style.display = '';
      }
    }
  }

  function createWatermark() {
    let watermark = logContainer.querySelector('#log-watermark');
    if (!watermark) {
      watermark = document.createElement('div');
      watermark.id = 'log-watermark';
      watermark.className = 'log-watermark';
      watermark.innerHTML = `<i class="fa-solid fa-mouse-pointer log-watermark-icon"></i><br><div class="log-watermark-text">Click elements on the page to add them here</div>`;
      logContainer.appendChild(watermark);
    }
    return watermark;
  }

  function ensureAllLoggedElementsHighlighted() {
    const logContainer = document.getElementById('log-container');
    if (!logContainer) return;

    // Clear all existing highlights
    document
      .querySelectorAll('.bat-highlight')
      .forEach((el) => el.classList.remove('bat-highlight'));

    // Use the same normalization and direct text logic as highlightElementsByLabelText
    const normalize = (str) =>
      str
        .replace(/\*/g, '')
        .replace(/:/g, '')
        .replace(/\?/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
    function getDirectText(el) {
      let text = '';
      for (const node of el.childNodes) {
        if (node.nodeType === Node.TEXT_NODE) {
          text += node.textContent;
        }
      }
      return text;
    }

    const entries = Array.from(logContainer.querySelectorAll('.log-entry'));
    entries.forEach((entry) => {
      const key = entry.querySelector('.log-key')?.value?.trim();
      if (!key) return;
      try {
        if (/^[#.]|[:>\[\]]/.test(key)) {
          // Looks like a selector
          const elements = document.querySelectorAll(key);
          elements.forEach((el) => el.classList.add('bat-highlight'));
        } else {
          // Label-based: use robust normalization and direct text
          const labelLike = document.querySelectorAll(
            'label, span, div, p, h1, h2, h3, h4, h5, h6',
          );
          const normalizedKey = normalize(key);
          labelLike.forEach((el) => {
            const mainTextOriginal = getDirectText(el) || '';
            const mainTextNormalized = normalize(mainTextOriginal);
            if (mainTextNormalized.includes(normalizedKey)) {
              el.classList.add('bat-highlight');
            }
          });
        }
      } catch (e) {
        // Ignore invalid selectors
      }
    });
  }

  // ===== Auto-filling Logic =====

  /**
   * Sets the value of a given form element, handling different types.
   * Dispatches 'input' and 'change' events to ensure frameworks like React/Vue detect the change.
   * @param {HTMLElement} element - The form element to fill.
   * @param {any} value - The value to set.
   */
  function setElementValue(element, value) {
    const tagName = element.tagName.toUpperCase();
    const type = (element.type || '').toLowerCase();
    const role = element.getAttribute && element.getAttribute('role');

    // Normalize value for select fields
    const normalizedValue = normalizeToSelectValue(value);

    if (tagName === 'SELECT') {
      // Normalize both value and option for robust comparison
      const normValue = normalizeToSelectValue(value);
      let matched = false;
      for (const option of element.options) {
        const normOptVal = normalizeToSelectValue(option.value);
        const normOptText = normalizeToSelectValue(option.text);
        if (normOptVal === normValue || normOptText === normValue) {
          element.value = option.value;
          matched = true;
          break;
        }
      }
      if (!matched) {
        // fallback: set directly (may not match any option)
        element.value = value;
        console.warn('[dev-inspector][SELECT] No matching option found for value:', normValue);
      }
    } else if (tagName === 'INPUT' && type === 'checkbox') {
      element.checked = !!value;
    } else if (tagName === 'INPUT' && type === 'radio') {
      const radioGroup = document.querySelectorAll(`input[name="${element.name}"]`);
      for (const radio of radioGroup) {
        if (radio.value == normalizedValue) {
          radio.checked = true;
          break;
        }
      }
    } else if (role === 'combobox' || role === 'listbox') {
      // --- Custom select logic ---
      const normValue = normalizeUniversal(value);
      tryReactSelectAutofill(element, value, normValue);
      return; // Return early since custom logic handles events
    } else {
      element.value = value;
    }

    element.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
    element.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
  }

  /**
   * Finds an input field on the page associated with a given label text.
   * This is used for auto-filling in "Text Mode".
   * @param {string} labelText - The text of the label to search for.
   * @returns {Promise<HTMLElement|null>} - The found input element or null.
   */
  async function findInputByLabelText(labelText) {
    // Aggressive normalization: strip all whitespace, collapse spaces, lowercase, remove asterisks and colons
    const normalize = (str) =>
      str.replace(/\*/g, '').replace(/:/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
    const targetText = normalize(labelText);

    // IMPORTANT: We search all label-like elements (label, span, div, p, h1-h6), not just <label>.
    // Many modern UIs use <div>, <span>, or <p> for field labels, not just <label> tags.
    // Restricting to <label> would cause autofill to fail for these cases.
    // If you change this, you risk breaking autofill for non-<label> forms!
    const labelLikes = Array.from(
      document.querySelectorAll('label, span, div, p, h1, h2, h3, h4, h5, h6'),
    );

    // Multi-check: Try exact match first, then includes (substring) match
    let labelLike = labelLikes.find((el) => normalize(el.textContent) === targetText);
    if (!labelLike) {
      // Use .includes() for substring match, not exact match, as per FINDING_ELEMENTS.md
      labelLike = labelLikes.find((el) => normalize(el.textContent).includes(targetText));
    }

    // 2. If found, try to find an input/select/combobox nearby (descendant or sibling)
    if (labelLike) {
      // a. Descendant input/select/combobox
      const inputInside = labelLike.querySelector(
        'input, select, textarea, [role="combobox"], [role="listbox"]',
      );
      if (inputInside) return inputInside;

      // b. Next sibling input/select/combobox
      let sibling = labelLike.nextElementSibling;
      while (sibling) {
        if (sibling.matches('input, select, textarea, [role="combobox"], [role="listbox"]')) {
          return sibling;
        }
        sibling = sibling.nextElementSibling;
      }
    }

    // 3. Try input with matching aria-label
    const inputByAria = document.querySelector(`input[aria-label="${labelText}"]`);
    if (inputByAria) return inputByAria;

    // 4. Try input with matching placeholder
    const inputByPlaceholder = document.querySelector(`input[placeholder="${labelText}"]`);
    if (inputByPlaceholder) return inputByPlaceholder;

    // 5. No generic fallback!
    return null;
  }

  /**
   * Main function to auto-fill the page based on current mappings.
   */
  async function autoFill() {
    const jsonData = await getJsonData();
    if (!jsonData) {
      showNotification('No JSON data available to fill from.', 'warning');
      return;
    }

    if (Object.keys(selectorMappings).length === 0) {
      showNotification('No fields have been mapped yet.', 'warning');
      return;
    }

    let filledCount = 0;
    const promises = Object.entries(selectorMappings).map(async ([key, path]) => {
      let value = getValueAtPath(jsonData, path);
      if (value === undefined || value === null) {
        return;
      }

      let element;
      const isSelectorString = /^[#.]|[:>\[\]]/.test(key);
      if (isSelectorString) {
        try {
          element = document.querySelector(key);
        } catch (e) {
          console.warn(`Invalid selector in mapping: ${key}`, e);
          return;
        }
      } else {
        element = await findInputByLabelText(key);
      }

      // --- DEBUG LOG ---
      if (element) {
        console.log(
          '[dev-inspector][autofill]',
          'Field:',
          key,
          '| Value:',
          value,
          '| Path:',
          path,
          '| id:',
          element.id,
          '| class:',
          element.className,
          '| aria-label:',
          element.getAttribute('aria-label'),
          '| value:',
          element.value,
        );
      } else {
        console.log(
          '[dev-inspector][autofill]',
          key,
          '| Value:',
          value,
          '| Path:',
          path,
          '| No element found',
        );
      }

      if (element && isMappableInput(element)) {
        setElementValue(element, value);
        filledCount++;
        element.classList.add('bat-active');
        setTimeout(() => element.classList.remove('bat-active'), 2000);
      }
    });

    await Promise.all(promises);

    if (filledCount > 0) {
      showNotification(`Successfully filled ${filledCount} field(s).`, 'success');
    } else {
      showNotification('Could not find any of the mapped fields on this page.', 'warning');
    }
  }

  // ===== main.js =====
  // Initialize the dev inspector
  init();

  // At the top of the file, after other global variables:
  if (typeof ensureMappingUI !== 'function') {
    ensureMappingUI = function () {};
  }

  // Normalize values for select/option comparison (string, number, boolean, trim, lower)
  function normalizeToSelectValue(val) {
    if (val === undefined || val === null) return '';
    if (typeof val === 'boolean') return val ? '1' : '0';
    if (typeof val === 'number') {
      if (val === 1) return '1';
      if (val === 0) return '0';
      return String(val).trim().toLowerCase();
    }
    if (typeof val === 'string') {
      const v = val.trim().toLowerCase();
      if (v === 'yes') return '1';
      if (v === 'no') return '0';
      return v;
    }
    return String(val).trim().toLowerCase();
  }

  // Universal normalization for select-like values
  function normalizeUniversal(text) {
    if (typeof text !== 'string') return '';
    return text
      .trim()
      .toLowerCase()
      .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, '')
      .replace(/\s+/g, ' '); // Also collapse whitespace
  }

  /**
   * GOV_SYNONYMS is a mapping of normalized dropdown option values (keys) to arrays of possible synonyms (values).
   *
   * Purpose:
   *   - To enable robust autofill and matching for government/compliance dropdowns by accounting for variations in wording, spelling, and phrasing.
   *   - When attempting to match a JSON value to a dropdown option, both are normalized and checked against this table.
   *   - If a synonym in the array matches the normalized input, the corresponding dropdown option is selected.
   *
   * Structure:
   *   - Each key is a canonical/normalized value representing a dropdown option (e.g., 'yes', 'no', 'bachelors').
   *   - Each value is an array of strings representing possible synonyms, alternate spellings, or phrasings for that option.
   *   - Synonyms are all lowercase and should be normalized (trimmed, lowercased, punctuation removed) for best results.
   *
   * Usage:
   *   - During autofill, the extension normalizes both the JSON value and the dropdown options.
   *   - It then checks if the normalized value matches any synonym in the array for a given option.
   *   - This allows for flexible matching even if the JSON or form uses different wording.
   *
   * Example:
   *   GOV_SYNONYMS['yes'] = ['yes', 'y', 'affirmative', 'true', ...]
   *   // If the JSON value is 'Affirmative', it will match the 'yes' option in the dropdown.
   */
  // Expanded synonym table for common government/compliance dropdowns
  const GOV_SYNONYMS = {
    // Yes/No (general)
    yes: [
      'yes',
      'y',
      'affirmative',
      'true',
      'authorized',
      'authorized to work',
      'work authorized',
      'require sponsorship',
      'need sponsorship',
      'will require sponsorship',
      'within range',
      'salary within range',
      'hispanic',
      'latino',
      'latina',
      'latinx',
      'available immediately',
      'remote only',
      'hybrid',
      'office only',
      'flexible',
      'full-time',
      'part-time',
      'shift work',
      'seasonal',
    ],
    no: [
      'no',
      'n',
      'negative',
      'false',
      'not authorized',
      'not authorized to work',
      'do not require sponsorship',
      "don't need sponsorship",
      'not within range',
      'salary not within range',
      'not hispanic',
      'not latino',
      "don't have a disability",
      'do not have a disability',
      'not a protected veteran',
      'not veteran',
      'not a veteran',
      'no polygraph',
      'not applicable',
      'n/a',
      'none',
      'not eligible',
      'not willing',
      'not available',
      'no, i do not have a disability and have not had one in the past', // <-- Added
    ],

    // Not applicable/Decline/Prefer not to say
    'not-applicable': ['not applicable', 'n/a', 'na', 'none'],
    decline: [
      'decline',
      'prefer not to say',
      'prefer not to answer',
      'do not want to answer',
      'not specified',
      "i don't wish to answer",
      'i do not want to answer',
    ],

    // Selective Service
    'selective-service': ['registered for selective service', 'selective service'],

    // Dual citizenship
    'dual-citizenship': ['dual citizenship', 'dual citizen', 'hold dual citizenship'],

    // Renounced citizenship
    'renounced-citizenship': ['renounced citizenship', 'renounced u.s. citizenship'],

    // Federal employment/military
    'previous-federal-work': ['previously worked for the federal government', 'federal employment'],
    'military-service': ['military service', 'prior military service', 'veteran'],
    'reinstatement-eligibility': ['reinstatement eligibility', 'reinstatement'],
    'active-duty': ['active duty', 'currently serving', 'active duty military'],

    // Veterans' preference
    '5-point': ['5-point preference', '5 point', 'five point'],
    '10-point': ['10-point preference', '10 point', 'ten point'],
    'veterans-preference': ['veterans preference', 'veteran preference'],

    // Special authority
    'schedule-a': ['schedule a'],
    vra: ['vra', 'veterans recruitment appointment'],
    pathways: ['pathways'],
    other: ['other'],
    'no-special-authority': ['no', 'not eligible', 'none'],

    // Service alumni
    'peace-corps': ['peace corps'],
    'americorps-vista': ['americorps vista', 'vista'],
    both: ['both'],
    'no-service-alumni': ['no', 'none'],

    // Security & Suitability
    'felony-conviction': ['felony', 'convicted of a felony'],
    'fired-from-federal': ['fired from a federal job', 'fired from federal'],
    debarred: ['debarred from federal employment', 'debarred'],
    'federal-debt': ['delinquent on federal debt', 'federal debt', 'student loans', 'taxes'],

    // Education
    'high-school': ['high school', 'ged', 'high school diploma'],
    'some-college': ['some college'],
    associates: ["associate's degree", 'associates'],
    bachelors: ["bachelor's degree", 'bachelors'],
    masters: ["master's degree", 'masters'],
    doctoral: ['doctoral degree', 'doctorate', 'phd'],
    professional: ['professional degree'],

    // Qualifications
    'meets-qualifications': ['meet the basic qualifications', 'qualified', 'meets qualifications'],
    'english-proficiency': [
      'proficient in english',
      'english proficiency',
      'reading',
      'writing',
      'speaking',
    ],

    // Location & Availability
    'willing-to-relocate': ['willing to relocate', 'relocate', 'depends on location'],
    'travel-requirements': ['open to travel', 'travel requirements', 'limited travel acceptable'],
    'work-schedule': ['full-time', 'part-time', 'shift work', 'seasonal', 'flexible', 'any'],

    // Gender
    male: ['male', 'man'],
    female: ['female', 'woman'],
    'non-binary': ['non-binary', 'nonbinary', 'other'],
    'decline-to-self-identify': ['decline to self identify', 'prefer not to say', 'not specified'],

    // Race/Ethnicity
    'american-indian': ['american indian', 'alaska native'],
    asian: ['asian'],
    black: ['black', 'african american'],
    hawaiian: ['native hawaiian', 'pacific islander'],
    white: ['white'],
    'two-or-more': ['two or more races', 'multiple races'],

    // Veteran Status
    'not-veteran': ['not a protected veteran', 'not veteran', 'not a veteran'],
    'disabled-veteran': ['disabled veteran'],
    'recently-separated': ['recently separated veteran'],
    'active-duty-wartime': ['active duty wartime', 'campaign badge veteran'],
    'armed-forces-service': ['armed forces service medal veteran'],
    'prefer-not-to-say': ['prefer not to say', 'decline', 'not specified'],

    // Disability Status
    'disability-yes': ['yes', 'have a disability', 'i have a disability'],
    'disability-no': [
      'no',
      "don't have a disability",
      'do not have a disability',
      'no, i do not have a disability and have not had one in the past', // <-- Added
    ],
    'prefer-not-to-say-disability': ['prefer not to answer', 'decline', 'not specified'],

    // Security Clearance
    'yes-current': ['yes, currently active', 'active clearance'],
    'yes-expired': ['yes, but expired', 'expired clearance'],
    'no-clearance': ['no', 'no clearance'],
    'in-process': ['application in process', 'in process'],
    confidential: ['confidential'],
    secret: ['secret'],
    'top-secret': ['top secret'],
    'top-secret-sci': ['top secret/sci', 'sci'],
    'public-trust': ['public trust'],
    'other-clearance': ['other'],
    'na-clearance': ['n/a', 'not applicable'],

    // Polygraph
    lifestyle: ['lifestyle polygraph'],
    counterintelligence: ['counterintelligence polygraph'],
    'none-polygraph': ['no polygraph', 'none'],
    'willing-polygraph': ['willing to take polygraph', 'willing'],
    'na-polygraph': ['n/a', 'not applicable'],

    // Notice period
    immediate: ['available immediately', 'immediate'],
    '1-week': ['1 week'],
    '2-weeks': ['2 weeks'],
    '1-month': ['1 month'],
    'other-notice': ['other'],

    // Remote work
    'remote-only': ['remote only', 'remote'],
    hybrid: ['hybrid'],
    'office-only': ['office only', 'office'],
    'flexible-remote': ['flexible', 'any'],
  };

  // Remove highlight from elements by label text and class
  function removeHighlightByLabelText(labelText, className = 'bat-highlight') {
    if (!labelText || labelText.trim().length === 0) return;
    // Remove highlight from all label-like elements whose text matches the key after normalization
    const normalizedKey = labelText.trim().replace(/[*?:]/g, '');
    const labelLike = document.querySelectorAll('label, span, div, p, h1, h2, h3, h4, h5, h6');
    labelLike.forEach((el) => {
      if (el.textContent && el.textContent.trim().replace(/[*?:]/g, '') === normalizedKey) {
        el.classList.remove(className);
      }
    });
  }

  // Utility: Log a visual comparison table of normalized side panel and main page label-like texts
  function logLabelComparisonTable() {
    const normalize = (str) =>
      str.replace(/\*/g, '').replace(/:/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
    // Get all side panel label-like selectors
    const sidePanelLabels = Array.from(document.querySelectorAll('.log-entry .log-key')).map((el) =>
      normalize(el.value),
    );
    // Get all main page label-like elements
    const mainPageLabels = Array.from(
      document.querySelectorAll('label, span, div, p, h1, h2, h3, h4, h5, h6'),
    ).map((el) => ({
      el,
      text: normalize(el.textContent || ''),
    }));
  }

  // At the top of the file, after other global variables:
  window.__devInspectorSelecting = false;

  /**
   * Waits for an element to appear or disappear from the DOM using MutationObserver.
   * @param {string} selector - The CSS selector of the element to wait for.
   * @param {HTMLElement} container - The DOM element to observe for changes. Defaults to document.body.
   * @param {boolean} shouldExist - True to wait for the element to exist, false to wait for it to not exist.
   * @param {number} timeout - Maximum time to wait in milliseconds.
   * @returns {Promise<Element|null>} - Resolves with the element if it appears, or null if it disappears. Rejects on timeout.
   */
  function waitForElementState(
    selector,
    container = document.body,
    shouldExist = true,
    timeout = 3000,
  ) {
    return new Promise((resolve, reject) => {
      let timer;

      const checkNow = () => {
        const el = container.querySelector(selector);
        if (shouldExist && el) return el;
        if (!shouldExist && !el) return null;
        return undefined;
      };

      const initialResult = checkNow();
      if (initialResult !== undefined) {
        return resolve(initialResult);
      }

      const observer = new MutationObserver(() => {
        const result = checkNow();
        if (result !== undefined) {
          observer.disconnect();
          clearTimeout(timer);
          resolve(result);
        }
      });

      observer.observe(container, {
        childList: true,
        subtree: true,
      });

      timer = setTimeout(() => {
        observer.disconnect();
        const finalResult = checkNow();
        if (finalResult !== undefined) {
          resolve(finalResult);
        } else {
          reject(
            new Error(
              `waitForElementState: Timed out after ${timeout}ms for selector "${selector}" to ${
                shouldExist ? 'exist' : 'not exist'
              }`,
            ),
          );
        }
      }, timeout);
    });
  }

  /**
   * Dispatches a series of mouse events to simulate a robust click.
   * @param {HTMLElement} element - The element to click.
   */
  function robustClick(element) {
    if (!element) return;
    try {
      const events = ['mousedown', 'mouseup', 'click'];
      events.forEach((eventType) => {
        const event = new MouseEvent(eventType, {
          view: window,
          bubbles: true,
          cancelable: true,
        });
        element.dispatchEvent(event);
      });
    } catch (e) {
      console.warn('Could not perform robust click:', e);
      // Fallback to simple click
      if (element.click) {
        element.click();
      }
    }
  }

  // REPLACEMENT START: Replacing the entire tryReactSelectAutofill and findReactSelectOption functions

  async function tryReactSelectAutofill(element, value, normValue) {
    let control =
      element.querySelector('[class*="select__control"]') ||
      element.querySelector('[class*="react-select__control"]');
    if (!control) {
      control =
        element.closest('[class*="select__control"]') ||
        element.closest('[class*="react-select__control"]');
    }

    if (!control) {
      console.warn('Could not find react-select control for', element);
      return false;
    }

    const menuSelector = '[class*="select__menu"], [class*="react-select__menu"]';

    if (document.querySelector(menuSelector)) {
      console.warn('A select menu is already open. This might cause issues.');
    }

    robustClick(control);

    let menu;
    try {
      menu = await waitForElementState(menuSelector, document.body, true, 5000);
    } catch (e) {
      console.warn(`Could not find react-select menu after clicking control. ${e.message}`);
      return false;
    }

    if (!menu) return false;

    const option = findReactSelectOption(menu, value);

    if (!option) {
      console.warn(`Could not find option for value: "${value}"`);
      // Even if the option isn't found, try to close the dropdown by clicking the control again
      robustClick(control);
      return false;
    }

    robustClick(option);
    console.log('Clicked option:', option.textContent.trim());

    // Wait for the menu to disappear, but don't fail if it doesn't.
    // Clicking the next dropdown will likely close this one anyway.
    try {
      await waitForElementState(menuSelector, document.body, false, 2000);
    } catch (e) {
      console.warn(`Menu did not close as expected, but continuing. Reason: ${e.message}`);
    }

    return true; // Assume success if we got this far
  }

  function findReactSelectOption(container, value) {
    const options = [...container.querySelectorAll('[class*="select__option"]')];
    const normalizedValue = normalizeUniversal(value);

    // Strategy 1: Find the BEST canonical key for our input `value` by finding the longest matching synonym.
    // This solves ambiguity where "no" could match multiple categories.
    let valueCanonicalKey = null;
    let bestMatchLength = 0;

    for (const [key, synonyms] of Object.entries(GOV_SYNONYMS)) {
      for (const s of synonyms) {
        if (normalizedValue.includes(s) && s.length > bestMatchLength) {
          valueCanonicalKey = key;
          bestMatchLength = s.length;
        }
      }
    }

    // Strategy 1.1: If we found a definitive category for our value,
    // find the first option that also belongs to that *exact* category.
    if (valueCanonicalKey) {
      for (const option of options) {
        const normalizedOptionText = normalizeUniversal(option.textContent.trim());
        if (!normalizedOptionText) continue;

        const optionIsInCategory = GOV_SYNONYMS[valueCanonicalKey].some((s) =>
          normalizedOptionText.includes(s),
        );

        if (optionIsInCategory) {
          return option;
        }
      }
    }

    // Strategy 2: Fallback for direct matches if synonym logic fails (e.g., "Male").
    for (const option of options) {
      const normalizedOptionText = normalizeUniversal(option.textContent.trim());
      if (normalizedOptionText === normalizedValue) {
        return option;
      }
    }

    return null; // All strategies failed
  }

  // REPLACEMENT END

  function isMappableInput(el) {
    if (isUnmappableElement(el)) {
      return false;
    }
    if (
      el.tagName === 'INPUT' ||
      el.tagName === 'SELECT' ||
      el.tagName === 'TEXTAREA' ||
      (el.getAttribute &&
        (el.getAttribute('role') === 'combobox' || el.getAttribute('role') === 'listbox'))
    )
      return true;
    return false;
  }

  // Global function to import website localStorage into extension storage
  function importWebsiteLocalStorage() {
    const websiteData = {};
    const importedKeys = [];

    // Get all localStorage keys from the current website
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      const value = localStorage.getItem(key);
      websiteData[key] = value;
      importedKeys.push(key);
    }

    // Save to extension's chrome storage
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set(
        {
          importedWebsiteData: websiteData,
          importTimestamp: new Date().toISOString(),
          sourceUrl: window.location.href,
        },
        () => {
          showNotification(
            `Imported ${importedKeys.length} localStorage keys from ${window.location.hostname}`,
            'success',
          );
          console.log('Imported keys:', importedKeys);
        },
      );
    } else {
      // Fallback to localStorage
      localStorage.setItem('importedWebsiteData', JSON.stringify(websiteData));
      localStorage.setItem('importTimestamp', new Date().toISOString());
      localStorage.setItem('sourceUrl', window.location.href);
      showNotification(
        `Imported ${importedKeys.length} localStorage keys (saved to localStorage)`,
        'success',
      );
    }
  }

  // Global function to export extension storage back to website localStorage
  function exportToWebsiteLocalStorage() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['importedWebsiteData'], (result) => {
        if (result && result.importedWebsiteData) {
          const data = result.importedWebsiteData;
          let importedCount = 0;

          Object.entries(data).forEach(([key, value]) => {
            try {
              localStorage.setItem(key, value);
              importedCount++;
            } catch (e) {
              console.warn(`Failed to set localStorage key "${key}":`, e);
            }
          });

          showNotification(
            `Exported ${importedCount} keys back to website localStorage`,
            'success',
          );
        } else {
          showNotification('No imported data found in extension storage', 'warning');
        }
      });
    } else {
      const importedData = localStorage.getItem('importedWebsiteData');
      if (importedData) {
        try {
          const data = JSON.parse(importedData);
          let importedCount = 0;

          Object.entries(data).forEach(([key, value]) => {
            try {
              localStorage.setItem(key, value);
              importedCount++;
            } catch (e) {
              console.warn(`Failed to set localStorage key "${key}":`, e);
            }
          });

          showNotification(
            `Exported ${importedCount} keys back to website localStorage`,
            'success',
          );
        } catch (e) {
          showNotification('Failed to parse imported data', 'error');
        }
      } else {
        showNotification('No imported data found', 'warning');
      }
    }
  }

  // Global function to detect if we're on the job application site and import data
  function detectAndImportJobAppData() {
    // Check if we're on the job application site
    const isJobAppSite =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname.includes('jobassist') ||
      window.location.hostname.includes('job-app') ||
      window.location.pathname.includes('jobassist') ||
      window.location.pathname.includes('job-app');

    if (!isJobAppSite) {
      return; // Not on the job app site, do nothing
    }

    // Show site detection notification
    showNotification('🎯 Job application site detected! Checking for data...', 'info');

    // Check if jobAppData exists in localStorage
    const jobAppData = localStorage.getItem('jobAppData');
    if (!jobAppData) {
      showNotification(
        'No job application data found on this page. Use the briefcase button to import when data is available.',
        'info',
      );
      return;
    }

    // Check if we've already imported this data
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['importedJobAppData', 'importTimestamp'], (result) => {
        if (result.importedJobAppData && result.importTimestamp) {
          // Data already imported - ask user if they want to re-import
          const shouldReimport = confirm(
            'Job application data has already been imported from this site.\n\n' +
              'Import timestamp: ' +
              new Date(result.importTimestamp).toLocaleString() +
              '\n\n' +
              'Would you like to re-import the data? (This will overwrite the existing import.)',
          );

          if (shouldReimport) {
            importJobAppData(jobAppData);
          } else {
            showNotification('Import cancelled. Existing data preserved.', 'info');
          }
        } else {
          // No previous import - proceed with import
          importJobAppData(jobAppData);
        }
      });
    } else {
      // Fallback to localStorage check
      const existingImport = localStorage.getItem('importedJobAppData');
      const importTimestamp = localStorage.getItem('jobAppImportTimestamp');

      if (existingImport && importTimestamp) {
        const shouldReimport = confirm(
          'Job application data has already been imported from this site.\n\n' +
            'Import timestamp: ' +
            new Date(importTimestamp).toLocaleString() +
            '\n\n' +
            'Would you like to re-import the data? (This will overwrite the existing import.)',
        );

        if (shouldReimport) {
          importJobAppData(jobAppData);
        } else {
          showNotification('Import cancelled. Existing data preserved.', 'info');
        }
      } else {
        // No previous import - proceed with import
        importJobAppData(jobAppData);
      }
    }
  }

  // Helper function to actually import the job app data
  function importJobAppData(jobAppData) {
    try {
      const parsedData = JSON.parse(jobAppData);

      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set(
          {
            importedJobAppData: parsedData,
            jobAppImportTimestamp: new Date().toISOString(),
            jobAppSourceUrl: window.location.href,
          },
          () => {
            showNotification('✅ Job application data imported successfully!', 'success');
            console.log('Imported job app data:', parsedData);

            // Update JSON preview if it exists
            const jsonPreview = document.querySelector('#json-preview');
            if (jsonPreview) {
              jsonPreview.value = JSON.stringify(parsedData, null, 2);
              showNotification('Job app data loaded into JSON preview.', 'success');
            }
          },
        );
      } else {
        // Fallback to localStorage
        localStorage.setItem('importedJobAppData', jobAppData);
        localStorage.setItem('jobAppImportTimestamp', new Date().toISOString());
        localStorage.setItem('jobAppSourceUrl', window.location.href);
        showNotification('✅ Job application data imported (saved to localStorage)', 'success');

        // Update JSON preview if it exists
        const jsonPreview = document.querySelector('#json-preview');
        if (jsonPreview) {
          jsonPreview.value = JSON.stringify(parsedData, null, 2);
          showNotification('Job app data loaded into JSON preview.', 'success');
        }
      }
    } catch (error) {
      showNotification('❌ Failed to parse job application data: ' + error.message, 'error');
      console.error('Failed to parse jobAppData:', error);
    }
  }

  // Global function to export job app data back to the website
  function exportJobAppDataToWebsite() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['importedJobAppData'], (result) => {
        if (result && result.importedJobAppData) {
          try {
            localStorage.setItem('jobAppData', JSON.stringify(result.importedJobAppData));
            showNotification('✅ Job application data exported back to website', 'success');
          } catch (error) {
            showNotification('❌ Failed to export job app data: ' + error.message, 'error');
          }
        } else {
          showNotification('No job application data found in extension storage', 'warning');
        }
      });
    } else {
      const importedData = localStorage.getItem('importedJobAppData');
      if (importedData) {
        try {
          localStorage.setItem('jobAppData', importedData);
          showNotification('✅ Job application data exported back to website', 'success');
        } catch (error) {
          showNotification('❌ Failed to export job app data: ' + error.message, 'error');
        }
      } else {
        showNotification('No job application data found', 'warning');
      }
    }
  }
})();

// Expose test function for debugging notifications (outside IIFE)
window.testNotification = function () {
  // Create a simple test notification
  const notification = document.createElement('div');
  notification.className = 'bat-notification';
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background-color: #2196f3;
    color: white;
    padding: 12px 16px;
    border-radius: 8px;
    font-size: 13px;
    z-index: 10000000;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    max-width: 300px;
    word-wrap: break-word;
    display: flex;
    align-items: flex-start;
    gap: 12px;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  `;

  const content = document.createElement('div');
  content.style.cssText = 'flex: 1; min-width: 0;';
  content.textContent = 'This is a test notification. Click the X to dismiss!';

  const dismissBtn = document.createElement('button');
  dismissBtn.innerHTML = '&times;';
  dismissBtn.style.cssText = `
    background: none;
    border: none;
    color: white;
    font-size: 20px;
    font-weight: bold;
    cursor: pointer;
    padding: 0;
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    flex-shrink: 0;
    opacity: 0.8;
    pointer-events: auto;
    z-index: 1;
    position: relative;
  `;

  dismissBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  });

  notification.appendChild(content);
  notification.appendChild(dismissBtn);
  document.body.appendChild(notification);

  // Auto-remove after 5 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  }, 5000);
};
function injectHighlightStyles() {
  if (!document.getElementById('dev-inspector-highlight-style')) {
    const style = document.createElement('style');
    style.id = 'dev-inspector-highlight-style';
    style.textContent = `
      .bat-highlight {
        background-color: rgba(0, 188, 212, 0.1) !important;
        box-shadow:
          0 0 0 2px #00bcd4,
          inset 0 0 0 2px #00bcd4 !important;
        border-radius: 3px;
      }
      .bat-hover {
        outline: 2px dashed orange !important;
        z-index: 9999 !important;
      }
    `;
    document.head.appendChild(style);
  }
}
