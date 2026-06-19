// Default configuration
const DEFAULT_SETTINGS = {
  geminiUrl: "https://gemini.google.com/u/1",
  autoSubmit: true,
  customBangs: [
    { trigger: "!gpt", url: "https://chatgpt.com/?prompt={prompt}" },
    { trigger: "!claude", url: "https://claude.ai/?prompt={prompt}" },
    { trigger: "!yt", url: "https://www.youtube.com/results?search_query={prompt}" },
    { trigger: "!gh", url: "https://github.com/search?q={prompt}" },
    { trigger: "!w", url: "https://en.wikipedia.org/wiki/Special:Search?search={prompt}" }
  ]
};

// Search engine definitions
const SEARCH_ENGINES = [
  { host: /google\.[a-z\.]+$/, param: "q" },
  { host: /duckduckgo\.com$/, param: "q" },
  { host: /bing\.com$/, param: "q" },
  { host: /search\.yahoo\.com$/, param: "p" },
  { host: /ecosia\.org$/, param: "q" },
  { host: /search\.brave\.com$/, param: "q" },
  { host: /startpage\.com$/, param: "query" },
  { host: /baidu\.com$/, param: "wd" },
  { host: /yandex\.[a-z\.]+$/, param: "text" }
];

// Helper to extract search query from URL
function getSearchQuery(urlStr) {
  try {
    const url = new URL(urlStr);
    for (const engine of SEARCH_ENGINES) {
      if (engine.host.test(url.hostname)) {
        const query = url.searchParams.get(engine.param);
        if (query) return query.trim();
      }
    }
  } catch (e) {
    // Ignore invalid URLs
  }
  return null;
}

// Main tab update listener
browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // We only care if the URL is updated
  if (!changeInfo.url) return;

  const query = getSearchQuery(changeInfo.url);
  if (!query) return;

  // Retrieve current settings from storage
  const settings = await browser.storage.local.get(DEFAULT_SETTINGS);

  const queryLower = query.toLowerCase();
  
  // 1. Check primary !gem bang
  if (queryLower === "!gem" || queryLower.startsWith("!gem ")) {
    const promptText = query.substring(4).trim(); // Remove "!gem" and space
    let targetUrl = settings.geminiUrl;
    
    // Construct redirect URL
    if (promptText) {
      const separator = targetUrl.includes("?") ? "&" : "?";
      targetUrl = `${targetUrl}${separator}prompt=${encodeURIComponent(promptText)}`;
      if (settings.autoSubmit) {
        targetUrl += "&autoSubmit=true";
      }
    }
    
    browser.tabs.update(tabId, { url: targetUrl });
    return;
  }

  // 2. Check other custom bangs
  for (const bang of settings.customBangs) {
    const triggerLower = bang.trigger.toLowerCase();
    if (queryLower === triggerLower || queryLower.startsWith(triggerLower + " ")) {
      const promptText = query.substring(bang.trigger.length).trim();
      let targetUrl = bang.url;
      
      if (promptText) {
        targetUrl = targetUrl.replace("{prompt}", encodeURIComponent(promptText));
      } else {
        // If no prompt, just redirect to the base URL of the site (remove the prompt param)
        targetUrl = targetUrl.replace(/[\?&]prompt=\{prompt\}/g, "")
                             .replace(/[\?&]search_query=\{prompt\}/g, "")
                             .replace(/[\?&]q=\{prompt\}/g, "")
                             .replace(/\{prompt\}/g, "");
      }
      
      browser.tabs.update(tabId, { url: targetUrl });
      return;
    }
  }
});
