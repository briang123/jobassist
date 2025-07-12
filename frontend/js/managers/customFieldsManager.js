// CustomFieldsManager module for handling all custom fields management logic

import { dragAndDropManager } from '../utils/dragAndDrop.js';
import { showToast } from '../utils/ui.js';
import { getCurrentIsoTimestamp } from '../utils/utils.js';

export class CustomFieldsManager {
  constructor(unifiedStorageManager) {
    this.unifiedStorage = unifiedStorageManager;
    this.customFields = {};
    this.currentEditingField = null;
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
      lastModified: getCurrentIsoTimestamp(),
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
    this.customFields[fieldId].lastModified = getCurrentIsoTimestamp();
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
    this.customFields[fieldId].lastModified = getCurrentIsoTimestamp();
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
    console.log('getFieldEntriesInOrder called');
    console.log('Current customFields:', this.customFields);

    const container = document.getElementById('customFieldsTableBody');
    if (!container) {
      console.log('Container not found, using object entries');
      return Object.entries(this.customFields).map(([id, field]) => ({ id, field }));
    }

    const fieldRows = container.querySelectorAll('tr[data-field-id]');
    console.log('Found field rows in DOM:', fieldRows.length);

    // If no rows exist in DOM yet, use the object entries directly
    if (fieldRows.length === 0) {
      console.log('No DOM rows found, using object entries for initial render');
      return Object.entries(this.customFields).map(([id, field]) => ({ id, field }));
    }

    const entries = [];

    fieldRows.forEach((row) => {
      const fieldId = row.getAttribute('data-field-id');
      console.log('Processing row with fieldId:', fieldId);
      if (this.customFields[fieldId]) {
        entries.push({
          id: fieldId,
          field: this.customFields[fieldId],
        });
        console.log('Added field to entries:', fieldId);
      } else {
        console.log('Field not found in customFields:', fieldId);
      }
    });

    console.log('Final entries to return:', entries);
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
        lastModified: getCurrentIsoTimestamp(),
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
   * Render custom fields table
   */
  renderCustomFields() {
    console.log('renderCustomFields called');
    console.log('Current customFields state:', this.customFields);

    const tableBody = document.getElementById('customFieldsTableBody');
    if (!tableBody) {
      console.warn('Custom fields table body not found');
      return;
    }

    tableBody.innerHTML = '';

    const fieldEntries = this.getFieldEntriesInOrder();
    console.log('Custom fields to render:', fieldEntries);

    if (fieldEntries.length === 0) {
      console.log('No custom fields to render, showing empty message');
      tableBody.innerHTML =
        '<tr><td colspan="5" class="text-center text-muted">No custom fields added yet. Click "Add Custom Field" to create one.</td></tr>';
      return;
    }

    console.log(`Rendering ${fieldEntries.length} custom fields`);
    fieldEntries.forEach((entry, index) => {
      console.log(`Rendering field ${index + 1}:`, entry);
      const row = document.createElement('tr');
      row.className = 'custom-field-row';
      row.setAttribute('data-field-id', entry.id);

      const field = entry.field;
      const previewText =
        field.value && field.value.length > 50
          ? field.value.substring(0, 50) + '...'
          : field.value || '';
      const createdDate = new Date(field.createdAt).toLocaleDateString();
      const modifiedDate = new Date(field.lastModified).toLocaleDateString();

      row.innerHTML = `
        <td>
          <div class="d-flex align-items-center">
            <div class="me-2">
              <button type="button" class="btn btn-outline-secondary btn-sm" onclick="app.moveCustomFieldUpUI('${entry.id}')" title="Move Up">
                <i class="fas fa-arrow-up"></i>
              </button>
              <button type="button" class="btn btn-outline-secondary btn-sm" onclick="app.moveCustomFieldDownUI('${entry.id}')" title="Move Down">
                <i class="fas fa-arrow-down"></i>
              </button>
            </div>
            <div>
              <strong>${field.name}</strong>
              ${field.description ? `<br><small class="text-muted">${field.description}</small>` : ''}
            </div>
          </div>
        </td>
        <td>
          <span class="text-muted">${previewText || '<em>No value</em>'}</span>
        </td>
        <td>
          <small class="text-muted">${createdDate}</small>
        </td>
        <td>
          <small class="text-muted">${modifiedDate}</small>
        </td>
        <td>
          <div class="btn-group btn-group-sm">
            <button type="button" class="btn btn-outline-primary" onclick="app.editItem('${entry.id}')" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button type="button" class="btn btn-outline-secondary" onclick="app.duplicateItem('${entry.id}')" title="Duplicate">
              <i class="fas fa-copy"></i>
            </button>
            <button type="button" class="btn btn-outline-danger" onclick="app.removeCustomFieldUI('${entry.id}')" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      `;

      tableBody.appendChild(row);
    });

    // Initialize drag and drop for custom fields
    setTimeout(() => {
      dragAndDropManager.initializeContainer('#customFieldsTableBody', '.custom-field-row', {
        onReorder: (draggedElement, dropTarget) => {
          // Update order based on new position
          this.updateOrderFromDOM();
          this.saveToLocalStorage();
          showToast('Custom fields reordered!', 'success');
        },
      });
    }, 100);
  }

  /**
   * Update order based on current DOM position
   */
  updateOrderFromDOM() {
    const rows = document.querySelectorAll('#customFieldsTableBody .custom-field-row');
    rows.forEach((row, index) => {
      const fieldId = row.getAttribute('data-field-id');
      if (fieldId && this.customFields[fieldId]) {
        this.customFields[fieldId].order = index;
      }
    });
  }

  /**
   * Create a new custom field
   */
  createCustomField() {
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
   * @param {string} fieldId - ID of the field to duplicate
   */
  duplicateItem(fieldId) {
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
   * @param {string} fieldId - ID of the field to move
   */
  moveCustomFieldUpUI(fieldId) {
    if (this.moveCustomFieldUp(fieldId)) {
      this.renderCustomFields();
      showToast('Field moved up!', 'success');
    } else {
      showToast('Field is already at the top', 'warning');
    }
  }

  /**
   * Move custom field down with UI feedback
   * @param {string} fieldId - ID of the field to move
   */
  moveCustomFieldDownUI(fieldId) {
    if (this.moveCustomFieldDown(fieldId)) {
      this.renderCustomFields();
      showToast('Field moved down!', 'success');
    } else {
      showToast('Field is already at the bottom', 'warning');
    }
  }

  /**
   * Edit item in modal
   * @param {string} fieldId - ID of the field to edit
   */
  editItem(fieldId) {
    const field = this.customFields[fieldId];
    if (!field) return;

    this.currentEditingField = fieldId;

    // Populate modal fields
    const nameInput = document.getElementById('editFieldName');
    const descriptionInput = document.getElementById('editFieldDescription');
    const valueInput = document.getElementById('editFieldValue');

    if (nameInput) nameInput.value = field.name;
    if (descriptionInput) descriptionInput.value = field.description;
    if (valueInput) valueInput.value = field.value;

    // Update modal title
    const modalTitle = document.getElementById('customFieldEditModalLabel');
    if (modalTitle) {
      modalTitle.textContent = 'Edit Custom Field';
    }

    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('customFieldEditModal'));
    modal.show();
  }

  /**
   * Save current item
   */
  saveCurrentItem() {
    if (!this.currentEditingField) return;

    const nameInput = document.getElementById('editFieldName');
    const descriptionInput = document.getElementById('editFieldDescription');
    const valueInput = document.getElementById('editFieldValue');

    if (!nameInput || !nameInput.value.trim()) {
      showToast('Field name is required', 'error');
      return;
    }

    // Update field data
    this.customFields[this.currentEditingField].name = nameInput.value.trim();
    this.customFields[this.currentEditingField].description = descriptionInput
      ? descriptionInput.value.trim()
      : '';
    this.customFields[this.currentEditingField].value = valueInput ? valueInput.value : '';
    this.customFields[this.currentEditingField].lastModified = getCurrentIsoTimestamp();

    this.saveToLocalStorage();
    this.renderCustomFields();

    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('customFieldEditModal'));
    if (modal) modal.hide();

    showToast('Custom field saved!', 'success');
  }

  /**
   * Duplicate current item
   */
  duplicateCurrentItem() {
    if (!this.currentEditingField) return;

    const nameInput = document.getElementById('editFieldName');
    const descriptionInput = document.getElementById('editFieldDescription');
    const valueInput = document.getElementById('editFieldValue');

    if (!nameInput || !nameInput.value.trim()) {
      showToast('Field name is required', 'error');
      return;
    }

    // Create new field
    const newFieldId = 'field_' + Date.now();
    this.customFields[newFieldId] = {
      name: `${nameInput.value.trim()} (Copy)`,
      description: descriptionInput ? descriptionInput.value.trim() : '',
      value: '',
      order: Object.keys(this.customFields).length,
      createdAt: getCurrentIsoTimestamp(),
      lastModified: getCurrentIsoTimestamp(),
    };

    this.saveToLocalStorage();
    this.renderCustomFields();

    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('customFieldEditModal'));
    if (modal) modal.hide();

    showToast('Custom field duplicated!', 'success');
  }

