// UI utility functions for JobAutoFiller

import { getCurrentIsoTimestamp } from './utils.js';
import type { ToastType, ElementSelector } from '../../types/dom';

// Bootstrap Toast type declaration
declare global {
  interface Window {
    bootstrap: {
      Toast: new (
        element: HTMLElement,
        options?: any,
      ) => {
        show(): void;
        hide(): void;
        dispose(): void;
      };
    };
  }
}

/**
 * Show a toast notification
 * @param message - The message to display
 * @param type - The type of toast (info, success, warning, error)
 */
export function showToast(
  message: string,
  type: 'info' | 'success' | 'warning' | 'error' = 'info',
): void {
  let toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toastContainer';
    toastContainer.className = 'position-fixed top-0 end-0 p-3';
    toastContainer.style.zIndex = '1055';
    document.body.appendChild(toastContainer);
  }

  const toastId = 'toast-' + Date.now();
  const bgClass =
    type === 'error'
      ? 'danger'
      : type === 'success'
        ? 'success'
        : type === 'warning'
          ? 'warning'
          : 'primary';
  const iconClass =
    type === 'error'
      ? 'exclamation-triangle'
      : type === 'success'
        ? 'check'
        : type === 'warning'
          ? 'exclamation-triangle'
          : 'info-circle';
  const title =
    type === 'error'
      ? 'Error'
      : type === 'success'
        ? 'Success'
        : type === 'warning'
          ? 'Warning'
          : 'Info';

  const toastHtml = `
    <div id="${toastId}" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="toast-header bg-${bgClass} text-white">
        <i class="fas fa-${iconClass} me-2"></i>
        <strong class="me-auto">${title}</strong>
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
      <div class="toast-body">
        ${message}
      </div>
    </div>
  `;

  toastContainer.insertAdjacentHTML('beforeend', toastHtml);
  const toastElement = document.getElementById(toastId);

  if (toastElement && window.bootstrap) {
    const toast = new window.bootstrap.Toast(toastElement, { delay: 4000 });
    toast.show();
    toastElement.addEventListener('hidden.bs.toast', () => {
      toastElement.remove();
    });
  }
}

/**
 * Add copy-to-clipboard buttons to all textareas
 * @param copyToClipboardFn - function to use for copying
 */
export function addCopyButtonsToTextareas(copyToClipboardFn: (element: HTMLElement) => void): void {
  setTimeout(() => {
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach((textarea) => {
      const copyButton = textarea.parentElement?.querySelector(
        '.btn[title="Copy to clipboard"]',
      ) as HTMLButtonElement | null;
      if (copyButton && !copyButton.dataset['listenerAdded']) {
        copyButton.addEventListener('click', () => copyToClipboardFn(textarea));
        copyButton.dataset['listenerAdded'] = 'true';
      }
    });
  }, 100);
}

/**
 * Copy the value or textContent of an element to the clipboard
 * @param element - The element to copy from
 * @param showToastFn - function to show toast
 */
export function copyToClipboard(
  element: HTMLElement | null,
  showToastFn?: (message: string, type: 'info' | 'success' | 'warning' | 'error') => void,
): void {
  if (!element) return;

  const textToCopy =
    (element as HTMLInputElement | HTMLTextAreaElement).value || element.textContent;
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
 * @param fieldId - The ID of the textarea field
 * @param copyToClipboardFn - Function to handle copying
 */
export function copyTextareaToClipboard(
  fieldId: string,
  copyToClipboardFn: (element: HTMLElement) => void,
): void {
  const textarea = document.getElementById(fieldId);
  if (textarea) {
    copyToClipboardFn(textarea);
  }
}

/**
 * Initializes the back to top button behavior.
 * @param btnId - The id of the back to top button
 */
export function initializeBackToTop(btnId: string = 'backToTopBtn'): void {
  const backToTopBtn = document.getElementById(btnId) as HTMLButtonElement | null;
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
 * @param togglerSelector - Selector for the navbar toggler
 * @param sidebarId - ID for the mobile sidebar
 */
export function initializeResponsiveNavigation(
  togglerSelector: string = '.navbar-toggler',
  sidebarId: string = 'mobileSidebar',
): void {
  const navbarToggler = document.querySelector(togglerSelector) as HTMLElement | null;
  const mobileSidebar = document.getElementById(sidebarId);

  if (navbarToggler && mobileSidebar) {
    navbarToggler.addEventListener('click', () => {
      mobileSidebar.classList.toggle('show');
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (!navbarToggler.contains(target) && !mobileSidebar.contains(target)) {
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
