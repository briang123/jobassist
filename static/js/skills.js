// Skills management module
// All functions accept 'app' (JobAutoFiller instance) as the first argument

export function renderSkillsEntries(app) {
  const container = document.getElementById('skillsContainer');
  if (!container) return;

  container.innerHTML = '';

  if (app.data.skills && Object.keys(app.data.skills).length > 0) {
    Object.entries(app.data.skills).forEach(([category, skills]) => {
      addSkillCategory(app, category, Array.isArray(skills) ? skills.join(', ') : skills);
    });
  } else {
    addSkillCategory(app, 'Technical Skills', '');
  }

  updateSkillMoveButtons(app);
}

export function addSkillCategory(app, categoryName = '', skillsList = '') {
  const container = document.getElementById('skillsContainer');
  if (!container) return;

  // Get category name from input if not provided
  if (!categoryName) {
    const categoryInput = document.getElementById('newSkillCategoryName');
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
                    <label class="form-label">
                        Skills (comma-separated)
                        <button type="button" class="btn btn-sm btn-outline-secondary ms-2" onclick="app.copyToClipboard(this.parentElement.nextElementSibling)" title="Copy to clipboard">
                            <i class="fas fa-clipboard"></i>
                        </button>
                    </label>
                    <textarea class="form-control skills-list" rows="3" placeholder="e.g., JavaScript, Python, React, Node.js">${skillsList}</textarea>
                </div>
            </div>
        `;

  container.appendChild(categoryDiv);
  updateSkillMoveButtons(app);
}

export function removeSkillCategory(app, button) {
  const category = button.closest('.skill-category');
  if (category) {
    category.remove();
    updateSkillMoveButtons(app);
    app.collectData();
    app.saveToLocalStorage();
  }
}

export function moveSkillCategoryUp(app, button) {
  const category = button.closest('.skill-category');
  const previousCategory = category.previousElementSibling;
  if (previousCategory) {
    category.parentNode.insertBefore(category, previousCategory);
    updateSkillMoveButtons(app);
    app.collectData();
    app.saveToLocalStorage();
  }
}

export function moveSkillCategoryDown(app, button) {
  const category = button.closest('.skill-category');
  const nextCategory = category.nextElementSibling;
  if (nextCategory) {
    category.parentNode.insertBefore(nextCategory, category);
    updateSkillMoveButtons(app);
    app.collectData();
    app.saveToLocalStorage();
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
  app.data.skills = {};
  const skillCategories = document.querySelectorAll('.skill-category');

  skillCategories.forEach((category) => {
    const categoryName = category.querySelector('.skill-category-name')?.value || '';
    const skillsList = category.querySelector('.skills-list')?.value || '';

    if (categoryName && skillsList) {
      app.data.skills[categoryName] = skillsList
        .split(',')
        .map((skill) => skill.trim())
        .filter((skill) => skill);
    }
  });
}