  /**
   * Setup modal event handlers
   */
  setupModalEventHandlers() {
    // Save button
    const saveBtn = document.getElementById('saveCustomFieldBtn');
    if (saveBtn) {
      saveBtn.onclick = () => this.saveCurrentItem();
    }

    // Duplicate button
    const duplicateBtn = document.getElementById('duplicateCustomFieldBtn');
    if (duplicateBtn) {
      duplicateBtn.onclick = () => this.duplicateCurrentItem();
    }

    // Auto-save on input changes
    const nameInput = document.getElementById('editFieldName');
    const descriptionInput = document.getElementById('editFieldDescription');
    const valueInput = document.getElementById('editFieldValue');

    if (nameInput) {
      nameInput.addEventListener('input', () => {
        if (this.currentEditingField && nameInput.value.trim()) {
          this.customFields[this.currentEditingField].name = nameInput.value.trim();
          this.customFields[this.currentEditingField].lastModified = getCurrentIsoTimestamp();
          this.saveToLocalStorage();
        }
      });
    }

    if (descriptionInput) {
      descriptionInput.addEventListener('input', () => {
        if (this.currentEditingField) {
          this.customFields[this.currentEditingField].description = descriptionInput.value.trim();
          this.customFields[this.currentEditingField].lastModified = getCurrentIsoTimestamp();
          this.saveToLocalStorage();
        }
      });
    }

    if (valueInput) {
      valueInput.addEventListener('input', () => {
        if (this.currentEditingField) {
          this.customFields[this.currentEditingField].value = valueInput.value;
          this.customFields[this.currentEditingField].lastModified = getCurrentIsoTimestamp();
          this.saveToLocalStorage();
        }
      });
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
   * Get custom field placeholders for autocomplete
   * @returns {Array} Array of placeholder strings
   */
  getCustomFieldPlaceholders() {
    return Object.values(this.customFields).map((field) => `[${field.name}]`);
  }

  /**
   * Get custom field values for autocomplete
   * @returns {Object} Object mapping placeholder to value
   */
  getCustomFieldValues() {
    const values = {};
    Object.values(this.customFields).forEach((field) => {
      values[`[${field.name}]`] = field.value || '';
    });
    return values;
  }

  /**
   * Save to localStorage
   */
  saveToLocalStorage() {
    this.unifiedStorage.setCustomFields(this.customFields);
  }

  /**
   * Load from localStorage
   */
  loadFromLocalStorage() {
    try {
      console.log('Loading custom fields from localStorage...');
      console.log('UnifiedStorage instance:', this.unifiedStorage);

      // Check localStorage directly
      const rawData = localStorage.getItem('jobAppData');
      console.log('Raw jobAppData from localStorage:', rawData);
      if (rawData) {
        const parsedData = JSON.parse(rawData);
        console.log('Parsed jobAppData:', parsedData);
        console.log('Custom fields in parsed data:', parsedData.custom);
      }

      const loadedFields = this.unifiedStorage.getCustomFields();
      console.log('Raw loaded fields from unifiedStorage:', loadedFields);

      this.customFields = loadedFields;
      console.log('Final customFields after loading:', this.customFields);
      console.log('Number of custom fields loaded:', Object.keys(this.customFields).length);

      // Check if we have any fields with actual data
      const fieldsWithData = Object.entries(this.customFields).filter(([id, field]) => {
        return field && typeof field === 'object' && field.name;
      });
      console.log('Fields with valid data:', fieldsWithData.length);
    } catch (error) {
      console.error('Error loading custom fields from localStorage:', error);
    }
  }

  /**
   * Force reload from localStorage (useful for debugging)
   */
  forceReloadFromLocalStorage() {
    console.log('Force reloading custom fields from localStorage...');
    this.loadFromLocalStorage();
    console.log('Force reload complete. Current customFields:', this.customFields);
  }
}
