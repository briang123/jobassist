# Troubleshooting Guide

This guide provides solutions for common issues encountered with the Job Application Assistant project, including the web application, backend API, and Chrome Extension.

## 📋 Table of Contents

- [Web Application Issues](#web-application-issues)
- [Backend API Issues](#backend-api-issues)
- [Chrome Extension Issues](#chrome-extension-issues)
- [Data Management Issues](#data-management-issues)
- [Performance Issues](#performance-issues)
- [Browser Compatibility](#browser-compatibility)
- [Development Issues](#development-issues)

## 🌐 Web Application Issues

### Application Won't Load

#### Symptoms

- Blank page or "Page not found" error
- JavaScript errors in browser console
- Application doesn't respond to clicks

#### Solutions

**1. Check Server Status**

```bash
# Verify server is running
curl http://localhost:5000/api/health

# Expected response:
{
  "status": "healthy",
  "message": "Job Auto-Filler API is running",
  "version": "1.0.0"
}
```

**2. Check Browser Console**

- Open Developer Tools (F12)
- Look for JavaScript errors in Console tab
- Check Network tab for failed requests

**3. Clear Browser Cache**

```bash
# Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)
# Or clear browser cache completely
```

**4. Verify File Structure**

```bash
# Check if all required files exist
ls -la frontend/
ls -la backend/
```

### Profile Management Issues

#### Symptoms

- Can't create new profiles
- Profile switching doesn't work
- Profile data not saving

#### Solutions

**1. Check Local Storage**

```javascript
// Open browser console and run:
console.log('Profiles:', JSON.parse(localStorage.getItem('jobAppData')));
```

**2. Verify Data Structure**

```javascript
// Check if data is properly formatted
const data = JSON.parse(localStorage.getItem('jobAppData'));
console.log('Data structure:', data);
```

**3. Reset Local Storage**

```javascript
// Clear all data (use with caution)
localStorage.clear();
location.reload();
```

### Form Data Not Saving

#### Symptoms

- Form fields don't persist between sessions
- Data disappears after page refresh
- Auto-save not working

#### Solutions

**1. Check Auto-Save Functionality**

```javascript
// Verify auto-save is working
document.addEventListener('input', function (e) {
  console.log('Input event:', e.target.name, e.target.value);
});
```

**2. Check Local Storage Permissions**

```javascript
// Test localStorage access
try {
  localStorage.setItem('test', 'value');
  console.log('localStorage working');
} catch (e) {
  console.error('localStorage error:', e);
}
```

**3. Verify Data Collection**

```javascript
// Check if data is being collected
console.log('Current profile data:', window.app?.currentProfile);
```

### Resume Import Issues

#### Symptoms

- File upload fails
- No data extracted from resume
- Wrong data extracted

#### Solutions

**1. Check File Format**

- Supported formats: PDF, DOCX, DOC
- Maximum file size: 16MB
- Ensure file is not corrupted

**2. Check File Content**

```bash
# Test file upload via API
curl -X POST http://localhost:5000/api/upload-data \
  -F "file=@your-resume.pdf"
```

**3. Verify Resume Structure**

- Ensure resume has clear sections (Experience, Education, Skills)
- Check for proper formatting and text extraction
- Try with a simpler resume format

### Export Issues

#### Symptoms

- Export buttons don't work
- Generated files are empty
- Wrong format exported

#### Solutions

**1. Check Export Data**

```javascript
// Verify data before export
console.log('Export data:', window.app?.collectData());
```

**2. Check Browser Downloads**

- Ensure downloads are not blocked
- Check browser download settings
- Look for download notifications

**3. Test API Export**

```bash
# Test PDF export
curl -X POST http://localhost:5000/api/export/pdf \
  -H "Content-Type: application/json" \
  -d @test-data.json \
  --output test-resume.pdf
```

## 🔧 Backend API Issues

### Server Won't Start

#### Symptoms

- "Address already in use" error
- Python import errors
- Permission denied errors

#### Solutions

**1. Check Port Availability**

```bash
# Check if port 5000 is in use
lsof -i :5000
# or
netstat -tulpn | grep :5000

# Kill process if needed
kill -9 <PID>
```

**2. Check Python Environment**

```bash
# Verify Python version
python --version  # Should be 3.11+

# Check virtual environment
which python
# Should point to your venv

# Install dependencies
pip install -r backend/requirements.txt
```

**3. Check File Permissions**

```bash
# Ensure proper permissions
chmod 755 backend/
chmod 644 backend/*.py
```

### File Upload Failures

#### Symptoms

- "No file provided" error
- "Invalid file type" error
- File processing fails

#### Solutions

**1. Check File Size**

```bash
# Check file size (should be < 16MB)
ls -lh your-resume.pdf
```

**2. Verify File Type**

```bash
# Check file MIME type
file your-resume.pdf
```

**3. Test API Endpoint**

```bash
# Test upload endpoint
curl -X POST http://localhost:5000/api/upload-data \
  -F "file=@test-resume.pdf" \
  -v
```

### PDF Processing Issues

#### Symptoms

- PDF text extraction fails
- Missing content in extracted data
- Processing timeout

#### Solutions

**1. Check PDF Dependencies**

```bash
# Verify pdfplumber installation
python -c "import pdfplumber; print('pdfplumber OK')"

# Verify PyPDF2 installation
python -c "import PyPDF2; print('PyPDF2 OK')"
```

**2. Test PDF Processing**

```python
# Test PDF processing manually
import pdfplumber

with pdfplumber.open('test-resume.pdf') as pdf:
    text = ''
    for page in pdf.pages:
        text += page.extract_text() + '\n'
    print(text[:500])  # First 500 characters
```

**3. Check PDF Format**

- Ensure PDF is text-based, not image-based
- Try converting PDF to text format
- Check if PDF is password-protected

## 🔌 Chrome Extension Issues

### Extension Not Loading

#### Symptoms

- Extension icon doesn't appear
- Clicking icon does nothing
- "Extension not found" error

#### Solutions

**1. Check Installation**

```bash
# Navigate to chrome://extensions/
# Enable Developer mode
# Click "Load unpacked"
# Select chrome-extension folder
```

**2. Check Manifest File**

```json
// Verify manifest.json is valid
{
  "manifest_version": 3,
  "name": "Job Application Assistant",
  "version": "1.0.0"
}
```

**3. Check Console Errors**

- Open Developer Tools on any page
- Look for extension-related errors
- Check if scripts are loading

### Inspector Panel Not Appearing

#### Symptoms

- Extension icon clicked but no panel
- Panel appears but is empty
- Panel appears but doesn't work

#### Solutions

**1. Check Script Injection**

```javascript
// In browser console, check if scripts loaded
console.log('Dev Inspector loaded:', typeof window.devInspector);
```

**2. Check Permissions**

```json
// Verify manifest.json permissions
{
  "permissions": ["scripting", "activeTab", "storage"],
  "host_permissions": ["<all_urls>"]
}
```

**3. Check Target Website**

- Ensure you're on a job application site
- Try on a different website
- Check if site blocks script injection

### Element Detection Issues

#### Symptoms

- No elements detected on page
- Wrong elements highlighted
- Elements detected but not mapped

#### Solutions

**1. Check Page Structure**

```javascript
// Verify form elements exist
console.log('Input elements:', document.querySelectorAll('input, select, textarea'));
console.log('Label elements:', document.querySelectorAll('label'));
```

**2. Check Element Selectors**

```javascript
// Test selector generation
const element = document.querySelector('input[name="email"]');
console.log('Element found:', element);
```

**3. Refresh and Retry**

- Refresh the page
- Close and reopen the extension
- Try on a different form

## 💾 Data Management Issues

### Data Loss

#### Symptoms

- Profile data disappeared
- Custom fields missing
- Cover letters lost

#### Solutions

**1. Check Local Storage**

```javascript
// Check all stored data
console.log('All localStorage:', Object.keys(localStorage));
console.log('Job app data:', localStorage.getItem('jobAppData'));
```

**2. Check Migration Status**

```javascript
// Verify data migration
const data = JSON.parse(localStorage.getItem('jobAppData') || '{}');
console.log('Migrated data:', data);
```

**3. Restore from Backup**

```javascript
// If you have exported data, import it
// Use the Import/Export functionality
```

### Data Corruption

#### Symptoms

- Invalid JSON errors
- Missing data sections
- Duplicate entries

#### Solutions

**1. Validate JSON Structure**

```javascript
// Check if data is valid JSON
try {
  const data = JSON.parse(localStorage.getItem('jobAppData'));
  console.log('Valid JSON:', data);
} catch (e) {
  console.error('Invalid JSON:', e);
}
```

**2. Reset Corrupted Data**

```javascript
// Clear corrupted data
localStorage.removeItem('jobAppData');
location.reload();
```

**3. Rebuild Data Structure**

```javascript
// Create fresh data structure
const freshData = {
  profiles: {},
  government: {},
  unemployment: {},
  custom: {},
  coverLetters: {},
  coverLetterTemplates: {},
};
localStorage.setItem('jobAppData', JSON.stringify(freshData));
```

### Import/Export Issues

#### Symptoms

- Export creates empty files
- Import doesn't work
- Wrong data imported

#### Solutions

**1. Check Export Data**

```javascript
// Verify export data before downloading
const exportData = window.app?.collectData();
console.log('Export data:', exportData);
```

**2. Check File Format**

```javascript
// Verify JSON format
const jsonString = JSON.stringify(exportData, null, 2);
console.log('JSON string:', jsonString);
```

**3. Test Import**

```javascript
// Test import with sample data
const sampleData = { profiles: {}, government: {} };
// Use the import functionality in the app
```

## ⚡ Performance Issues

### Slow Loading

#### Symptoms

- Page takes long to load
- UI elements slow to respond
- Memory usage high

#### Solutions

**1. Check Browser Performance**

```javascript
// Monitor memory usage
console.log('Memory usage:', performance.memory);
```

**2. Optimize Data Storage**

```javascript
// Check localStorage size
const data = localStorage.getItem('jobAppData');
console.log('Data size:', data?.length || 0, 'characters');
```

**3. Clear Unused Data**

```javascript
// Remove old data
localStorage.removeItem('jobAutoFillerProfiles'); // Old format
localStorage.removeItem('jobAutoFillerData'); // Old format
```

### Memory Leaks

#### Symptoms

- Browser becomes slow over time
- High memory usage
- Crashes after extended use

#### Solutions

**1. Monitor Memory Usage**

```javascript
// Set up memory monitoring
setInterval(() => {
  console.log('Memory:', performance.memory);
}, 5000);
```

**2. Clean Up Event Listeners**

```javascript
// Ensure proper cleanup
window.addEventListener('beforeunload', () => {
  // Clean up any resources
});
```

**3. Restart Browser**

- Close and reopen browser
- Clear browser cache
- Restart browser completely

## 🌐 Browser Compatibility

### Chrome Issues

#### Symptoms

- Extension doesn't work
- Console errors
- Features missing

#### Solutions

**1. Update Chrome**

- Ensure Chrome is latest version
- Update to Chrome 90+
- Clear browser cache

**2. Check Extensions**

- Disable other extensions temporarily
- Check for conflicts
- Try incognito mode

### Firefox Issues

#### Symptoms

- App doesn't load properly
- JavaScript errors
- Missing features

#### Solutions

**1. Check Firefox Version**

- Update to Firefox 88+
- Enable JavaScript
- Clear cache and cookies

**2. Check Security Settings**

- Allow local storage
- Allow script execution
- Check content blocking

### Safari Issues

#### Symptoms

- Layout problems
- JavaScript not working
- Missing functionality

#### Solutions

**1. Update Safari**

- Update to Safari 14+
- Enable JavaScript
- Clear website data

**2. Check Privacy Settings**

- Allow local storage
- Disable content blockers
- Check cross-site tracking

## 🔧 Development Issues

### Build Problems

#### Symptoms

- npm install fails
- Python dependencies missing
- Build errors

#### Solutions

**1. Check Node.js Version**

```bash
node --version  # Should be 16+
npm --version   # Should be 8+
```

**2. Check Python Version**

```bash
python --version  # Should be 3.11+
pip --version
```

**3. Clear Dependencies**

```bash
# Clear npm cache
npm cache clean --force

# Clear pip cache
pip cache purge

# Reinstall dependencies
npm install
pip install -r backend/requirements.txt
```

### Testing Issues

#### Symptoms

- Tests fail
- Coverage low
- False positives

#### Solutions

**1. Check Test Environment**

```bash
# Run tests
npm test
python -m pytest

# Check coverage
npm run test:coverage
```

**2. Update Test Dependencies**

```bash
# Update testing packages
npm update --save-dev
pip install --upgrade pytest
```

### Debug Issues

#### Symptoms

- Can't debug effectively
- Breakpoints not working
- Console not helpful

#### Solutions

**1. Enable Debug Mode**

```javascript
// Add debug logging
console.log('Debug info:', data);
console.trace('Function call stack');
```

**2. Use Browser DevTools**

- Set breakpoints in Sources tab
- Monitor Network requests
- Check Application storage

**3. Add Error Handling**

```javascript
// Wrap in try-catch
try {
  // Your code
} catch (error) {
  console.error('Error:', error);
  // Handle error gracefully
}
```

## 📞 Getting Help

### Before Asking for Help

1. **Check this troubleshooting guide**
2. **Search existing issues** in the repository
3. **Try the solutions above**
4. **Gather information** about your issue

### Information to Include

When reporting an issue, include:

- **Browser and version**
- **Operating system**
- **Error messages** (screenshots or text)
- **Steps to reproduce**
- **Expected vs actual behavior**
- **Console logs** (if applicable)

### Where to Get Help

- **GitHub Issues**: For bug reports and feature requests
- **Documentation**: Check the main README and other docs
- **Community**: Check for community discussions
- **Development**: For developers, check CONTRIBUTORS.md

### Common Debug Commands

```bash
# Check server status
curl http://localhost:5000/api/health

# Check file structure
ls -la

# Check dependencies
npm list
pip list

# Check logs
tail -f logs/app.log
```

---

This troubleshooting guide should help resolve most common issues. If you're still experiencing problems, please check the main documentation or create an issue in the repository.
