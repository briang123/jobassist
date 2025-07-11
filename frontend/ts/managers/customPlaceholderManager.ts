import { showToast } from '../utils/ui.js';

export class CustomPlaceholderManager {
  private app: Record<string, unknown>;

  constructor(app: Record<string, unknown>) {
    this.app = app;
  }

  addCustomPlaceholder(placeholder: string, value: string): void {
    try {
      if (!placeholder || !value) {
        showToast('Placeholder and value are required', 'error');
        return;
      }

      const customPlaceholders = this.getCustomPlaceholders();
      customPlaceholders[placeholder] = value;
      this.saveCustomPlaceholders(customPlaceholders);

      showToast('Custom placeholder added successfully!', 'success');
      this.refreshPlaceholderDisplay();
    } catch (error) {
      console.error('Error adding custom placeholder:', error);
      showToast('Error adding custom placeholder', 'error');
    }
  }

  removeCustomPlaceholder(placeholder: string): void {
    try {
      const customPlaceholders = this.getCustomPlaceholders();
      if (customPlaceholders[placeholder]) {
        delete customPlaceholders[placeholder];
        this.saveCustomPlaceholders(customPlaceholders);
        showToast('Custom placeholder removed successfully!', 'success');
        this.refreshPlaceholderDisplay();
      }
    } catch (error) {
      console.error('Error removing custom placeholder:', error);
      showToast('Error removing custom placeholder', 'error');
    }
  }

  getCustomPlaceholders(): Record<string, string> {
    try {
      const saved = localStorage.getItem('customPlaceholders');
      return saved ? JSON.parse(saved) : {};
    } catch (error) {
      console.error('Error loading custom placeholders:', error);
      return {};
    }
  }

  private saveCustomPlaceholders(placeholders: Record<string, string>): void {
    try {
      localStorage.setItem('customPlaceholders', JSON.stringify(placeholders));
    } catch (error) {
      console.error('Error saving custom placeholders:', error);
    }
  }

  private refreshPlaceholderDisplay(): void {
    try {
      // Trigger a refresh of any placeholder displays
      (this.app as any).updatePlaceholderDisplay?.();
    } catch (error) {
      console.error('Error refreshing placeholder display:', error);
    }
  }

  replaceCustomPlaceholders(content: string): string {
    try {
      const customPlaceholders = this.getCustomPlaceholders();
      let result = content;

      Object.entries(customPlaceholders).forEach(([placeholder, value]) => {
        const regex = new RegExp(`\\{\\{${placeholder}\\}\\}`, 'g');
        result = result.replace(regex, value);
      });

      return result;
    } catch (error) {
      console.error('Error replacing custom placeholders:', error);
      return content;
    }
  }
}
