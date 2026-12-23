import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VIEW_IDS, type AppInfo, type ElectronApi, type ViewId } from '../shared/ipc';
import { initApp, type AppController } from './renderer';

function mountShell(): void {
  document.body.innerHTML = `
    <div id="app" class="app-shell">
      <aside id="sidebar" class="sidebar">
        <div class="sidebar-brand">
          <span class="brand-mark" aria-hidden="true">ET</span>
          <span class="brand-name">Atelier</span>
        </div>
        <nav id="sidebar-nav" class="sidebar-nav" aria-label="Primary navigation">
          <ul id="sidebar-list" class="sidebar-list" role="list"></ul>
        </nav>
        <div class="sidebar-footer">
          <button id="theme-toggle" type="button" class="rail-utility-btn"></button>
          <button id="sidebar-toggle" type="button" class="rail-utility-btn" aria-expanded="false"></button>
        </div>
      </aside>
      <div class="workspace">
        <header class="topbar">
          <div class="breadcrumb">
            <span id="breadcrumb-section">Workspace</span>
            <span id="breadcrumb-view">Home</span>
          </div>
          <div class="topbar-actions">
            <button id="command-trigger" type="button" class="command-trigger">
              <span id="command-trigger-icon"></span>
            </button>
            <span id="bridge-pill" class="status-pill" data-status="offline">
              <span id="bridge-pill-text">Preview Mode</span>
            </span>
          </div>
        </header>
        <main id="main" class="main-content" tabindex="-1">
          <div class="content-container">
            <header class="view-header">
              <span id="view-eyebrow" class="view-eyebrow">Workspace</span>
              <h1 id="header" class="view-title"></h1>
              <p id="description" class="view-description"></p>
            </header>
            <section id="data" class="view-data" aria-live="polite"></section>
          </div>
        </main>
      </div>
      <dialog id="command-dialog" class="command-dialog">
        <div class="command-panel">
          <div class="command-input-row">
            <span id="command-input-icon"></span>
            <input id="command-input" type="text" class="command-input" />
          </div>
          <ul id="command-results" class="command-results" role="listbox"></ul>
        </div>
      </dialog>
      <div id="rail-tooltip" class="rail-tooltip" role="tooltip" hidden></div>
    </div>
  `;
}

