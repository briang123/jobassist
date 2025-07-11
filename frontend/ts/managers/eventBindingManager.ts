// Event binding manager for the app

import { showToast } from '../utils/ui.js';

export class EventBindingManager {
  private app: Record<string, unknown>;

  constructor(app: Record<string, unknown>) {
    this.app = app;
  }

  bindEvents(): void {
    try {
      this.bindFormEvents();
      this.bindNavigationEvents();
      this.bindModalEvents();
      this.bindKeyboardEvents();
    } catch (error) {
      console.error('Error binding events:', error);
      showToast('Error binding events', 'error');
    }
  }

  private bindFormEvents(): void {
    try {
      // Bind form submission events
      const forms = document.querySelectorAll('form');
      forms.forEach((form) => {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          (this.app as any).collectData?.();
        });
      });

      // Bind profile selector change event
      const profileSelector = document.getElementById('profileSelector') as HTMLSelectElement;
      if (profileSelector) {
        profileSelector.addEventListener('change', (e) => {
          const value = (e.target as HTMLSelectElement).value;
          if (value && (this.app as any).currentProfile !== undefined) {
            (this.app as any).currentProfile = value;
          }
        });
      }
    } catch (error) {
      console.error('Error binding form events:', error);
    }
  }

  private bindNavigationEvents(): void {
    try {
      // Bind navigation events
      const navLinks = document.querySelectorAll('[data-tab]');
      navLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          const target = (e.target as HTMLElement).getAttribute('data-tab');
          if (target) {
            (this.app as any).switchTab?.(target);
          }
        });
      });
    } catch (error) {
      console.error('Error binding navigation events:', error);
    }
  }

  private bindModalEvents(): void {
    try {
      // Bind modal events
      const modalTriggers = document.querySelectorAll('[data-modal]');
      modalTriggers.forEach((trigger) => {
        trigger.addEventListener('click', (e) => {
          e.preventDefault();
          const modalId = (e.target as HTMLElement).getAttribute('data-modal');
          if (modalId) {
            (this.app as any).openModal?.(modalId);
          }
        });
      });
    } catch (error) {
      console.error('Error binding modal events:', error);
    }
  }

  private bindKeyboardEvents(): void {
    try {
      // Bind keyboard shortcuts
      document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey) {
          switch (e.key) {
            case 's':
              e.preventDefault();
              (this.app as any).saveToLocalStorage?.();
              break;
            case 'z':
              e.preventDefault();
              (this.app as any).undo?.();
              break;
          }
        }
      });
    } catch (error) {
      console.error('Error binding keyboard events:', error);
    }
  }
}
