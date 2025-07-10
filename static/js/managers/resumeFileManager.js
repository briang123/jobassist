import { getCurrentIsoTimestamp } from '../utils/utils.js';
import { showToast } from '../utils/ui.js';

export class ResumeFileManager {
  constructor(app) {
    this.app = app;
  }

  attachResumeFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!this.app.currentProfile) {
      alert('Please select or create a profile first');
      event.target.value = '';
      return;
    }

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowedTypes.includes(file.type)) {
      alert('Please select a PDF or Word document');
      event.target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('profile', this.app.currentProfile);

    fetch('/upload-resume-file', {
      method: 'POST',
      body: formData,
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          this.storeResumeFileReference(data.filename, file.name);
          showToast('Resume file attached successfully!', 'success');
        } else {
          showToast('Failed to attach resume file', 'error');
        }
      })
      .catch((error) => {
        console.error('Upload error:', error);
        showToast('Upload failed. Please try again.', 'error');
      })
      .finally(() => {
        event.target.value = '';
      });
  }

  storeResumeFileReference(filename, originalName) {
    if (!this.app.profiles[this.app.currentProfile].resumeFiles) {
      this.app.profiles[this.app.currentProfile].resumeFiles = [];
    }

    this.app.profiles[this.app.currentProfile].resumeFiles.push({
      filename: filename,
      originalName: originalName,
      uploadedAt: getCurrentIsoTimestamp(),
    });

    this.app.saveToLocalStorage();
    this.renderResumeFiles();
    this.app.updateProfileStats();
  }

  renderResumeFiles() {
    const container = document.getElementById('resumeFilesContainer');
    if (!container) return;

    if (
      !this.app.currentProfile ||
      !this.app.profiles[this.app.currentProfile] ||
      !this.app.profiles[this.app.currentProfile].resumeFiles ||
      this.app.profiles[this.app.currentProfile].resumeFiles.length === 0
    ) {
      container.innerHTML = '<p class="text-muted">No resume files stored for this profile.</p>';
      return;
    }

    const files = this.app.profiles[this.app.currentProfile].resumeFiles;
    let html = '<div class="row">';

    files.forEach((file, index) => {
      html += `
        <div class="col-md-6 mb-3">
          <div class="card">
            <div class="card-body">
              <h6 class="card-title">${file.originalName}</h6>
              <p class="card-text text-muted small">Uploaded: ${new Date(file.uploadedAt).toLocaleDateString()}</p>
              <div class="btn-group w-100">
                <button class="btn btn-sm btn-outline-primary" onclick="app.resumeFileManager.downloadResumeFile('${file.filename}', '${file.originalName}')">
                  <i class="fas fa-download"></i> Download
                </button>
                <button class="btn btn-sm btn-outline-secondary" onclick="app.resumeFileManager.reimportResumeFile('${file.filename}')">
                  <i class="fas fa-sync"></i> Re-import
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="app.resumeFileManager.deleteResumeFile(${index})">
                  <i class="fas fa-trash"></i> Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    });

    html += '</div>';
    container.innerHTML = html;
  }

  downloadResumeFile(filename, originalName) {
    const link = document.createElement('a');
    link.href = `/download-resume-file/${filename}`;
    link.download = originalName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  reimportResumeFile(filename) {
    this.app.managers.import.reimportResumeFile(filename);
  }

  deleteResumeFile(index) {
    if (!this.app.currentProfile || !this.app.profiles[this.app.currentProfile].resumeFiles) {
      return;
    }

    const file = this.app.profiles[this.app.currentProfile].resumeFiles[index];
    const confirmDelete = confirm(`Are you sure you want to delete "${file.originalName}"?`);
    if (!confirmDelete) {
      return;
    }

    fetch(`/delete-resume-file/${file.filename}`, {
      method: 'DELETE',
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          this.app.profiles[this.app.currentProfile].resumeFiles.splice(index, 1);
          this.app.saveToLocalStorage();
          this.renderResumeFiles();
          this.app.updateProfileStats();
          showToast('Resume file deleted successfully!', 'success');
        } else {
          showToast('Failed to delete resume file', 'error');
        }
      })
      .catch((error) => {
        console.error('Delete error:', error);
        showToast('Delete failed. Please try again.', 'error');
      });
  }
}
