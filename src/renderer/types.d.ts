import type { ElectronApi } from '../shared/ipc';

declare global {
  interface Window {
    readonly electronApi?: ElectronApi;
  }
}

export {};
