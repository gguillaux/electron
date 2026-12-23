import type { ElectronApi, ViewId } from '../shared/ipc';

export interface ViewDefinition {
  id: ViewId;
  label: string;
  title: string;
  description: string;
  renderData: (container: HTMLElement, doc: Document, api?: ElectronApi) => void;
}

function createPlaceholderCard(doc: Document, viewId: ViewId): HTMLElement {
  const card = doc.createElement('div');
  card.className = 'card';

  const heading = doc.createElement('h2');
  heading.className = 'card-title';
  heading.textContent = 'Ready to customize';

  const body = doc.createElement('p');
  body.className = 'card-text';
  body.append(
    'Add your content for the ',
    createCodeEl(doc, viewId),
    ' view in ',
    createCodeEl(doc, 'src/renderer/views.ts'),
    '.',
  );

  card.append(heading, body);
  return card;
}

function createCodeEl(doc: Document, text: string): HTMLElement {
  const code = doc.createElement('code');
  code.className = 'inline-code';
  code.textContent = text;
  return code;
}

function renderHomeView(container: HTMLElement, doc: Document, api?: ElectronApi): void {
  const grid = doc.createElement('div');
  grid.className = 'card-grid';

  // Runtime info card populated via preload IPC
  const infoCard = doc.createElement('div');
  infoCard.className = 'card';

  const infoTitle = doc.createElement('h2');
  infoTitle.className = 'card-title';
  infoTitle.textContent = 'Runtime Environment';

  const infoList = doc.createElement('dl');
  infoList.className = 'info-list';

  const addRow = (term: string, value: string): HTMLElement => {
    const row = doc.createElement('div');
    row.className = 'info-row';
    const dt = doc.createElement('dt');
    dt.textContent = term;
    const dd = doc.createElement('dd');
    dd.textContent = value;
    row.append(dt, dd);
    infoList.appendChild(row);
    return dd;
  };

  const appValue = addRow('App', '—');
  const electronValue = addRow('Electron', '—');
  const chromeValue = addRow('Chromium', '—');
  const nodeValue = addRow('Node.js', '—');
  const platformValue = addRow('Platform', '—');

  infoCard.append(infoTitle, infoList);

  // Interactive IPC ping card
  const ipcCard = doc.createElement('div');
  ipcCard.className = 'card';

  const ipcTitle = doc.createElement('h2');
  ipcTitle.className = 'card-title';
  ipcTitle.textContent = 'Main Process IPC';

  const ipcText = doc.createElement('p');
  ipcText.className = 'card-text';
  ipcText.textContent =
    'Sandboxed renderer communicates safely with the main process through the typed preload bridge.';

  const actions = doc.createElement('div');
  actions.className = 'card-actions';

  const pingButton = doc.createElement('button');
  pingButton.type = 'button';
  pingButton.className = 'action-button';
  pingButton.textContent = 'Test Main Process IPC';

  const statusText = doc.createElement('p');
  statusText.className = 'ipc-status';
  statusText.dataset.testid = 'ipc-status';
  statusText.textContent = api
    ? 'Click the button to send a ping to the main process.'
    : 'Preload IPC bridge unavailable (running outside Electron).';

  if (!api) {
    pingButton.disabled = true;
  } else {
    pingButton.addEventListener('click', () => {
      pingButton.disabled = true;
      statusText.textContent = 'Sending ping…';

      void api
        .ping('Hello from renderer')
        .then((result) => {
          statusText.textContent = `${result.reply} (${result.timestamp})`;
        })
        .catch((error: unknown) => {
          const message = error instanceof Error ? error.message : 'IPC request failed';
          statusText.textContent = `Error: ${message}`;
        })
        .finally(() => {
          pingButton.disabled = false;
        });
    });
  }

  actions.append(pingButton);
  ipcCard.append(ipcTitle, ipcText, actions, statusText);

  grid.append(infoCard, ipcCard);
  container.appendChild(grid);

  if (api) {
    void api
      .getAppInfo()
      .then((info) => {
        if (!container.isConnected) return;
        appValue.textContent = `${info.name} v${info.version}`;
        electronValue.textContent = info.versions.electron;
        chromeValue.textContent = info.versions.chrome;
        nodeValue.textContent = info.versions.node;
        platformValue.textContent = info.platform;
      })
      .catch(() => {
        if (!container.isConnected) return;
        appValue.textContent = 'Unavailable';
      });
  }
}

