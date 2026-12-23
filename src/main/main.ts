import path from 'node:path';
import { app, BrowserWindow } from 'electron';
import { IPC_CHANNELS, type ViewId } from '../shared/ipc';
import { registerIpcHandlers } from './ipc';
import { buildApplicationMenu } from './menu';
import { applySecurityHeaders, hardenWindowNavigation } from './security';

function createWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1280,
    height: 760,
    minWidth: 800,
    minHeight: 540,
    show: false,
    backgroundColor: '#f5f5f5',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  });

  win.once('ready-to-show', () => {
    win.show();
  });

  hardenWindowNavigation(win, MAIN_WINDOW_VITE_DEV_SERVER_URL);

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    void win.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    void win.loadFile(path.join(__dirname, '../renderer', MAIN_WINDOW_VITE_NAME, 'index.html'));
  }

  return win;
}

function sendNavigateToFocusedWindow(viewId: ViewId): void {
  const target = BrowserWindow.getFocusedWindow() ?? BrowserWindow.getAllWindows()[0];
  if (target && !target.isDestroyed()) {
    target.webContents.send(IPC_CHANNELS.MENU_NAVIGATE, viewId);
  }
}

app.whenReady().then(() => {
  applySecurityHeaders(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  registerIpcHandlers();
  buildApplicationMenu(sendNavigateToFocusedWindow);
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
