// Skills management module
// All functions accept 'app' (JobAutoFiller instance) as the first argument

import { dragAndDropManager } from '../utils/dragAndDrop.js';
import { showToast } from '../utils/ui.js';

function cleanSkillsForTextarea(skills) {
  // If it's an array, join with newlines and clean up
  if (Array.isArray(skills)) {
    skills = skills.join('\n');
  }

  // If the skills contain commas, preserve them as comma-separated format
  if (skills.includes(',')) {
    // Split by commas, clean each skill, and rejoin with commas
    const skillList = skills
      .split(',')
      .map((skill) => skill.trim())
      .filter((skill) => skill);
    return skillList.join(', ');
  }

  // Otherwise, handle as bullet-pointed format
  const lines = skills.split(/\r?\n/);
  const cleaned = [];
  for (let line of lines) {
    if (/^([•●\*-])/.test(line) || cleaned.length === 0) {
      cleaned.push(line.trim());
    } else {
      cleaned[cleaned.length - 1] += ' ' + line.trim();
    }
  }
  return cleaned.join('\n');
}

export function renderSkillsEntries(app) {
  const container = document.getElementById('skillsContainer');
  if (!container) return;

  // Clear existing content
  container.innerHTML = '';

  if (app.data.skills && app.data.skills.length > 0) {
    // Render each skill category from the array format
    app.data.skills.forEach((skillEntry) => {
      const skillsList = Array.isArray(skillEntry.skills)
        ? skillEntry.skills.join('\n')
        : skillEntry.skills;
      addSkillCategory(app, skillEntry.category, skillsList);
    });
  }

  // Initialize drag and drop for skills
  setTimeout(() => {
    dragAndDropManager.initializeContainer('#skillsContainer', '.skill-category', {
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

export function addSkillCategory(app, categoryName = '', skillsList = '', index = null) {
  const container = document.getElementById('skillsContainer');
  if (!container) return;

  // Get category name from input field if not provided
  if (!categoryName) {
    const categoryInput = document.getElementById('newSkillCategoryName');
    if (categoryInput) {
      categoryName = categoryInput.value.trim();
      // Clear the input after getting the value
      categoryInput.value = '';
    }
  }

  const categoryDiv = document.createElement('div');
  categoryDiv.className = 'skill-category card mb-3';
  categoryDiv.innerHTML = `
    <div class="card-body position-relative p-3">
      <div class="d-flex justify-content-between align-items-center mb-2" style="min-height: 32px;">
        <button class="btn btn-drag-handle drag-handle" type="button" title="Drag to reorder" style="order:0; border: none; background: none; color: #bbb; font-size: 1.3em; padding: 0 2px 0 0; line-height: 1;">
          <i class="fas fa-grip-vertical"></i>
        </button>
        <button type="button" class="remove-skill-category" title="Remove" style="order:2; border: none; background: none; color: #bbb; font-size: 1.3em; padding: 0 0 0 2px; line-height: 1;">
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <div class="mb-3">
        <label class="form-label">Category Name</label>
        <input type="text" class="form-control skill-category-name" value="${categoryName}" placeholder="e.g., Technical Skills, Leadership, Industry Knowledge">
      </div>
      <div>
        <div class="d-flex justify-content-between align-items-center mb-1">
          <label class="form-label mb-0">Skills (one bullet per line, use • or - at the start of each line)</label>
          <div>
            <button type="button" class="btn btn-sm btn-outline-secondary copy-skills-btn" title="Copy to clipboard">
              <i class="fas fa-clipboard"></i>
            </button>
            <button type="button" class="btn btn-sm btn-outline-success clean-skills-btn" title="Clean Skills Data">🧹 Clean Skills</button>
          </div>
        </div>
        <textarea class="form-control skills-list" rows="3" placeholder="e.g., • Project Management, • Data Analysis, • Customer Service, • Microsoft Office">${skillsList}</textarea>
      </div>
    </div>
  `;

  container.appendChild(categoryDiv);
  updateSkillMoveButtons(app);

  // Add event listener for category name changes
  const categoryNameInput = categoryDiv.querySelector('.skill-category-name');
  if (categoryNameInput) {
    categoryNameInput.addEventListener('input', () => {
      setTimeout(() => {
        app.collectData();
        app.saveToLocalStorage();
        if (app.currentProfile && app.profiles && app.profiles[app.currentProfile]) {
          app.profiles[app.currentProfile].skills = [...app.data.skills];
          app.managers.unifiedStorage.setProfiles(app.profiles);
        }
      }, 0);
    });
  }

  // Add event listener for skills list changes
  const skillsListTextarea = categoryDiv.querySelector('.skills-list');
  if (skillsListTextarea) {
    skillsListTextarea.addEventListener('input', () => {
      setTimeout(() => {
        app.collectData();
        app.saveToLocalStorage();
        if (app.currentProfile && app.profiles && app.profiles[app.currentProfile]) {
          app.profiles[app.currentProfile].skills = [...app.data.skills];
          app.managers.unifiedStorage.setProfiles(app.profiles);
        }
      }, 0);
    });
  }

  // Collect and save data after adding new category
  setTimeout(() => {
    app.collectData();
    app.saveToLocalStorage();
    // Also save to profile specifically
    if (app.currentProfile && app.profiles && app.profiles[app.currentProfile]) {
      app.profiles[app.currentProfile].skills = [...app.data.skills];
      app.managers.unifiedStorage.setProfiles(app.profiles);
    }
  }, 0);

  // Add event listener for the Clean Skills button
  const cleanBtn = categoryDiv.querySelector('.clean-skills-btn');
  const textarea = categoryDiv.querySelector('.skills-list');
  if (cleanBtn && textarea) {
    cleanBtn.addEventListener('click', () => {
      textarea.value = cleanSkillsForTextarea(textarea.value);
      // Save only this category
      const categoryNameInput = categoryDiv.querySelector('.skill-category-name');
      const categoryName = categoryNameInput ? categoryNameInput.value.trim() : '';
      if (categoryName) {
        const lines = textarea.value
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter((line) => line);
        if (lines.length > 0 && lines.every((line) => /^([•●\*-])/.test(line))) {
          // Find existing entry or create new one
          const existingIndex = app.data.skills.findIndex(
            (entry) => entry.category === categoryName,
          );
          if (existingIndex >= 0) {
            app.data.skills[existingIndex].skills = lines;
          } else {
            app.data.skills.push({
              category: categoryName,
              skills: lines,
            });
          }
        } else {
          // Find existing entry or create new one
          const existingIndex = app.data.skills.findIndex(
            (entry) => entry.category === categoryName,
          );
          if (existingIndex >= 0) {
            app.data.skills[existingIndex].skills = textarea.value.trim();
          } else {
            app.data.skills.push({
              category: categoryName,
              skills: textarea.value.trim(),
            });
          }
        }
        // Save just the skills data to localStorage for the current profile
        if (app.currentProfile && app.profiles && app.profiles[app.currentProfile]) {
          app.profiles[app.currentProfile].skills = [...app.data.skills];
        }
      }
    });
  }

  // Add event listener for the Copy Skills button
  const copyBtn = categoryDiv.querySelector('.copy-skills-btn');
  if (copyBtn && textarea) {
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(textarea.value).then(() => {
        if (typeof showToast === 'function') {
          showToast('Skills copied to clipboard!', 'success');
        }
      });
    });
  }

  // Add event listener for remove button
  categoryDiv
    .querySelector('.remove-skill-category')
    .addEventListener('click', () => removeSkillCategory(app, categoryDiv));

  // Update drag and drop logic for skills
  setTimeout(() => {
    dragAndDropManager.refreshContainer('#skillsContainer', '.skill-category', {
      handleSelector: '.skill-category', // entire card is the handle
      onReorder: (draggedElement, dropTarget) => {
        // Collect and save data after reorder
        setTimeout(() => {
          app.collectData();
          app.saveToLocalStorage();
        }, 100);
      },
      canDrag: (el, e) => {
        // Only allow drag if not on input, textarea, or the delete button
        return e.target.closest('input, textarea, .remove-skill-category') === null;
      },
    });
  }, 100);
}

export function removeSkillCategory(app, button) {
  const category = button.closest('.skill-category');
  if (category) {
    category.remove();
    updateSkillMoveButtons(app);
    // Defer data collection and saving to avoid blocking the UI
    setTimeout(() => {
      app.collectData();
      app.saveToLocalStorage();
    }, 0);
  }
}

export function moveSkillCategoryUp(app, button) {
  const category = button.closest('.skill-category');
  const previousCategory = category.previousElementSibling;
  if (previousCategory) {
    category.parentNode.insertBefore(category, previousCategory);
    updateSkillMoveButtons(app);
    // Defer data collection and saving to avoid blocking the UI
    setTimeout(() => {
      app.collectData();
      app.saveToLocalStorage();
    }, 0);
  }
}

export function moveSkillCategoryDown(app, button) {
  const category = button.closest('.skill-category');
  const nextCategory = category.nextElementSibling;
  if (nextCategory) {
    category.parentNode.insertBefore(nextCategory, category);
    updateSkillMoveButtons(app);
    // Defer data collection and saving to avoid blocking the UI
    setTimeout(() => {
      app.collectData();
      app.saveToLocalStorage();
    }, 0);
  }
}

export function updateSkillMoveButtons(app) {
  const categories = document.querySelectorAll('.skill-category');
  categories.forEach((category, index) => {
    const upButton = category.querySelector('.skill-move-up');
    const downButton = category.querySelector('.skill-move-down');

    if (upButton) {
      upButton.disabled = index === 0;
    }
    if (downButton) {
      downButton.disabled = index === categories.length - 1;
    }
  });
}

export function collectSkillsData(app) {
  app.data.skills = [];
  const skillCategories = document.querySelectorAll('.skill-category');

  skillCategories.forEach((category) => {
    const categoryName = category.querySelector('.skill-category-name')?.value || '';
    const skillsList = category.querySelector('.skills-list')?.value || '';

    if (categoryName && skillsList) {
      // Only split into lines if the line starts with a bullet
      const lines = skillsList
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line);
      // If every line starts with a bullet, store as array; otherwise, store as a single string
      if (lines.length > 0 && lines.every((line) => /^([•●\*-])/.test(line))) {
        app.data.skills.push({
          category: categoryName,
          skills: lines,
        });
      } else {
        app.data.skills.push({
          category: categoryName,
          skills: skillsList.trim(),
        });
      }
    }
  });
}

export function autoCleanAllSkills(app) {
  const skillCategories = document.querySelectorAll('.skill-category');

  skillCategories.forEach((category) => {
    const textarea = category.querySelector('.skills-list');
    const categoryNameInput = category.querySelector('.skill-category-name');

    if (textarea && categoryNameInput) {
      const categoryName = categoryNameInput.value.trim();
      if (categoryName) {
        // Clean the skills using the same logic as the clean skills button
        textarea.value = cleanSkillsForTextarea(textarea.value);

        // Update the data structure
        const lines = textarea.value
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter((line) => line);

        if (lines.length > 0 && lines.every((line) => /^([•●\*-])/.test(line))) {
          // Find existing entry or create new one
          const existingIndex = app.data.skills.findIndex(
            (entry) => entry.category === categoryName,
          );
          if (existingIndex >= 0) {
            app.data.skills[existingIndex].skills = lines;
          } else {
            app.data.skills.push({
              category: categoryName,
              skills: lines,
            });
          }
        } else {
          // Find existing entry or create new one
          const existingIndex = app.data.skills.findIndex(
            (entry) => entry.category === categoryName,
          );
          if (existingIndex >= 0) {
            app.data.skills[existingIndex].skills = textarea.value.trim();
          } else {
            app.data.skills.push({
              category: categoryName,
              skills: textarea.value.trim(),
            });
          }
        }

        // Save to localStorage
        if (app.currentProfile && app.profiles && app.profiles[app.currentProfile]) {
          app.profiles[app.currentProfile].skills = [...app.data.skills];
        }
      }
    }
  });
}
