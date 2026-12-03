# لعبة إكس أو (React + Vite)

## التشغيل
تحتاج Node.js (النسخة 18 أو أحدث) من https://nodejs.org

```bash
npm install      # تثبيت المكتبات (مرة واحدة)
npm run dev      # تشغيل نسخة التطوير، افتح الرابط اللي يظهر (غالباً http://localhost:5173)
npm run build    # بناء النسخة النهائية في مجلد dist
npm run preview  # تجربة النسخة النهائية محلياً
```

## النشر
بعد `npm run build` ارفع محتويات مجلد `dist` على Netlify أو Cloudflare Pages أو GitHub Pages.
(في Netlify Drop تسحب مجلد dist وتفلته في الصفحة وتاخد رابط.)

## هيكل المشروع
- `index.html`        الصفحة الأساسية
- `src/main.jsx`      نقطة البداية، بتركّب React
- `src/App.jsx`       المكوّن الرئيسي: الحالة (useState) وأدوار اللعب (useEffect)
- `src/components/`   مكوّنات صغيرة: Board (اللوحة) وCell (الخانة)
- `src/logic.js`      منطق اللعبة: معرفة الفائز وحركة الكمبيوتر
- `src/index.css`     الألوان والشكل
