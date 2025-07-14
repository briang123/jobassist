/**
 * Drag and Drop Utility Module
 * Provides reusable drag and drop functionality for reordering items
 */

export class DragAndDropManager {
  constructor() {
    this.draggedElement = null;
    this.dragFeedback = null;
    this.dropZones = new Map();
    this.dragStartY = 0;
    this.dragStartX = 0;
    this.isDragging = false;

    this.init();
  }

  /**
   * Initialize drag and drop functionality
   */
  init() {
    this.createDragFeedback();
    this.setupGlobalEventListeners();
  }

  /**
   * Create drag feedback element
   */
  createDragFeedback() {
    this.dragFeedback = document.createElement('div');
    this.dragFeedback.className = 'drag-feedback';
    this.dragFeedback.innerHTML = '<i class="fas fa-arrows-alt"></i> Drag to reorder';
    document.body.appendChild(this.dragFeedback);
  }

  /**
   * Setup global event listeners
   */
  setupGlobalEventListeners() {
    document.addEventListener('mousemove', this.handleMouseMove.bind(this));
    document.addEventListener('mouseup', this.handleMouseUp.bind(this));
    document.addEventListener('keydown', this.handleKeyDown.bind(this));
  }

  /**
   * Make an element draggable
   * @param {HTMLElement} element - Element to make draggable
   * @param {Object} options - Configuration options
   */
  makeDraggable(element, options = {}) {
    const {
      handleSelector = '.drag-handle',
      containerSelector = null,
      onReorder = null,
      dataKey = null,
    } = options;

    // Add draggable class
    element.classList.add('draggable-item');

    // Add data attribute for identification
    if (dataKey) {
      element.setAttribute('data-drag-key', dataKey);
    }

    // Find or create drag handle
    let dragHandle = element.querySelector(handleSelector);
    if (!dragHandle) {
      dragHandle = this.createDragHandle();
      const headerElement = element.querySelector('.card-header, .d-flex, .btn-group');
      if (headerElement) {
        headerElement.appendChild(dragHandle);
      } else {
        element.insertBefore(dragHandle, element.firstChild);
      }
    }

    // Add event listeners
    dragHandle.addEventListener('mousedown', (e) => {
      e.preventDefault();
      this.startDrag(e, element, options);
    });

    // Store reference for cleanup
    element._dragOptions = options;
  }

  /**
   * Create a drag handle element
   * @returns {HTMLElement} Drag handle element
   */
  createDragHandle() {
    const handle = document.createElement('button');
    handle.className = 'btn btn-drag-handle drag-handle';
    handle.type = 'button';
    handle.innerHTML = '<i class="fas fa-grip-vertical"></i>';
    handle.title = 'Drag to reorder';
    return handle;
  }

  /**
   * Start drag operation
   * @param {MouseEvent} e - Mouse event
   * @param {HTMLElement} element - Element being dragged
   * @param {Object} options - Drag options
   */
  startDrag(e, element, options) {
    this.draggedElement = element;
    this.isDragging = true;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;

    // Add dragging class
    element.classList.add('dragging');

    // Create drop zones
    this.createDropZones(options.containerSelector);

    // Show drag feedback
    this.showDragFeedback(e);

    // Prevent text selection
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'grabbing';
  }

  /**
   * Handle mouse movement during drag
   * @param {MouseEvent} e - Mouse event
   */
  handleMouseMove(e) {
    if (!this.isDragging || !this.draggedElement) return;

    // Update drag feedback position
    this.updateDragFeedback(e);

    // Check for drop zones
    this.checkDropZones(e);
  }

  /**
   * Handle mouse up (end drag)
   * @param {MouseEvent} e - Mouse event
   */
  handleMouseUp(e) {
    if (!this.isDragging || !this.draggedElement) return;

    // Find drop target
    const dropTarget = this.findDropTarget(e);
    if (dropTarget && dropTarget !== this.draggedElement) {
      this.performDrop(dropTarget);
    }

    this.endDrag();
  }

