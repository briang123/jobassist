// Education management module
// All functions accept 'app' (JobAutoFiller instance) as the first argument

import type { Education } from '@app-types/data';
import { showToast } from '../utils/ui.js';

// Type for the app instance
type AppInstance = {
  data: {
    education?: Education[];
  };
  collectData: () => void;
  saveToLocalStorage: () => void;
  removeEducationEntry: (button: HTMLButtonElement) => void;
  applyExtractedData: (section: string) => void;
};

type MinimalEducationAppInstance = {
  data: {
    education?: Education[];
  };
};

export function addInitialEducation(app: MinimalEducationAppInstance): void {
  try {
    const container = document.getElementById('educationContainer');
    if (!container || container.children.length > 0) return;
    addEducationEntry(app);
  } catch (error) {
    console.error('Failed to add initial education:', error);
  }
}

export function addEducationEntry(app: MinimalEducationAppInstance): void {
  try {
    const container = document.getElementById('educationContainer');
    if (!container) {
      return;
    }

    const entryDiv = document.createElement('div');
    entryDiv.className = 'education-entry card mb-3';
    entryDiv.innerHTML = `
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-start mb-3">
          <h6 class="card-title mb-0">Education</h6>
          <button type="button" class="btn btn-sm btn-outline-danger" onclick="app.removeEducationEntry(this)" title="Remove">
            <i class="fas fa-times"></i>
          </button>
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
    // Attach listeners for localStorage sync
    if (typeof (app as any).setupEducationFieldListeners === 'function') {
      (app as any).setupEducationFieldListeners();
    }
  } catch (error) {
    console.error('Failed to add education entry:', error);
    showToast('Failed to add education entry', 'error');
  }
}

export function removeEducationEntry(app: AppInstance, button: HTMLButtonElement): void {
  try {
    const entry = button.closest('.education-entry') as HTMLElement;
    if (entry) {
      entry.remove();
      app.collectData();
      app.saveToLocalStorage();
    }
  } catch (error) {
    console.error('Failed to remove education entry:', error);
    showToast('Failed to remove education entry', 'error');
  }
}

export function renderEducationEntries(app: AppInstance): void {
  try {
    const container = document.getElementById('educationContainer');
    if (!container) return;

    container.innerHTML = '';

    if (app.data.education && app.data.education.length > 0) {
      app.data.education.forEach((edu: Education, index: number) => {
        addEducationEntry(app);
        const lastEntry = container.lastElementChild as HTMLElement;
        if (lastEntry) {
          const degreeInput = lastEntry.querySelector('.degree') as HTMLInputElement;
          const schoolInput = lastEntry.querySelector('.school') as HTMLInputElement;
          const graduationDateInput = lastEntry.querySelector(
            '.graduation-date',
          ) as HTMLInputElement;
          const gpaInput = lastEntry.querySelector('.gpa') as HTMLInputElement;

          if (degreeInput) degreeInput.value = edu.degree || '';
          if (schoolInput) schoolInput.value = edu.institution || (edu as any).school || '';
          if (graduationDateInput)
            graduationDateInput.value = edu.endDate || (edu as any).graduationDate || '';
          if (gpaInput) gpaInput.value = edu.gpa || '';
        }
      });
    } else {
      addEducationEntry(app);
    }
    // Attach listeners for localStorage sync
    if (typeof (app as any).setupEducationFieldListeners === 'function') {
      (app as any).setupEducationFieldListeners();
    }
  } catch (error) {
    console.error('Failed to render education entries:', error);
    showToast('Failed to render education entries', 'error');
  }
}

export function collectEducationData(app: AppInstance): Education[] {
  try {
    const educationEntries = document.querySelectorAll('.education-entry');
    const educationData: Education[] = [];

    educationEntries.forEach((entry, index) => {
      const degreeInput = entry.querySelector('.degree') as HTMLInputElement;
      const schoolInput = entry.querySelector('.school') as HTMLInputElement;
      const graduationDateInput = entry.querySelector('.graduation-date') as HTMLInputElement;
      const gpaInput = entry.querySelector('.gpa') as HTMLInputElement;

      const degree = degreeInput?.value || '';
      const school = schoolInput?.value || '';
      const graduationDate = graduationDateInput?.value || '';
      const gpa = gpaInput?.value || '';

      if (degree || school) {
        const education: Education = {
          id: `edu_${index}_${Date.now()}`,
          degree: degree,
          institution: school,
          endDate: graduationDate,
          gpa: gpa,
          startDate: '', // Default empty for education
          current: false, // Default false for education
        };
        educationData.push(education);
      }
    });

    return educationData;
  } catch (error) {
    console.error('Failed to collect education data:', error);
    return [];
  }
}

export function getEducationPreviewHTML(
  extractedData: { education?: Education[] },
  app: AppInstance,
): string {
  try {
    if (!extractedData.education || extractedData.education.length === 0) return '';

    let html = `
      <div class="mb-4">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h6 class="mb-0"><i class="fas fa-graduation-cap"></i> Education (${extractedData.education.length} entries)</h6>
          <button class="btn btn-sm btn-primary" onclick="app.applyExtractedData('education')">Apply Education</button>
        </div>
    `;

    extractedData.education.forEach((edu: Education) => {
      html += `
        <div class="card mb-2">
          <div class="card-body py-2">
            <h6 class="card-title mb-1">${edu.degree || 'N/A'}</h6>
            <p class="card-text text-muted small">${edu.institution || 'N/A'} - ${edu.endDate || 'N/A'}</p>
          </div>
        </div>
      `;
    });

    html += `</div>`;
    return html;
  } catch (error) {
    console.error('Failed to generate education preview HTML:', error);
    return '';
  }
}
