// Function to wait for the input box to be available in the DOM
function waitForElement(selector, callback, maxAttempts = 100) {
  let attempts = 0;
  
  const check = () => {
    const el = document.querySelector(selector);
    if (el) {
      callback(el);
      return;
    }
    
    attempts++;
    if (attempts < maxAttempts) {
      setTimeout(check, 100);
    }
  };
  
  check();
}

// Function to inject prompt and submit it
function injectPrompt(promptText, autoSubmit) {
  // Wait for the rich-textarea div or contenteditable div
  waitForElement('div[contenteditable="true"]', (inputField) => {
    // Focus the input
    inputField.focus();
    
    // Clear any default text
    inputField.innerHTML = '';
    
    // Create paragraph elements to hold the text (standard contenteditable structure)
    const p = document.createElement('p');
    p.textContent = promptText;
    inputField.appendChild(p);
    
    // Move selection range to the end of the text
    try {
      const range = document.createRange();
      const selection = window.getSelection();
      range.selectNodeContents(inputField);
      range.collapse(false); // collapse to end
      selection.removeAllRanges();
      selection.addRange(range);
    } catch (e) {
      console.warn("Could not set cursor position", e);
    }
    
    // Dispatch input and change events to force state update in React/Angular
    inputField.dispatchEvent(new Event('input', { bubbles: true }));
    inputField.dispatchEvent(new Event('change', { bubbles: true }));
    
    if (autoSubmit) {
      // Polling loop to wait for Send button to become enabled and click it
      let submitAttempts = 0;
      const trySubmit = () => {
        const sendBtn = document.querySelector('button[aria-label*="Send" i]') || 
                        document.querySelector('button.send-button') ||
                        document.querySelector('button[mattooltip*="Send" i]');
        
        if (sendBtn) {
          if (!sendBtn.disabled) {
            sendBtn.click();
            return;
          }
        }
        
        submitAttempts++;
        if (submitAttempts < 30) { // Try for 3 seconds
          // Also dispatch another input event just in case
          inputField.dispatchEvent(new Event('input', { bubbles: true }));
          setTimeout(trySubmit, 100);
        } else {
          // Fallback: send Enter keydown event
          const enterEvent = new KeyboardEvent('keydown', {
            key: 'Enter',
            code: 'Enter',
            keyCode: 13,
            which: 13,
            bubbles: true,
            cancelable: true
          });
          inputField.dispatchEvent(enterEvent);
        }
      };
      
      // Delay slightly to let the UI enable the button
      setTimeout(trySubmit, 300);
    }
  });
}

// On script execution, check URL parameters
(function() {
  const url = new URL(window.location.href);
  if (url.searchParams.has('prompt')) {
    const prompt = url.searchParams.get('prompt');
    const autoSubmit = url.searchParams.get('autoSubmit') === 'true';
    
    // Clean up the URL in the address bar immediately
    url.searchParams.delete('prompt');
    url.searchParams.delete('autoSubmit');
    window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
    
    // Inject the prompt
    injectPrompt(prompt, autoSubmit);
  }
})();