  /**
   * Handle key press during drag
   * @param {KeyboardEvent} e - Keyboard event
   */
  handleKeyDown(e) {
    if (this.isDragging && e.key === 'Escape') {
      this.endDrag();
    }
  }

  /**
   * Create drop zones for the container
   * @param {string} containerSelector - Container selector
   */
  createDropZones(containerSelector) {
    if (!containerSelector) return;

    const container = document.querySelector(containerSelector);
    if (!container) return;

    const draggableItems = Array.from(container.querySelectorAll('.draggable-item'));

    // Remove any existing drop zones
    this.removeDropZones();

    // Create drop zones: one before the first, one between each, one after the last
    if (draggableItems.length === 0) return;

    // Drop zone before the first item
    const firstDropZone = this.createDropZone();
    container.insertBefore(firstDropZone, draggableItems[0]);
    this.dropZones.set(firstDropZone, { position: 'before', target: draggableItems[0] });

    // Drop zones between items
    for (let i = 0; i < draggableItems.length - 1; i++) {
      const dropZone = this.createDropZone();
      container.insertBefore(dropZone, draggableItems[i + 1]);
      this.dropZones.set(dropZone, { position: 'before', target: draggableItems[i + 1] });
    }

    // Drop zone after the last item
    const lastDropZone = this.createDropZone();
    container.appendChild(lastDropZone);
    this.dropZones.set(lastDropZone, {
      position: 'after',
      target: draggableItems[draggableItems.length - 1],
    });
  }

  /**
   * Create a drop zone element
   * @returns {HTMLElement} Drop zone element
   */
  createDropZone() {
    // For table rows, create a full-width tr with a single td
    const dropZoneRow = document.createElement('tr');
    dropZoneRow.className = 'drag-drop-zone-row';
    const dropZoneCell = document.createElement('td');
    dropZoneCell.className = 'drag-drop-zone';
    dropZoneCell.colSpan = 6; // Adjust if your table has a different number of columns
    dropZoneCell.style.height = '2px';
    dropZoneCell.style.background = '#007bff33'; // subtle blue
    dropZoneCell.style.borderRadius = '1px';
    dropZoneCell.style.padding = '0';
    dropZoneCell.style.margin = '0';
    dropZoneRow.appendChild(dropZoneCell);
    return dropZoneRow;
  }

  /**
   * Check for drop zones under cursor
   * @param {MouseEvent} e - Mouse event
   */
  checkDropZones(e) {
    const elementUnderCursor = document.elementFromPoint(e.clientX, e.clientY);

    // Remove all drag-over classes
    document.querySelectorAll('.drag-over').forEach((el) => {
      el.classList.remove('drag-over');
    });

    // Add drag-over class to element under cursor
    if (elementUnderCursor && elementUnderCursor.classList.contains('drag-drop-zone')) {
      elementUnderCursor.classList.add('drag-over');
    }
  }

  /**
   * Find drop target at mouse position
   * @param {MouseEvent} e - Mouse event
   * @returns {HTMLElement|null} Drop target element
   */
  findDropTarget(e) {
    const elementUnderCursor = document.elementFromPoint(e.clientX, e.clientY);

    if (elementUnderCursor && elementUnderCursor.classList.contains('drag-drop-zone')) {
      const dropInfo = this.dropZones.get(elementUnderCursor);
      if (dropInfo) {
        return dropInfo.target;
      }
    }

    return null;
  }

  /**
   * Perform the drop operation
   * @param {HTMLElement} dropTarget - Target element
   */
  performDrop(dropTarget) {
    const dropInfo = this.findDropInfo(dropTarget);
    if (!dropInfo) return;

    const { position, target } = dropInfo;
    const draggedElement = this.draggedElement;

    if (position === 'before') {
      target.parentNode.insertBefore(draggedElement, target);
    } else {
      target.parentNode.insertBefore(draggedElement, target.nextSibling);
    }

    // Add reorder animation
    draggedElement.classList.add('reorder-animation');
    setTimeout(() => {
      draggedElement.classList.remove('reorder-animation');
    }, 300);

    // Call onReorder callback if provided
    if (draggedElement._dragOptions && draggedElement._dragOptions.onReorder) {
      draggedElement._dragOptions.onReorder(draggedElement, dropTarget);
    }
  }

