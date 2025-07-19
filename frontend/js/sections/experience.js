// Experience management module for JobAutoFiller

import { dragAndDropManager } from '../utils/dragAndDrop.js';

/**
 * Add a new experience entry to the DOM and update state.
 * @param {JobAutoFiller} appInstance
 */
export function addExperienceEntry(appInstance) {
  const container = document.getElementById('experienceContainer');
  if (!container) return;

  const entryDiv = document.createElement('div');
  entryDiv.className = 'experience-entry card mb-3';
  entryDiv.innerHTML = `
    <div class="card-body position-relative p-3">
      <div class="d-flex justify-content-between align-items-center mb-2" style="min-height: 32px;">
        <button class="btn btn-drag-handle drag-handle" type="button" title="Drag to reorder" style="order:0; border: none; background: none; color: #bbb; font-size: 1.3em; padding: 0 2px 0 0; line-height: 1;">
          <i class="fas fa-grip-vertical"></i>
        </button>
        <button type="button" class="remove-experience" title="Remove" style="order:2; border: none; background: none; color: #bbb; font-size: 1.3em; padding: 0 0 0 2px; line-height: 1;">
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <div class="row">
        <div class="col-md-6">
          <label class="form-label">Job Title</label>
          <input type="text" class="form-control job-title" placeholder="e.g., Marketing Manager, Data Analyst, Project Manager">
        </div>
        <div class="col-md-6">
          <label class="form-label">Company</label>
          <input type="text" class="form-control company" placeholder="e.g., ABC Corporation, XYZ Inc.">
        </div>
      </div>
      <div class="row mt-3">
        <div class="col-md-4">
          <label class="form-label">Start Date</label>
          <input type="month" class="form-control start-date">
        </div>
        <div class="col-md-4">
          <label class="form-label">End Date</label>
          <input type="month" class="form-control end-date">
        </div>
        <div class="col-md-4">
          <div class="form-check mt-4">
            <input class="form-check-input current-job" type="checkbox">
            <label class="form-check-label">Current Position</label>
          </div>
        </div>
      </div>
      <div class="mt-3">
        <label class="form-label">Job Description</label>
        <div class="position-relative">
          <textarea class="form-control job-description" rows="4" placeholder="• Describe your key responsibilities, achievements, and impact..." style="padding-right: 40px;"></textarea>
          <button type="button" class="btn btn-sm btn-outline-secondary copy-description" title="Copy job description" style="position: absolute; top: 8px; right: 12px; z-index: 10; background: rgba(255,255,255,0.9); border: none; padding: 4px 8px; border-radius: 4px;">
            <i class="fas fa-clipboard" style="font-size: 14px;"></i>
          </button>
        </div>
      </div>
    </div>
  `;

  // Remove custom mousedown/mouseup logic
  // entryDiv.addEventListener('mousedown', ...)
  // entryDiv.addEventListener('mouseup', ...)

  container.appendChild(entryDiv);

  // Attach event listeners for the new entry
  entryDiv
    .querySelector('.remove-experience')
    .addEventListener('click', () => removeExperienceEntry(appInstance, entryDiv));
  entryDiv
    .querySelector('.current-job')
    .addEventListener('change', (e) => toggleCurrentJob(appInstance, e.target));
  entryDiv.querySelector('.copy-description').addEventListener('click', () => {
    const textarea = entryDiv.querySelector('.job-description');
    if (textarea && appInstance.copyToClipboard) appInstance.copyToClipboard(textarea);
  });

  // Refresh drag and drop after adding new entry
  setTimeout(() => {
    dragAndDropManager.refreshContainer('#experienceContainer', '.experience-entry', {
      handleSelector: '.experience-entry', // entire card is the handle
      onReorder: (draggedElement, dropTarget) => {
        // Collect and save data after reorder
        setTimeout(() => {
          appInstance.collectData();
          appInstance.saveToLocalStorage();
        }, 100);
      },
      canDrag: (el, e) => {
        // Only allow drag if not on input, textarea, or the delete button
        return e.target.closest('input, textarea, .remove-experience') === null;
      },
    });
  }, 100);
}

/**
 * Remove an experience entry.
 */
export function removeExperienceEntry(appInstance, entryDiv) {
  if (entryDiv) {
    entryDiv.remove();
    // Defer data collection and saving to avoid blocking the UI
    setTimeout(() => {
      appInstance.collectData();
      appInstance.saveToLocalStorage();
    }, 0);
  }
}

/**
 * Toggle the 'current job' checkbox.
 */
export function toggleCurrentJob(appInstance, checkbox) {
  const endDateInput = checkbox.closest('.experience-entry').querySelector('.end-date');
  if (checkbox.checked) {
    endDateInput.disabled = true;
    endDateInput.value = '';
  } else {
    endDateInput.disabled = false;
  }
}

/**
 * Render all experience entries from appInstance.data.experience.
 */
export function renderExperienceEntries(appInstance) {
  const container = document.getElementById('experienceContainer');
  if (!container) return;

  container.innerHTML = '';

  if (appInstance.data.experience && appInstance.data.experience.length > 0) {
    appInstance.data.experience.forEach((exp) => {
      addExperienceEntry(appInstance);
      const lastEntry = container.lastElementChild;
      lastEntry.querySelector('.job-title').value = exp.jobTitle || '';
      lastEntry.querySelector('.company').value = exp.company || '';
      lastEntry.querySelector('.start-date').value = exp.startDate || '';
      lastEntry.querySelector('.end-date').value =
        exp.endDate === 'Present' ? '' : exp.endDate || '';
      lastEntry.querySelector('.current-job').checked = exp.current || false;
      lastEntry.querySelector('.job-description').value = exp.description || '';
      if (exp.current) {
        lastEntry.querySelector('.end-date').disabled = true;
      }
    });
  } else {
    addExperienceEntry(appInstance);
  }

  // Initialize drag and drop for experience entries
  setTimeout(() => {
    dragAndDropManager.initializeContainer('#experienceContainer', '.experience-entry', {
      onReorder: (draggedElement, dropTarget) => {
        // Collect and save data after reorder
        setTimeout(() => {
          appInstance.collectData();
          appInstance.saveToLocalStorage();
        }, 100);
      },
    });
  }, 100);
}

export function addInitialExperience(appInstance) {
  const container = document.getElementById('experienceContainer');
  if (!container || container.children.length > 0) return;
  addExperienceEntry(appInstance);
}

export function collectExperienceData(app) {
  app.data.experience = [];
  const experienceEntries = document.querySelectorAll('.experience-entry');

  experienceEntries.forEach((entry) => {
    const jobTitle = entry.querySelector('.job-title')?.value || '';
    const company = entry.querySelector('.company')?.value || '';
    const startDate = entry.querySelector('.start-date')?.value || '';
    const endDate = entry.querySelector('.end-date')?.value || '';
    const current = entry.querySelector('.current-job')?.checked || false;
    const description = entry.querySelector('.job-description')?.value || '';

    if (jobTitle || company) {
      app.data.experience.push({
        jobTitle,
        company,
        startDate,
        endDate: current ? 'Present' : endDate,
        current,
        description,
      });
    }
  });
}
