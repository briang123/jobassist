// Autocomplete functionality for the app

interface CoverLetterManager {
  coverLetters: Record<
    string,
    {
      content: string;
      lastModified: string;
    }
  >;
  saveToLocalStorage: () => void;
  getPlaceholderValues: () => Record<string, string>;
  getCurrentIsoTimestamp: () => string;
  getAvailablePlaceholders: () => string[];
}

export class PlaceholderAutocomplete {
  private coverLetterManager: CoverLetterManager;

  constructor(coverLetterManager: CoverLetterManager) {
    this.coverLetterManager = coverLetterManager;
  }

  showPlaceholderAutocomplete(
    templateId: string,
    partialPlaceholder: string,
    textarea: HTMLTextAreaElement,
    cursorPos: number,
  ): void {
    const autocompleteDiv = document.getElementById(`autocomplete-${templateId}`) as HTMLDivElement;
    const allPlaceholders = this.coverLetterManager.getAvailablePlaceholders();
    const placeholderValues = this.coverLetterManager.getPlaceholderValues();

    // Filter placeholders that match the partial input
    const matchingPlaceholders = allPlaceholders.filter((placeholder) =>
      placeholder.toLowerCase().includes(partialPlaceholder.toLowerCase()),
    );

    if (matchingPlaceholders.length === 0) {
      this.hidePlaceholderAutocomplete(templateId);
      return;
    }

    // Build autocomplete dropdown
    autocompleteDiv.innerHTML = '';
    matchingPlaceholders.forEach((placeholder, index) => {
      const item = document.createElement('div');
      item.className = `autocomplete-item p-2 ${index === 0 ? 'selected' : ''}`;
      item.style.cursor = 'pointer';

      // Get the value for this placeholder
      const value = placeholderValues[placeholder] || '(no data)';
      const displayValue = value.length > 30 ? value.substring(0, 30) + '...' : value;

      // Create the display content with placeholder and preview
      item.innerHTML = `
        <div class="placeholder-name">${placeholder}</div>
        <div class="placeholder-preview text-muted small">${displayValue}</div>
      `;

      // Check if this is a cover letter autocomplete (templateId starts with 'coverletter-')
      if (templateId.startsWith('coverletter-')) {
        const letterId = templateId.replace('coverletter-', '');
        item.onclick = () =>
          this.selectPlaceholder(templateId, placeholder, textarea, true, letterId);
      } else {
        item.onclick = () => this.selectPlaceholder(templateId, placeholder, textarea);
      }
      item.onmouseenter = () => this.selectAutocompleteItem(templateId, index);
      autocompleteDiv.appendChild(item);
    });

    // Position the autocomplete dropdown at the cursor position
    this.positionAutocompleteAtCursor(autocompleteDiv, textarea, cursorPos);
    autocompleteDiv.style.display = 'block';
  }

  positionAutocompleteAtCursor(
    autocompleteDiv: HTMLDivElement,
    textarea: HTMLTextAreaElement,
    cursorPos: number,
  ): void {
    // Get the textarea's computed styles
    const textareaStyles = getComputedStyle(textarea);
    const lineHeight =
      parseInt(textareaStyles.lineHeight) || parseInt(textareaStyles.fontSize) * 1.2;

    // Get the text before the cursor
    const textBeforeCursor = textarea.value.substring(0, cursorPos);
    const lines = textBeforeCursor.split('\n');
    const currentLine = lines[lines.length - 1] || '';
    const currentLineNumber = lines.length - 1;

    // Calculate the position relative to the textarea
    const textareaRect = textarea.getBoundingClientRect();

    // Calculate horizontal position (approximate)
    const charWidth = this.getCharacterWidth(textarea);
    const horizontalOffset = currentLine.length * charWidth;

    // Calculate vertical position
    const verticalOffset = currentLineNumber * lineHeight;

    // Position the autocomplete dropdown
    let left = textareaRect.left + horizontalOffset;
    let top = textareaRect.top + verticalOffset + lineHeight;

    // Ensure the dropdown doesn't go off-screen
    const dropdownWidth = 300;
    const dropdownHeight = Math.min(200, autocompleteDiv.scrollHeight);
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    // Adjust horizontal position if it would go off-screen
    if (left + dropdownWidth > windowWidth) {
      left = windowWidth - dropdownWidth - 10;
    }

    // Adjust vertical position if it would go off-screen
    if (top + dropdownHeight > windowHeight) {
      top = top - dropdownHeight - lineHeight;
    }

    // Set the position
    autocompleteDiv.style.position = 'fixed';
    autocompleteDiv.style.left = left + 'px';
    autocompleteDiv.style.top = top + 'px';
    autocompleteDiv.style.width = dropdownWidth + 'px';
    autocompleteDiv.style.maxHeight = '200px';
    autocompleteDiv.style.overflowY = 'auto';
    autocompleteDiv.style.zIndex = '1000';
    autocompleteDiv.style.backgroundColor = 'white';
    autocompleteDiv.style.border = '1px solid #ccc';
    autocompleteDiv.style.borderRadius = '4px';
    autocompleteDiv.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';

    // Add some padding for better visual appearance
    autocompleteDiv.style.padding = '4px 0';
  }

