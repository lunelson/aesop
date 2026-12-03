import { appId } from "virtual:generated-list";

export type Settings = {
  appId?: string;
  sidebarWidth?: number;
};

const storageKey = `aesop-settings-${appId}`;
const defaultValue = { appId };

export const updateSettings = (settings: Settings) => {
  const storageValue = localStorage.getItem(storageKey);
  let storageSettings = defaultValue;
  try {
    if (storageValue) storageSettings = JSON.parse(storageValue);
  } catch (e) {}
  localStorage.setItem(storageKey, JSON.stringify({ ...storageSettings, ...settings }));
};

export const getSettings = (): Settings => {
  const storageValue = localStorage.getItem(storageKey);
  let storageSettings = defaultValue;
  try {
    if (storageValue) storageSettings = JSON.parse(storageValue);
  } catch (e) {}
  return storageSettings as Settings;
};
