export class UIUpdateCoordinator {
  private app: Record<string, unknown>;

  constructor(app: Record<string, unknown>) {
    this.app = app;
  }

  updateProfileUI(): void {
    try {
      // Update profile display
      (this.app as any).updateProfileDisplay?.();

      // Update profile stats
      (this.app as any).updateProfileStats?.();

      // Populate profile selector
      (this.app as any).populateProfileSelector?.();
    } catch (error) {
      console.error('Error updating profile UI:', error);
    }
  }

  updateDataUI(): void {
    try {
      // Update data preview
      (this.app as any).updateDataPreview?.();

      // Add copy buttons to textareas
      (this.app as any).addCopyButtonsToTextareas?.();
    } catch (error) {
      console.error('Error updating data UI:', error);
    }
  }

  updateFormUI(): void {
    try {
      // Populate fields
      (this.app as any).populateFields?.();
    } catch (error) {
      console.error('Error updating form UI:', error);
    }
  }
}
