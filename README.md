# لعبة إكس أو (React + Vite + Firebase)

فيها ثلاثة أنماط: **أونلاين** (كل لاعب على جهازه)، ضد الكمبيوتر (سهل / متوسط / صعب)، ونفس الجهاز.

## 1) إعداد Firebase (مجاني، مرة واحدة)
1. ادخل https://console.firebase.google.com بحساب جوجل واضغط **Add project** (تقدر تقفل Google Analytics).
2. من القائمة اليسار: **Build → Realtime Database → Create Database**. اختر أقرب منطقة (مثلاً europe-west1) وابدأ بـ **test mode**.
3. افتح تبويب **Rules** وضع هذا واضغط **Publish**:
   ```json
   {
     "rules": {
       "rooms": {
         "$room": { ".read": true, ".write": true }
       }
     }
   }
   ```
   (مناسب للتعلم واللعب مع الأصحاب. مش محمي من الغش، لو عايز حماية أقوى نضيف Authentication لاحقاً.)
4. من **Project settings (ترس) → General → Your apps** اضغط أيقونة الويب `</>` وسجّل تطبيق باسم أي اسم، وانسخ كائن `firebaseConfig`.
   لو ما لقيت `databaseURL` فيه، خذه من صفحة Realtime Database (الرابط اللي فوق، شكله `https://xxxx-default-rtdb.firebaseio.com`).
5. الصق القيم في `src/firebaseConfig.js`.

## 2) التشغيل
```bash
npm install
npm run dev
```
افتح الرابط في متصفحين (أو متصفح وموبايل) وجرّب: واحد ينشئ غرفة والتاني يدخل بالكود.

## 3) النشر على Vercel
ارفع التعديلات على GitHub وVercel بيعيد النشر تلقائياً، أو اكتب `npm run build` وارفع مجلد `dist`.

## هيكل المشروع
- `src/App.jsx`                 القائمة الرئيسية
- `src/components/LocalGame.jsx`  اللعب المحلي (كمبيوتر / نفس الجهاز)
- `src/components/OnlineGame.jsx` شاشة الأونلاين (إنشاء/دخول غرفة، عرض اللعبة)
- `src/online.js`               التعامل مع Firebase: إنشاء غرفة، دخول، لعب حركة
- `src/firebaseConfig.js`       إعدادات Firebase بتاعتك
- `src/logic.js`                معرفة الفائز ومستويات الكمبيوتر (سهل عشوائي، متوسط بقواعد، صعب minimax)
