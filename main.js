const { app, BrowserWindow, ipcMain, screen, Tray, Menu, nativeImage } = require('electron');
const path = require('path');

let mainWindow;
let tray = null;

function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, 'assets', 'pet_photo.png'));
  const trayIcon = icon.resize({ width: 16, height: 16 });
  tray = new Tray(trayIcon);
  const contextMenu = Menu.buildFromTemplate([
    { label: '显示宠物', click: () => { if (mainWindow && !mainWindow.isDestroyed()) mainWindow.show(); } },
    { type: 'separator' },
    { label: '退出', click: () => { app.quit(); } }
  ]);
  tray.setToolTip('DesktopPet');
  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => { if (mainWindow && !mainWindow.isDestroyed()) mainWindow.show(); });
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

  ipcMain.on('window-move', (_event, { deltaX, deltaY }) => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    const [currentX, currentY] = mainWindow.getPosition();
    mainWindow.setPosition(currentX + deltaX, currentY + deltaY);
  });

  ipcMain.on('resize-window', (_event, { width, height }) => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    mainWindow.setSize(width, height);
  });
}

app.whenReady().then(() => {
  createTray();
  createWindow();
});

app.on('window-all-closed', () => {
});

app.on('before-quit', () => {
  if (tray) { tray.destroy(); tray = null; }
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught:', err);
});
