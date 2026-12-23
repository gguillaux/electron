import './styles.css';
import { isViewId, VIEW_IDS, type ElectronApi, type ViewId } from '../shared/ipc';
import { createIconElement, createUiIcon } from './icons';
import { VIEWS, type ViewGroup } from './views';

export interface AppController {
  selectView: (viewId: ViewId) => void;
  destroy: () => void;
}

type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'electron-template-theme';
const GROUP_ORDER: readonly ViewGroup[] = ['Workspace', 'Operations', 'Tools'];

interface CommandEntry {
  id: string;
  label: string;
  section: string;
  shortcut?: string;
  keywords: string;
  renderIcon: (doc: Document) => SVGSVGElement;
  run: () => void;
}

function readInitialTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted contexts.
  }

  try {
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore matchMedia errors.
  }

  return 'light';
}

function persistTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage access errors.
  }
}

export function initApp(doc: Document, api?: ElectronApi): AppController {
  const appShell = doc.getElementById('app');
  const nav = doc.getElementById('sidebar-nav');
  const list = doc.getElementById('sidebar-list');
  const header = doc.getElementById('header');
  const description = doc.getElementById('description');
  const dataContainer = doc.getElementById('data');

  if (!nav || !list || !header || !description || !dataContainer) {
    throw new Error('Required application shell elements are missing from the DOM.');
  }

  const themeToggle = doc.getElementById('theme-toggle') as HTMLButtonElement | null;
  const sidebarToggle = doc.getElementById('sidebar-toggle') as HTMLButtonElement | null;
  const breadcrumbSection = doc.getElementById('breadcrumb-section');
  const breadcrumbView = doc.getElementById('breadcrumb-view');
  const viewEyebrow = doc.getElementById('view-eyebrow');
  const bridgePill = doc.getElementById('bridge-pill');
  const bridgePillText = doc.getElementById('bridge-pill-text');
  const commandTrigger = doc.getElementById('command-trigger') as HTMLButtonElement | null;
  const commandTriggerIcon = doc.getElementById('command-trigger-icon');
  const commandDialog = doc.getElementById('command-dialog') as HTMLDialogElement | null;
  const commandInput = doc.getElementById('command-input') as HTMLInputElement | null;
  const commandInputIcon = doc.getElementById('command-input-icon');
  const commandResults = doc.getElementById('command-results');
  const tooltip = doc.getElementById('rail-tooltip');

  if (commandTriggerIcon && !commandTriggerIcon.firstChild) {
    commandTriggerIcon.appendChild(createUiIcon(doc, 'search', 15));
  }
  if (commandInputIcon && !commandInputIcon.firstChild) {
    commandInputIcon.appendChild(createUiIcon(doc, 'search', 18));
  }
  if (bridgePill && bridgePillText) {
    bridgePill.dataset.status = api ? 'online' : 'offline';
    bridgePillText.textContent = api ? 'IPC Connected' : 'Preview Mode';
  }

  // Group and render accessible navigation buttons
  const buttons = new Map<ViewId, HTMLButtonElement>();
  list.replaceChildren();

  for (const group of GROUP_ORDER) {
    const groupViews = VIEW_IDS.filter((id) => VIEWS[id].group === group);
    if (groupViews.length === 0) continue;

    const groupHeader = doc.createElement('li');
    groupHeader.className = 'sidebar-group-label';
    groupHeader.setAttribute('role', 'presentation');
    const groupText = doc.createElement('span');
    groupText.textContent = group;
    groupHeader.appendChild(groupText);
    list.appendChild(groupHeader);

    for (const viewId of groupViews) {
      const view = VIEWS[viewId];
      const li = doc.createElement('li');
      li.className = 'sidebar-item';

      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'nav-button';
      button.dataset.view = viewId;
      button.setAttribute('aria-label', view.label);
      button.title = view.shortcut ? `${view.label} (Ctrl+${view.shortcut})` : view.label;

      const labelEl = doc.createElement('span');
      labelEl.className = 'nav-label';
      labelEl.textContent = view.label;

      button.append(createIconElement(doc, viewId), labelEl);

      if (view.shortcut) {
        const kbd = doc.createElement('kbd');
        kbd.className = 'nav-kbd';
        kbd.textContent = view.shortcut;
        button.appendChild(kbd);
      }

      buttons.set(viewId, button);
      li.appendChild(button);
      list.appendChild(li);
    }
  }

  // Tooltip helpers for collapsed rail
  const hideTooltip = (): void => {
    if (!tooltip) return;
    tooltip.hidden = true;
    tooltip.textContent = '';
  };

  const showTooltipFor = (el: HTMLElement): void => {
    if (!tooltip || !appShell || appShell.classList.contains('is-expanded')) return;
    const text = el.getAttribute('aria-label') || el.title;
    if (!text) return;

    const rect = el.getBoundingClientRect();
    tooltip.textContent = text;
    tooltip.style.left = `${rect.right + 10}px`;
    tooltip.style.top = `${rect.top + rect.height / 2}px`;
    tooltip.hidden = false;
  };

  // Theme controller
  let currentTheme: ThemeMode = readInitialTheme();
  const applyTheme = (theme: ThemeMode, save = false): void => {
    currentTheme = theme;
    doc.documentElement.dataset.theme = theme;
    if (save) persistTheme(theme);

    if (themeToggle) {
      const nextLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      themeToggle.setAttribute('aria-label', nextLabel);
      themeToggle.title = nextLabel;
      themeToggle.replaceChildren(createUiIcon(doc, theme === 'dark' ? 'sun' : 'moon', 19));

      const labelSpan = doc.createElement('span');
      labelSpan.className = 'nav-label';
      labelSpan.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
      themeToggle.appendChild(labelSpan);
    }
  };

  const toggleTheme = (): void => {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark', true);
  };

  // Sidebar expand/collapse controller
  const updateSidebarToggleUi = (): void => {
    if (!sidebarToggle || !appShell) return;
    const expanded = appShell.classList.contains('is-expanded');
    const label = expanded ? 'Collapse sidebar' : 'Expand sidebar';
    sidebarToggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    sidebarToggle.setAttribute('aria-label', label);
    sidebarToggle.title = `${label} (Ctrl+B)`;
    sidebarToggle.replaceChildren(createUiIcon(doc, 'panelLeft', 19));

    const labelSpan = doc.createElement('span');
    labelSpan.className = 'nav-label';
    labelSpan.textContent = 'Collapse';
    sidebarToggle.appendChild(labelSpan);
  };

  const toggleSidebar = (): void => {
    if (!appShell) return;
    appShell.classList.toggle('is-expanded');
    hideTooltip();
    updateSidebarToggleUi();
  };

  // View navigation
  const selectView = (viewId: ViewId): void => {
    const view = VIEWS[viewId];
    header.textContent = view.title;
    description.textContent = view.description;
    if (breadcrumbSection) breadcrumbSection.textContent = view.group;
    if (breadcrumbView) breadcrumbView.textContent = view.label;
    if (viewEyebrow) viewEyebrow.textContent = view.group;

    dataContainer.classList.remove('is-entering');
    dataContainer.replaceChildren();
    view.renderData(dataContainer, doc, api, selectView);
    // Restart subtle entrance transition cleanly without forcing layout errors
    void dataContainer.offsetWidth;
    dataContainer.classList.add('is-entering');

    for (const [id, button] of buttons.entries()) {
      if (id === viewId) {
        button.classList.add('is-active');
        button.setAttribute('aria-current', 'page');
      } else {
        button.classList.remove('is-active');
        button.removeAttribute('aria-current');
      }
    }
  };

  // Command palette
  let filteredCommands: CommandEntry[] = [];
  let activeCommandIndex = 0;

  const isDialogOpen = (): boolean => {
    return Boolean(commandDialog?.hasAttribute('open'));
  };

  const closeCommandPalette = (): void => {
    if (!commandDialog || !isDialogOpen()) return;
    if (typeof commandDialog.close === 'function') {
      commandDialog.close();
    } else {
      commandDialog.removeAttribute('open');
    }
  };

  const allCommands: readonly CommandEntry[] = [
    ...VIEW_IDS.map((viewId): CommandEntry => {
      const view = VIEWS[viewId];
      return {
        id: `view:${viewId}`,
        label: view.label,
        section: view.group,
        shortcut: view.shortcut ? `Ctrl+${view.shortcut}` : undefined,
        keywords: `${view.label} ${view.title} ${view.group} ${viewId}`.toLowerCase(),
        renderIcon: (d) => createIconElement(d, viewId, 17),
        run: () => selectView(viewId),
      };
    }),
    {
      id: 'action:theme',
      label: 'Toggle Color Theme',
      section: 'Action',
      keywords: 'theme dark light mode appearance color',
      renderIcon: (d) => createUiIcon(d, currentTheme === 'dark' ? 'sun' : 'moon', 17),
      run: () => toggleTheme(),
    },
    {
      id: 'action:sidebar',
      label: 'Toggle Sidebar',
      section: 'Action',
      shortcut: 'Ctrl+B',
      keywords: 'sidebar collapse expand rail navigation menu',
      renderIcon: (d) => createUiIcon(d, 'panelLeft', 17),
      run: () => toggleSidebar(),
    },
  ];

  const renderCommandResults = (): void => {
    if (!commandResults) return;
    commandResults.replaceChildren();

    if (filteredCommands.length === 0) {
      const empty = doc.createElement('li');
      empty.className = 'command-empty';
      empty.setAttribute('role', 'presentation');
      empty.textContent = 'No matching views or actions.';
      commandResults.appendChild(empty);
      return;
    }

    filteredCommands.forEach((cmd, idx) => {
      const li = doc.createElement('li');
      li.className = idx === activeCommandIndex ? 'command-option is-active' : 'command-option';
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', idx === activeCommandIndex ? 'true' : 'false');
      li.dataset.commandIndex = String(idx);

      const iconWrap = doc.createElement('span');
      iconWrap.className = 'command-option-icon';
      iconWrap.appendChild(cmd.renderIcon(doc));

      const labelEl = doc.createElement('span');
      labelEl.className = 'command-option-label';
      labelEl.textContent = cmd.label;

      const meta = doc.createElement('span');
      meta.className = 'command-option-meta';
      const sectionEl = doc.createElement('span');
      sectionEl.className = 'command-option-section';
      sectionEl.textContent = cmd.section;
      meta.appendChild(sectionEl);

      if (cmd.shortcut) {
        const kbd = doc.createElement('kbd');
        kbd.className = 'kbd-hint';
        kbd.textContent = cmd.shortcut;
        meta.appendChild(kbd);
      }

      li.append(iconWrap, labelEl, meta);
      commandResults.appendChild(li);
    });
  };

  const filterCommands = (rawQuery: string): void => {
    const q = rawQuery.trim().toLowerCase();
    filteredCommands = q
      ? allCommands.filter((cmd) => cmd.keywords.includes(q) || cmd.label.toLowerCase().includes(q))
      : [...allCommands];
    activeCommandIndex = 0;
    renderCommandResults();
  };

  const openCommandPalette = (): void => {
    if (!commandDialog || !commandInput) return;
    hideTooltip();
    commandInput.value = '';
    filterCommands('');

    if (!isDialogOpen()) {
      if (typeof commandDialog.showModal === 'function') {
        commandDialog.showModal();
      } else {
        commandDialog.setAttribute('open', '');
      }
    }
    commandInput.focus();
  };

  // Event listeners
  const onNavClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const button = target.closest<HTMLButtonElement>('button[data-view]');
    const viewId = button?.dataset.view;
    if (viewId && isViewId(viewId)) {
      selectView(viewId);
    }
  };

  const onNavKeyDown = (event: KeyboardEvent): void => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement) || !target.dataset.view) return;

    const ordered = Array.from(buttons.values());
    const currentIndex = ordered.indexOf(target);
    if (currentIndex === -1) return;

    let nextIndex: number | null = null;
    if (event.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % ordered.length;
    } else if (event.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + ordered.length) % ordered.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = ordered.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      ordered[nextIndex]?.focus();
    }
  };

  const onSidebarPointerOver = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const btn = target.closest<HTMLElement>('.nav-button, .rail-utility-btn');
    if (btn) showTooltipFor(btn);
  };

  const onSidebarPointerOut = (): void => {
    hideTooltip();
  };

  const onGlobalKeyDown = (event: KeyboardEvent): void => {
    const mod = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();

    if (mod && key === 'k') {
      event.preventDefault();
      if (isDialogOpen()) {
        closeCommandPalette();
      } else {
        openCommandPalette();
      }
      return;
    }

    if (mod && key === 'b') {
      event.preventDefault();
      toggleSidebar();
    }
  };

  const onCommandInput = (): void => {
    if (!commandInput) return;
    filterCommands(commandInput.value);
  };

  const onCommandKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowDown') {
      if (filteredCommands.length === 0) return;
      event.preventDefault();
      activeCommandIndex = (activeCommandIndex + 1) % filteredCommands.length;
      renderCommandResults();
    } else if (event.key === 'ArrowUp') {
      if (filteredCommands.length === 0) return;
      event.preventDefault();
      activeCommandIndex =
        (activeCommandIndex - 1 + filteredCommands.length) % filteredCommands.length;
      renderCommandResults();
    } else if (event.key === 'Enter') {
      const selected = filteredCommands[activeCommandIndex];
      if (!selected) return;
      event.preventDefault();
      closeCommandPalette();
      selected.run();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeCommandPalette();
    }
  };

  const onCommandResultClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const option = target.closest<HTMLElement>('[data-command-index]');
    if (!option) return;
    const index = Number(option.dataset.commandIndex);
    const selected = filteredCommands[index];
    if (!selected) return;
    closeCommandPalette();
    selected.run();
  };

  const onDialogClick = (event: MouseEvent): void => {
    if (event.target === commandDialog) {
      closeCommandPalette();
    }
  };

  const sidebar = doc.getElementById('sidebar');

  nav.addEventListener('click', onNavClick);
  nav.addEventListener('keydown', onNavKeyDown);
  nav.addEventListener('scroll', hideTooltip);
  sidebar?.addEventListener('pointerover', onSidebarPointerOver);
  sidebar?.addEventListener('pointerout', onSidebarPointerOut);
  sidebar?.addEventListener('focusin', onSidebarPointerOver);
  sidebar?.addEventListener('focusout', onSidebarPointerOut);
  themeToggle?.addEventListener('click', toggleTheme);
  sidebarToggle?.addEventListener('click', toggleSidebar);
  commandTrigger?.addEventListener('click', openCommandPalette);
  commandInput?.addEventListener('input', onCommandInput);
  commandInput?.addEventListener('keydown', onCommandKeyDown);
  commandResults?.addEventListener('click', onCommandResultClick);
  commandDialog?.addEventListener('click', onDialogClick);
  doc.addEventListener('keydown', onGlobalKeyDown);

  const unsubscribeMenu = api?.onMenuNavigate((viewId) => {
    selectView(viewId);
  });

  applyTheme(currentTheme);
  updateSidebarToggleUi();
  selectView('home');

  return {
    selectView,
    destroy: () => {
      nav.removeEventListener('click', onNavClick);
      nav.removeEventListener('keydown', onNavKeyDown);
      nav.removeEventListener('scroll', hideTooltip);
      sidebar?.removeEventListener('pointerover', onSidebarPointerOver);
      sidebar?.removeEventListener('pointerout', onSidebarPointerOut);
      sidebar?.removeEventListener('focusin', onSidebarPointerOver);
      sidebar?.removeEventListener('focusout', onSidebarPointerOut);
      themeToggle?.removeEventListener('click', toggleTheme);
      sidebarToggle?.removeEventListener('click', toggleSidebar);
      commandTrigger?.removeEventListener('click', openCommandPalette);
      commandInput?.removeEventListener('input', onCommandInput);
      commandInput?.removeEventListener('keydown', onCommandKeyDown);
      commandResults?.removeEventListener('click', onCommandResultClick);
      commandDialog?.removeEventListener('click', onDialogClick);
      doc.removeEventListener('keydown', onGlobalKeyDown);
      unsubscribeMenu?.();
      hideTooltip();
    },
  };
}

function bootstrap(): void {
  if (typeof document === 'undefined' || !document.getElementById('sidebar-nav')) {
    return;
  }

  initApp(document, window.electronApi);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
}
