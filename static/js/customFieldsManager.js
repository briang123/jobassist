// CustomFieldsManager module for handling all custom fields management logic

import { getCurrentIsoTimestamp } from './utils.js';
import { showToast } from './ui.js';

export class CustomFieldsManager {
  constructor() {
    this.customFields = {};
    this.loadFromLocalStorage();
  }

  /**
   * Add a new custom field
   * @param {string} fieldName - Name of the field
   * @param {string} fieldDescription - Description of the field
   * @returns {string} The generated field ID
   */
  addCustomField(fieldName, fieldDescription = '') {
    if (!fieldName || !fieldName.trim()) {
      throw new Error('Field name is required');
    }

    const fieldId = 'field_' + Date.now();
    this.customFields[fieldId] = {
      name: fieldName.trim(),
      description: fieldDescription.trim(),
      value: '',
      order: Object.keys(this.customFields).length,
      createdAt: getCurrentIsoTimestamp(),
    };

    this.saveToLocalStorage();
    return fieldId;
  }

  /**
   * Remove a custom field
   * @param {string} fieldId - ID of the field to remove
   * @returns {boolean} True if field was removed, false otherwise
   */
  removeCustomField(fieldId) {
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
   * @param {string} fieldId - ID of the field to edit
   * @param {string} newName - New name for the field
   * @returns {boolean} True if name was updated, false otherwise
   */
  editCustomFieldName(fieldId, newName) {
    if (!this.customFields[fieldId] || !newName || !newName.trim()) {
      return false;
    }

    const currentName = this.customFields[fieldId].name;
    if (newName.trim() === currentName) {
      return false;
    }

    this.customFields[fieldId].name = newName.trim();
    this.saveToLocalStorage();
    return true;
  }

  /**
   * Edit a custom field description
   * @param {string} fieldId - ID of the field to edit
   * @param {string} newDescription - New description for the field
   * @returns {boolean} True if description was updated, false otherwise
   */
  editCustomFieldDescription(fieldId, newDescription) {
    if (!this.customFields[fieldId]) {
      return false;
    }

    this.customFields[fieldId].description = newDescription.trim();
    this.saveToLocalStorage();
    return true;
  }

  /**
   * Move a custom field up in the order
   * @param {string} fieldId - ID of the field to move
   * @returns {boolean} True if field was moved, false otherwise
   */
  moveCustomFieldUp(fieldId) {
    const fieldEntries = this.getFieldEntriesInOrder();
    const currentIndex = fieldEntries.findIndex((entry) => entry.id === fieldId);

    if (currentIndex <= 0) {
      return false;
    }

    // Swap with previous entry
    const temp = fieldEntries[currentIndex];
    fieldEntries[currentIndex] = fieldEntries[currentIndex - 1];
    fieldEntries[currentIndex - 1] = temp;

    this.reorderFieldsFromEntries(fieldEntries);
    return true;
  }

  /**
   * Move a custom field down in the order
   * @param {string} fieldId - ID of the field to move
   * @returns {boolean} True if field was moved, false otherwise
   */
  moveCustomFieldDown(fieldId) {
    const fieldEntries = this.getFieldEntriesInOrder();
    const currentIndex = fieldEntries.findIndex((entry) => entry.id === fieldId);

    if (currentIndex === -1 || currentIndex >= fieldEntries.length - 1) {
      return false;
    }

    // Swap with next entry
    const temp = fieldEntries[currentIndex];
    fieldEntries[currentIndex] = fieldEntries[currentIndex + 1];
    fieldEntries[currentIndex + 1] = temp;

    this.reorderFieldsFromEntries(fieldEntries);
    return true;
  }

  /**
   * Get field entries in their current DOM order
   * @returns {Array} Array of field entries with id and data
   */
  getFieldEntriesInOrder() {
    const container = document.getElementById('customFieldsContainer');
    if (!container) {
      return Object.entries(this.customFields).map(([id, field]) => ({ id, field }));
    }

    const fieldEntries = container.querySelectorAll('.custom-field-entry');
    const entries = [];

    fieldEntries.forEach((entry) => {
      const fieldId = entry.getAttribute('data-field-id');
      if (this.customFields[fieldId]) {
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
   * @param {Array} fieldEntries - Array of field entries in desired order
   */
  reorderFieldsFromEntries(fieldEntries) {
    const newOrder = {};

    fieldEntries.forEach((entry, index) => {
      const f = entry.field;
      newOrder[entry.id] = {
        name: f.name,
        description: f.description,
        value: f.value,
        order: index,
        createdAt: f.createdAt,
      };
    });

    this.customFields = newOrder;
    this.saveToLocalStorage();
  }

  /**
   * Collect custom field values from DOM
   * @returns {Object} Object containing field values
   */
  collectCustomFieldsData() {
    Object.keys(this.customFields).forEach((fieldId) => {
      const element = document.getElementById(`custom_${fieldId}`);
      if (element) {
        this.customFields[fieldId].value = element.value || '';
      }
    });
    this.saveToLocalStorage();
    return this.customFields;
  }

  /**
   * Populate custom field values in DOM
   * @param {Object} customData - Data to populate
   */
  populateCustomFieldsData() {
    Object.keys(this.customFields).forEach((fieldId) => {
      const element = document.getElementById(`custom_${fieldId}`);
      if (element) {
        element.value = this.customFields[fieldId].value || '';
      }
    });
  }

  /**
   * Render custom fields in the DOM
   */
  renderCustomFields() {
    const container = document.getElementById('customFieldsContainer');
    if (!container) return;

    container.innerHTML = '';

    if (Object.keys(this.customFields).length === 0) {
      container.innerHTML =
        '<p class="text-muted">No custom fields added yet. Click "Add Custom Field" to create one.</p>';
      return;
    }

    Object.entries(this.customFields).forEach(([fieldId, field]) => {
      const fieldDiv = document.createElement('div');
      fieldDiv.className = 'custom-field-entry card mb-3';
      fieldDiv.setAttribute('data-field-id', fieldId);
      fieldDiv.innerHTML = `
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <h6 class="card-title mb-0 field-name-display" onclick="app.customFieldsManager.editCustomFieldNameUI('${fieldId}')">${field.name}</h6>
            <div class="btn-group">
              <button type="button" class="btn btn-sm btn-outline-secondary" onclick="app.customFieldsManager.moveCustomFieldUpUI('${fieldId}')" title="Move Up">
                <i class="fas fa-arrow-up"></i>
              </button>
              <button type="button" class="btn btn-sm btn-outline-secondary" onclick="app.customFieldsManager.moveCustomFieldDownUI('${fieldId}')" title="Move Down">
                <i class="fas fa-arrow-down"></i>
              </button>
              <button type="button" class="btn btn-sm btn-outline-secondary" onclick="app.customFieldsManager.editCustomFieldDescriptionUI('${fieldId}')" title="Edit Description">
                <i class="fas fa-edit"></i>
              </button>
              <button type="button" class="btn btn-sm btn-outline-danger" onclick="app.customFieldsManager.removeCustomFieldUI('${fieldId}')" title="Remove">
                <i class="fas fa-times"></i>
              </button>
            </div>
          </div>
          <p class="text-muted small mb-3">${field.description}</p>
          <div>
            <label class="form-label">
              Value
              <button type="button" class="btn btn-sm btn-outline-secondary ms-2" onclick="app.copyToClipboard(this.parentElement.nextElementSibling)" title="Copy to clipboard">
                <i class="fas fa-clipboard"></i>
              </button>
            </label>
            <textarea class="form-control" id="custom_${fieldId}" rows="3" placeholder="Enter ${field.name.toLowerCase()}...">${field.value || ''}</textarea>
          </div>
        </div>
      `;
      container.appendChild(fieldDiv);
    });
  }

  // UI Methods (with user interaction)
  /**
   * Add custom field with UI interaction
   */
  addCustomFieldUI() {
    const fieldNameInput = document.getElementById('newCustomFieldName');
    const fieldDescriptionInput = document.getElementById('newCustomFieldDescription');

    if (!fieldNameInput) {
      showToast('Field name input not found', 'error');
      return;
    }

    const fieldName = fieldNameInput.value.trim();
    const fieldDescription = fieldDescriptionInput ? fieldDescriptionInput.value.trim() : '';

    if (!fieldName) {
      showToast('Please enter a field name', 'warning');
      fieldNameInput.focus();
      return;
    }

    try {
      const fieldId = this.addCustomField(fieldName, fieldDescription);
      this.renderCustomFields();

      // Clear the input fields
      fieldNameInput.value = '';
      if (fieldDescriptionInput) {
        fieldDescriptionInput.value = '';
      }

      // Focus on the new field
      setTimeout(() => {
        const newField = document.getElementById(`custom_${fieldId}`);
        if (newField) {
          newField.focus();
        }
      }, 100);

      showToast(`Custom field "${fieldName}" added!`, 'success');
    } catch (error) {
      showToast(error.message, 'error');
    }
  }

  /**
   * Remove custom field with UI confirmation
   * @param {string} fieldId - ID of the field to remove
   */
  removeCustomFieldUI(fieldId) {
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
   * @param {string} fieldId - ID of the field to edit
   */
  editCustomFieldNameUI(fieldId) {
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
   * @param {string} fieldId - ID of the field to edit
   */
  editCustomFieldDescriptionUI(fieldId) {
    const currentDescription = this.customFields[fieldId]?.description;
    const newDescription = prompt('Enter new field description:', currentDescription);
    if (newDescription === null) {
      return;
    }

    if (this.editCustomFieldDescription(fieldId, newDescription)) {
      this.renderCustomFields();
      showToast('Field description updated!', 'success');
    } else {
      showToast('Failed to update field description', 'error');
    }
  }

  /**
   * Move custom field up with UI interaction
   * @param {string} fieldId - ID of the field to move
   */
  moveCustomFieldUpUI(fieldId) {
    if (this.moveCustomFieldUp(fieldId)) {
      this.renderCustomFields();
    }
  }

  /**
   * Move custom field down with UI interaction
   * @param {string} fieldId - ID of the field to move
   */
  moveCustomFieldDownUI(fieldId) {
    if (this.moveCustomFieldDown(fieldId)) {
      this.renderCustomFields();
    }
  }

  /**
   * Get all custom fields data
   * @returns {Object} Custom fields configuration
   */
  getAllCustomFields() {
    return { ...this.customFields };
  }

  /**
   * Get custom fields data
   * @returns {Object} Custom fields values
   */
  getCustomFieldsData() {
    // For compatibility, return the customFields object
    return { ...this.customFields };
  }

  /**
   * Set custom fields data
   * @param {Object} customFields - Custom fields configuration
   * @param {Object} customData - Custom fields values
   */
  setCustomFieldsData(customFields) {
    this.customFields = { ...customFields };
    this.saveToLocalStorage();
  }

  /**
   * Save to localStorage
   */
  saveToLocalStorage() {
    localStorage.setItem('jobAutoFillerCustomFields', JSON.stringify(this.customFields));
  }

  /**
   * Load from localStorage
   */
  loadFromLocalStorage() {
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
