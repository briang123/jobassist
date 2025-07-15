// Education management module
// All functions accept 'app' (JobAutoFiller instance) as the first argument

import { dragAndDropManager } from '../utils/dragAndDrop.js';
import { getFieldValue } from '../utils/utils.js';

export function addInitialEducation(app) {
  const container = document.getElementById('educationContainer');
  if (!container || container.children.length > 0) return;
  addEducationEntry(app);
}

export function addEducationEntry(app) {
  const container = document.getElementById('educationContainer');
  if (!container) return;

  const entryDiv = document.createElement('div');
  entryDiv.className = 'education-entry card mb-3';
  entryDiv.innerHTML = `
    <div class="card-body position-relative p-3">
      <div class="d-flex justify-content-between align-items-center mb-2" style="min-height: 32px;">
        <button class="btn btn-drag-handle drag-handle" type="button" title="Drag to reorder" style="order:0; border: none; background: none; color: #bbb; font-size: 1.3em; padding: 0 2px 0 0; line-height: 1;">
          <i class="fas fa-grip-vertical"></i>
        </button>
        <button type="button" class="remove-education" title="Remove" style="order:2; border: none; background: none; color: #bbb; font-size: 1.3em; padding: 0 0 0 2px; line-height: 1;">
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <div class="row">
        <div class="col-md-6">
          <label class="form-label">Degree</label>
          <input type="text" class="form-control degree" placeholder="e.g., Bachelor of Science in Business Administration">
        </div>
        <div class="col-md-6">
          <label class="form-label">School/University</label>
          <input type="text" class="form-control school" placeholder="e.g., University of Business, State University">
        </div>
      </div>
      <div class="row mt-3">
        <div class="col-md-6">
          <label class="form-label">Graduation Date</label>
          <input type="month" class="form-control graduation-date">
        </div>
        <div class="col-md-6">
          <label class="form-label">GPA (Optional)</label>
          <input type="text" class="form-control gpa" placeholder="e.g., 3.8/4.0 or 3.5/4.0">
        </div>
      </div>
    </div>
  `;
  container.appendChild(entryDiv);

  // Attach event listener for the new entry's remove button
  entryDiv
    .querySelector('.remove-education')
    .addEventListener('click', () => removeEducationEntry(app, entryDiv));

  // Refresh drag and drop after adding new entry
  setTimeout(() => {
    dragAndDropManager.refreshContainer('#educationContainer', '.education-entry', {
      handleSelector: '.education-entry', // entire card is the handle
      onReorder: (draggedElement, dropTarget) => {
        // Collect and save data after reorder
        setTimeout(() => {
          app.collectData();
          app.saveToLocalStorage();
        }, 100);
      },
      canDrag: (el, e) => {
        // Only allow drag if not on input, textarea, or the delete button
        return e.target.closest('input, textarea, .remove-education') === null;
      },
    });
  }, 100);
}

export function removeEducationEntry(app, button) {
  const entry = button.closest('.education-entry');
  if (entry) {
    entry.remove();
    app.collectData();
    app.saveToLocalStorage();
  }
}

export function renderEducationEntries(app) {
  const container = document.getElementById('educationContainer');
  if (!container) return;

  container.innerHTML = '';

  if (app.data.education && app.data.education.length > 0) {
    app.data.education.forEach((edu) => {
      addEducationEntry(app);
      const lastEntry = container.lastElementChild;
      lastEntry.querySelector('.degree').value = edu.degree || '';
      lastEntry.querySelector('.school').value = edu.school || '';
      lastEntry.querySelector('.graduation-date').value = edu.graduationDate || '';
      lastEntry.querySelector('.gpa').value = edu.gpa || '';
    });
  } else {
    addEducationEntry(app);
  }

  // Initialize drag and drop for education entries
  setTimeout(() => {
    dragAndDropManager.initializeContainer('#educationContainer', '.education-entry', {
      onReorder: (draggedElement, dropTarget) => {
        // Collect and save data after reorder
        setTimeout(() => {
          app.collectData();
          app.saveToLocalStorage();
        }, 100);
      },
    });
  }, 100);
}

export function collectEducationData(app) {
  app.data.education = [];
  const educationEntries = document.querySelectorAll('.education-entry');
  educationEntries.forEach((entry) => {
    const degree = getFieldValue('.degree', entry);
    const school = getFieldValue('.school', entry);
    const graduationDate = getFieldValue('.graduation-date', entry);
    const gpa = getFieldValue('.gpa', entry);
    if (degree || school) {
      app.data.education.push({
        degree,
        school,
        graduationDate,
        gpa,
      });
    }
  });
}

export function getEducationPreviewHTML(extractedData, app) {
  if (!extractedData.education || extractedData.education.length === 0) return '';

  let html = `
    <div class="mb-4">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <h6 class="mb-0"><i class="fas fa-graduation-cap"></i> Education (${extractedData.education.length} entries)</h6>
        <button class="btn btn-sm btn-primary" onclick="app.applyExtractedData('education')">Apply Education</button>
      </div>
  `;

  extractedData.education.forEach((edu) => {
    html += `
      <div class="card mb-2">
        <div class="card-body py-2">
          <h6 class="card-title mb-1">${edu.degree || 'N/A'}</h6>
          <p class="card-text text-muted small">${edu.school || 'N/A'} - ${edu.graduationDate || 'N/A'}</p>
        </div>
      </div>
    `;
  });

  html += `</div>`;
  return html;
}
