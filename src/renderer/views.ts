import type { ElectronApi, ViewId } from '../shared/ipc';
import { createIconElement, createUiIcon, type UiIconName } from './icons';

export type ViewGroup = 'Workspace' | 'Operations' | 'Tools';

export interface ViewDefinition {
  id: ViewId;
  group: ViewGroup;
  label: string;
  title: string;
  description: string;
  shortcut?: string;
  renderData: (
    container: HTMLElement,
    doc: Document,
    api?: ElectronApi,
    onNavigate?: (viewId: ViewId) => void,
  ) => void;
}

function createCodeEl(doc: Document, text: string): HTMLElement {
  const code = doc.createElement('code');
  code.className = 'inline-code';
  code.textContent = text;
  return code;
}

function createStatTile(
  doc: Document,
  label: string,
  value: string,
  iconName: UiIconName,
  accent?: 'success' | 'neutral',
): HTMLElement {
  const tile = doc.createElement('div');
  tile.className = 'stat-tile';

  const header = doc.createElement('div');
  header.className = 'stat-tile-header';

  const labelEl = doc.createElement('span');
  labelEl.className = 'stat-label';
  labelEl.textContent = label;

  const iconWrap = doc.createElement('span');
  iconWrap.className = accent === 'success' ? 'stat-icon is-success' : 'stat-icon';
  iconWrap.appendChild(createUiIcon(doc, iconName, 16));

  header.append(labelEl, iconWrap);

  const valueEl = doc.createElement('span');
  valueEl.className = 'stat-value';
  valueEl.textContent = value;

  tile.append(header, valueEl);
  return tile;
}

