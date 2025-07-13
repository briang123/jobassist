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
    return skills;
  }

  // Otherwise, handle as bullet-pointed format
  const skillList = skills
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  return skillList.join('\n');
}

// Migration: Convert legacy object-based skills data to array format
export function migrateSkillsDataIfNeeded(app) {
  if (!Array.isArray(app.data.skills)) {
    const migrated = [];
    if (app.data.skills && typeof app.data.skills === 'object') {
      Object.entries(app.data.skills).forEach(([category, skills]) => {
        migrated.push({ category, skills });
      });
    }
    app.data.skills = migrated;
    console.log('Migrated legacy skills object to array format:', app.data.skills);
    // Immediately save the migrated format to localStorage
    if (typeof app.saveToLocalStorage === 'function') {
      app.saveToLocalStorage();
      console.log('Saved migrated skills array format to localStorage.');
    }
  }
}

// Call this at the top of renderSkillsEntries and collectSkillsData

export function renderSkillsEntries(app) {
  migrateSkillsDataIfNeeded(app);
  const container = document.getElementById('skillsContainer');
  if (!container) return;

  // Clear existing content
  container.innerHTML = '';

  // Add default skill categories if none exist
  if (!Array.isArray(app.data.skills) || app.data.skills.length === 0) {
    addSkillCategory(
      app,
      'Technical Skills',
      '• Frontend & Mobile Development: React, React Native, JavaScript, TypeScript\n• Backend Technologies: Node.js, ASP.NET, SQL Server\n• Development Tools: Git, VS Code, Docker',
    );
    addSkillCategory(
      app,
      'Soft Skills',
      '• Leadership & Team Management: Proven leader fostering collaborative environments\n• Communication: Effective client liaison and technical discussions\n• Problem Solving: Complex technical issue resolution',
    );
  } else {
    // Render each skill category in array order
    app.data.skills.forEach((entry) => {
      const skillsData = Array.isArray(entry.skills) ? entry.skills.join('\n') : entry.skills;
      addSkillCategory(
        app,
        entry.category, // Use the actual category name, not the index
        skillsData,
      );
    });
  }

  // Initialize drag and drop for skills
  setTimeout(() => {
    dragAndDropManager.initializeContainer('#skillsContainer', '.skill-category', {
      onReorder: (draggedElement, dropTarget) => {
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

  // Clear the input
  const categoryInput = document.getElementById('newSkillCategoryName');
  if (categoryInput) {
    categoryInput.value = '';
  }

  const categoryDiv = document.createElement('div');
  categoryDiv.className = 'skill-category card mb-3';
  categoryDiv.innerHTML = `
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start mb-3">
                    <h6 class="card-title mb-0">Skills Category</h6>
                    <div class="btn-group">
                        <button type="button" class="btn btn-sm btn-outline-secondary skill-move-up" onclick="app.moveSkillCategoryUp(this)" title="Move Up">
                            <i class="fas fa-arrow-up"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-secondary skill-move-down" onclick="app.moveSkillCategoryDown(this)" title="Move Down">
                            <i class="fas fa-arrow-down"></i>
                        </button>
                        <button type="button" class="btn btn-sm btn-outline-danger" onclick="app.removeSkillCategory(this)" title="Remove">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
                <div class="mb-3">
                    <label class="form-label">Category Name</label>
                    <input type="text" class="form-control skill-category-name" value="${categoryName}" placeholder="e.g., Programming Languages">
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
                    <textarea class="form-control skills-list" rows="3" placeholder="e.g., • JavaScript, • Python, • React, • Node.js">${skillsList}</textarea>
                </div>
            </div>
        `;

  container.appendChild(categoryDiv);
  updateSkillMoveButtons(app);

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
        const skillsData =
          lines.length > 0 && lines.every((line) => /^([•●\*-])/.test(line))
            ? lines
            : textarea.value.trim();
        // Update the skills array in app.data.skills
        const entry = app.data.skills.find((e) => e.category === categoryName);
        if (entry) {
          entry.skills = skillsData;
        }
        // Save just the skills data to localStorage for the current profile
        if (app.currentProfile && app.profiles && app.profiles[app.currentProfile]) {
          app.profiles[app.currentProfile].skills = app.data.skills.map((e) => ({
            category: e.category,
            skills: e.skills,
          }));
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

  // Refresh drag and drop after adding new category
  setTimeout(() => {
    dragAndDropManager.refreshContainer('#skillsContainer', '.skill-category', {
      onReorder: (draggedElement, dropTarget) => {
        setTimeout(() => {
          app.collectData();
          app.saveToLocalStorage();
        }, 100);
      },
    });
  }, 100);
}

export function removeSkillCategory(app, button) {
  const category = button.closest('.skill-category');
  if (category) {
    category.remove();
    updateSkillMoveButtons(app);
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
  migrateSkillsDataIfNeeded(app);
  // Build skills as an array of objects in DOM order
  app.data.skills = [];
  const skillCategories = document.querySelectorAll('.skill-category');

  skillCategories.forEach((categoryDiv) => {
    const categoryName = categoryDiv.querySelector('.skill-category-name')?.value || '';
    const skillsList = categoryDiv.querySelector('.skills-list')?.value || '';

    if (categoryName && skillsList) {
      const lines = skillsList
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line);
      const skillsData =
        lines.length > 0 && lines.every((line) => /^([•●\*-])/.test(line))
          ? lines
          : skillsList.trim();
      app.data.skills.push({ category: categoryName, skills: skillsData });
      console.log(
        `Skills category "${categoryName}" added to position: ${app.data.skills.length - 1}`,
      );
    }
  });
  // Debug log to show the final skills array before saving
  console.log('Saving to localStorage:', app.data.skills);
}

export function autoCleanAllSkills(app) {
  const skillCategories = document.querySelectorAll('.skill-category');

  skillCategories.forEach((categoryDiv) => {
    const textarea = categoryDiv.querySelector('.skills-list');
    const categoryNameInput = categoryDiv.querySelector('.skill-category-name');

    if (textarea && categoryNameInput) {
      const categoryName = categoryNameInput.value.trim();
      if (categoryName) {
        textarea.value = cleanSkillsForTextarea(textarea.value);
        const lines = textarea.value
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter((line) => line);
        const skillsData =
          lines.length > 0 && lines.every((line) => /^([•●\*-])/.test(line))
            ? lines
            : textarea.value.trim();
        // Update the skills array in app.data.skills
        const entry = app.data.skills.find((e) => e.category === categoryName);
        if (entry) {
          entry.skills = skillsData;
        }
        if (app.currentProfile && app.profiles && app.profiles[app.currentProfile]) {
          app.profiles[app.currentProfile].skills = app.data.skills.map((e) => ({
            category: e.category,
            skills: e.skills,
          }));
        }
      }
    }
  });
}
