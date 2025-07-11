// Custom fields manager for the app

import type { CustomField } from '@app-types/data';
import { showToast } from '../utils/ui.js';
import { getCurrentIsoTimestamp } from '../utils/utils.js';

// Type alias for backward compatibility
type CustomFieldData = CustomField;

interface FieldEntry {
  id: string;
  field: CustomFieldData;
}

export class CustomFieldsManager {
  private customFields: Record<string, CustomFieldData>;
  private currentEditingField: string | null;

  constructor() {
    this.customFields = {};
    this.currentEditingField = null;
    this.loadFromLocalStorage();
  }

  /**
   * Add a new custom field
   * @param fieldName - Name of the field
   * @param fieldDescription - Description of the field
   * @returns The generated field ID
   */
  addCustomField(fieldName: string, fieldDescription: string = ''): string {
    if (!fieldName || !fieldName.trim()) {
      throw new Error('Field name is required');
    }

    const fieldId = 'field_' + Date.now();
    this.customFields[fieldId] = {
      id: fieldId,
      name: fieldName.trim(),
      description: fieldDescription.trim(),
      value: '',
      order: Object.keys(this.customFields).length,
      createdAt: getCurrentIsoTimestamp(),
      updatedAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
    };

    this.saveToLocalStorage();
    return fieldId;
  }

  /**
   * Remove a custom field
   * @param fieldId - ID of the field to remove
   * @returns True if field was removed, false otherwise
   */
  removeCustomField(fieldId: string): boolean {
    if (!this.customFields[fieldId]) {
      return false;
    }

    const fieldName = this.customFields[fieldId].name;
    delete this.customFields[fieldId];

    this.saveToLocalStorage();
    return true;
  }

  /**
   * Edit a custom field name
   * @param fieldId - ID of the field to edit
   * @param newName - New name for the field
   * @returns True if name was updated, false otherwise
   */
  editCustomFieldName(fieldId: string, newName: string): boolean {
    if (!this.customFields[fieldId] || !newName || !newName.trim()) {
      return false;
    }

    const currentName = this.customFields[fieldId].name;
    if (newName.trim() === currentName) {
      return false;
    }

    this.customFields[fieldId].name = newName.trim();
    this.customFields[fieldId].lastModified = getCurrentIsoTimestamp();
    this.saveToLocalStorage();
    return true;
  }

  /**
   * Edit a custom field description
   * @param fieldId - ID of the field to edit
   * @param newDescription - New description for the field
   * @returns True if description was updated, false otherwise
   */
  editCustomFieldDescription(fieldId: string, newDescription: string): boolean {
    if (!this.customFields[fieldId]) {
      return false;
    }

    this.customFields[fieldId].description = newDescription.trim();
    this.customFields[fieldId].lastModified = getCurrentIsoTimestamp();
    this.saveToLocalStorage();
    return true;
  }

  /**
   * Move a custom field up in the order
   * @param fieldId - ID of the field to move
   * @returns True if field was moved, false otherwise
   */
  moveCustomFieldUp(fieldId: string): boolean {
    const fieldEntries = this.getFieldEntriesInOrder();
    const currentIndex = fieldEntries.findIndex((entry) => entry.id === fieldId);

    if (currentIndex <= 0) {
      return false;
    }

    // Swap with previous entry
    const currentEntry = fieldEntries[currentIndex];
    const previousEntry = fieldEntries[currentIndex - 1];

    if (currentEntry && previousEntry) {
      fieldEntries[currentIndex] = previousEntry;
      fieldEntries[currentIndex - 1] = currentEntry;
      this.reorderFieldsFromEntries(fieldEntries);
      return true;
    }

    return false;
  }