function renderHomeView(
  container: HTMLElement,
  doc: Document,
  api?: ElectronApi,
  onNavigate?: (viewId: ViewId) => void,
): void {
  // 1. Status Strip
  const statStrip = doc.createElement('div');
  statStrip.className = 'stat-strip';
  statStrip.append(
    createStatTile(doc, 'Security', 'Hardened', 'shield', 'success'),
    createStatTile(doc, 'Isolation', 'Sandboxed', 'layers', 'success'),
    createStatTile(doc, 'Views', '11 Ready', 'sparkles'),
    createStatTile(
      doc,
      'IPC Bridge',
      api ? 'Connected' : 'Preview',
      'activity',
      api ? 'success' : 'neutral',
    ),
  );

  // 2. Bento Grid: Runtime Environment + IPC Playground
  const grid = doc.createElement('div');
  grid.className = 'card-grid';

  const infoCard = doc.createElement('article');
  infoCard.className = 'card';

  const infoHeader = doc.createElement('div');
  infoHeader.className = 'card-header';
  const infoIcon = doc.createElement('span');
  infoIcon.className = 'card-icon';
  infoIcon.appendChild(createUiIcon(doc, 'layers', 18));
  const infoTitle = doc.createElement('h2');
  infoTitle.className = 'card-title';
  infoTitle.textContent = 'Runtime Environment';
  infoHeader.append(infoIcon, infoTitle);

  const infoList = doc.createElement('dl');
  infoList.className = 'info-list';

  const addRow = (term: string, value: string): HTMLElement => {
    const row = doc.createElement('div');
    row.className = 'info-row';
    const dt = doc.createElement('dt');
    dt.textContent = term;
    const dd = doc.createElement('dd');
    const badge = doc.createElement('span');
    badge.className = 'value-badge';
    badge.textContent = value;
    dd.appendChild(badge);
    row.append(dt, dd);
    infoList.appendChild(row);
    return badge;
  };

  const appValue = addRow('App', '—');
  const electronValue = addRow('Electron', '—');
  const chromeValue = addRow('Chromium', '—');
  const nodeValue = addRow('Node.js', '—');
  const platformValue = addRow('Platform', '—');

  infoCard.append(infoHeader, infoList);

  const ipcCard = doc.createElement('article');
  ipcCard.className = 'card';

  const ipcHeader = doc.createElement('div');
  ipcHeader.className = 'card-header';
  const ipcIcon = doc.createElement('span');
  ipcIcon.className = 'card-icon';
  ipcIcon.appendChild(createUiIcon(doc, 'terminal', 18));
  const ipcTitle = doc.createElement('h2');
  ipcTitle.className = 'card-title';
  ipcTitle.textContent = 'Main Process IPC';
  ipcHeader.append(ipcIcon, ipcTitle);

  const ipcText = doc.createElement('p');
  ipcText.className = 'card-text';
  ipcText.textContent =
    'Sandboxed renderer communicates safely with the main process through the typed preload bridge.';

  const actions = doc.createElement('div');
  actions.className = 'ipc-controls';

  const msgInput = doc.createElement('input');
  msgInput.type = 'text';
  msgInput.className = 'text-input';
  msgInput.placeholder = 'Hello from renderer';
  msgInput.setAttribute('aria-label', 'IPC ping message');

  const pingButton = doc.createElement('button');
  pingButton.type = 'button';
  pingButton.className = 'action-button';
  pingButton.textContent = 'Test Main Process IPC';

  const consoleBox = doc.createElement('div');
  consoleBox.className = 'ipc-console';

  const statusText = doc.createElement('p');
  statusText.className = 'ipc-status';
  statusText.dataset.testid = 'ipc-status';
  statusText.textContent = api
    ? 'Click the button to send a ping to the main process.'
    : 'Preload IPC bridge unavailable (running outside Electron).';

  const latencyMeta = doc.createElement('span');
  latencyMeta.className = 'ipc-latency';
  latencyMeta.textContent = '';

  consoleBox.append(statusText, latencyMeta);

  if (!api) {
    pingButton.disabled = true;
    msgInput.disabled = true;
  } else {
    const sendPing = (): void => {
      const payload = msgInput.value.trim() || 'Hello from renderer';
      pingButton.disabled = true;
      statusText.textContent = 'Sending ping…';
      latencyMeta.textContent = '';
      const started = performance.now();

      void api
        .ping(payload)
        .then((result) => {
          const elapsed = Math.max(0, Math.round(performance.now() - started));
          statusText.textContent = `${result.reply} (${result.timestamp})`;
          latencyMeta.textContent = `Round-trip: ${elapsed} ms`;
        })
        .catch((error: unknown) => {
          const message = error instanceof Error ? error.message : 'IPC request failed';
          statusText.textContent = `Error: ${message}`;
          latencyMeta.textContent = '';
        })
        .finally(() => {
          pingButton.disabled = false;
        });
    };

    pingButton.addEventListener('click', sendPing);
    msgInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        sendPing();
      }
    });
  }

  actions.append(msgInput, pingButton);
  ipcCard.append(ipcHeader, ipcText, actions, consoleBox);
  grid.append(infoCard, ipcCard);

  // 3. Quick Access Cards
  const quickSection = doc.createElement('div');
  quickSection.className = 'quick-section';

  const quickHeading = doc.createElement('h2');
  quickHeading.className = 'section-heading';
  quickHeading.textContent = 'Quick Access';

  const quickGrid = doc.createElement('div');
  quickGrid.className = 'quick-grid';

  const quickTargets: readonly { id: ViewId; subtitle: string }[] = [
    { id: 'database', subtitle: 'Filterable records table' },
    { id: 'barchart', subtitle: 'SVG metrics & bar chart' },
    { id: 'code', subtitle: 'Scripts & config blueprint' },
    { id: 'agent', subtitle: 'Security & privacy hub' },
  ];

  for (const target of quickTargets) {
    const view = VIEWS[target.id];
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'quick-card';
    btn.addEventListener('click', () => {
      onNavigate?.(target.id);
    });

    const iconWrap = doc.createElement('span');
    iconWrap.className = 'quick-card-icon';
    iconWrap.appendChild(createIconElement(doc, target.id, 20));

    const textWrap = doc.createElement('span');
    textWrap.className = 'quick-card-text';
    const titleEl = doc.createElement('span');
    titleEl.className = 'quick-card-title';
    titleEl.textContent = view.label;
    const subEl = doc.createElement('span');
    subEl.className = 'quick-card-sub';
    subEl.textContent = target.subtitle;
    textWrap.append(titleEl, subEl);

    const arrow = doc.createElement('span');
    arrow.className = 'quick-card-arrow';
    arrow.appendChild(createUiIcon(doc, 'arrowRight', 16));

    btn.append(iconWrap, textWrap, arrow);
    quickGrid.appendChild(btn);
  }

  quickSection.append(quickHeading, quickGrid);
  container.append(statStrip, grid, quickSection);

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
  category: 'Derivatives' | 'Equities';
  limit: string;
  status: 'Active' | 'Review';
}

