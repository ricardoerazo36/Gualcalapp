import { invoke } from '@tauri-apps/api/core';
import type { AppInfo } from '@/types';

// Thin wrappers so components never import `@tauri-apps/api` directly;
// makes mocking and future command evolution painless.
export async function getAppInfo(): Promise<AppInfo> {
  return invoke<AppInfo>('get_app_info');
}

export async function saveLocalConfig(config: unknown): Promise<void> {
  await invoke<void>('save_local_config', { config: JSON.stringify(config) });
}

export async function loadLocalConfig<T>(): Promise<T> {
  const raw = await invoke<string>('load_local_config');
  return JSON.parse(raw) as T;
}