  /**
   * Move a custom field down in the order
   * @param fieldId - ID of the field to move
   * @returns True if field was moved, false otherwise
   */
  moveCustomFieldDown(fieldId: string): boolean {
    const fieldEntries = this.getFieldEntriesInOrder();
    const currentIndex = fieldEntries.findIndex((entry) => entry.id === fieldId);

    if (currentIndex === -1 || currentIndex >= fieldEntries.length - 1) {
      return false;
    }

    // Swap with next entry
    const currentEntry = fieldEntries[currentIndex];
    const nextEntry = fieldEntries[currentIndex + 1];

    if (currentEntry && nextEntry) {
      fieldEntries[currentIndex] = nextEntry;
      fieldEntries[currentIndex + 1] = currentEntry;
      this.reorderFieldsFromEntries(fieldEntries);
      return true;
    }

    return false;
  }

  /**
   * Get field entries in their current DOM order
   * @returns Array of field entries with id and data
   */
  getFieldEntriesInOrder(): FieldEntry[] {
    const container = document.getElementById('customFieldsTableBody');
    if (!container) {
      return Object.entries(this.customFields).map(([id, field]) => ({ id, field }));
    }

    const fieldRows = container.querySelectorAll('tr[data-field-id]');
    const entries: FieldEntry[] = [];

    fieldRows.forEach((row) => {
      const fieldId = row.getAttribute('data-field-id');
      if (fieldId && this.customFields[fieldId]) {
        entries.push({
          id: fieldId,
          field: this.customFields[fieldId],
        });
      }
    });

    return entries;
  }

  /**
   * Reorder fields based on DOM order
   * @param fieldEntries - Array of field entries in desired order
   */
  reorderFieldsFromEntries(fieldEntries: FieldEntry[]): void {
    const newOrder: Record<string, CustomFieldData> = {};

    fieldEntries.forEach((entry, index) => {
      const f = entry.field;
      newOrder[entry.id] = {
        id: entry.id,
        name: f.name,
        description: f.description || '',
        value: f.value,
        order: index,
        createdAt: f.createdAt,
        updatedAt: getCurrentIsoTimestamp(),
        lastModified: getCurrentIsoTimestamp(),
      };
    });

    this.customFields = newOrder;
    this.saveToLocalStorage();
  }

  /**
   * Collect custom field values from DOM
   * @returns Object containing field values
   */
  collectCustomFieldsData(): Record<string, CustomFieldData> {
    Object.keys(this.customFields).forEach((fieldId) => {
      const element = document.getElementById(`custom_${fieldId}`) as HTMLInputElement | null;
      if (element) {
        const field = this.customFields[fieldId];
        if (field) {
          field.value = element.value || '';
        }
      }
    });
    this.saveToLocalStorage();
    return this.customFields;
  }

  /**
   * Populate custom field values in DOM
   * @param customData - Data to populate
   */
  populateCustomFieldsData(): void {
    Object.keys(this.customFields).forEach((fieldId) => {
      const element = document.getElementById(`custom_${fieldId}`) as HTMLInputElement | null;
      if (element) {
        const field = this.customFields[fieldId];
        if (field) {
          element.value = field.value || '';
        }
      }
    });
  }