const SAMPLE_RECORDS: readonly SampleRecord[] = [
  { id: '01', symbol: 'WIN', category: 'Derivatives', limit: '250', status: 'Active' },
  { id: '02', symbol: 'WDO', category: 'Derivatives', limit: '180', status: 'Active' },
  { id: '03', symbol: 'PETR4', category: 'Equities', limit: '5,000', status: 'Active' },
  { id: '04', symbol: 'VALE3', category: 'Equities', limit: '3,200', status: 'Review' },
  { id: '05', symbol: 'ITUB4', category: 'Equities', limit: '4,500', status: 'Active' },
];

const CATEGORIES = ['All', 'Derivatives', 'Equities'] as const;
type CategoryFilter = (typeof CATEGORIES)[number];

function renderDatabaseView(container: HTMLElement, doc: Document): void {
  let query = '';
  let activeCategory: CategoryFilter = 'All';

  const toolbar = doc.createElement('div');
  toolbar.className = 'table-toolbar';

  const searchWrap = doc.createElement('div');
  searchWrap.className = 'search-field';
  const searchIcon = doc.createElement('span');
  searchIcon.className = 'search-field-icon';
  searchIcon.appendChild(createUiIcon(doc, 'search', 16));

  const searchInput = doc.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'search-input';
  searchInput.dataset.testid = 'db-search';
  searchInput.placeholder = 'Filter by symbol, category, or status…';
  searchInput.setAttribute('aria-label', 'Filter database records');
  searchWrap.append(searchIcon, searchInput);

  const filterGroup = doc.createElement('div');
  filterGroup.className = 'filter-pills';
  filterGroup.setAttribute('role', 'group');
  filterGroup.setAttribute('aria-label', 'Filter by category');

  const pillButtons = new Map<CategoryFilter, HTMLButtonElement>();
  for (const cat of CATEGORIES) {
    const pill = doc.createElement('button');
    pill.type = 'button';
    pill.className = cat === 'All' ? 'filter-pill is-selected' : 'filter-pill';
    pill.dataset.category = cat;
    pill.setAttribute('aria-pressed', cat === 'All' ? 'true' : 'false');
    pill.textContent = cat;
    pillButtons.set(cat, pill);
    filterGroup.appendChild(pill);
  }

  const countBadge = doc.createElement('span');
  countBadge.className = 'count-badge';
  countBadge.dataset.testid = 'db-count';

  toolbar.append(searchWrap, filterGroup, countBadge);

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
  const columns: readonly { label: string; numeric?: boolean }[] = [
    { label: 'ID', numeric: true },
    { label: 'Symbol' },
    { label: 'Category' },
    { label: 'Limit', numeric: true },
    { label: 'Status' },
  ];
  for (const col of columns) {
    const th = doc.createElement('th');
    th.scope = 'col';
    if (col.numeric) th.className = 'is-numeric';
    th.textContent = col.label;
    headerRow.appendChild(th);
  }
  thead.appendChild(headerRow);

  const tbody = doc.createElement('tbody');
  table.append(thead, tbody);
  wrapper.appendChild(table);

  const updateRows = (): void => {
    const normalized = query.trim().toLowerCase();
    const filtered = SAMPLE_RECORDS.filter((record) => {
      if (activeCategory !== 'All' && record.category !== activeCategory) {
        return false;
      }
      if (!normalized) return true;
      return (
        record.symbol.toLowerCase().includes(normalized) ||
        record.category.toLowerCase().includes(normalized) ||
        record.status.toLowerCase().includes(normalized) ||
        record.id.toLowerCase().includes(normalized)
      );
    });

    countBadge.textContent = `${filtered.length} of ${SAMPLE_RECORDS.length}`;
    tbody.replaceChildren();

    if (filtered.length === 0) {
      const emptyRow = doc.createElement('tr');
      const emptyCell = doc.createElement('td');
      emptyCell.colSpan = 5;
      emptyCell.className = 'table-empty';
      emptyCell.textContent = 'No records match your current filter.';
      emptyRow.appendChild(emptyCell);
      tbody.appendChild(emptyRow);
      return;
    }

    for (const record of filtered) {
      const row = doc.createElement('tr');

      const idTd = doc.createElement('td');
      idTd.className = 'is-numeric cell-muted';
      idTd.textContent = record.id;

      const symbolTd = doc.createElement('td');
      symbolTd.className = 'cell-symbol';
      symbolTd.textContent = record.symbol;

      const categoryTd = doc.createElement('td');
      categoryTd.textContent = record.category;

      const limitTd = doc.createElement('td');
      limitTd.className = 'is-numeric';
      limitTd.textContent = record.limit;

      const statusTd = doc.createElement('td');
      const badge = doc.createElement('span');
      badge.className = record.status === 'Active' ? 'badge badge-success' : 'badge badge-warning';
      badge.textContent = record.status;
      statusTd.appendChild(badge);

      row.append(idTd, symbolTd, categoryTd, limitTd, statusTd);
      tbody.appendChild(row);
    }
  };

  searchInput.addEventListener('input', () => {
    query = searchInput.value;
    updateRows();
  });

  filterGroup.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>('button[data-category]');
    const nextCat = button?.dataset.category as CategoryFilter | undefined;
    if (!nextCat || !pillButtons.has(nextCat)) return;

    activeCategory = nextCat;
    for (const [cat, pill] of pillButtons.entries()) {
      const isSelected = cat === activeCategory;
      pill.classList.toggle('is-selected', isSelected);
      pill.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    }
    updateRows();
  });

  updateRows();
  container.append(toolbar, wrapper);
}

