const { app, BrowserWindow, ipcMain, screen, Tray, Menu, nativeImage } = require('electron');
const path = require('path');

let mainWindow;
let tray = null;
let currentMode = 'idle';

// Menu labels for each mode — shown in the tray with a ✓ when active
const MODES = [
  { key: 'idle',  label: '静止（呼吸）' },
  { key: 'wave',  label: '👋 挥手' },
  { key: 'dance', label: '💃 跳舞' },
  { key: 'walk',  label: '🚶 走路' },
  { key: 'jump',  label: '🎪 跳跃' },
  { key: 'bow',   label: '🙇 鞠躬' },
  { key: 'float', label: '✨ 悬浮' }
];

function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, 'assets', 'pet_photo.png'));
  const trayIcon = icon.resize({ width: 16, height: 16 });
  tray = new Tray(trayIcon);
  tray.setToolTip('DesktopPet — 桌面宠物');
  refreshTrayMenu();
  tray.on('double-click', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
    }
  });
}

function refreshTrayMenu() {
  const animationItems = MODES.map((m) => ({
    label: m.label,
    type: 'radio',
    checked: currentMode === m.key,
    click: () => {
      currentMode = m.key;
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('mode-change', m.key);
      }
      refreshTrayMenu();
    }
  }));

  const contextMenu = Menu.buildFromTemplate([
    { label: '显示 / 隐藏宠物', click: () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
        }
      }
    },
    { type: 'separator' },
    { label: '动画模式', submenu: animationItems },
    { type: 'separator' },
    { label: '置顶窗口', type: 'checkbox', checked: true, click: (item) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.setAlwaysOnTop(item.checked);
        }
      }
    },
    { label: '显示在任务栏', type: 'checkbox', checked: false, click: (item) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.setSkipTaskbar(!item.checked);
        }
      }
    },
    { type: 'separator' },
    { label: '退出', click: () => { app.quit(); } }
  ]);

  tray.setContextMenu(contextMenu);
}

function createWindow() {
  const display = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = display.workAreaSize;

  mainWindow = new BrowserWindow({
    width: 220,
    height: 320,
    x: screenWidth - 280,
    y: screenHeight - 380,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.on('window-move', (_event, { deltaX, deltaY }) => {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const [x, y] = mainWindow.getPosition();
  mainWindow.setPosition(x + deltaX, y + deltaY);
});

ipcMain.on('resize-window', (_event, { width, height }) => {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.setSize(width, height);
});

app.whenReady().then(() => {
  createTray();
  createWindow();
});

app.on('before-quit', () => {
  if (tray) { tray.destroy(); tray = null; }
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught:', err);
});