  /**
   * Render custom fields in table format
   */
  renderCustomFields(): void {
    const container = document.getElementById('customFieldsTableBody');
    if (!container) return;

    container.innerHTML = '';

    if (Object.keys(this.customFields).length === 0) {
      container.innerHTML =
        '<tr><td colspan="5" class="text-center text-muted">No custom fields added yet. Click "Add Custom Field" to create one.</td></tr>';
      return;
    }

    Object.entries(this.customFields).forEach(([fieldId, field]) => {
      const row = document.createElement('tr');
      row.setAttribute('data-field-id', fieldId);

      const preview = field.value
        ? field.value.length > 50
          ? field.value.substring(0, 50) + '...'
          : field.value
        : 'No value set';
      const createdDate = new Date(field.createdAt).toLocaleDateString();
      const modifiedDate = new Date(field.lastModified).toLocaleDateString();

      row.innerHTML = `
        <td>
          <strong>${field.name}</strong>
          <br><small class="text-muted">${field.description || 'No description'}</small>
        </td>
        <td>
          <small class="text-muted">${preview}</small>
        </td>
        <td>
          <small class="text-muted">${createdDate}</small>
        </td>
        <td>
          <small class="text-muted">${modifiedDate}</small>
        </td>
        <td>
          <div class="btn-group btn-group-sm">
            <button type="button" class="btn btn-outline-primary btn-sm" onclick="app.editItem('${fieldId}')" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button type="button" class="btn btn-outline-secondary btn-sm" onclick="app.duplicateItem('${fieldId}')" title="Duplicate">
              <i class="fas fa-copy"></i>
            </button>
            <button type="button" class="btn btn-outline-secondary btn-sm" onclick="app.moveCustomFieldUpUI('${fieldId}')" title="Move Up">
              <i class="fas fa-arrow-up"></i>
            </button>
            <button type="button" class="btn btn-outline-secondary btn-sm" onclick="app.moveCustomFieldDownUI('${fieldId}')" title="Move Down">
              <i class="fas fa-arrow-down"></i>
            </button>
            <button type="button" class="btn btn-outline-danger btn-sm" onclick="app.removeCustomFieldUI('${fieldId}')" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      `;
      container.appendChild(row);
    });
  }

  /**
   * Create a new custom field
   */
  createCustomField(): void {
    const fieldId = this.addCustomField('New Custom Field', '');
    this.renderCustomFields();

    // Open the new field in the modal for editing
    setTimeout(() => {
      this.editItem(fieldId);
    }, 100);

    showToast('Custom field created!', 'success');
  }

  /**
   * Duplicate a custom field
   * @param fieldId - ID of the field to duplicate
   */
  duplicateItem(fieldId: string): void {
    const originalField = this.customFields[fieldId];
    if (!originalField) return;

    const newFieldId = 'field_' + Date.now();
    this.customFields[newFieldId] = {
      ...originalField,
      name: `${originalField.name} (Copy)`,
      value: '',
      createdAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
    };

    this.saveToLocalStorage();
    this.renderCustomFields();

    showToast('Custom field duplicated!', 'success');
  }

  /**
   * Remove custom field with UI confirmation
   * @param fieldId - ID of the field to remove
   */
  removeCustomFieldUI(fieldId: string): void {
    const fieldName = this.customFields[fieldId]?.name;
    const confirmDelete = confirm(`Are you sure you want to delete the field "${fieldName}"?`);
    if (!confirmDelete) {
      return;
    }

    if (this.removeCustomField(fieldId)) {
      this.renderCustomFields();
      showToast(`Custom field "${fieldName}" removed!`, 'success');
    } else {
      showToast('Failed to remove custom field', 'error');
    }
  }

  /**
   * Edit custom field name with UI interaction
   * @param fieldId - ID of the field to edit
   */
  editCustomFieldNameUI(fieldId: string): void {
    const currentName = this.customFields[fieldId]?.name;
    const newName = prompt('Enter new field name:', currentName);
    if (!newName || !newName.trim() || newName.trim() === currentName) {
      return;
    }

    if (this.editCustomFieldName(fieldId, newName)) {
      this.renderCustomFields();
      showToast('Field name updated!', 'success');
    } else {
      showToast('Failed to update field name', 'error');
    }
  }

  /**
   * Edit custom field description with UI interaction
   * @param fieldId - ID of the field to edit
   */
  editCustomFieldDescriptionUI(fieldId: string): void {
    const currentDescription = this.customFields[fieldId]?.description;
    const newDescription = prompt('Enter new field description:', currentDescription);
    if (newDescription === null) return; // User cancelled

    if (this.editCustomFieldDescription(fieldId, newDescription)) {
      this.renderCustomFields();
      showToast('Field description updated!', 'success');
    } else {
      showToast('Failed to update field description', 'error');
    }
  }

