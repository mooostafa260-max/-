// ضع هنا إعدادات Firebase بتاعتك (الخطوات في README.md)
// ملاحظة: هذه الإعدادات مش سرية، عادي تكون في كود الموقع.
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "PUT_YOUR_API_KEY",
  authDomain: "PUT_YOUR_PROJECT.firebaseapp.com",
  databaseURL: "PUT_YOUR_DATABASE_URL",
  projectId: "PUT_YOUR_PROJECT_ID",
  appId: "PUT_YOUR_APP_ID",
};

// لو لسه ما غيّرت القيم فوق، الموقع بيعرض رسالة بدل ما يتعطل
export const isConfigured = !firebaseConfig.databaseURL.startsWith("PUT_");

export const db = isConfigured ? getDatabase(initializeApp(firebaseConfig)) : null;
