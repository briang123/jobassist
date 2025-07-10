// Education management module
// All functions accept 'app' (JobAutoFiller instance) as the first argument

import { showToast } from '../utils/ui.js';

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
}

export function collectEducationData(app) {
  app.data.education = [];
  const educationEntries = document.querySelectorAll('.education-entry');
  educationEntries.forEach((entry) => {
    const degree = entry.querySelector('.degree')?.value || '';
    const school = entry.querySelector('.school')?.value || '';
    const graduationDate = entry.querySelector('.graduation-date')?.value || '';
    const gpa = entry.querySelector('.gpa')?.value || '';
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