interface ChartPoint {
  day: string;
  value: number;
}

const WEEKLY_ACTIVITY: readonly ChartPoint[] = [
  { day: 'Mon', value: 42 },
  { day: 'Tue', value: 68 },
  { day: 'Wed', value: 54 },
  { day: 'Thu', value: 86 },
  { day: 'Fri', value: 73 },
  { day: 'Sat', value: 38 },
  { day: 'Sun', value: 61 },
];

function renderAnalyticsView(container: HTMLElement, doc: Document): void {
  const stats = doc.createElement('div');
  stats.className = 'stat-strip stat-strip-3';
  stats.append(
    createStatTile(doc, 'Throughput', '422 req/h', 'activity', 'success'),
    createStatTile(doc, 'Avg Latency', '18 ms', 'terminal'),
    createStatTile(doc, 'Success Rate', '99.8%', 'shield', 'success'),
  );

  const card = doc.createElement('article');
  card.className = 'card chart-card';

  const header = doc.createElement('div');
  header.className = 'chart-header';
  const titleWrap = doc.createElement('div');
  const title = doc.createElement('h2');
  title.className = 'card-title';
  title.textContent = 'Weekly Activity Overview';
  const subtitle = doc.createElement('p');
  subtitle.className = 'card-subtitle';
  subtitle.textContent = 'Pure CSS/DOM visualization — zero external charting dependencies.';
  titleWrap.append(title, subtitle);

  const legend = doc.createElement('span');
  legend.className = 'badge badge-accent';
  legend.textContent = 'Last 7 days';
  header.append(titleWrap, legend);

  const maxVal = Math.max(...WEEKLY_ACTIVITY.map((p) => p.value));
  const chart = doc.createElement('div');
  chart.className = 'bar-chart';
  chart.setAttribute('role', 'img');
  chart.setAttribute('aria-label', 'Bar chart showing weekly activity from Monday to Sunday');

  for (const point of WEEKLY_ACTIVITY) {
    const col = doc.createElement('div');
    col.className = 'bar-col';

    const valLabel = doc.createElement('span');
    valLabel.className = 'bar-value';
    valLabel.textContent = String(point.value);

    const track = doc.createElement('div');
    track.className = 'bar-track';

    const fill = doc.createElement('div');
    fill.className = 'bar-fill';
    fill.style.height = `${Math.round((point.value / maxVal) * 100)}%`;
    fill.title = `${point.day}: ${point.value}`;

    track.appendChild(fill);

    const dayLabel = doc.createElement('span');
    dayLabel.className = 'bar-label';
    dayLabel.textContent = point.day;

    col.append(valLabel, track, dayLabel);
    chart.appendChild(col);
  }

  card.append(header, chart);
  container.append(stats, card);
}

