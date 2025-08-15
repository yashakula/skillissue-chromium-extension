// Background service worker for SkillIssue extension

chrome.runtime.onInstalled.addListener(() => {
  console.log('SkillIssue extension installed');
});

// Handle extension icon click - open side panel
chrome.action.onClicked.addListener(async (tab) => {
  if (tab.id) {
    await chrome.sidePanel.open({ tabId: tab.id });
  }
});

// Listen for messages from content scripts or side panel
chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  console.log('Background received message:', request);

  // Handle any background processing here if needed
  if (request.action === 'backgroundTask') {
    // Future: Handle AI API calls here
    sendResponse({ success: true });
  }

  return true; // Keep message channel open for async responses
});
