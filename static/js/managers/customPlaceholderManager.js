export class CustomPlaceholderManager {
  constructor(app) {
    this.app = app;
  }

  showAddCustomPlaceholderDialog() {
    const placeholder = prompt('Enter placeholder name (e.g., [Company Name], [Position]):');
    if (!placeholder || !placeholder.trim()) return;

    const value = prompt(`Enter the value for ${placeholder}:`);
    if (value === null) return; // User cancelled

    this.app.coverLetterManager.addCustomPlaceholder(placeholder.trim(), value.trim());
  }

  showManageCustomPlaceholdersDialog() {
    const customPlaceholders = this.app.coverLetterManager.getCustomPlaceholders();
    const placeholders = Object.keys(customPlaceholders);

    if (placeholders.length === 0) {
      alert(
        'No custom placeholders defined yet.\n\nUse "Add Custom Placeholder" to create your first one.',
      );
      return;
    }

    let message = 'Current custom placeholders:\n\n';
    placeholders.forEach((placeholder) => {
      message += `${placeholder} = "${customPlaceholders[placeholder]}"\n`;
    });

    message += '\nTo remove a placeholder, click OK and then enter the placeholder name to remove.';

    if (confirm(message)) {
      const toRemove = prompt('Enter the placeholder name to remove (e.g., [Company Name]):');
      if (toRemove && toRemove.trim()) {
        this.app.coverLetterManager.removeCustomPlaceholder(toRemove.trim());
      }
    }
  }
}
