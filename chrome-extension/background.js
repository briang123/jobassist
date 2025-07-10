chrome.action.onClicked.addListener((tab) => {
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['Sortable.min.js', 'dev-inspector.js'],
  });
});
