// Experience management module for JobAutoFiller

import type { Experience } from '@app-types/data';
import { showToast } from '../utils/ui.js';

// Type for the app instance
type AppInstance = {
  data: {
    experience?: Experience[];
  };
  collectData: () => void;
  saveToLocalStorage: () => void;
  copyToClipboard?: (element: HTMLElement) => void;
};

type MinimalAppInstance = {
  data: {
    experience?: Experience[];
  };
  copyToClipboard?: (element: HTMLElement) => void;
};

/**
 * Add a new experience entry to the DOM and update state.
 * @param appInstance - The JobAutoFiller instance
 */
export function addExperienceEntry(appInstance: MinimalAppInstance): void {
  try {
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
    updateMoveButtons(appInstance as AppInstance);

    // Attach event listeners for the new entry
    const moveUpBtn = entryDiv.querySelector('.move-up') as HTMLButtonElement;
    const moveDownBtn = entryDiv.querySelector('.move-down') as HTMLButtonElement;
    const removeBtn = entryDiv.querySelector('.remove-experience') as HTMLButtonElement;
    const currentJobCheckbox = entryDiv.querySelector('.current-job') as HTMLInputElement;
    const copyDescriptionBtn = entryDiv.querySelector('.copy-description') as HTMLButtonElement;

    if (moveUpBtn) {
      moveUpBtn.addEventListener('click', () =>
        moveExperienceUp(appInstance as AppInstance, entryDiv),
      );
    }
    if (moveDownBtn) {
      moveDownBtn.addEventListener('click', () =>
        moveExperienceDown(appInstance as AppInstance, entryDiv),
      );
    }
    if (removeBtn) {
      removeBtn.addEventListener('click', () =>
        removeExperienceEntry(appInstance as AppInstance, entryDiv),
      );
    }
    if (currentJobCheckbox) {
      currentJobCheckbox.addEventListener('change', (e) =>
        toggleCurrentJob(appInstance as AppInstance, e.target as HTMLInputElement),
      );
    }
    if (copyDescriptionBtn) {
      copyDescriptionBtn.addEventListener('click', () => {
        const textarea = entryDiv.querySelector('.job-description') as HTMLTextAreaElement;
        if (textarea && appInstance.copyToClipboard) appInstance.copyToClipboard(textarea);
      });
    }
  } catch (error) {
    console.error('Failed to add experience entry:', error);
    showToast('Failed to add experience entry', 'error');
  }
}

/**
 * Remove an experience entry.
 */
export function removeExperienceEntry(appInstance: AppInstance, entryDiv: HTMLElement): void {
  try {
    if (entryDiv) {
      entryDiv.remove();
      updateMoveButtons(appInstance);
      // Defer data collection and saving to avoid blocking the UI
      setTimeout(() => {
        appInstance.collectData();
        appInstance.saveToLocalStorage();
      }, 0);
    }
  } catch (error) {
    console.error('Failed to remove experience entry:', error);
    showToast('Failed to remove experience entry', 'error');
  }
}

/**
 * Move an experience entry up.
 */
export function moveExperienceUp(appInstance: AppInstance, entryDiv: HTMLElement): void {
  try {
    const previousEntry = entryDiv.previousElementSibling as HTMLElement;
    if (previousEntry) {
      entryDiv.parentNode?.insertBefore(entryDiv, previousEntry);
      updateMoveButtons(appInstance);
      // Defer data collection and saving to avoid blocking the UI
      setTimeout(() => {
        appInstance.collectData();
        appInstance.saveToLocalStorage();
      }, 0);
    }
  } catch (error) {
    console.error('Failed to move experience entry up:', error);
    showToast('Failed to move experience entry', 'error');
  }
}

/**
 * Move an experience entry down.
 */
export function moveExperienceDown(appInstance: AppInstance, entryDiv: HTMLElement): void {
  try {
    const nextEntry = entryDiv.nextElementSibling as HTMLElement;
    if (nextEntry) {
      entryDiv.parentNode?.insertBefore(nextEntry, entryDiv);
      updateMoveButtons(appInstance);
      // Defer data collection and saving to avoid blocking the UI
      setTimeout(() => {
        appInstance.collectData();
        appInstance.saveToLocalStorage();
      }, 0);
    }
  } catch (error) {
    console.error('Failed to move experience entry down:', error);
    showToast('Failed to move experience entry', 'error');
  }
}

/**
 * Enable/disable move buttons based on position.
 */
