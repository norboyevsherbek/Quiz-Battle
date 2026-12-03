=/**
 * Quiz Battle — Windows (.exe) Avtomatik Yaratuvchi Skript
 * Talab: Kompyuterda Node.js (https://nodejs.org) o'rnatilgan bo'lishi kerak.
 *
 * Ishlatish:
 * 1. O'ng tarafdagi QuizBattle.jsx faylini shu skript bilan bitta papkaga saqlang.
 * 2. Terminalda (CMD / PowerShell) quyidagi buyruqni bering:
 *      node build-exe.mjs
 * 3. Tayyor .exe fayl "quiz-battle-desktop/release/" papkasida paydo bo'ladi.
 */

import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const ROOT_DIR = process.cwd();
const SOURCE_JSX = path.join(ROOT_DIR, "QuizBattle.jsx");
const BUILD_DIR = path.join(ROOT_DIR, "quiz-battle-desktop");

function writeFileSafe(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf-8");
}

function main() {
  try {
    console.log("🚀 Quiz Battle (.exe) yig'ish jarayoni boshlandi...\n");

    // 1. QuizBattle.jsx mavjudligini tekshirish
    if (!fs.existsSync(SOURCE_JSX)) {
      console.error("❌ XATO: 'QuizBattle.jsx' fayli topilmadi!");
      console.error("👉 Iltimos, QuizBattle.jsx faylini ushbu papkaga joylang:", ROOT_DIR);
      process.exit(1);
    }

    // 2. QuizBattle.jsx ichidan tasodifiy markdown teglari bo'lsa tozalash
    let jsxCode = fs.readFileSync(SOURCE_JSX, "utf-8").trim();
    jsxCode = jsxCode.replace(/^```[a-zA-Z]*\n/, "").replace(/\n```$/, "");

    // 3. Loyiha fayllarini yaratish
    console.log("📁 Desktop loyiha tuzilmasi yaratilmoqda...");

    writeFileSafe(path.join(BUILD_DIR, "src", "App.jsx"), jsxCode);

    writeFileSafe(
      path.join(BUILD_DIR, "src", "main.jsx"),
      `import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`
    );

    writeFileSafe(
      path.join(BUILD_DIR, "src", "index.css"),
      `@tailwind base;
@tailwind components;
@tailwind utilities;
`
    );

    writeFileSafe(
      path.join(BUILD_DIR, "index.html"),
      `<!doctype html>
<html lang="uz">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Quiz Battle — Onlayn Bilimlar Bellashuvi</title>
  </head>
  <body class="bg-[#292059]">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`
    );

    writeFileSafe(
      path.join(BUILD_DIR, "vite.config.js"),
      `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
});
`
    );

    writeFileSafe(
      path.join(BUILD_DIR, "tailwind.config.js"),
      `export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: {} },
  plugins: [],
};
`
    );

    writeFileSafe(
      path.join(BUILD_DIR, "postcss.config.js"),
      `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`
    );

    // Electron asosiy oynasi (Offline + Responsive)
    writeFileSafe(
      path.join(BUILD_DIR, "electron", "main.cjs"),
      `const { app, BrowserWindow } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 390,
    minHeight: 640,
    title: "Quiz Battle",
    autoHideMenuBar: true,
    backgroundColor: "#292059",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  win.loadFile(path.join(__dirname, "../dist/index.html"));
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
`
    );

    // package.json (Portable Windows .exe konfiguratsiyasi)
    const packageJson = {
      name: "quiz-battle-desktop",
      version: "1.0.0",
      description: "Quiz Battle — Kahoot uslubidagi bilimlar bellashuvi",
      main: "electron/main.cjs",
      scripts: {
        build: "vite build",
        dist: "vite build && electron-builder --win portable",
      },
      build: {
        appId: "com.quizbattle.arena",
        productName: "QuizBattle",
        directories: {
          output: "release",
        },
        files: ["dist/**/*", "electron/**/*"],
        win: {
          target: "portable",
          artifactName: "QuizBattle.exe",
        },
      },
      dependencies: {
        firebase: "^11.1.0",
        "lucide-react": "^0.469.0",
        react: "^18.3.1",
        "react-dom": "^18.3.1",
      },
      devDependencies: {
        "@vitejs/plugin-react": "^4.3.4",
        autoprefixer: "^10.4.20",
        electron: "^33.2.1",
        "electron-builder": "^25.1.8",
        postcss: "^8.4.49",
        tailwindcss: "^3.4.17",
        vite: "^5.4.11",
      },
    };

    writeFileSafe(
      path.join(BUILD_DIR, "package.json"),
      JSON.stringify(packageJson, null, 2)
    );

    // 4. Kutubxonalarni o'rnatish va .exe yaratish
    console.log("📦 Kutubxonalar o'rnatilmoqda (1-2 daqiqa ketishi mumkin)...");
    execSync("npm install", { cwd: BUILD_DIR, stdio: "inherit" });

    console.log("\n🔨 QuizBattle.exe kompilyatsiya qilinmoqda...");
    execSync("npm run dist", { cwd: BUILD_DIR, stdio: "inherit" });

    const exePath = path.join(BUILD_DIR, "release", "QuizBattle.exe");
    console.log("\n✅ TAYYOR! Windows dasturingiz yaratildi:");
    console.log("👉", exePath);
  } catch (err) {
    console.error("\n❌ Jarayon davomida xatolik yuz berdi:", err.message);
    process.exit(1);
  }
}

main();