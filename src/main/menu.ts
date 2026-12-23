import { app, Menu, type MenuItemConstructorOptions } from 'electron';
import type { ViewId } from '../shared/ipc';

interface NavShortcut {
  id: ViewId;
  label: string;
  accelerator?: string;
}

const NAV_SHORTCUTS: readonly NavShortcut[] = [
  { id: 'home', label: 'Home', accelerator: 'CmdOrCtrl+1' },
  { id: 'download', label: 'Downloads', accelerator: 'CmdOrCtrl+2' },
  { id: 'money', label: 'Finance', accelerator: 'CmdOrCtrl+3' },
  { id: 'world', label: 'Global', accelerator: 'CmdOrCtrl+4' },
  { id: 'barchart', label: 'Analytics', accelerator: 'CmdOrCtrl+5' },
  { id: 'list', label: 'Lists', accelerator: 'CmdOrCtrl+6' },
  { id: 'database', label: 'Database', accelerator: 'CmdOrCtrl+7' },
  { id: 'search', label: 'Search', accelerator: 'CmdOrCtrl+8' },
  { id: 'plane', label: 'Dispatch', accelerator: 'CmdOrCtrl+9' },
  { id: 'code', label: 'Code' },
  { id: 'agent', label: 'Privacy' },
];

export function buildApplicationMenu(onNavigate: (viewId: ViewId) => void): void {
  const isMac = process.platform === 'darwin';
  const isDev = !app.isPackaged;

  const template: MenuItemConstructorOptions[] = [
    ...(isMac ? [{ role: 'appMenu' as const }] : []),
    { role: 'fileMenu' },
    { role: 'editMenu' },
    {
      label: 'View',
      submenu: [
        ...(isDev
          ? [
              { role: 'reload' as const },
              { role: 'forceReload' as const },
              { role: 'toggleDevTools' as const },
              { type: 'separator' as const },
            ]
          : []),
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Navigate',
      submenu: NAV_SHORTCUTS.map((item) => ({
        label: item.label,
        accelerator: item.accelerator,
        click: () => onNavigate(item.id),
      })),
    },
    { role: 'windowMenu' },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}
