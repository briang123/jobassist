# Contributors

Thank you for your interest in contributing to the Job Application Assistant! This document provides guidelines and information for contributors.

## 🤝 How to Contribute

### Getting Started

1. **Fork the repository**

   ```bash
   git clone https://github.com/your-username/jobassist.git
   cd jobassist
   ```

2. **Create a feature branch**

   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Set up development environment**

   ```bash
   pip install -r backend/requirements.txt
   npm install
   ```

4. **Make your changes**

   - Follow the coding standards below
   - Add tests for new functionality
   - Update documentation as needed

5. **Test your changes**

   ```bash
   npm run dev
   # Test in browser at http://localhost:5000
   ```

6. **Commit your changes**

   ```bash
   git add .
   git commit -m "feat: add new feature description"
   ```

7. **Push and create a pull request**
   ```bash
   git push origin feature/your-feature-name
   ```

## 📋 Contribution Guidelines

### Code Standards

- **JavaScript**: Use ES6+ features, follow existing code style
- **Python**: Follow PEP 8 guidelines, use type hints where appropriate
- **HTML/CSS**: Use semantic HTML, follow Bootstrap conventions
- **Comments**: Add JSDoc comments for complex functions
- **Imports**: Sort alphabetically and remove unused imports

### Commit Message Format

Use conventional commit format:

```
type(scope): description

[optional body]

[optional footer]
```

**Types:**

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**

```
feat(profiles): add profile duplication functionality
fix(export): resolve PDF generation error
docs(readme): update installation instructions
```

### Pull Request Guidelines

1. **Title**: Clear, descriptive title
2. **Description**: Explain what the PR does and why
3. **Testing**: Describe how you tested the changes
4. **Screenshots**: Include screenshots for UI changes
5. **Breaking Changes**: Note any breaking changes

### Review Process

1. **Automated Checks**: Ensure all CI checks pass
2. **Code Review**: At least one maintainer must approve
3. **Testing**: Verify functionality works as expected
4. **Documentation**: Update docs if needed

## 🎯 Areas for Contribution

### High Priority

- **Bug Fixes**: Any issues reported in GitHub issues
- **Documentation**: Improving README, docs, or code comments
- **Testing**: Adding unit tests or integration tests
- **Accessibility**: Improving accessibility features

### Medium Priority

- **UI/UX Improvements**: Better user experience
- **Performance**: Optimizing load times or responsiveness
- **Mobile Support**: Enhancing mobile experience
- **Export Formats**: Adding new export options

### Low Priority

- **New Features**: Major feature additions
- **Chrome Extension**: Extension development (separate project)
- **Backend Enhancements**: Server-side improvements

## 🐛 Reporting Issues

### Before Reporting

1. Check existing issues for duplicates
2. Try to reproduce the issue
3. Check browser console for errors
4. Test in different browsers

### Issue Template

```
**Description**
Brief description of the issue

**Steps to Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected Behavior**
What should happen

**Actual Behavior**
What actually happens

**Environment**
- OS: [e.g. Windows 10]
- Browser: [e.g. Chrome 90]
- Version: [e.g. 1.0.0]

**Additional Context**
Any other relevant information
```

## 📚 Development Setup

### Prerequisites

- Python 3.11+
- Node.js 16+
- Modern web browser

### Local Development

```bash
# Clone repository
git clone https://github.com/your-username/jobassist.git
cd jobassist

# Install dependencies
pip install -r backend/requirements.txt
npm install

# Start development server
npm run dev
```

### Testing

- Test in multiple browsers (Chrome, Firefox, Safari, Edge)
- Test responsive design on mobile devices
- Verify all export formats work correctly
- Test resume import functionality

## 📖 Code of Conduct

### Our Standards

- **Respectful**: Be respectful and inclusive
- **Constructive**: Provide constructive feedback
- **Collaborative**: Work together to improve the project
- **Professional**: Maintain professional behavior

### Unacceptable Behavior

- Harassment or discrimination
- Trolling or insulting comments
- Publishing others' private information
- Any conduct inappropriate in a professional setting

### Enforcement

- Violations will be addressed by project maintainers
- Serious violations may result in removal from the project
- Contact maintainers for concerns about conduct

## 🏆 Recognition

### Contributors Hall of Fame

We recognize contributors in several ways:

- **Code Contributors**: Listed in GitHub contributors
- **Documentation**: Credit in README for major docs
- **Bug Reports**: Acknowledged in issue resolutions
- **Feature Ideas**: Credit in feature implementation

### How to Get Listed

- Make meaningful contributions
- Follow contribution guidelines
- Be respectful and collaborative
- Help others in the community

## 📞 Getting Help

### Questions?

- **GitHub Issues**: For bugs and feature requests
- **Discussions**: For questions and ideas
- **Documentation**: Check README and docs first

### Need Help Starting?

- Look for issues labeled "good first issue"
- Ask in discussions for guidance
- Review existing code for patterns
- Start with documentation improvements

## 🙏 Thank You

Thank you for contributing to the Job Application Assistant! Your contributions help make job applications easier for everyone.

---

**Happy contributing! 🎉**
