/**
 * Theme Manager - Handles light/dark mode switching
 * Supports system preference detection and user override
 */
export class ThemeManager {
  constructor() {
    this.currentTheme = 'auto'; // 'auto', 'light', 'dark'
    this.themeKey = 'jobassist-theme';
    this.init();
  }

  /**
   * Initialize theme manager
   */
  init() {
    this.loadThemePreference();
    this.applyTheme();
    this.setupSystemPreferenceListener();
  }

  /**
   * Load theme preference from localStorage
   */
  loadThemePreference() {
    const savedTheme = localStorage.getItem(this.themeKey);
    if (savedTheme && ['auto', 'light', 'dark'].includes(savedTheme)) {
      this.currentTheme = savedTheme;
    } else {
      // Default to system preference
      this.currentTheme = 'auto';
    }
  }

  /**
   * Save theme preference to localStorage
   */
  saveThemePreference() {
    localStorage.setItem(this.themeKey, this.currentTheme);
  }

  /**
   * Get the effective theme (resolves 'auto' to actual system preference)
   */
  getEffectiveTheme() {
    if (this.currentTheme === 'auto') {
      return this.getSystemPreference();
    }
    return this.currentTheme;
  }

  /**
   * Get system color scheme preference
   */
  getSystemPreference() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  /**
   * Apply the current theme to the document
   */
  applyTheme() {
    const effectiveTheme = this.getEffectiveTheme();
    const html = document.documentElement;

    // Remove existing theme classes
    html.classList.remove('theme-light', 'theme-dark');

    // Add current theme class
    html.classList.add(`theme-${effectiveTheme}`);

    // Set Bootstrap theme attribute
    html.setAttribute('data-bs-theme', effectiveTheme);

    // Update theme toggle button if it exists
    this.updateThemeToggleButton();
  }

  /**
   * Set theme and apply it
   */
  setTheme(theme) {
    if (!['auto', 'light', 'dark'].includes(theme)) {
      console.warn('Invalid theme:', theme);
      return;
    }

    this.currentTheme = theme;
    this.saveThemePreference();
    this.applyTheme();
  }

  /**
   * Toggle between light and dark themes
   */
  toggleTheme() {
    const effectiveTheme = this.getEffectiveTheme();
    const newTheme = effectiveTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  /**
   * Update the theme toggle icon appearance
   */
  updateThemeToggleButton() {
    const toggleIcon = document.getElementById('themeToggleDesktop');
    if (!toggleIcon) return;

    const effectiveTheme = this.getEffectiveTheme();
    const icon = toggleIcon.querySelector('i');

    if (icon) {
      if (effectiveTheme === 'dark') {
        icon.className = 'fas fa-sun';
        toggleIcon.title = 'Switch to light mode';
      } else {
        icon.className = 'fas fa-moon';
        toggleIcon.title = 'Switch to dark mode';
      }
    }
  }

  /**
   * Setup listener for system preference changes
   */
  setupSystemPreferenceListener() {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = () => {
      if (this.currentTheme === 'auto') {
        this.applyTheme();
      }
    };

    // Modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
    } else {
      // Fallback for older browsers
      mediaQuery.addListener(handleChange);
    }
  }

  /**
   * Get current theme setting
   */
  getCurrentTheme() {
    return this.currentTheme;
  }

  /**
   * Get effective theme (resolved from auto)
   */
  getCurrentEffectiveTheme() {
    return this.getEffectiveTheme();
  }
}
