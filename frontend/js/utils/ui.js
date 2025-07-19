// UI utility functions for JobAutoFiller

/**
 * Show a toast notification
 * @param {string} message
 * @param {string} [type]
 */
export function showToast(message, type = 'info') {
  let toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toastContainer';
    toastContainer.className = 'position-fixed top-0 end-0 p-3';
    toastContainer.style.zIndex = '1055';
    document.body.appendChild(toastContainer);
  }
  const toastId = 'toast-' + Date.now();
  const toastHtml = `
    <div id="${toastId}" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="toast-header bg-${type === 'error' ? 'danger' : type === 'success' ? 'success' : type === 'warning' ? 'warning' : 'primary'} text-white">
        <i class="fas fa-${type === 'error' ? 'exclamation-triangle' : type === 'success' ? 'check' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'} me-2"></i>
        <strong class="me-auto">${type === 'error' ? 'Error' : type === 'success' ? 'Success' : type === 'warning' ? 'Warning' : 'Info'}</strong>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
      <div class="toast-body">
        ${message}
      </div>
    </div>
  `;
  toastContainer.insertAdjacentHTML('beforeend', toastHtml);
  const toastElement = document.getElementById(toastId);
  const toast = new bootstrap.Toast(toastElement, { delay: 4000 });
  toast.show();
  toastElement.addEventListener('hidden.bs.toast', () => {
    toastElement.remove();
  });
}

/**
 * Add copy-to-clipboard buttons to all textareas
 * @param {function} copyToClipboardFn - function to use for copying
 */
export function addCopyButtonsToTextareas(copyToClipboardFn) {
  setTimeout(() => {
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach((textarea) => {
      const copyButton = textarea.parentElement.querySelector('.btn[title="Copy to clipboard"]');
      if (
        copyButton &&
        !copyButton.dataset.listenerAdded &&
        !copyButton.classList.contains('copy-description') &&
        !copyButton.classList.contains('copy-btn')
      ) {
        copyButton.addEventListener('click', () => copyToClipboardFn(textarea));
        copyButton.dataset.listenerAdded = 'true';
      }
    });
  }, 100);
}

/**
 * Copy the value or textContent of an element to the clipboard
 * @param {HTMLElement} element
 * @param {function} showToastFn - function to show toast
 */
export function copyToClipboard(element, showToastFn) {
  if (!element) return;
  const textToCopy = element.value || element.textContent;
  if (!textToCopy) {
    if (showToastFn) showToastFn('Nothing to copy!', 'warning');
    return;
  }
  navigator.clipboard
    .writeText(textToCopy)
    .then(() => {
      if (showToastFn) showToastFn('Copied to clipboard!', 'success');
    })
    .catch((err) => {
      console.error('Failed to copy: ', err);
      if (showToastFn) showToastFn('Failed to copy to clipboard', 'error');
    });
}

/**
 * Copy the value of a textarea by fieldId
 * @param {string} fieldId
 * @param {function} copyToClipboardFn
 */
export function copyTextareaToClipboard(fieldId, copyToClipboardFn) {
  const textarea = document.getElementById(fieldId);
  if (textarea) {
    copyToClipboardFn(textarea);
  }
}

/**
 * Initializes the back to top button behavior.
 * @param {string} [btnId='backToTopBtn'] - The id of the back to top button.
 */
export function initializeBackToTop(btnId = 'backToTopBtn') {
  const backToTopBtn = document.getElementById(btnId);
  if (!backToTopBtn) return;

  // Show/hide button based on scroll position
  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
      backToTopBtn.classList.remove('d-none');
    } else {
      backToTopBtn.classList.add('d-none');
    }
  });

  // Smooth scroll to top
  backToTopBtn.addEventListener('click', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  });
}

/**
 * Initializes responsive navigation (mobile sidebar, toggler, etc).
 * @param {string} [togglerSelector='.navbar-toggler'] - Selector for the navbar toggler.
 * @param {string} [sidebarId='mobileSidebar'] - ID for the mobile sidebar.
 */
export function initializeResponsiveNavigation(
  togglerSelector = '.navbar-toggler',
  sidebarId = 'mobileSidebar',
) {
  const navbarToggler = document.querySelector(togglerSelector);
  const mobileSidebar = document.getElementById(sidebarId);

  if (navbarToggler && mobileSidebar) {
    navbarToggler.addEventListener('click', () => {
      mobileSidebar.classList.toggle('show');
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!navbarToggler.contains(e.target) && !mobileSidebar.contains(e.target)) {
        mobileSidebar.classList.remove('show');
      }
    });

    // Close mobile menu when clicking on nav links
    const navLinks = mobileSidebar.querySelectorAll('.nav-link');
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mobileSidebar.classList.remove('show');
      });
    });
  }
}
