#!/usr/bin/env python3
"""
Script to remove all bookmarklet references from the JavaScript file
"""

import re

def clean_bookmarklets():
    # Read the JavaScript file
    with open('static/js/app.js', 'r') as f:
        content = f.read()
    
    # Remove large blocks of bookmarklet-related functions
    patterns_to_remove = [
        # Remove entire function blocks
        r'generateBookmarkletCode\(.*?\) \{.*?\n    \}',
        r'generatePersonalFillScript\(.*?\) \{.*?\n    \}',
        r'generateGovernmentFillScript\(.*?\) \{.*?\n    \}',
        r'generateGreenhouseFillScript\(.*?\) \{.*?\n    \}',
        r'generateCustomFillScript\(.*?\) \{.*?\n    \}',
        r'generateFormAnalyzerBookmarklet\(.*?\) \{.*?\n    \}',
        r'saveCustomBookmarkletsToStorage.*?\{.*?\n\};',
        r'loadCustomBookmarkletsFromStorage.*?\{.*?\n\};',
        r'renderSavedBookmarklets.*?\{.*?\n\};',
        r'regenerateCustomBookmarklets\(.*?\) \{.*?\n    \}',
        # Remove individual lines with bookmarklet references
        r'.*bookmarklet.*\n',
        r'.*Bookmarklet.*\n',
        r'.*customBookmarklets.*\n',
        r'.*javascript:.*\n',
    ]
    
    # Apply each pattern
    for pattern in patterns_to_remove:
        content = re.sub(pattern, '', content, flags=re.DOTALL | re.MULTILINE | re.IGNORECASE)
    
    # Clean up multiple empty lines
    content = re.sub(r'\n\s*\n\s*\n+', '\n\n', content)
    
    # Write back the cleaned content
    with open('static/js/app.js', 'w') as f:
        f.write(content)
    
    print("Cleaned bookmarklet references from JavaScript file")

if __name__ == "__main__":
    clean_bookmarklets()