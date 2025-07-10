// Skills management module
// All functions accept 'app' (JobAutoFiller instance) as the first argument

import { SkillsData } from '../../types/data.js';
import { showToast } from '../utils/ui.js';

// Type for the app instance
type AppInstance = {
  data: {
    skills?: SkillsData;
  };
  currentProfile?: string;
  profiles?: Record<string, any>;
  collectData: () => void;
  saveToLocalStorage: () => void;
  moveSkillCategoryUp: (button: HTMLButtonElement) => void;
  moveSkillCategoryDown: (button: HTMLButtonElement) => void;
  removeSkillCategory: (button: HTMLButtonElement) => void;
};

function cleanSkillsForTextarea(skills: string | string[]): string {
  try {
    // If it's an array, join with newlines and clean up
    if (Array.isArray(skills)) {
      skills = skills.join('\n');
    }

    const skillsStr = skills as string;

    // If the skills contain commas, preserve them as comma-separated format
    if (skillsStr.includes(',')) {
      // Split by commas, clean each skill, and rejoin with commas
      const skillList = skillsStr
        .split(',')
        .map((skill) => skill.trim())
        .filter((skill) => skill);
      return skillList.join(', ');
    }

    // Otherwise, handle as bullet-pointed format
    const lines = skillsStr.split(/\r?\n/);
    const cleaned: string[] = [];
    for (let line of lines) {
      if (/^([•●\*-])/.test(line) || cleaned.length === 0) {
        cleaned.push(line.trim());
      } else {
        cleaned[cleaned.length - 1] += ' ' + line.trim();
      }
    }
    return cleaned.join('\n');
  } catch (error) {
    console.error('Failed to clean skills for textarea:', error);
    return '';
  }
}

export function renderSkillsEntries(app: AppInstance): void {
  try {
    const container = document.getElementById('skillsContainer');
    if (!container) return;

    container.innerHTML = '';

    if (app.data.skills && Object.keys(app.data.skills).length > 0) {
      Object.entries(app.data.skills).forEach(([category, skills]) => {
        addSkillCategory(app, category, cleanSkillsForTextarea(skills));
      });
    } else {
      addSkillCategory(app, 'Technical Skills', '');
    }

    updateSkillMoveButtons(app);
  } catch (error) {
    console.error('Failed to render skills entries:', error);
    showToast('Failed to render skills entries', 'error');
  }
}

