export const VIEW_IDS = [
  'home',
  'download',
  'money',
  'world',
  'barchart',
  'list',
  'database',
  'search',
  'plane',
  'code',
  'agent',
] as const;

export type ViewId = (typeof VIEW_IDS)[number];

export function isViewId(value: unknown): value is ViewId {
  return typeof value === 'string' && (VIEW_IDS as readonly string[]).includes(value);
}

export const IPC_CHANNELS = {
  APP_GET_INFO: 'app:get-info',
  APP_PING: 'app:ping',
  SHELL_OPEN_EXTERNAL: 'shell:open-external',
  MENU_NAVIGATE: 'menu:navigate',
} as const;

export interface AppInfo {
  name: string;
  version: string;
  platform: string;
  versions: {
    electron: string;
    chrome: string;
    node: string;
  };
}

export interface PingResult {
  reply: string;
  timestamp: string;
}

export interface ElectronApi {
  getAppInfo(): Promise<AppInfo>;
  ping(message: string): Promise<PingResult>;
  openExternal(url: string): Promise<void>;
  onMenuNavigate(listener: (viewId: ViewId) => void): () => void;
}