  /**
   * Find drop info for a target element
   * @param {HTMLElement} target - Target element
   * @returns {Object|null} Drop information
   */
  findDropInfo(target) {
    for (const [dropZone, info] of this.dropZones) {
      if (info.target === target) {
        return info;
      }
    }
    return null;
  }

  /**
   * Show drag feedback
   * @param {MouseEvent} e - Mouse event
   */
  showDragFeedback(e) {
    if (!this.dragFeedback) return;

    this.dragFeedback.style.left = e.clientX + 2 + 'px';
    this.dragFeedback.style.top = e.clientY - 6 + 'px';
    this.dragFeedback.classList.add('show');
  }

  /**
   * Update drag feedback position
   * @param {MouseEvent} e - Mouse event
   */
  updateDragFeedback(e) {
    if (!this.dragFeedback) return;

    this.dragFeedback.style.left = e.clientX + 2 + 'px';
    this.dragFeedback.style.top = e.clientY - 6 + 'px';
  }

  /**
   * End drag operation
   */
  endDrag() {
    if (!this.draggedElement) return;

    // Remove dragging class
    this.draggedElement.classList.remove('dragging');

    // Hide drag feedback
    if (this.dragFeedback) {
      this.dragFeedback.classList.remove('show');
    }

    // Remove drop zones
    this.removeDropZones();

    // Reset state
    this.draggedElement = null;
    this.isDragging = false;

    // Restore body styles
    document.body.style.userSelect = '';
    document.body.style.cursor = '';
  }

  /**
   * Remove all drop zones
   */
  removeDropZones() {
    this.dropZones.forEach((info, dropZone) => {
      if (dropZone.parentNode) {
        dropZone.parentNode.removeChild(dropZone);
      }
    });
    this.dropZones.clear();
  }

  /**
   * Initialize drag and drop for a specific container
   * @param {string} containerSelector - Container selector
   * @param {string} itemSelector - Item selector
   * @param {Object} options - Configuration options
   */
  initializeContainer(containerSelector, itemSelector, options = {}) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    const items = container.querySelectorAll(itemSelector);
    items.forEach((item, index) => {
      this.makeDraggable(item, {
        ...options,
        containerSelector,
        dataKey: `${options.dataKey || 'item'}_${index}`,
      });
    });
  }

  /**
   * Refresh drag and drop for a container (useful after dynamic content changes)
   * @param {string} containerSelector - Container selector
   * @param {string} itemSelector - Item selector
   * @param {Object} options - Configuration options
   */
  refreshContainer(containerSelector, itemSelector, options = {}) {
    // Remove existing drag handles
    const container = document.querySelector(containerSelector);
    if (container) {
      const existingHandles = container.querySelectorAll('.drag-handle');
      existingHandles.forEach((handle) => handle.remove());
    }

    // Reinitialize
    this.initializeContainer(containerSelector, itemSelector, options);
  }

  /**
   * Destroy drag and drop functionality
   */
  destroy() {
    this.endDrag();
    if (this.dragFeedback && this.dragFeedback.parentNode) {
      this.dragFeedback.parentNode.removeChild(this.dragFeedback);
    }
    this.dropZones.clear();
  }
}

// Create global instance
export const dragAndDropManager = new DragAndDropManager();

/**
 * Utility function to make elements draggable
 * @param {string} containerSelector - Container selector
 * @param {string} itemSelector - Item selector
 * @param {Object} options - Configuration options
 */
export function initializeDragAndDrop(containerSelector, itemSelector, options = {}) {
  dragAndDropManager.initializeContainer(containerSelector, itemSelector, options);
}

/**
 * Utility function to refresh drag and drop
 * @param {string} containerSelector - Container selector
 * @param {string} itemSelector - Item selector
 * @param {Object} options - Configuration options
 */
export function refreshDragAndDrop(containerSelector, itemSelector, options = {}) {
  dragAndDropManager.refreshContainer(containerSelector, itemSelector, options);
}
