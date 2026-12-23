# Electron Template

A modern, security-hardened desktop application starter template built with **Electron**, **Electron Forge**, **Vite**, and **TypeScript**.

It preserves the original clean two-pane shell—a fixed burgundy icon sidebar paired with a scrollable workspace—while bringing the architecture, security posture, accessibility, and developer tooling up to current standards.

![Template preview](img/template.PNG)

## Features & Security Architecture

- **Electron Forge + Vite + TypeScript**: Fast dev server with HMR, strict type checking (`strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`), and ready-to-use packaging/maker scripts (`package`, `make`).
- **Hardened `BrowserWindow`**:
  - `nodeIntegration: false`
  - `contextIsolation: true`
  - `sandbox: true`
  - `webSecurity: true`
  - `allowRunningInsecureContent: false`
- **Typed Preload IPC Bridge**: Exposes a minimal `window.electronApi` surface via `contextBridge` with validated `ipcMain.handle` handlers (`app:get-info`, `app:ping`, `shell:open-external`) and native menu navigation events (`menu:navigate`).
- **Strict Content Security Policy & Navigation Guards**: Injects strict CSP headers (both via `onHeadersReceived` and production HTML meta tag), blocks unauthorized `will-navigate` transitions, and denies popups while validating external URLs (`http:` / `https:` only).
- **Electron Fuses**: Configured in `forge.config.cjs` to disable `RunAsNode`, `NODE_OPTIONS`, and inspect CLI arguments, enable cookie encryption, and enforce ASAR integrity validation.
- **Accessible, Safe Renderer UI**:
  - CSS Grid shell with independent scrolling for sidebar and workspace (`#data` properly nested inside `<main>`).
  - Semantic `<nav>`, `<main>`, `<button type="button">`, `aria-label`, `aria-current="page"`, keyboard arrow navigation, and `prefers-reduced-motion` support.
  - Inline crisp SVG icons and safe DOM updates (`textContent` / `createElement`, zero `innerHTML`).
- **Quality Tooling**: ESLint 10 flat config, Prettier, Vitest + Happy DOM unit tests, and GitHub Actions CI.

## Project Structure

```text
.
├── .github/workflows/ci.yml   # CI: typecheck, lint, format check, test, package
├── forge.config.cjs           # Electron Forge makers, Vite plugin, Electron Fuses
├── index.html                 # Renderer HTML entry
├── src/
│   ├── main/
│   │   ├── env.d.ts           # Vite-injected Forge constants
│   │   ├── ipc.ts             # Validated ipcMain handlers
│   │   ├── main.ts            # Window creation and app lifecycle
│   │   ├── menu.ts            # Native cross-platform menu + keyboard shortcuts
│   │   ├── security.ts        # CSP, URL validation, navigation guards
│   │   └── security.test.ts   # Unit tests for security helpers
│   ├── preload/
│   │   └── preload.ts         # contextBridge API definition
│   ├── renderer/
│   │   ├── icons.ts           # Inline SVG icon builder
│   │   ├── renderer.ts        # Sidebar delegation, keyboard nav, view router
│   │   ├── renderer.test.ts   # DOM/controller unit tests
│   │   ├── styles.css         # CSS Grid layout, theme tokens, responsive table
│   │   ├── types.d.ts         # Window.electronApi typing
│   │   └── views.ts           # View definitions (home IPC demo, database table, stubs)
│   └── shared/
│       └── ipc.ts             # Shared ViewId list, IPC channel constants, types
├── tsconfig.json
├── vite.main.config.ts
├── vite.preload.config.ts
├── vite.renderer.config.ts
└── vitest.config.ts
```

## Requirements

- Node.js `>= 20.19.0`
- npm `>= 10`

## Scripts

| Command                | Description                                                     |
| ---------------------- | --------------------------------------------------------------- |
| `npm start`            | Start the app in development mode with Vite HMR                 |
| `npm run check`        | Run typecheck, ESLint, Prettier check, and unit tests           |
| `npm run typecheck`    | Run `tsc --noEmit`                                              |
| `npm run lint`         | Run ESLint across the project                                   |
| `npm run format`       | Format files with Prettier                                      |
| `npm run format:check` | Verify formatting with Prettier                                 |
| `npm test`             | Run Vitest unit tests once                                      |
| `npm run test:watch`   | Run Vitest in watch mode                                        |
| `npm run package`      | Package the app (ASAR + Electron Fuses) into `out/`             |
| `npm run make`         | Build platform installers (ZIP, DEB, Squirrel) into `out/make/` |

## Extending the Template

### Add a new sidebar view

1. Add the new ID to `VIEW_IDS` in `src/shared/ipc.ts`.
2. Add its SVG icon spec in `src/renderer/icons.ts`.
3. Add its view metadata and `renderData` function in `src/renderer/views.ts`.
4. Optionally add a menu shortcut entry in `src/main/menu.ts`.

### Add a new IPC channel

1. Add the channel name and types to `IPC_CHANNELS` and `ElectronApi` in `src/shared/ipc.ts`.
2. Implement and validate the handler in `src/main/ipc.ts` with `ipcMain.handle(...)`.
3. Expose the typed wrapper in `src/preload/preload.ts` via `contextBridge.exposeInMainWorld`.
