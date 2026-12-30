const { app, BrowserWindow, Menu, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const PRIMARY_DATA_DIR = 'C:\\FDT';
const FALLBACK_DATA_DIR = path.join(app.getPath('userData'), 'FDT_Data');

function getActiveDataDir() {
  try {
    if (!fs.existsSync(PRIMARY_DATA_DIR)) {
      fs.mkdirSync(PRIMARY_DATA_DIR, { recursive: true });
    }
    const testFile = path.join(PRIMARY_DATA_DIR, '.write_test');
    fs.writeFileSync(testFile, 'ok');
    fs.unlinkSync(testFile);
    return PRIMARY_DATA_DIR;
  } catch {
    if (!fs.existsSync(FALLBACK_DATA_DIR)) {
      fs.mkdirSync(FALLBACK_DATA_DIR, { recursive: true });
    }
    return FALLBACK_DATA_DIR;
  }
}

const DATA_DIR = getActiveDataDir();
const DB_PATH = path.join(DATA_DIR, 'Data.json');
const STATE_PATH = path.join(DATA_DIR, 'FDT_State_30Lits.json');
const BACKUP_DIR = path.join(DATA_DIR, 'Backups');

function ensureBackupDir() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
}

function getWindowStatePath() {
  return path.join(app.getPath('userData'), 'window-state.json');
}

function loadWindowState() {
  try {
    if (fs.existsSync(getWindowStatePath())) {
      return JSON.parse(fs.readFileSync(getWindowStatePath(), 'utf8'));
    }
  } catch {}
  return { width: 1440, height: 900, maximized: true };
}

function saveWindowState(win) {
  try {
    const bounds = win.getBounds();
    fs.writeFileSync(
      getWindowStatePath(),
      JSON.stringify({ ...bounds, maximized: win.isMaximized() }),
      'utf8'
    );
  } catch {}
}

let mainWindow = null;

function createWindow() {
  const winState = loadWindowState();
  const iconPath = path.join(__dirname, '..', 'public', 'icon.ico');
  const distIconPath = path.join(__dirname, '..', 'dist', 'icon.ico');

  mainWindow = new BrowserWindow({
    x: winState.x,
    y: winState.y,
    width: winState.width || 1440,
    height: winState.height || 900,
    minWidth: 1100,
    minHeight: 700,
    title: 'FDT Réanimation 24h — Soins Intensifs',
    icon: fs.existsSync(distIconPath) ? distIconPath : (fs.existsSync(iconPath) ? iconPath : undefined),
    backgroundColor: '#0f172a',
    autoHideMenuBar: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (winState.maximized) {
    mainWindow.maximize();
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  const distIndex = path.join(__dirname, '..', 'dist', 'index.html');
  if (fs.existsSync(distIndex)) {
    mainWindow.loadFile(distIndex);
  } else {
    mainWindow.loadURL('http://localhost:3000');
  }

  mainWindow.on('close', () => {
    saveWindowState(mainWindow);
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  buildMenu();
}

function buildMenu() {
  const template = [
    {
      label: 'Fichier',
      submenu: [
        {
          label: 'Ouvrir le dossier Data.json (C:\\FDT)',
          click: () => shell.openPath(DATA_DIR),
        },
        {
          label: 'Imprimer / Exporter PDF',
          accelerator: 'CmdOrCtrl+P',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('fdt:menu-action', 'print');
            }
          },
        },
        { type: 'separator' },
        { role: 'quit', label: 'Quitter' },
      ],
    },
    {
      label: 'Affichage',
      submenu: [
        { role: 'reload', label: 'Actualiser' },
        { type: 'separator' },
        { role: 'resetZoom', label: 'Zoom normal (100%)' },
        { role: 'zoomIn', label: 'Agrandir' },
        { role: 'zoomOut', label: 'Réduire' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Plein écran (F11)' },
      ],
    },
    {
      label: 'Aide',
      submenu: [
        {
          label: 'Emplacement des données',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'Stockage local Windows',
              message: `Base Data.json : ${DB_PATH}\nÉtat 30 lits : ${STATE_PATH}\nSauvegardes : ${BACKUP_DIR}`,
            });
          },
        },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// IPC Handlers for Windows 10/11 Native Storage
ipcMain.handle('fdt:get-info', () => ({
  isElectron: true,
  platform: process.platform,
  dataDir: DATA_DIR,
  dbPath: DB_PATH,
  statePath: STATE_PATH,
  hasDbFile: fs.existsSync(DB_PATH),
  hasStateFile: fs.existsSync(STATE_PATH),
  version: app.getVersion(),
}));

ipcMain.handle('fdt:load-db', () => {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return { ok: false, error: 'FILE_NOT_FOUND', path: DB_PATH };
    }
    const content = fs.readFileSync(DB_PATH, 'utf8');
    return { ok: true, data: JSON.parse(content), path: DB_PATH };
  } catch (err) {
    return { ok: false, error: err.message, path: DB_PATH };
  }
});

ipcMain.handle('fdt:save-db', (_event, jsonObj) => {
  try {
    const content = typeof jsonObj === 'string' ? jsonObj : JSON.stringify(jsonObj, null, 2);
    fs.writeFileSync(DB_PATH, content, 'utf8');
    ensureBackupDir();
    const stamp = new Date().toISOString().slice(0, 10);
    const backupFile = path.join(BACKUP_DIR, `Data_${stamp}.json`);
    if (!fs.existsSync(backupFile)) {
      fs.writeFileSync(backupFile, content, 'utf8');
    }
    return { ok: true, path: DB_PATH };
  } catch (err) {
    return { ok: false, error: err.message, path: DB_PATH };
  }
});

ipcMain.handle('fdt:load-state', () => {
  try {
    if (!fs.existsSync(STATE_PATH)) {
      return { ok: false, error: 'FILE_NOT_FOUND', path: STATE_PATH };
    }
    const content = fs.readFileSync(STATE_PATH, 'utf8');
    return { ok: true, data: JSON.parse(content), path: STATE_PATH };
  } catch (err) {
    return { ok: false, error: err.message, path: STATE_PATH };
  }
});

ipcMain.handle('fdt:save-state', (_event, jsonObj) => {
  try {
    const content = typeof jsonObj === 'string' ? jsonObj : JSON.stringify(jsonObj);
    fs.writeFileSync(STATE_PATH, content, 'utf8');
    return { ok: true, path: STATE_PATH };
  } catch (err) {
    return { ok: false, error: err.message, path: STATE_PATH };
  }
});

ipcMain.handle('fdt:open-data-folder', async () => {
  await shell.openPath(DATA_DIR);
  return { ok: true, path: DATA_DIR };
});

ipcMain.handle('fdt:save-dialog-json', async (_event, { defaultName, content }) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Enregistrer le fichier JSON',
    defaultPath: path.join(DATA_DIR, defaultName || 'Data.json'),
    filters: [{ name: 'Fichiers JSON', extensions: ['json'] }],
  });
  if (result.canceled || !result.filePath) {
    return { ok: false, canceled: true };
  }
  fs.writeFileSync(result.filePath, content, 'utf8');
  return { ok: true, path: result.filePath };
});

ipcMain.handle('fdt:print-page', async () => {
  if (!mainWindow) return { ok: false };
  mainWindow.webContents.print({ silent: false, printBackground: true });
  return { ok: true };
});

// Single instance lock for Windows 10/11
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
  app.whenReady().then(createWindow);
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