export function addSkillCategory(
  app: AppInstance,
  categoryName: string = '',
  skillsList: string = '',
): void {
  try {
    const container = document.getElementById('skillsContainer');
    if (!container) return;

    // Get category name from input if not provided
    if (!categoryName) {
      const categoryInput = document.getElementById('newSkillCategoryName') as HTMLInputElement;
      categoryName = categoryInput ? categoryInput.value.trim() : '';
      if (!categoryName) {
        categoryName = 'New Skills Category';
      }
      // Clear the input
      if (categoryInput) {
        categoryInput.value = '';
      }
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
    const cleanBtn = categoryDiv.querySelector('.clean-skills-btn') as HTMLButtonElement;
    const textarea = categoryDiv.querySelector('.skills-list') as HTMLTextAreaElement;
    if (cleanBtn && textarea) {
      cleanBtn.addEventListener('click', () => {
        textarea.value = cleanSkillsForTextarea(textarea.value);
        // Save only this category
        const categoryNameInput = categoryDiv.querySelector(
          '.skill-category-name',
        ) as HTMLInputElement;
        const categoryName = categoryNameInput ? categoryNameInput.value.trim() : '';
        if (categoryName && app.data.skills) {
          const lines = textarea.value
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter((line) => line);
          if (lines.length > 0 && lines.every((line) => /^([•●\*-])/.test(line))) {
            app.data.skills[categoryName] = lines.join('\n');
          } else {
            app.data.skills[categoryName] = textarea.value.trim();
          }
          // Save just the skills data to localStorage for the current profile
          if (app.currentProfile && app.profiles && app.profiles[app.currentProfile]) {
            app.profiles[app.currentProfile].skills = { ...app.data.skills };
            localStorage.setItem('jobAutoFillerProfiles', JSON.stringify(app.profiles));
            localStorage.setItem('jobAutoFillerData', JSON.stringify({ ...app.data }));
          }
        }
      });
    }

    // Add event listener for the Copy Skills button
    const copyBtn = categoryDiv.querySelector('.copy-skills-btn') as HTMLButtonElement;
    if (copyBtn && textarea) {
      copyBtn.addEventListener('click', () => {
        navigator.clipboard
          .writeText(textarea.value)
          .then(() => {
            showToast('Skills copied to clipboard!', 'success');
          })
          .catch((error) => {
            console.error('Failed to copy skills to clipboard:', error);
            showToast('Failed to copy skills to clipboard', 'error');
          });
      });
    }
  } catch (error) {
    console.error('Failed to add skill category:', error);
    showToast('Failed to add skill category', 'error');
  }
}

export function removeSkillCategory(app: AppInstance, button: HTMLButtonElement): void {
  try {
    const category = button.closest('.skill-category') as HTMLElement;
    if (category) {
      category.remove();
      updateSkillMoveButtons(app);
      // Defer data collection and saving to avoid blocking the UI
      setTimeout(() => {
        app.collectData();
        app.saveToLocalStorage();
      }, 0);
    }
  } catch (error) {
    console.error('Failed to remove skill category:', error);
    showToast('Failed to remove skill category', 'error');
  }
}

export function moveSkillCategoryUp(app: AppInstance, button: HTMLButtonElement): void {
  try {
    const category = button.closest('.skill-category') as HTMLElement;
    const previousCategory = category.previousElementSibling as HTMLElement;
    if (previousCategory) {
      category.parentNode?.insertBefore(category, previousCategory);
      updateSkillMoveButtons(app);
      // Defer data collection and saving to avoid blocking the UI
      setTimeout(() => {
        app.collectData();
        app.saveToLocalStorage();
      }, 0);
    }
  } catch (error) {
    console.error('Failed to move skill category up:', error);
    showToast('Failed to move skill category', 'error');
  }
}

export function moveSkillCategoryDown(app: AppInstance, button: HTMLButtonElement): void {
  try {
    const category = button.closest('.skill-category') as HTMLElement;
    const nextCategory = category.nextElementSibling as HTMLElement;
    if (nextCategory) {
      category.parentNode?.insertBefore(nextCategory, category);
      updateSkillMoveButtons(app);
      // Defer data collection and saving to avoid blocking the UI
      setTimeout(() => {
        app.collectData();
        app.saveToLocalStorage();
      }, 0);
    }
  } catch (error) {
    console.error('Failed to move skill category down:', error);
    showToast('Failed to move skill category', 'error');
  }
}

export function updateSkillMoveButtons(app: AppInstance): void {
  try {
    const categories = document.querySelectorAll('.skill-category');
    categories.forEach((category, index) => {
      const upButton = category.querySelector('.skill-move-up') as HTMLButtonElement;
      const downButton = category.querySelector('.skill-move-down') as HTMLButtonElement;

      if (upButton) {
        upButton.disabled = index === 0;
      }
      if (downButton) {
        downButton.disabled = index === categories.length - 1;
      }
    });
  } catch (error) {
    console.error('Failed to update skill move buttons:', error);
  }
}

export function collectSkillsData(app: AppInstance): SkillsData {
  try {
    const skillsData: SkillsData = {};
    const categories = document.querySelectorAll('.skill-category');

    categories.forEach((category) => {
      const categoryNameInput = category.querySelector('.skill-category-name') as HTMLInputElement;
      const skillsTextarea = category.querySelector('.skills-list') as HTMLTextAreaElement;

      if (categoryNameInput && skillsTextarea) {
        const categoryName = categoryNameInput.value.trim();
        const skillsText = skillsTextarea.value.trim();

        if (categoryName && skillsText) {
          // Check if the skills are in bullet-point format
          const lines = skillsText
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter((line) => line);

          if (lines.length > 0 && lines.every((line) => /^([•●\*-])/.test(line))) {
            skillsData[categoryName] = lines.join('\n');
          } else {
            skillsData[categoryName] = skillsText;
          }
        }
      }
    });

    return skillsData;
  } catch (error) {
    console.error('Failed to collect skills data:', error);
    return {};
  }
}

export function autoCleanAllSkills(app: AppInstance): void {
  try {
    const categories = document.querySelectorAll('.skill-category');
    categories.forEach((category) => {
      const textarea = category.querySelector('.skills-list') as HTMLTextAreaElement;
      if (textarea) {
        textarea.value = cleanSkillsForTextarea(textarea.value);
      }
    });
    showToast('All skills cleaned successfully!', 'success');
  } catch (error) {
    console.error('Failed to auto-clean all skills:', error);
    showToast('Failed to clean skills', 'error');
  }
}
