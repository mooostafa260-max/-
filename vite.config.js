import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./", // عشان الموقع يشتغل في أي استضافة أو مجلد فرعي
});
