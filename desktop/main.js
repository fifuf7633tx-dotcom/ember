const { app, BrowserWindow, ipcMain, session, shell } = require('electron');
const path = require('path');

// Small built-in tracker/ad host list. Swap for a full filter list later.
const BLOCKED = [
  'doubleclick.net','googlesyndication.com','google-analytics.com','googletagmanager.com',
  'adservice.google.com','facebook.net','connect.facebook.net','hotjar.com','scorecardresearch.com',
  'taboola.com','outbrain.com','adnxs.com','criteo.com','amazon-adsystem.com','quantserve.com','mixpanel.com'
];
let shieldOn = true;
let blockedTotal = 0;
let win;

function isBlocked(url) {
  try { const h = new URL(url).hostname; return BLOCKED.some(b => h === b || h.endsWith('.' + b)); }
  catch { return false; }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1360, height: 860, minWidth: 880, minHeight: 560,
    backgroundColor: '#0a0807',
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#00000000', symbolColor: '#f6ede4', height: 44 },
    trafficLightPosition: { x: 18, y: 16 },
    webPreferences: { preload: path.join(__dirname, 'preload.js'), webviewTag: true, contextIsolation: true }
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  session.defaultSession.webRequest.onBeforeRequest((details, cb) => {
    if (shieldOn && details.resourceType !== 'mainFrame' && isBlocked(details.url)) {
      blockedTotal++;
      if (win && !win.isDestroyed()) win.webContents.send('shield:blocked', { total: blockedTotal, host: new URL(details.url).hostname });
      return cb({ cancel: true });
    }
    cb({});
  });
  win.webContents.setWindowOpenHandler(({ url }) => { win.webContents.send('tab:open', url); return { action: 'deny' }; });
}

ipcMain.handle('shield:get', () => ({ on: shieldOn, total: blockedTotal }));
ipcMain.handle('shield:set', (_, on) => { shieldOn = !!on; return shieldOn; });
ipcMain.handle('app:platform', () => process.platform);
ipcMain.on('app:external', (_, url) => { if (/^https?:/.test(url)) shell.openExternal(url); });

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on('web-contents-created', (_, wc) => {
  if (wc.getType() === 'webview') wc.setWindowOpenHandler(({ url }) => { win.webContents.send('tab:open', url); return { action: 'deny' }; });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
