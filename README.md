# Gemini Bangs

[![Firefox Add-on](https://img.shields.io/badge/Firefox-Extension-FF7139?logo=firefox-browser&style=flat-square)](https://addons.mozilla.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](https://opensource.org/licenses/MIT)

### This extension has been vibe coded with antigravity

**Gemini Bangs** brings DuckDuckGo-style "bang" redirects to Firefox. Type `!gem <your prompt>` directly into your address bar to quickly query Google Gemini, or trigger custom redirection templates for ChatGPT, Claude, YouTube, GitHub, and more.

Instead of needing a custom search engine configuration, **Gemini Bangs** intercepts queries from your standard address-bar searches dynamically, routing you immediately to your destination with zero overhead.

---

## Key Features

- ⚡ **Address Bar Interception**: Detects triggers in search queries in real time. Works with Google, DuckDuckGo, Bing, Brave Search, Ecosia, Yahoo, Yandex, Baidu, and Startpage.
- 🤖 **Auto-Submit Prompts**: Send your prompt to Google Gemini automatically upon redirect, or stage it in the input area to edit before submitting.
- 👥 **Multi-Account Profile Support**: Easily target specific Google accounts (e.g., Personal `/u/0`, Work/School `/u/1`, `/u/2`, or a custom URL).
- 🛠️ **Custom Bangs Manager**: Build your own redirect shortcuts (e.g., `!gpt` for ChatGPT, `!claude` for Claude, `!yt` for YouTube, or `!gh` for GitHub search).
- 🎨 **Modern Configuration UI**: A premium, responsive options dashboard to manage your settings and custom redirect shortcuts.

---

## How It Works

Firefox's address bar uses your default search engine. When you perform a search (e.g., typing `!gem write a quicksort algorithm in python`), this extension detects the trigger and immediately updates the active tab's URL to Google Gemini (or your specified custom template), passing the prompt query forward.

---

## Custom Triggers Included By Default

| Trigger | Service | Redirect Destination |
| :--- | :--- | :--- |
| `!gem` | **Google Gemini** | `https://gemini.google.com/u/1` (Adjustable profile) |
| `!gpt` | **ChatGPT** | `https://chatgpt.com/?prompt={prompt}` |
| `!claude`| **Claude AI** | `https://claude.ai/?prompt={prompt}` |
| `!yt` | **YouTube** | `https://www.youtube.com/results?search_query={prompt}` |
| `!gh` | **GitHub** | `https://github.com/search?q={prompt}` |
| `!w` | **Wikipedia** | `https://en.wikipedia.org/wiki/Special:Search?search={prompt}` |

*You can edit, delete, or add any custom triggers through the configuration menu.*

---

## Installation

### Method 1: Installing the Pre-Packaged Release (Permanent)
To install the extension permanently on standard Firefox releases:
1. Download the latest `.xpi` installer from the releases page (or self-sign using the guide below).
2. Open Firefox and go to `about:addons`.
3. Click the gear icon ⚙️ in the top-right corner.
4. Select **Install Add-on From File...** and choose the downloaded `.xpi` file.

### Method 2: Temporary/Development Mode
To test the extension or make modifications:
1. Clone or download this repository.
2. Open Firefox and navigate to `about:debugging`.
3. Click **This Firefox** on the left menu.
4. Click **Load Temporary Add-on...**
5. Select the [manifest.json](manifest.json) file inside the project directory.

---

## How to Package & Self-Sign (Optional)

If you are building from source and want to permanently install the extension in standard Firefox without publishing it publicly on the store, you can sign it as an "unlisted" add-on:

1. Package the extension contents into a zip file:
   ```bash
   zip -r gemini-bangs.zip background.js content.js icon.svg manifest.json options.css options.html options.js popup.html popup.js
   ```
2. Log into the [Mozilla Add-on Developer Hub](https://addons.mozilla.org/).
3. Click **Submit a New Add-on** and choose **"On your own" / "Self-distribution" (Unlisted)**.
4. Upload `gemini-bangs.zip`.
5. Once Mozilla completes the automated scans (usually 1-3 minutes), download the signed `.xpi` package from your dashboard.
6. Install this `.xpi` file via `about:addons` -> **Install Add-on From File...**.

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---
*Created in collaboration with Antigravity.*