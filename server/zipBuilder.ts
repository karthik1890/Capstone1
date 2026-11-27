import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import * as esbuild from 'esbuild';
import { getBackendFiles } from './vscodeTemplateBackend';

const ROOT_DIR = process.cwd();
const ZIP_OUTPUT_PATH = path.join(ROOT_DIR, 'studymate.zip');

function transpileTsToJs(source: string, isJsx: boolean): string {
  const result = esbuild.transformSync(source, {
    loader: isJsx ? 'tsx' : 'ts',
    jsx: 'preserve',
    format: 'esm',
    target: 'esnext',
  });

  return result.code
    .replace(/\n{3,}/g, '\n\n')
    .replace(/from ['"]\.\/App\.tsx['"]/g, "from './App.jsx'")
    .trimStart();
}

function collectFilesRecursive(dir: string, baseDir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(full, baseDir));
    } else {
      results.push(path.relative(baseDir, full));
    }
  }
  return results;
}

const FRONTEND_PACKAGE_JSON = `{
  "name": "studymate-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^0.546.0",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "react-router-dom": "^7.5.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.3.3",
    "@vitejs/plugin-react": "^6.1.1",
    "tailwindcss": "^4.3.3",
    "vite": "^6.3.5"
  }
}
`;

const FRONTEND_VITE_CONFIG = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
`;

const README_CONTENT = `# StudyMate – Smart Learning Platform

A complete full-stack Quizlet-inspired learning platform built with **React + Vite + Tailwind CSS + React Router** on the frontend and **Node.js + Express + MongoDB + Mongoose + JWT + bcrypt** on the backend.

## Project Structure

\`\`\`text
studymate/
  frontend/
    src/
      components/
      pages/
      context/
      services/
      assets/
      App.jsx
      main.jsx
      index.css
    package.json
    vite.config.js
    index.html
  backend/
    config/
    controllers/
    middleware/
    models/
    routes/
    seed/
    server.js
    package.json
    .env.example
  README.md
\`\`\`

## Windows VS Code Setup & Execution Guide

### 1. Prerequisites
- Install **Node.js (LTS v20+)** from https://nodejs.org/
- Install **MongoDB Community Server** (or create a free MongoDB Atlas cluster)

### 2. Configure and Start the Backend
Open a terminal in VS Code (\`Ctrl + ~\`) and run:

\`\`\`powershell
cd backend
npm install
copy .env.example .env
\`\`\`

Open \`backend\\.env\` and verify your \`MONGO_URI\` and \`JWT_SECRET\`:

\`\`\`env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/studymate
JWT_SECRET=studymate_local_secret_key_change_me
CLIENT_URL=http://localhost:5173
\`\`\`

Seed sample study sets across all 8 subjects and start the API server:

\`\`\`powershell
npm run seed
npm run dev
\`\`\`

### 3. Start the Frontend
Open a second terminal in VS Code and run:

\`\`\`powershell
cd frontend
npm install
npm run dev
\`\`\`

### 4. Open in Browser
Visit **http://localhost:5173** in your browser.
Demo Student Login: \`student@studymate.edu\` / \`StudyMate123!\`
`;

let cachedZipBuffer: Buffer | null = null;

export async function buildStudyMateZip(forceRebuild = false): Promise<Buffer> {
  if (!forceRebuild && cachedZipBuffer) {
    return cachedZipBuffer;
  }
  if (!forceRebuild && fs.existsSync(ZIP_OUTPUT_PATH)) {
    cachedZipBuffer = fs.readFileSync(ZIP_OUTPUT_PATH);
    return cachedZipBuffer;
  }

  const zip = new JSZip();
  const root = zip.folder('studymate')!;

  // 1. Add Backend files (Express + MongoDB + Mongoose + JWT + bcrypt)
  const backendFiles = getBackendFiles();
  for (const [relPath, content] of Object.entries(backendFiles)) {
    root.file(relPath, content);
  }

  // 2. Add Frontend root config files
  root.file('frontend/package.json', FRONTEND_PACKAGE_JSON);
  root.file('frontend/vite.config.js', FRONTEND_VITE_CONFIG);

  const indexHtml = fs
    .readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf-8')
    .replace('/src/main.tsx', '/src/main.jsx');
  root.file('frontend/index.html', indexHtml);

  // 3. Convert /src/* files cleanly to .js / .jsx and include assets
  const srcDir = path.join(ROOT_DIR, 'src');
  const srcFiles = collectFilesRecursive(srcDir, srcDir);

  for (const relPath of srcFiles) {
    const normalizedRel = relPath.split(path.sep).join('/');
    const fullPath = path.join(srcDir, relPath);

    if (normalizedRel.startsWith('assets/')) {
      const bin = fs.readFileSync(fullPath);
      root.file(`frontend/src/${normalizedRel}`, bin);
      // Also mirror into frontend/public/src/assets/ so /src/assets/images/... resolves cleanly
      root.file(`frontend/public/src/${normalizedRel}`, bin);
      continue;
    }

    const content = fs.readFileSync(fullPath, 'utf-8');
    if (normalizedRel.endsWith('.tsx')) {
      const jsxPath = normalizedRel.replace(/\.tsx$/, '.jsx');
      root.file(`frontend/src/${jsxPath}`, transpileTsToJs(content, true));
    } else if (normalizedRel.endsWith('.ts')) {
      const jsPath = normalizedRel.replace(/\.ts$/, '.js');
      // Hide download zip link in standalone local VS Code build or keep clean
      root.file(`frontend/src/${jsPath}`, transpileTsToJs(content, false));
    } else {
      root.file(`frontend/src/${normalizedRel}`, content);
    }
  }

  // 4. Add README.md
  root.file('README.md', README_CONTENT);

  const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  cachedZipBuffer = buffer;
  fs.writeFileSync(ZIP_OUTPUT_PATH, buffer);
  return buffer;
}
