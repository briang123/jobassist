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
    <div class="card-body">
      <div class="d-flex justify-content-between align-items-start mb-3">
        <h6 class="card-title mb-0">Education</h6>
        <div class="btn-group">
          <button type="button" class="btn btn-sm btn-outline-secondary move-up" title="Move Up">
            <i class="fas fa-arrow-up"></i>
          </button>
          <button type="button" class="btn btn-sm btn-outline-secondary move-down" title="Move Down">
            <i class="fas fa-arrow-down"></i>
          </button>
          <button type="button" class="btn btn-sm btn-outline-danger" onclick="app.removeEducationEntry(this)" title="Remove">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>
      <div class="row">
        <div class="col-md-6">
          <label class="form-label">Degree</label>
          <input type="text" class="form-control degree" placeholder="e.g., Bachelor of Science in Computer Science">
        </div>
        <div class="col-md-6">
          <label class="form-label">School/University</label>
          <input type="text" class="form-control school" placeholder="e.g., University of Technology">
        </div>
      </div>
      <div class="row mt-3">
        <div class="col-md-6">
          <label class="form-label">Graduation Date</label>
          <input type="month" class="form-control graduation-date">
        </div>
        <div class="col-md-6">
          <label class="form-label">GPA (Optional)</label>
          <input type="text" class="form-control gpa" placeholder="e.g., 3.8/4.0">
        </div>
      </div>
    </div>
  `;
  container.appendChild(entryDiv);

  // Add event listeners for move buttons
  const moveUpBtn = entryDiv.querySelector('.move-up');
  const moveDownBtn = entryDiv.querySelector('.move-down');

  if (moveUpBtn) {
    moveUpBtn.addEventListener('click', () => moveEducationUp(app, entryDiv));
  }
  if (moveDownBtn) {
    moveDownBtn.addEventListener('click', () => moveEducationDown(app, entryDiv));
  }

  updateEducationMoveButtons(app);

  // Refresh drag and drop after adding new entry
  setTimeout(() => {
    dragAndDropManager.refreshContainer('#educationContainer', '.education-entry', {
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

export function removeEducationEntry(app, button) {
  const entry = button.closest('.education-entry');
  if (entry) {
    entry.remove();
    updateEducationMoveButtons(app);
    app.collectData();
    app.saveToLocalStorage();
  }
}

/**
 * Move an education entry up.
 */
export function moveEducationUp(app, entryDiv) {
  const previousEntry = entryDiv.previousElementSibling;
  if (previousEntry) {
    entryDiv.parentNode.insertBefore(entryDiv, previousEntry);
    updateEducationMoveButtons(app);
    // Defer data collection and saving to avoid blocking the UI
    setTimeout(() => {
      app.collectData();
      app.saveToLocalStorage();
    }, 0);
  }
}

/**
 * Move an education entry down.
 */
export function moveEducationDown(app, entryDiv) {
  const nextEntry = entryDiv.nextElementSibling;
  if (nextEntry) {
    entryDiv.parentNode.insertBefore(nextEntry, entryDiv);
    updateEducationMoveButtons(app);
    // Defer data collection and saving to avoid blocking the UI
    setTimeout(() => {
      app.collectData();
      app.saveToLocalStorage();
    }, 0);
  }
}

/**
 * Enable/disable move buttons based on position.
 */
export function updateEducationMoveButtons(app) {
  const entries = document.querySelectorAll('.education-entry');
  entries.forEach((entry, index) => {
    const upButton = entry.querySelector('.move-up');
    const downButton = entry.querySelector('.move-down');
    if (upButton) upButton.disabled = index === 0;
    if (downButton) downButton.disabled = index === entries.length - 1;
  });
}

export function renderEducationEntries(app) {
  const container = document.getElementById('educationContainer');
  if (!container) return;

  container.innerHTML = '';

  if (app.data.education && app.data.education.length > 0) {
    // Education entries are already in the correct order (arrays maintain order)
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

  updateEducationMoveButtons(app);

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
      const educationEntry = {
        degree,
        school,
        graduationDate,
        gpa,
      };
      app.data.education.push(educationEntry);

      // Debug log to verify order is being set
      console.log(
        `Education entry "${degree}" at ${school} added to position: ${app.data.education.length - 1}`,
      );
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
