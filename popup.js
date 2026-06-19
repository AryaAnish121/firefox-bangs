document.getElementById("openSettings").addEventListener("click", () => {
  if (typeof browser !== "undefined" && browser.runtime && browser.runtime.openOptionsPage) {
    browser.runtime.openOptionsPage();
  } else if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.openOptionsPage) {
    chrome.runtime.openOptionsPage();
  } else {
    // Fallback if openOptionsPage is not available
    window.open(browser.runtime.getURL("options.html"));
  }
});