function renderBlueprintView(
  container: HTMLElement,
  doc: Document,
  viewId: ViewId,
  label: string,
  onNavigate?: (viewId: ViewId) => void,
): void {
  const card = doc.createElement('article');
  card.className = 'card blueprint-card';

  const top = doc.createElement('div');
  top.className = 'blueprint-top';

  const medallion = doc.createElement('div');
  medallion.className = 'blueprint-medallion';
  medallion.appendChild(createIconElement(doc, viewId, 28));

  const headingWrap = doc.createElement('div');
  const heading = doc.createElement('h2');
  heading.className = 'card-title';
  heading.textContent = `${label} Blueprint`;

  const body = doc.createElement('p');
  body.className = 'card-text';
  body.append(
    'This workspace is wired into navigation, shortcuts, and the command palette. Replace the renderer for ',
    createCodeEl(doc, viewId),
    ' to build your feature.',
  );

  headingWrap.append(heading, body);
  top.append(medallion, headingWrap);

  const steps = doc.createElement('ol');
  steps.className = 'blueprint-steps';

  const stepSpecs: readonly { title: string; file: string; detail: string }[] = [
    {
      title: 'View UI',
      file: 'src/renderer/views.ts',
      detail: 'Render safe DOM components inside the workspace container.',
    },
    {
      title: 'Main IPC',
      file: 'src/main/ipc.ts',
      detail: 'Register a validated ipcMain.handle channel for privileged work.',
    },
    {
      title: 'Preload API',
      file: 'src/preload/preload.ts',
      detail: 'Expose a minimal typed method via contextBridge.',
    },
  ];

  for (const spec of stepSpecs) {
    const li = doc.createElement('li');
    li.className = 'blueprint-step';
    const titleEl = doc.createElement('strong');
    titleEl.textContent = spec.title;
    const descEl = doc.createElement('span');
    descEl.className = 'blueprint-step-desc';
    descEl.textContent = spec.detail;
    li.append(titleEl, createCodeEl(doc, spec.file), descEl);
    steps.appendChild(li);
  }

  const footer = doc.createElement('div');
  footer.className = 'blueprint-footer';
  const homeBtn = doc.createElement('button');
  homeBtn.type = 'button';
  homeBtn.className = 'secondary-button';
  homeBtn.textContent = 'Back to Home Overview';
  homeBtn.addEventListener('click', () => {
    onNavigate?.('home');
  });
  footer.appendChild(homeBtn);

  card.append(top, steps, footer);
  container.appendChild(card);
}

function makePlaceholderView(
  id: ViewId,
  group: ViewGroup,
  label: string,
  title: string,
  description: string,
  shortcut?: string,
): ViewDefinition {
  return {
    id,
    group,
    label,
    title,
    description,
    shortcut,
    renderData: (container, doc, _api, onNavigate) => {
      renderBlueprintView(container, doc, id, label, onNavigate);
    },
  };
}

export const VIEWS: Record<ViewId, ViewDefinition> = {
  home: {
    id: 'home',
    group: 'Workspace',
    label: 'Home',
    title: 'Electron Template',
    description:
      'A secure, modern desktop starter powered by Electron Forge, Vite, TypeScript, and context-isolated IPC.',
    shortcut: '1',
    renderData: renderHomeView,
  },
  barchart: {
    id: 'barchart',
    group: 'Workspace',
    label: 'Analytics',
    title: 'Analytics',
    description: 'Track metrics, trends, and activity snapshots with lightweight native visuals.',
    shortcut: '5',
    renderData: renderAnalyticsView,
  },
  database: {
    id: 'database',
    group: 'Workspace',
    label: 'Database',
    title: 'Database',
    description: 'Browse, search, and filter structured records inside the responsive workspace.',
    shortcut: '7',
    renderData: renderDatabaseView,
  },
  list: makePlaceholderView(
    'list',
    'Workspace',
    'Lists',
    'Lists',
    'Organize watchlists, queues, checklists, or activity feeds.',
    '6',
  ),
  download: makePlaceholderView(
    'download',
    'Operations',
    'Downloads',
    'Downloads',
    'Manage file downloads, imports, and batch fetch tasks.',
    '2',
  ),
  money: makePlaceholderView(
    'money',
    'Operations',
    'Finance',
    'Finance',
    'Track portfolios, balances, margins, or cost breakdowns.',
    '3',
  ),
  world: makePlaceholderView(
    'world',
    'Operations',
    'Global',
    'Global',
    'Inspect regions, markets, locales, or external services.',
    '4',
  ),
  plane: makePlaceholderView(
    'plane',
    'Operations',
    'Dispatch',
    'Dispatch',
    'Send reports, trigger exports, or dispatch background jobs.',
    '9',
  ),
  search: makePlaceholderView(
    'search',
    'Tools',
    'Search',
    'Search',
    'Filter and query records across local storage or remote APIs.',
    '8',
  ),
  code: makePlaceholderView(
    'code',
    'Tools',
    'Code',
    'Code',
    'Inspect scripts, schemas, configurations, or developer tools.',
  ),
  agent: makePlaceholderView(
    'agent',
    'Tools',
    'Privacy',
    'Privacy',
    'Configure credentials, permissions, and security controls.',
  ),
};
