import { getLocales } from 'expo-localization';
import { create } from 'zustand';

import type { AppLanguage } from '@/i18n/languages';

interface SettingsState {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  language: getLocales()[0]?.languageCode === 'vi' ? 'vi' : 'en',
  setLanguage: (language) => set({ language }),
}));