export function updateMoveButtons(appInstance: AppInstance): void {
  try {
    const entries = document.querySelectorAll('.experience-entry');
    entries.forEach((entry, index) => {
      const upButton = entry.querySelector('.move-up') as HTMLButtonElement;
      const downButton = entry.querySelector('.move-down') as HTMLButtonElement;
      if (upButton) upButton.disabled = index === 0;
      if (downButton) downButton.disabled = index === entries.length - 1;
    });
  } catch (error) {
    console.error('Failed to update move buttons:', error);
  }
}

/**
 * Toggle the 'current job' checkbox.
 */
export function toggleCurrentJob(appInstance: AppInstance, checkbox: HTMLInputElement): void {
  try {
    const endDateInput = checkbox
      .closest('.experience-entry')
      ?.querySelector('.end-date') as HTMLInputElement;
    if (endDateInput) {
      if (checkbox.checked) {
        endDateInput.disabled = true;
        endDateInput.value = '';
      } else {
        endDateInput.disabled = false;
      }
    }
  } catch (error) {
    console.error('Failed to toggle current job:', error);
  }
}

/**
 * Render all experience entries from appInstance.data.experience.
 */
export function renderExperienceEntries(appInstance: AppInstance): void {
  try {
    const container = document.getElementById('experienceContainer');
    if (!container) return;

    container.innerHTML = '';

    if (appInstance.data.experience && appInstance.data.experience.length > 0) {
      appInstance.data.experience.forEach((exp: Experience) => {
        addExperienceEntry(appInstance as MinimalAppInstance);
        const lastEntry = container.lastElementChild as HTMLElement;
        if (lastEntry) {
          const jobTitleInput = lastEntry.querySelector('.job-title') as HTMLInputElement;
          const companyInput = lastEntry.querySelector('.company') as HTMLInputElement;
          const startDateInput = lastEntry.querySelector('.start-date') as HTMLInputElement;
          const endDateInput = lastEntry.querySelector('.end-date') as HTMLInputElement;
          const currentJobCheckbox = lastEntry.querySelector('.current-job') as HTMLInputElement;
          const jobDescriptionTextarea = lastEntry.querySelector(
            '.job-description',
          ) as HTMLTextAreaElement;

          if (jobTitleInput) jobTitleInput.value = exp.jobTitle || '';
          if (companyInput) companyInput.value = exp.company || '';
          if (startDateInput) startDateInput.value = exp.startDate || '';
          if (endDateInput) endDateInput.value = exp.endDate === 'Present' ? '' : exp.endDate || '';
          if (currentJobCheckbox) currentJobCheckbox.checked = exp.current || false;
          if (jobDescriptionTextarea) jobDescriptionTextarea.value = exp.description || '';

          if (exp.current && endDateInput) {
            endDateInput.disabled = true;
          }
        }
      });
    } else {
      addExperienceEntry(appInstance as MinimalAppInstance);
    }

    updateMoveButtons(appInstance);
  } catch (error) {
    console.error('Failed to render experience entries:', error);
    showToast('Failed to render experience entries', 'error');
  }
}

/**
 * Add initial experience entry if none exists.
 */
export function addInitialExperience(appInstance: MinimalAppInstance): void {
  try {
    const container = document.getElementById('experienceContainer');
    if (!container || container.children.length > 0) return;
    addExperienceEntry(appInstance);
  } catch (error) {
    console.error('Failed to add initial experience:', error);
  }
}

/**
 * Collect experience data from form fields.
 */
export function collectExperienceData(app: AppInstance): Experience[] {
  try {
    const experiences: Experience[] = [];
    const entries = document.querySelectorAll('.experience-entry');

    entries.forEach((entry, index) => {
      const jobTitleInput = entry.querySelector('.job-title') as HTMLInputElement;
      const companyInput = entry.querySelector('.company') as HTMLInputElement;
      const startDateInput = entry.querySelector('.start-date') as HTMLInputElement;
      const endDateInput = entry.querySelector('.end-date') as HTMLInputElement;
      const currentJobCheckbox = entry.querySelector('.current-job') as HTMLInputElement;
      const jobDescriptionTextarea = entry.querySelector('.job-description') as HTMLTextAreaElement;

      if (jobTitleInput && companyInput && startDateInput) {
        const experience: Experience = {
          id: `exp_${index}_${Date.now()}`,
          jobTitle: jobTitleInput.value.trim(),
          company: companyInput.value.trim(),
          startDate: startDateInput.value,
          current: currentJobCheckbox?.checked || false,
          description: jobDescriptionTextarea?.value.trim() || '',
        };

        if (endDateInput && !currentJobCheckbox?.checked) {
          experience.endDate = endDateInput.value;
        }

        if (experience.jobTitle || experience.company) {
          experiences.push(experience);
        }
      }
    });

    return experiences;
  } catch (error) {
    console.error('Failed to collect experience data:', error);
    return [];
  }
}