  getCharacterWidth(textarea: HTMLTextAreaElement): number {
    // Create a temporary span to measure character width
    const tempSpan = document.createElement('span');
    tempSpan.style.position = 'absolute';
    tempSpan.style.visibility = 'hidden';
    tempSpan.style.fontFamily = getComputedStyle(textarea).fontFamily;
    tempSpan.style.fontSize = getComputedStyle(textarea).fontSize;
    tempSpan.style.whiteSpace = 'pre';

    document.body.appendChild(tempSpan);

    // Measure the width of a single character
    tempSpan.textContent = 'a';
    const singleCharWidth = tempSpan.offsetWidth;

    // Clean up
    document.body.removeChild(tempSpan);

    return singleCharWidth;
  }

  hidePlaceholderAutocomplete(templateId: string): void {
    const autocompleteDiv = document.getElementById(
      `autocomplete-${templateId}`,
    ) as HTMLDivElement | null;
    if (autocompleteDiv) {
      autocompleteDiv.style.display = 'none';
    }
  }

  selectPlaceholder(
    templateId: string,
    placeholder: string,
    textarea: HTMLTextAreaElement,
    autoReplace: boolean = false,
    letterId: string | null = null,
  ): void {
    const cursorPos = textarea.selectionStart;
    const text = textarea.value;
    const beforeCursor = text.substring(0, cursorPos);
    const afterCursor = text.substring(cursorPos);

    // Find the start of the current placeholder
    const placeholderStart = beforeCursor.lastIndexOf('[');
    let insertAtCursor = false;
    if (placeholderStart === -1) {
      // No [ found, just insert at cursor
      insertAtCursor = true;
    } else {
      // Check if the cursor is immediately after [ or not inside a partial placeholder
      const between = beforeCursor.substring(placeholderStart + 1);
      // If the cursor is immediately after a single [, treat as partial placeholder
      if (between === '') {
        insertAtCursor = false; // Replace the single [
      } else if (!/^[a-zA-Z0-9_.]*$/.test(between)) {
        insertAtCursor = true;
      }
    }

    let newText: string, newCursorPos: number;
    if (insertAtCursor) {
      // Insert the placeholder at the cursor
      newText = beforeCursor + placeholder + afterCursor;
      newCursorPos = beforeCursor.length + placeholder.length;
    } else {
      // Replace the partial placeholder (from last '[' up to cursor) with the full one (no extra [)
      newText = beforeCursor.substring(0, placeholderStart) + placeholder + afterCursor;
      newCursorPos = placeholderStart + placeholder.length;
    }
    textarea.value = newText;
    textarea.setSelectionRange(newCursorPos, newCursorPos);
    textarea.focus();

    this.hidePlaceholderAutocomplete(templateId);

    // For cover letter edit mode, always insert the placeholder and do not insert the value or update .content
    if (templateId.startsWith('coverletter-')) {
      // Do nothing else—placeholder is already inserted
      // Trigger input event so the latest content is saved immediately
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }

    // Check the current mode of the textarea
    const isShowingPlaceholders = textarea.dataset['showingPlaceholders'] === 'true';

    // Only auto-replace with value if in value mode (for templates, not cover letters)
    if (autoReplace && !isShowingPlaceholders) {
      const value = this.coverLetterManager.getPlaceholderValues()[placeholder] || '';
      textarea.value = beforeCursor.substring(0, placeholderStart) + value + afterCursor;
      textarea.setSelectionRange(placeholderStart + value.length, placeholderStart + value.length);
      textarea.focus();
    }

    // For templates, optionally update the template content in memory and save
    if (letterId && this.coverLetterManager.coverLetters[letterId]) {
      // Only update .content for non-cover letter cases (should not happen for templates, but keep for safety)
      this.coverLetterManager.coverLetters[letterId].content = textarea.value;
      this.coverLetterManager.coverLetters[letterId].lastModified =
        this.coverLetterManager.getCurrentIsoTimestamp();
      this.coverLetterManager.saveToLocalStorage();
    }
  }

  navigateAutocomplete(templateId: string, direction: number): void {
    const autocompleteDiv = document.getElementById(`autocomplete-${templateId}`) as HTMLDivElement;
    const items = autocompleteDiv.querySelectorAll('.autocomplete-item');
    const currentSelected = autocompleteDiv.querySelector(
      '.autocomplete-item.selected',
    ) as HTMLElement;
    let currentIndex = Array.from(items).indexOf(currentSelected);

    if (currentIndex === -1) currentIndex = 0;

    // Remove current selection
    if (currentSelected) {
      currentSelected.classList.remove('selected');
    }

    // Calculate new index
    let newIndex = currentIndex + direction;
    if (newIndex < 0) newIndex = items.length - 1;
    if (newIndex >= items.length) newIndex = 0;

    // Add selection to new item
    (items[newIndex] as HTMLElement).classList.add('selected');

    // Ensure the selected item is visible by scrolling to it
    this.scrollToSelectedItem(autocompleteDiv, items[newIndex] as HTMLElement);
  }

