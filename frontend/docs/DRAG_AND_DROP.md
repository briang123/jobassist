# Drag and Drop Reordering Feature

## Overview

The Job Application Assistant includes drag and drop functionality for reordering items across multiple sections. This feature makes it much easier to organize your content by simply dragging items to their desired positions.

## Supported Sections

The following sections support drag and drop reordering:

### 1. Work Experience

- **Location**: Experience tab
- **How to use**: Click and drag the grip handle (⋮⋮) next to each experience entry
- **Visual feedback**: Items show a blue border when hovering and rotate slightly when dragging
- **Drop zones**: Blue dashed areas appear between items when dragging

### 2. Education

- **Location**: Education tab
- **How to use**: Click and drag the grip handle (⋮⋮) next to each education entry
- **Features**: Same visual feedback as experience entries
- **Note**: Education entries are typically ordered by graduation date (most recent first)

### 3. Skills Categories

- **Location**: Skills tab
- **How to use**: Click and drag the grip handle (⋮⋮) next to each skill category
- **Purpose**: Reorder skill categories to emphasize the most relevant skills first

### 4. Custom Fields

- **Location**: Custom Fields tab
- **How to use**: Click and drag the grip handle (⋮⋮) next to each custom field
- **Use case**: Organize custom fields by importance or frequency of use

### 5. Cover Letters

- **Location**: Cover Letters tab
- **How to use**: Click and drag the grip handle (⋮⋮) next to each cover letter
- **Purpose**: Organize cover letters by job type or company

### 6. Cover Letter Templates

- **Location**: Cover Letters tab (Templates section)
- **How to use**: Click and drag the grip handle (⋮⋮) next to each template
- **Purpose**: Keep most-used templates at the top

## How to Use

### Basic Drag and Drop

1. **Hover** over an item to see the grip handle (⋮⋮) appear
2. **Click and hold** the grip handle to start dragging
3. **Drag** the item to the desired position
4. **Drop** the item in the blue drop zone between other items
5. **Release** to complete the reorder

### Visual Feedback

- **Hover**: Items get a subtle blue border and lift effect
- **Dragging**: Item becomes semi-transparent and rotates slightly
- **Drop zones**: Blue dashed areas show where you can drop items
- **Success**: Brief animation confirms the reorder was successful

### Keyboard Support

- **Escape key**: Cancel the current drag operation
- **Tab navigation**: Drag handles are keyboard accessible
- **Focus indicators**: Clear visual feedback for keyboard users

## Tips for Effective Organization

- **Work Experience**: Put most recent and relevant experience first
- **Education**: List highest degree first, order by graduation date
- **Skills**: Put most relevant skills for the target role first
- **Custom Fields**: Order by frequency of use or importance
- **Cover Letters/Templates**: Organize by job type or industry

## Technical Details

### Browser Compatibility

- **Supported**: Chrome, Firefox, Safari, Edge (modern versions)
- **Not supported**: Internet Explorer
- **Mobile**: Touch drag and drop supported on mobile devices

### Performance

- Smooth animations and transitions
- Minimal impact on page performance
- Automatic data saving after reordering

### Accessibility

- Keyboard navigation support
- Screen reader compatible
- High contrast mode support
- Focus indicators for keyboard users

## Troubleshooting

### Common Issues

- **Drag Handle Not Visible:**

  - Hover over the item to reveal the grip handle
  - Ensure JavaScript is enabled
  - Check for browser console errors

- **Can't Drop Items:**

  - Look for blue drop zones between items
  - Ensure you're dragging the grip handle, not the content
  - Try refreshing the page if issues persist

- **Data Not Saving:**

  - Reordering automatically saves data
  - Check browser console for errors
  - Ensure localStorage is available
  - If using context sharing, ensure context is updated after reordering (see [ai-context.md](ai-context.md))

- **Mobile Issues:**

  - Use touch gestures on mobile devices
  - Tap and hold to start dragging
  - Drag to desired position and release

- **Encryption/Context Interactions:**

  - If drag-and-drop changes are not reflected in AI context, ensure you have updated your context selection (see [ai-context.md](ai-context.md))
  - For encryption-related issues, see [../ENCRYPTION_TEST_README.md](../ENCRYPTION_TEST_README.md)

- **Other UI issues:**
  - Try a different browser or disable privacy extensions

## Advanced Features

- **Multi-Item Selection (Future):** Planned feature for selecting multiple items and bulk reordering
- **Custom Ordering Rules:** Automatic ordering based on dates, smart suggestions, custom sorting preferences
- **Export Order Preservation:** Reorder is preserved in exports and consistent across profiles

## Support

If you encounter issues with the drag and drop functionality:

1. **Check browser console** for error messages
2. **Try refreshing the page** to reset the drag and drop system
3. **Use arrow buttons** as an alternative to drag and drop
4. **Report issues** with specific browser and version information

For context and encryption troubleshooting, see [ai-context.md](ai-context.md) and [../ENCRYPTION_TEST_README.md](../ENCRYPTION_TEST_README.md).

The drag and drop feature is designed to be intuitive and user-friendly while maintaining all existing functionality. The traditional up/down arrow buttons remain available as an alternative method for reordering items.
