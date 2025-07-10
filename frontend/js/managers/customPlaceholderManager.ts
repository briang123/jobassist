export class CustomPlaceholderManager {
  private app: any;

  constructor(app: any) {
    this.app = app;
  }

  showAddCustomPlaceholderDialog(): void {
    const placeholder = prompt('Enter placeholder name (e.g., [Company Name], [Position]):');
    if (!placeholder || !placeholder.trim()) return;

    const value = prompt(`Enter the value for ${placeholder}:`);
    if (value === null) return; // User cancelled

    this.app.managers.coverLetter.addCustomPlaceholder(placeholder.trim(), value.trim());
  }

  showManageCustomPlaceholdersDialog(): void {
    const customPlaceholders = this.app.managers.coverLetter.getCustomPlaceholders();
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
        this.app.managers.coverLetter.removeCustomPlaceholder(toRemove.trim());
      }
    }
  }
}