function flushPromises(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

describe('renderer app shell', () => {
  let controller: AppController | undefined;
  let menuListener: ((viewId: ViewId) => void) | undefined;
  let unsubscribeSpy: ReturnType<typeof vi.fn<() => void>>;
  let mockApi: ElectronApi;

  const sampleInfo: AppInfo = {
    name: 'electron-template',
    version: '1.0.0',
    platform: 'linux',
    versions: {
      electron: '39.8.10',
      chrome: '142.0.0',
      node: '22.0.0',
    },
  };

  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
    mountShell();
    menuListener = undefined;
    unsubscribeSpy = vi.fn<() => void>();
    mockApi = {
      getAppInfo: vi.fn().mockResolvedValue(sampleInfo),
      ping: vi.fn().mockResolvedValue({
        reply: 'Pong: Hello from renderer',
        timestamp: '2026-12-22T22:30:00.000Z',
      }),
      openExternal: vi.fn().mockResolvedValue(undefined),
      onMenuNavigate: vi.fn((listener: (viewId: ViewId) => void) => {
        menuListener = listener;
        return unsubscribeSpy;
      }),
    };
  });

  afterEach(() => {
    controller?.destroy();
    controller = undefined;
  });

  it('renders all 11 accessible sidebar navigation buttons with SVG icons', () => {
    controller = initApp(document, mockApi);

    const buttons = document.querySelectorAll<HTMLButtonElement>('button[data-view]');
    expect(buttons).toHaveLength(VIEW_IDS.length);

    for (const button of buttons) {
      expect(button.type).toBe('button');
      expect(button.getAttribute('aria-label')).toBeTruthy();
      expect(button.querySelector('svg')).not.toBeNull();
    }
  });

  it('loads runtime info on home view and executes IPC ping safely', async () => {
    controller = initApp(document, mockApi);
    await flushPromises();

    expect(mockApi.getAppInfo).toHaveBeenCalledTimes(1);
    expect(document.getElementById('data')?.textContent).toContain('39.8.10');
    expect(document.getElementById('data')?.textContent).toContain('electron-template v1.0.0');

    const pingBtn = document.querySelector<HTMLButtonElement>('.action-button');
    expect(pingBtn).not.toBeNull();
    pingBtn?.click();
    await flushPromises();

    expect(mockApi.ping).toHaveBeenCalledWith('Hello from renderer');
    const status = document.querySelector('[data-testid="ipc-status"]');
    expect(status?.textContent).toBe('Pong: Hello from renderer (2026-12-22T22:30:00.000Z)');
  });

  it('switches to database view and renders table nested inside #main', () => {
    controller = initApp(document, mockApi);

    const dbButton = document.querySelector<HTMLButtonElement>('button[data-view="database"]');
    expect(dbButton).not.toBeNull();
    dbButton?.click();

    expect(document.getElementById('header')?.textContent).toBe('Database');
    expect(dbButton?.getAttribute('aria-current')).toBe('page');

    const mainEl = document.getElementById('main');
    const dataEl = document.getElementById('data');
    expect(mainEl?.contains(dataEl)).toBe(true);
    expect(dataEl?.querySelectorAll('tbody tr').length).toBeGreaterThan(0);

    const homeButton = document.querySelector<HTMLButtonElement>('button[data-view="home"]');
    expect(homeButton?.hasAttribute('aria-current')).toBe(false);
  });

  it('handles native menu navigation events and cleans up on destroy', () => {
    controller = initApp(document, mockApi);
    expect(menuListener).toBeDefined();

    menuListener?.('code');
    expect(document.getElementById('header')?.textContent).toBe('Code');
    expect(document.querySelector('button[data-view="code"]')?.getAttribute('aria-current')).toBe(
      'page',
    );

    controller.destroy();
    expect(unsubscribeSpy).toHaveBeenCalledTimes(1);
    controller = undefined;
  });

  it('toggles color theme between light and dark mode', () => {
    controller = initApp(document, mockApi);
    const themeToggle = document.getElementById('theme-toggle') as HTMLButtonElement;
    expect(document.documentElement.dataset.theme).toBe('light');

    themeToggle.click();
    expect(document.documentElement.dataset.theme).toBe('dark');

    themeToggle.click();
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('expands and collapses the sidebar rail and updates aria-expanded', () => {
    controller = initApp(document, mockApi);
    const appShell = document.getElementById('app') as HTMLElement;
    const sidebarToggle = document.getElementById('sidebar-toggle') as HTMLButtonElement;

    expect(appShell.classList.contains('is-expanded')).toBe(false);
    expect(sidebarToggle.getAttribute('aria-expanded')).toBe('false');

    sidebarToggle.click();
    expect(appShell.classList.contains('is-expanded')).toBe(true);
    expect(sidebarToggle.getAttribute('aria-expanded')).toBe('true');

    sidebarToggle.click();
    expect(appShell.classList.contains('is-expanded')).toBe(false);
    expect(sidebarToggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('filters database rows by live search query and category pills', () => {
    controller = initApp(document, mockApi);
    controller.selectView('database');

    const countBadge = document.querySelector('[data-testid="db-count"]');
    const searchInput = document.querySelector<HTMLInputElement>('[data-testid="db-search"]');
    const derivativesPill = document.querySelector<HTMLButtonElement>(
      'button[data-category="Derivatives"]',
    );

    expect(countBadge?.textContent).toBe('5 of 5');

    derivativesPill?.click();
    expect(derivativesPill?.getAttribute('aria-pressed')).toBe('true');
    expect(countBadge?.textContent).toBe('2 of 5');
    expect(document.querySelectorAll('#data tbody tr')).toHaveLength(2);

    if (searchInput) {
      searchInput.value = 'WIN';
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    expect(countBadge?.textContent).toBe('1 of 5');
    expect(document.querySelectorAll('#data tbody tr')).toHaveLength(1);
    expect(document.querySelector('#data tbody')?.textContent).toContain('WIN');
  });

  it('opens command palette, filters views, and navigates on Enter', () => {
    controller = initApp(document, mockApi);
    const trigger = document.getElementById('command-trigger') as HTMLButtonElement;
    const dialog = document.getElementById('command-dialog') as HTMLDialogElement;
    const input = document.getElementById('command-input') as HTMLInputElement;

    trigger.click();
    expect(dialog.hasAttribute('open')).toBe(true);

    input.value = 'analytics';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    const options = document.querySelectorAll('#command-results [role="option"]');
    expect(options).toHaveLength(1);
    expect(options[0]?.textContent).toContain('Analytics');

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(document.getElementById('header')?.textContent).toBe('Analytics');
    expect(document.getElementById('breadcrumb-view')?.textContent).toBe('Analytics');
  });
});
