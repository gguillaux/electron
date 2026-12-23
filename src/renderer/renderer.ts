import './styles.css';
import { isViewId, VIEW_IDS, type ElectronApi, type ViewId } from '../shared/ipc';
import { createIconElement } from './icons';
import { VIEWS } from './views';

export interface AppController {
  selectView: (viewId: ViewId) => void;
  destroy: () => void;
}

export function initApp(doc: Document, api?: ElectronApi): AppController {
  const nav = doc.getElementById('sidebar-nav');
  const list = doc.getElementById('sidebar-list');
  const header = doc.getElementById('header');
  const description = doc.getElementById('description');
  const dataContainer = doc.getElementById('data');

  if (!nav || !list || !header || !description || !dataContainer) {
    throw new Error('Required application shell elements are missing from the DOM.');
  }

  // Build accessible navigation buttons
  const buttons = new Map<ViewId, HTMLButtonElement>();
  list.replaceChildren();

  for (const viewId of VIEW_IDS) {
    const view = VIEWS[viewId];
    const li = doc.createElement('li');
    li.className = 'sidebar-item';

    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'nav-button';
    button.dataset.view = viewId;
    button.setAttribute('aria-label', view.label);
    button.title = view.label;
    button.appendChild(createIconElement(doc, viewId));

    buttons.set(viewId, button);
    li.appendChild(button);
    list.appendChild(li);
  }

  const selectView = (viewId: ViewId): void => {
    const view = VIEWS[viewId];
    header.textContent = view.title;
    description.textContent = view.description;
    dataContainer.replaceChildren();
    view.renderData(dataContainer, doc, api);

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

  // Single delegated click handler
  const onClick = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const button = target.closest<HTMLButtonElement>('button[data-view]');
    const viewId = button?.dataset.view;
    if (viewId && isViewId(viewId)) {
      selectView(viewId);
    }
  };

  // Keyboard arrow navigation inside sidebar
  const onKeyDown = (event: KeyboardEvent): void => {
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

  nav.addEventListener('click', onClick);
  nav.addEventListener('keydown', onKeyDown);

  const unsubscribeMenu = api?.onMenuNavigate((viewId) => {
    selectView(viewId);
  });

  selectView('home');

  return {
    selectView,
    destroy: () => {
      nav.removeEventListener('click', onClick);
      nav.removeEventListener('keydown', onKeyDown);
      unsubscribeMenu?.();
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