interface SampleRecord {
  id: string;
  symbol: string;
  category: string;
  limit: string;
  status: string;
}

const SAMPLE_RECORDS: readonly SampleRecord[] = [
  { id: '01', symbol: 'WIN', category: 'Derivatives', limit: '250', status: 'Active' },
  { id: '02', symbol: 'WDO', category: 'Derivatives', limit: '180', status: 'Active' },
  { id: '03', symbol: 'PETR4', category: 'Equities', limit: '5,000', status: 'Active' },
  { id: '04', symbol: 'VALE3', category: 'Equities', limit: '3,200', status: 'Review' },
  { id: '05', symbol: 'ITUB4', category: 'Equities', limit: '4,500', status: 'Active' },
];

function renderDatabaseView(container: HTMLElement, doc: Document): void {
  const wrapper = doc.createElement('div');
  wrapper.className = 'table-container';

  const table = doc.createElement('table');
  table.className = 'data-table';

  const caption = doc.createElement('caption');
  caption.className = 'visually-hidden';
  caption.textContent = 'Sample records demonstrating responsive table layout';
  table.appendChild(caption);

  const thead = doc.createElement('thead');
  const headerRow = doc.createElement('tr');
  for (const col of ['ID', 'Symbol', 'Category', 'Limit', 'Status']) {
    const th = doc.createElement('th');
    th.scope = 'col';
    th.textContent = col;
    headerRow.appendChild(th);
  }
  thead.appendChild(headerRow);

  const tbody = doc.createElement('tbody');
  for (const record of SAMPLE_RECORDS) {
    const row = doc.createElement('tr');
    for (const value of [record.id, record.symbol, record.category, record.limit, record.status]) {
      const td = doc.createElement('td');
      td.textContent = value;
      row.appendChild(td);
    }
    tbody.appendChild(row);
  }

  table.append(thead, tbody);
  wrapper.appendChild(table);
  container.appendChild(wrapper);
}

function makePlaceholderView(
  id: ViewId,
  label: string,
  title: string,
  description: string,
): ViewDefinition {
  return {
    id,
    label,
    title,
    description,
    renderData: (container, doc) => {
      container.appendChild(createPlaceholderCard(doc, id));
    },
  };
}

export const VIEWS: Record<ViewId, ViewDefinition> = {
  home: {
    id: 'home',
    label: 'Home',
    title: 'Electron Template',
    description:
      'A secure, modern desktop starter powered by Electron Forge, Vite, TypeScript, and context-isolated IPC.',
    renderData: renderHomeView,
  },
  download: makePlaceholderView(
    'download',
    'Downloads',
    'Downloads',
    'Manage file downloads, imports, and batch fetch tasks.',
  ),
  money: makePlaceholderView(
    'money',
    'Finance',
    'Finance',
    'Track portfolios, balances, margins, or cost breakdowns.',
  ),
  world: makePlaceholderView(
    'world',
    'Global',
    'Global',
    'Inspect regions, markets, locales, or external services.',
  ),
  barchart: makePlaceholderView(
    'barchart',
    'Analytics',
    'Analytics',
    'Display charts, metrics, trends, and KPI dashboards.',
  ),
  list: makePlaceholderView(
    'list',
    'Lists',
    'Lists',
    'Organize watchlists, queues, checklists, or activity feeds.',
  ),
  database: {
    id: 'database',
    label: 'Database',
    title: 'Database',
    description: 'Browse structured records inside the responsive, properly nested workspace grid.',
    renderData: renderDatabaseView,
  },
  search: makePlaceholderView(
    'search',
    'Search',
    'Search',
    'Filter and query records across local storage or remote APIs.',
  ),
  plane: makePlaceholderView(
    'plane',
    'Dispatch',
    'Dispatch',
    'Send reports, trigger exports, or dispatch background jobs.',
  ),
  code: makePlaceholderView(
    'code',
    'Code',
    'Code',
    'Inspect scripts, schemas, configurations, or developer tools.',
  ),
  agent: makePlaceholderView(
    'agent',
    'Privacy',
    'Privacy',
    'Configure credentials, permissions, and security controls.',
  ),
};
