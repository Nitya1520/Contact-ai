#!/usr/bin/env node

/**
 * ContactAI - Full-Stack Development Runner
 * Concurrently spawns the Django REST backend and Vite React frontend
 * with unified log streaming, colorized prefixes, and graceful shutdown.
 */

import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'backend');

// ANSI Color Codes
const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const CYAN = '\x1b[36m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const RED = '\x1b[31m';
const DIM = '\x1b[2m';

function getPythonExecutable() {
  const isWindows = process.platform === 'win32';
  const candidates = isWindows
    ? [
        path.join(backendDir, '.venv', 'Scripts', 'python.exe'),
        path.join(backendDir, 'venv', 'Scripts', 'python.exe'),
        'python.exe',
        'python',
      ]
    : [
        path.join(backendDir, '.venv', 'bin', 'python'),
        path.join(backendDir, 'venv', 'bin', 'python'),
        'python3',
        'python',
      ];

  for (const candidate of candidates) {
    if (path.isAbsolute(candidate)) {
      if (fs.existsSync(candidate)) return candidate;
    } else {
      return candidate;
    }
  }
  return isWindows ? 'python' : 'python3';
}

const pythonBin = getPythonExecutable();
const isWindows = process.platform === 'win32';
const npmBin = isWindows ? 'npm.cmd' : 'npm';

console.log(`${BOLD}${CYAN}====================================================${RESET}`);
console.log(`${BOLD}   ContactAI - Full-Stack Local Development Runner   ${RESET}`);
console.log(`${BOLD}${CYAN}====================================================${RESET}`);
console.log(`${DIM}• Project Root :${RESET} ${rootDir}`);
console.log(`${DIM}• Python Engine:${RESET} ${pythonBin}`);
console.log(`${DIM}• Frontend Host:${RESET} ${GREEN}http://localhost:5173${RESET}`);
console.log(`${DIM}• Backend Host :${RESET} ${CYAN}http://localhost:8000${RESET}`);
console.log(`${DIM}• Swagger Docs :${RESET} ${YELLOW}http://localhost:8000/api/docs/${RESET}`);
console.log(`${BOLD}${CYAN}----------------------------------------------------${RESET}`);
console.log(`${DIM}Press ${BOLD}Ctrl+C${RESET}${DIM} to gracefully stop both servers.${RESET}\n`);

// Handle command-line flags
const args = process.argv.slice(2);
const isTestMode = args.includes('--test');
const isBackendOnly = args.includes('--backend');
const isFrontendOnly = args.includes('--frontend');

const children = [];

function pipeOutput(stream, prefix, color) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split('\n');
    buffer = lines.pop(); // keep last partial line
    for (const line of lines) {
      if (line.trim().length > 0) {
        console.log(`${color}${prefix}${RESET} ${line}`);
      }
    }
  });
}

function startBackend() {
  const backendArgs = isTestMode ? ['manage.py', 'test'] : ['manage.py', 'runserver', '8000'];
  const backendProc = spawn(pythonBin, backendArgs, {
    cwd: backendDir,
    env: { ...process.env, PYTHONUNBUFFERED: '1' },
    stdio: ['inherit', 'pipe', 'pipe'],
  });

  pipeOutput(backendProc.stdout, '[Django]', CYAN);
  pipeOutput(backendProc.stderr, '[Django]', CYAN);

  backendProc.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.log(`${RED}[Django] Exited with code ${code}${RESET}`);
    }
    if (isTestMode || isBackendOnly) {
      process.exit(code || 0);
    }
  });

  children.push(backendProc);
  return backendProc;
}

function startFrontend() {
  const frontendProc = spawn(npmBin, ['run', 'dev'], {
    cwd: rootDir,
    stdio: ['inherit', 'pipe', 'pipe'],
    shell: true,
  });

  pipeOutput(frontendProc.stdout, '[Vite]  ', GREEN);
  pipeOutput(frontendProc.stderr, '[Vite]  ', YELLOW);

  frontendProc.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.log(`${RED}[Vite] Exited with code ${code}${RESET}`);
    }
    if (isFrontendOnly) {
      process.exit(code || 0);
    }
  });

  children.push(frontendProc);
  return frontendProc;
}

if (isTestMode) {
  startBackend();
} else if (isBackendOnly) {
  startBackend();
} else if (isFrontendOnly) {
  startFrontend();
} else {
  startBackend();
  startFrontend();
}

function cleanup() {
  console.log(`\n${YELLOW}[ContactAI] Gracefully shutting down all processes...${RESET}`);
  for (const proc of children) {
    try {
      proc.kill('SIGINT');
    } catch {
      // Ignore errors on process kill
    }
  }
  setTimeout(() => {
    for (const proc of children) {
      try {
        proc.kill('SIGKILL');
      } catch {
        // Ignore
      }
    }
    process.exit(0);
  }, 1000);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
process.on('exit', cleanup);
