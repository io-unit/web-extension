# Unit Web Extension

Run [Unit](https://unit.md) graphs inside any website and build web automations using the Unit visual live programming language.

Unit Web Extension is a Manifest V3 browser extension built on top of [`@_unit/unit`](https://github.com/samuelmtimbo/unit). It embeds a live Unit graph runtime into every web origin, allowing you to inspect, script, and automate web pages visually in real time.

## Features

- **Per-Origin Unit Graphs**: Run and persist independent Unit graphs scoped to each web origin.
- **Visual Live Programming**: Edit and debug automations directly against the live DOM without page reloads.
- **User Scripts Execution**: Leverage the Manifest V3 `userScripts` and `scripting` APIs to inject and execute custom automation logic.
- **Browser API Access**: Build graphs that interact with the clipboard, downloads, storage, and network requests.
- **Popup Interface**: Open the extension popup on any tab to access and control the active origin's Unit graph.

## Architecture

- **Content Script (`dist/content.js`)**: Injected on `<all_urls>` at `document_idle` to bootstrap and connect the page-level Unit runtime.
- **Background Service Worker (`dist/background.js`)**: Coordinates extension lifecycle events, cross-origin messaging, downloads, storage, and network rules.
- **Popup (`src/popup.html`)**: Provides the interactive Unit UI for the currently active tab.

## Installation (From Source)

1. Clone the repository:

   ```bash
   git clone git@github.com:io-unit/web-extension.git
   cd web-extension
   ```

2. Install dependencies and build:

   ```bash
   npm install
   npm run build
   ```

3. Load the extension in Chrome / Chromium:
   - Open `chrome://extensions/`
   - Enable **Developer mode** (top right)
   - Click **Load unpacked** and select the project root directory (containing `manifest.json`)

> **Note:** Because this extension uses the `userScripts` API, Chromium-based browsers require **Developer mode** (or the **Allow User Scripts** toggle on the extension's details page) to be enabled.

## Permissions

| Permission                             | Purpose                                                                      |
| :------------------------------------- | :--------------------------------------------------------------------------- |
| `<all_urls>`                           | Allows running Unit graphs on any web origin.                                |
| `userScripts`                          | Executes user-authored automation scripts in the page context.               |
| `scripting`                            | Injects scripts and styles programmatically into tabs.                       |
| `activeTab`                            | Grants temporary access to the currently active tab when invoking the popup. |
| `storage`                              | Persists Unit graphs, bundles, and extension state per origin.               |
| `declarativeNetRequest` / `webRequest` | Enables network request inspection and rule-based modification from graphs.  |
| `clipboardRead` / `clipboardWrite`     | Allows Unit graphs to read from and write to the system clipboard.           |
| `downloads`                            | Enables saving files and assets directly from Unit automations.              |

## Development

```bash
# Build dist/background.js and dist/content.js
npm run build

# Watch for changes during development
npm run watch
```

After rebuilding, click the **Reload** icon on the extension card in `chrome://extensions/` and refresh any open tabs you are testing against.

## License

MIT