  /**
   * Move custom field up with UI feedback
   * @param fieldId - ID of the field to move
   */
  moveCustomFieldUpUI(fieldId: string): void {
    if (this.moveCustomFieldUp(fieldId)) {
      this.renderCustomFields();
      showToast('Field moved up!', 'success');
    } else {
      showToast('Field is already at the top', 'warning');
    }
  }

  /**
   * Move custom field down with UI feedback
   * @param fieldId - ID of the field to move
   */
  moveCustomFieldDownUI(fieldId: string): void {
    if (this.moveCustomFieldDown(fieldId)) {
      this.renderCustomFields();
      showToast('Field moved down!', 'success');
    } else {
      showToast('Field is already at the bottom', 'warning');
    }
  }

  /**
   * Edit item in modal
   * @param fieldId - ID of the field to edit
   */
  editItem(fieldId: string): void {
    const field = this.customFields[fieldId];
    if (!field) return;

    this.currentEditingField = fieldId;

    // Populate modal fields
    const nameInput = document.getElementById('editFieldName') as HTMLInputElement | null;
    const descriptionInput = document.getElementById(
      'editFieldDescription',
    ) as HTMLTextAreaElement | null;
    const valueInput = document.getElementById('editFieldValue') as HTMLTextAreaElement | null;

    if (nameInput) nameInput.value = field.name;
    if (descriptionInput) descriptionInput.value = field.description || '';
    if (valueInput) valueInput.value = field.value;

    // Update modal title
    const modalTitle = document.getElementById('customFieldEditModalLabel');
    if (modalTitle) {
      modalTitle.textContent = 'Edit Custom Field';
    }

    // Show modal
    const modalElement = document.getElementById('customFieldEditModal');
    if (modalElement) {
      const modal = new (window as any).bootstrap.Modal(modalElement);
      modal.show();
    }
  }

  /**
   * Save current item
   */
  saveCurrentItem(): void {
    if (!this.currentEditingField) return;

    const nameInput = document.getElementById('editFieldName') as HTMLInputElement | null;
    const descriptionInput = document.getElementById(
      'editFieldDescription',
    ) as HTMLTextAreaElement | null;
    const valueInput = document.getElementById('editFieldValue') as HTMLTextAreaElement | null;

    if (!nameInput || !nameInput.value.trim()) {
      showToast('Field name is required', 'error');
      return;
    }

    // Update field data
    const field = this.customFields[this.currentEditingField];
    if (field) {
      field.name = nameInput.value.trim();
      field.description = descriptionInput ? descriptionInput.value.trim() : '';
      field.value = valueInput ? valueInput.value : '';
      field.lastModified = getCurrentIsoTimestamp();
    }

    this.saveToLocalStorage();
    this.renderCustomFields();

    // Close modal
    const modalElement = document.getElementById('customFieldEditModal');
    if (modalElement) {
      const modal = (window as any).bootstrap.Modal.getInstance(modalElement);
      if (modal) modal.hide();
    }

    showToast('Custom field saved!', 'success');
  }

  /**
   * Duplicate current item
   */
  duplicateCurrentItem(): void {
    if (!this.currentEditingField) return;

    const nameInput = document.getElementById('editFieldName') as HTMLInputElement | null;
    const descriptionInput = document.getElementById(
      'editFieldDescription',
    ) as HTMLTextAreaElement | null;
    const valueInput = document.getElementById('editFieldValue') as HTMLTextAreaElement | null;

    if (!nameInput || !nameInput.value.trim()) {
      showToast('Field name is required', 'error');
      return;
    }

    // Create new field
    const newFieldId = 'field_' + Date.now();
    this.customFields[newFieldId] = {
      id: newFieldId,
      name: nameInput.value.trim(),
      description: descriptionInput ? descriptionInput.value.trim() : '',
      value: valueInput ? valueInput.value.trim() : '',
      order: Object.keys(this.customFields).length,
      createdAt: getCurrentIsoTimestamp(),
      updatedAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
    };

    this.saveToLocalStorage();
    this.renderCustomFields();

    // Close modal
    const modalElement = document.getElementById('customFieldEditModal');
    if (modalElement) {
      const modal = (window as any).bootstrap.Modal.getInstance(modalElement);
      if (modal) modal.hide();
    }

    showToast('Custom field duplicated!', 'success');
  }

