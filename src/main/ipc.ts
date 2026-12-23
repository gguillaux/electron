import { app, ipcMain, shell } from 'electron';
import { IPC_CHANNELS, type AppInfo, type PingResult } from '../shared/ipc';
import { isAllowedExternalUrl } from './security';

const MAX_PING_LENGTH = 200;

export function registerIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.APP_GET_INFO, (): AppInfo => {
    return {
      name: app.getName(),
      version: app.getVersion(),
      platform: process.platform,
      versions: {
        electron: process.versions.electron,
        chrome: process.versions.chrome,
        node: process.versions.node,
      },
    };
  });

  ipcMain.handle(IPC_CHANNELS.APP_PING, (_event, message: unknown): PingResult => {
    if (typeof message !== 'string') {
      throw new Error('Ping message must be a string.');
    }

    const clean = message.trim().slice(0, MAX_PING_LENGTH);
    return {
      reply: clean.length > 0 ? `Pong: ${clean}` : 'Pong',
      timestamp: new Date().toISOString(),
    };
  });

  ipcMain.handle(IPC_CHANNELS.SHELL_OPEN_EXTERNAL, async (_event, url: unknown): Promise<void> => {
    if (typeof url !== 'string' || !isAllowedExternalUrl(url)) {
      throw new Error('Refused to open disallowed external URL.');
    }

    await shell.openExternal(url);
  });
}
