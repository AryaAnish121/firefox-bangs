// Default configuration (shared with background.js)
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

// Elements
const geminiAccountSelect = document.getElementById("geminiAccount");
const customUrlGroup = document.getElementById("customUrlGroup");
const customGeminiUrlInput = document.getElementById("customGeminiUrl");
const autoSubmitCheckbox = document.getElementById("autoSubmit");
const saveGeneralButton = document.getElementById("saveGeneral");
const saveStatusSpan = document.getElementById("saveStatus");
const bangsListBody = document.getElementById("bangsList");
const newTriggerInput = document.getElementById("newTrigger");
const newUrlInput = document.getElementById("newUrl");
const addBangButton = document.getElementById("addBang");

let currentSettings = { ...DEFAULT_SETTINGS };

// Load settings from storage
async function loadSettings() {
  try {
    if (typeof browser !== "undefined" && browser.storage && browser.storage.local) {
      currentSettings = await browser.storage.local.get(DEFAULT_SETTINGS);
    } else if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      currentSettings = await chrome.storage.local.get(DEFAULT_SETTINGS);
    }
  } catch (e) {
    console.warn("Storage API not available, using defaults.", e);
  }

  // Populate general settings
  const url = currentSettings.geminiUrl;
  if (url === "https://gemini.google.com" || 
      url === "https://gemini.google.com/u/1" || 
      url === "https://gemini.google.com/u/2") {
    geminiAccountSelect.value = url;
    customUrlGroup.classList.add("hidden");
  } else {
    geminiAccountSelect.value = "custom";
    customGeminiUrlInput.value = url;
    customUrlGroup.classList.remove("hidden");
  }

  autoSubmitCheckbox.checked = currentSettings.autoSubmit;

  // Render bangs table
  renderBangsTable();
}

// Show/hide custom URL input based on dropdown selection
geminiAccountSelect.addEventListener("change", () => {
  if (geminiAccountSelect.value === "custom") {
    customUrlGroup.classList.remove("hidden");
    customGeminiUrlInput.focus();
  } else {
    customUrlGroup.classList.add("hidden");
  }
});

// Save general settings
saveGeneralButton.addEventListener("click", async () => {
  let selectedUrl = geminiAccountSelect.value;
  if (selectedUrl === "custom") {
    selectedUrl = customGeminiUrlInput.value.trim();
    
    // Simple URL validation
    if (!selectedUrl.startsWith("http://") && !selectedUrl.startsWith("https://")) {
      showStatus("Please enter a valid URL starting with http:// or https://", "error");
      return;
    }
  }

  const autoSubmit = autoSubmitCheckbox.checked;

  currentSettings.geminiUrl = selectedUrl;
  currentSettings.autoSubmit = autoSubmit;

  await saveToStorage();
  showStatus("Configuration saved successfully!", "success");
});

// Helper to save settings to browser local storage
async function saveToStorage() {
  try {
    if (typeof browser !== "undefined" && browser.storage && browser.storage.local) {
      await browser.storage.local.set(currentSettings);
    } else if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      await chrome.storage.local.set(currentSettings);
    } else {
      console.warn("Storage API not available, state saved in memory only.");
    }
  } catch (e) {
    console.error("Failed to save to storage:", e);
  }
}

// Helper to show save status messages with a nice animation fadeout
function showStatus(message, type) {
  saveStatusSpan.textContent = message;
  saveStatusSpan.className = `status-msg ${type}`;
  
  setTimeout(() => {
    saveStatusSpan.style.opacity = "0";
    setTimeout(() => {
      saveStatusSpan.textContent = "";
      saveStatusSpan.className = "status-msg";
      saveStatusSpan.style.opacity = "";
    }, 300);
  }, 3000);
}

// Render the list of bangs in the table
function renderBangsTable() {
  bangsListBody.innerHTML = "";
  
  currentSettings.customBangs.forEach((bang, index) => {
    const row = document.createElement("tr");
    
    const triggerTd = document.createElement("td");
    const triggerSpan = document.createElement("span");
    triggerSpan.className = "bang-trigger-val";
    triggerSpan.textContent = bang.trigger;
    triggerTd.appendChild(triggerSpan);
    row.appendChild(triggerTd);
    
    const urlTd = document.createElement("td");
    const urlSpan = document.createElement("span");
    urlSpan.className = "bang-url-val";
    urlSpan.textContent = bang.url;
    urlTd.appendChild(urlSpan);
    row.appendChild(urlTd);
    
    const actionsTd = document.createElement("td");
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn btn-delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteBang(index));
    actionsTd.appendChild(deleteBtn);
    row.appendChild(actionsTd);
    
    bangsListBody.appendChild(row);
  });
}

// Delete custom bang
async function deleteBang(index) {
  currentSettings.customBangs.splice(index, 1);
  await saveToStorage();
  renderBangsTable();
}

// Add new custom bang
addBangButton.addEventListener("click", async () => {
  let trigger = newTriggerInput.value.trim();
  const url = newUrlInput.value.trim();
  
  if (!trigger) {
    alert("Please enter a trigger keyword.");
    return;
  }
  
  // Ensure trigger starts with !
  if (!trigger.startsWith("!")) {
    trigger = "!" + trigger;
  }
  
  if (trigger.toLowerCase() === "!gem") {
    alert("!gem is the reserved primary trigger for Google Gemini.");
    return;
  }
  
  // Check for duplicates
  const isDuplicate = currentSettings.customBangs.some(
    (b) => b.trigger.toLowerCase() === trigger.toLowerCase()
  );
  if (isDuplicate) {
    alert(`The trigger ${trigger} is already in use.`);
    return;
  }
  
  if (!url) {
    alert("Please enter a template URL.");
    return;
  }
  
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    alert("The redirect URL must start with http:// or https://");
    return;
  }
  
  // Add to settings list
  currentSettings.customBangs.push({ trigger, url });
  await saveToStorage();
  
  // Reset fields and re-render
  newTriggerInput.value = "";
  newUrlInput.value = "";
  renderBangsTable();
});

// Load settings on init
document.addEventListener("DOMContentLoaded", loadSettings);
