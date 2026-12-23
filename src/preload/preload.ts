import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';
import {
  IPC_CHANNELS,
  isViewId,
  type AppInfo,
  type ElectronApi,
  type PingResult,
  type ViewId,
} from '../shared/ipc';

const api: ElectronApi = {
  getAppInfo: (): Promise<AppInfo> => ipcRenderer.invoke(IPC_CHANNELS.APP_GET_INFO),
  ping: (message: string): Promise<PingResult> =>
    ipcRenderer.invoke(IPC_CHANNELS.APP_PING, message),
  openExternal: (url: string): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.SHELL_OPEN_EXTERNAL, url),
  onMenuNavigate: (listener: (viewId: ViewId) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, viewId: unknown): void => {
      if (isViewId(viewId)) {
        listener(viewId);
      }
    };

    ipcRenderer.on(IPC_CHANNELS.MENU_NAVIGATE, wrapped);
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.MENU_NAVIGATE, wrapped);
    };
  },
};

contextBridge.exposeInMainWorld('electronApi', api);
