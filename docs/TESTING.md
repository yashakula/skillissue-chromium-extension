# Testing Guide

## Setup Instructions

### 1. Build and Load Extension

**Prerequisites:**
- Node.js 16+ installed
- Chrome browser (or any Chromium-based browser)

**Build Steps:**
```bash
# Clone or navigate to the project directory
cd skillissue-extension

# Install dependencies
npm install

# Build the extension
npm run build
```

**Load Extension in Chrome:**
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right corner)
3. Click "Load unpacked" button
4. Select the `dist` folder from the project directory
5. Verify the SkillIssue icon appears in the browser toolbar

**Troubleshooting Build Issues:**
- If build fails, ensure Node.js version is 16+
- Delete `node_modules` and `dist` folders, then run `npm install` and `npm run build`
- Check that all TypeScript files compile without errors: `npm run type-check`

## Manual Testing Steps

### 2. Test LeetCode Integration

1. Go to https://leetcode.com/problems/two-sum/
2. Wait for page to fully load
3. Click the SkillIssue extension icon
4. Click "Extract Problem & Code"
5. Verify:
   - Problem title is extracted correctly
   - Problem description appears (truncated)
   - Platform shows "LeetCode"
   - Difficulty is displayed

### 3. Test Code Extraction

1. On the same LeetCode problem page
2. Write some code in the editor (any language)
3. Click "Extract Problem & Code" again
4. Verify:
   - Code appears in the popup
   - Language is detected correctly
   - Code is properly formatted

### 4. Test HackerRank Integration

1. Go to https://www.hackerrank.com/challenges/simple-array-sum/problem
2. Repeat extraction process
3. Verify problem and code extraction works

### 5. Test History Functionality

1. Extract data from multiple problems
2. Verify history list shows recent extractions
3. Click on history items to view previous data
4. Test "Clear History" button

### 6. Test Error Handling

1. Try using extension on unsupported sites
2. Verify appropriate error messages appear
3. Test with pages that haven't fully loaded

## Expected Behaviors

### Successful Extraction
- Problem title, description, difficulty extracted
- Code from editor captured with language detection
- Data stored in history
- Clean display in popup

### Error Cases
- Unsupported platforms show "No problem or code detected"
- Network issues show appropriate error messages
- Malformed pages gracefully handle missing elements

## Common Issues

### Content Script Not Loading
- Check console for errors
- Verify manifest permissions
- Ensure page matches content script patterns

### Code Not Detected
- Try different editors (Monaco vs CodeMirror)
- Check if page has fully loaded
- Verify selectors match current page structure

### Popup Not Opening
- Check for JavaScript errors in popup
- Verify popup.html loads correctly
- Check extension permissions

## Browser Compatibility

Test on:
- Chrome (primary)
- Edge (Chromium-based)
- Brave
- Opera

## Performance Testing

- Test on slow connections
- Verify extension doesn't slow down page loading
- Check memory usage with multiple extractions