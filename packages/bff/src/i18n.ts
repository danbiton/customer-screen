import i18next, { type InitOptions } from 'i18next';
import he from './locales/he.json';
import en from './locales/en.json';

const i18n = i18next.createInstance();

const options: InitOptions = {
  lng: 'he',
  fallbackLng: 'he',
  resources: {
    he: { translation: he },
    en: { translation: en },
  },
};

void i18n.init(options);

export const t = i18n.t.bind(i18n);
