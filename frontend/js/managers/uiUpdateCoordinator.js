export class UIUpdateCoordinator {
  constructor(app) {
    this.app = app;
  }

  /**
   * Updates all profile-related UI elements
   * Combines profile selector, display, and stats updates
   */
  updateProfileUI() {
    this.app.managers.uiUpdate.populateProfileSelector();
    this.app.managers.uiUpdate.updateProfileDisplay();
    this.app.managers.uiUpdate.updateProfileStats();
  }

  /**
   * Updates all data preview and export UI elements
   * Combines data preview and export preview updates
   */
  updateDataUI() {
    this.app.managers.uiUpdate.updateDataPreview();
    this.app.managers.export.updateExportPreview();
  }

  /**
   * Updates all form-related UI elements
   * Combines field population and data preview updates
   */
  updateFormUI() {
    this.app.managers.uiUpdate.populateFields();
    this.app.managers.uiUpdate.updateDataPreview();
  }
}
