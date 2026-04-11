import i18next from "i18next";
import { initReactI18next } from "react-i18next";

// Handle potential ESM default export mismatch where i18next might be an object containing default
// @ts-ignore
const i18n = i18next.default || i18next;

const resources = {
  ar: {
    translation: {
      "dashboard": "لوحة التحكم",
      "sales": "المبيعات",
      "inventory": "المخزون",
      "search_menu": "بحث في القائمة...",
      "trial_days_left": "متبقي {{count}} أيام",
      "trial_expired": "انتهت الفترة التجريبية",
      "status_online": "متصل",
      "status_offline": "غير متصل",
      "language": "English",
      "logout": "تسجيل خروج"
    }
  },
  en: {
    translation: {
      "dashboard": "Dashboard",
      "sales": "Sales",
      "inventory": "Inventory",
      "search_menu": "Search menu...",
      "trial_days_left": "{{count}} days left",
      "trial_expired": "Trial Expired",
      "status_online": "Online",
      "status_offline": "Offline",
      "language": "عربي",
      "logout": "Logout"
    }
  }
};

if (!i18n.isInitialized) {
  i18n
    .use(initReactI18next)
    .init({
      resources,
      lng: "ar", // default language
      interpolation: {
        escapeValue: false 
      }
    });
}

export default i18n;