  selectAutocompleteItem(templateId: string, index: number): void {
    const autocompleteDiv = document.getElementById(`autocomplete-${templateId}`) as HTMLDivElement;
    const items = autocompleteDiv.querySelectorAll('.autocomplete-item');

    // Remove all selections
    items.forEach((item) => item.classList.remove('selected'));

    // Add selection to specified item
    if (items[index]) {
      (items[index] as HTMLElement).classList.add('selected');
      // Ensure the selected item is visible
      this.scrollToSelectedItem(autocompleteDiv, items[index] as HTMLElement);
    }
  }

  scrollToSelectedItem(autocompleteDiv: HTMLDivElement, selectedItem: HTMLElement): void {
    if (!selectedItem || !autocompleteDiv) return;

    const containerRect = autocompleteDiv.getBoundingClientRect();
    const itemRect = selectedItem.getBoundingClientRect();

    // Check if the item is above the visible area
    if (itemRect.top < containerRect.top) {
      autocompleteDiv.scrollTop -= containerRect.top - itemRect.top;
    }
    // Check if the item is below the visible area
    else if (itemRect.bottom > containerRect.bottom) {
      autocompleteDiv.scrollTop += itemRect.bottom - containerRect.bottom;
    }
  }

  handleInput(event: Event, templateId: string): void {
    const textarea = event.target as HTMLTextAreaElement;
    const cursorPos = textarea.selectionStart;
    const text = textarea.value;

    // Check if we're typing a placeholder (starting with [)
    const beforeCursor = text.substring(0, cursorPos);
    const match = beforeCursor.match(/\[([^\]]*)$/);

    if (match) {
      const partialPlaceholder = match[1];
      if (partialPlaceholder !== undefined) {
        this.showPlaceholderAutocomplete(templateId, partialPlaceholder, textarea, cursorPos);
      }
    } else {
      this.hidePlaceholderAutocomplete(templateId);
    }
  }

  handleKeydown(event: KeyboardEvent, templateId: string): void {
    const textarea = event.target as HTMLTextAreaElement;
    const autocompleteDiv = document.getElementById(
      `autocomplete-${templateId}`,
    ) as HTMLDivElement | null;

    // Prevent default for navigation keys if autocomplete is open
    if (
      (event.key === 'ArrowDown' || event.key === 'ArrowUp') &&
      autocompleteDiv &&
      autocompleteDiv.style.display !== 'none'
    ) {
      event.preventDefault();
      event.stopPropagation();
      // Navigation is handled in keyup
      return;
    }

    if (
      (event.key === 'Enter' || event.key === 'Tab' || event.key === ']') &&
      autocompleteDiv &&
      autocompleteDiv.style.display !== 'none'
    ) {
      event.preventDefault();
      event.stopPropagation();

      let selectedItem = autocompleteDiv.querySelector(
        '.autocomplete-item.selected',
      ) as HTMLElement;
      if (!selectedItem) {
        selectedItem = autocompleteDiv.querySelector('.autocomplete-item') as HTMLElement;
        if (selectedItem) selectedItem.classList.add('selected');
      }
      if (selectedItem) {
        const placeholderNameElement = selectedItem.querySelector(
          '.placeholder-name',
        ) as HTMLElement;
        const placeholderName = placeholderNameElement.textContent;
        if (placeholderName && templateId.startsWith('coverletter-')) {
          const letterId = templateId.replace('coverletter-', '');
          this.selectPlaceholder(templateId, placeholderName, textarea, true, letterId);
        } else if (placeholderName) {
          this.selectPlaceholder(templateId, placeholderName, textarea);
        }
      }
      return;
    }
  }

  handleKeyup(event: KeyboardEvent, templateId: string): void {
    const textarea = event.target as HTMLTextAreaElement;
    const autocompleteDiv = document.getElementById(
      `autocomplete-${templateId}`,
    ) as HTMLDivElement | null;

    // Only handle navigation keys here
    if (event.key === 'ArrowDown' && autocompleteDiv && autocompleteDiv.style.display !== 'none') {
      event.preventDefault();
      event.stopPropagation();
      this.navigateAutocomplete(templateId, 1);
      return;
    }

    if (event.key === 'ArrowUp' && autocompleteDiv && autocompleteDiv.style.display !== 'none') {
      event.preventDefault();
      event.stopPropagation();
      this.navigateAutocomplete(templateId, -1);
      return;
    }

    if (event.key === 'Escape') {
      this.hidePlaceholderAutocomplete(templateId);
      return;
    }
  }
}
