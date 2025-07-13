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
    <div class="card-body">
      <div class="d-flex justify-content-between align-items-start mb-3">
        <h6 class="card-title mb-0">Work Experience</h6>
        <div class="btn-group">
          <button type="button" class="btn btn-sm btn-outline-secondary move-up" title="Move Up">
            <i class="fas fa-arrow-up"></i>
          </button>
          <button type="button" class="btn btn-sm btn-outline-secondary move-down" title="Move Down">
            <i class="fas fa-arrow-down"></i>
          </button>
          <button type="button" class="btn btn-sm btn-outline-danger remove-experience" title="Remove">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>
      <div class="row">
        <div class="col-md-6">
          <label class="form-label">Job Title</label>
          <input type="text" class="form-control job-title" placeholder="e.g., Software Engineer">
        </div>
        <div class="col-md-6">
          <label class="form-label">Company</label>
          <input type="text" class="form-control company" placeholder="e.g., Tech Corp">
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
        <label class="form-label">
          Job Description
          <button type="button" class="btn btn-sm btn-outline-secondary ms-2 copy-description" title="Copy to clipboard">
            <i class="fas fa-clipboard"></i>
          </button>
        </label>
        <textarea class="form-control job-description" rows="4" placeholder="• Describe your key responsibilities and achievements..."></textarea>
      </div>
    </div>
  `;

  container.appendChild(entryDiv);
  updateMoveButtons(appInstance);

  // Attach event listeners for the new entry
  entryDiv
    .querySelector('.move-up')
    .addEventListener('click', () => moveExperienceUp(appInstance, entryDiv));
  entryDiv
    .querySelector('.move-down')
    .addEventListener('click', () => moveExperienceDown(appInstance, entryDiv));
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

/**
 * Remove an experience entry.
 */
export function removeExperienceEntry(appInstance, entryDiv) {
  if (entryDiv) {
    entryDiv.remove();
    updateMoveButtons(appInstance);
    // Defer data collection and saving to avoid blocking the UI
    setTimeout(() => {
      appInstance.collectData();
      appInstance.saveToLocalStorage();
    }, 0);
  }
}

/**
 * Move an experience entry up.
 */
export function moveExperienceUp(appInstance, entryDiv) {
  const previousEntry = entryDiv.previousElementSibling;
  if (previousEntry) {
    entryDiv.parentNode.insertBefore(entryDiv, previousEntry);
    updateMoveButtons(appInstance);
    // Defer data collection and saving to avoid blocking the UI
    setTimeout(() => {
      appInstance.collectData();
      appInstance.saveToLocalStorage();
    }, 0);
  }
}

/**
 * Move an experience entry down.
 */
export function moveExperienceDown(appInstance, entryDiv) {
  const nextEntry = entryDiv.nextElementSibling;
  if (nextEntry) {
    entryDiv.parentNode.insertBefore(nextEntry, entryDiv);
    updateMoveButtons(appInstance);
    // Defer data collection and saving to avoid blocking the UI
    setTimeout(() => {
      appInstance.collectData();
      appInstance.saveToLocalStorage();
    }, 0);
  }
}

/**
 * Enable/disable move buttons based on position.
 */
export function updateMoveButtons(appInstance) {
  const entries = document.querySelectorAll('.experience-entry');
  entries.forEach((entry, index) => {
    const upButton = entry.querySelector('.move-up');
    const downButton = entry.querySelector('.move-down');
    if (upButton) upButton.disabled = index === 0;
    if (downButton) downButton.disabled = index === entries.length - 1;
  });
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
    // Experience entries are already in the correct order (arrays maintain order)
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

  updateMoveButtons(appInstance);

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
      const experienceEntry = {
        jobTitle,
        company,
        startDate,
        endDate: current ? 'Present' : endDate,
        current,
        description,
      };
      app.data.experience.push(experienceEntry);

      // Debug log to verify order is being set
      console.log(
        `Experience entry "${jobTitle}" at ${company} added to position: ${app.data.experience.length - 1}`,
      );
    }
  });
}