  /**
   * Setup modal event handlers
   */
  setupModalEventHandlers(): void {
    // Save button
    const saveBtn = document.getElementById('saveCustomFieldBtn') as HTMLButtonElement | null;
    if (saveBtn) {
      saveBtn.onclick = () => this.saveCurrentItem();
    }

    // Duplicate button
    const duplicateBtn = document.getElementById(
      'duplicateCustomFieldBtn',
    ) as HTMLButtonElement | null;
    if (duplicateBtn) {
      duplicateBtn.onclick = () => this.duplicateCurrentItem();
    }

    // Auto-save on input changes
    const nameInput = document.getElementById('editFieldName') as HTMLInputElement | null;
    const descriptionInput = document.getElementById(
      'editFieldDescription',
    ) as HTMLTextAreaElement | null;
    const valueInput = document.getElementById('editFieldValue') as HTMLTextAreaElement | null;

    if (nameInput) {
      nameInput.addEventListener('input', () => {
        if (this.currentEditingField && nameInput.value.trim()) {
          const field = this.customFields[this.currentEditingField];
          if (field) {
            field.name = nameInput.value.trim();
            field.lastModified = getCurrentIsoTimestamp();
            this.saveToLocalStorage();
          }
        }
      });
    }

    if (descriptionInput) {
      descriptionInput.addEventListener('input', () => {
        if (this.currentEditingField) {
          const field = this.customFields[this.currentEditingField];
          if (field) {
            field.description = descriptionInput.value.trim();
            field.lastModified = getCurrentIsoTimestamp();
            this.saveToLocalStorage();
          }
        }
      });
    }

    if (valueInput) {
      valueInput.addEventListener('input', () => {
        if (this.currentEditingField) {
          const field = this.customFields[this.currentEditingField];
          if (field) {
            field.value = valueInput.value;
            field.lastModified = getCurrentIsoTimestamp();
            this.saveToLocalStorage();
          }
        }
      });
    }
  }

  /**
   * Get all custom fields data
   * @returns Custom fields configuration
   */
  getAllCustomFields(): Record<string, CustomFieldData> {
    return { ...this.customFields };
  }

  /**
   * Get custom fields data
   * @returns Custom fields values
   */
  getCustomFieldsData(): Record<string, CustomFieldData> {
    // For compatibility, return the customFields object
    return { ...this.customFields };
  }

  /**
   * Set custom fields data
   * @param customFields - Custom fields configuration
   */
  setCustomFieldsData(customFields: Record<string, CustomFieldData>): void {
    this.customFields = { ...customFields };
    this.saveToLocalStorage();
  }

  /**
   * Get custom field placeholders for autocomplete
   * @returns Array of placeholder strings
   */
  getCustomFieldPlaceholders(): string[] {
    return Object.values(this.customFields).map((field) => `[${field.name}]`);
  }

  /**
   * Get custom field values for autocomplete
   * @returns Object mapping placeholder to value
   */
  getCustomFieldValues(): Record<string, string> {
    const values: Record<string, string> = {};
    Object.values(this.customFields).forEach((field) => {
      values[`[${field.name}]`] = field.value || '';
    });
    return values;
  }

  /**
   * Save to localStorage
   */
  saveToLocalStorage(): void {
    localStorage.setItem('jobAutoFillerCustomFields', JSON.stringify(this.customFields));
  }

  /**
   * Load from localStorage
   */
  loadFromLocalStorage(): void {
    try {
      const savedCustomFields = localStorage.getItem('jobAutoFillerCustomFields');
      if (savedCustomFields) {
        this.customFields = JSON.parse(savedCustomFields);
      }
    } catch (error) {
      console.error('Error loading custom fields from localStorage:', error);
    }
  }
}
