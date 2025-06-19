chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;

  // Inject the dev-inspector.js into the current page
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['dev-inspector.js']
  });
});
