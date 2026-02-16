
# TITAN ERP System

نظام تخطيط موارد المؤسسات متكامل (POS, HR, CRM, Finance) مبني باستخدام تقنيات الويب الحديثة ويعمل كتطبيق سطح مكتب.

## 🛠 التقنيات المستخدمة
- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend/Desktop**: Electron + Better-SQLite3
- **Design**: Glassmorphism UI

## 🚀 التشغيل لأول مرة (Development)

1. تثبيت الحزم:
   ```bash
   npm install
   ```

2. تشغيل وضع التطوير (واجهة + إلكترون):
   ```bash
   npm run electron:dev
   ```

## 📦 بناء النسخة النهائية (Production EXE)

لإنشاء ملف التثبيت `.exe`:

1. تأكد من وجود أيقونة التطبيق في المسار `assets/icon.png`.
2. نفذ الأمر التالي:
   ```bash
   npm run electron:build
   ```
3. ستجد ملف التثبيت في مجلد `release`.

## 🗄 قاعدة البيانات
يتم إنشاء قاعدة البيانات `titan_erp_v1.db` تلقائياً في مجلد بيانات المستخدم (AppData) عند تشغيل التطبيق لأول مرة.

---
© 2024 TITAN ERP Team
