import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VIEW_IDS, type AppInfo, type ElectronApi, type ViewId } from '../shared/ipc';
import { initApp, type AppController } from './renderer';

function mountShell(): void {
  document.body.innerHTML = `
    <div id="app" class="app-shell">
      <aside class="sidebar">
        <nav id="sidebar-nav" aria-label="Primary navigation">
          <ul id="sidebar-list" class="sidebar-list" role="list"></ul>
        </nav>
      </aside>
      <main id="main" class="main-content" tabindex="-1">
        <header class="view-header">
          <h1 id="header" class="view-title"></h1>
          <p id="description" class="view-description"></p>
        </header>
        <section id="data" class="view-data" aria-live="polite"></section>
      </main>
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
});
