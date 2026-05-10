const { app, BrowserWindow, Menu } = require("electron");
const path = require('path');
// const vibrancy = require('electron-vibrancy');
// require("electron-reload")(__dirname
//   , {
//   electron: require(`${__dirname}\\node_modules\\electron`),
// }
// );
// process.env.LANG = 'zh_CN.UTF-8';


const createWindow = () => {
  var win = new BrowserWindow({
    width: 1000,
    height: 650,
    titleBarStyle: "hidden",
    // ...(process.platform !== 'darwin' ? { titleBarOverlay: true } : {}),
    backgroundMaterial: "tabbed",
    // vibrancy: "acrylic",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.loadFile("index.html");

  win.on('maximize', () => {
    win.webContents.send('window-maximized');
  });
  win.on('unmaximize', () => {
    win.webContents.send('window-unmaximized');
  });
};

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
const { ipcMain } = require('electron');

ipcMain.on('window-close', (event) => {
  const window = BrowserWindow.fromWebContents(event.sender);
  window.close();
});

ipcMain.on('window-minimize', (event) => {
  const window = BrowserWindow.fromWebContents(event.sender);
  window.minimize();
});

ipcMain.on('window-maximize', (event) => {
  const window = BrowserWindow.fromWebContents(event.sender);
  if (window.isMaximized()) {
    window.unmaximize();
  } else {
    window.maximize();
  }
});

ipcMain.on('open-devtools', (event) => {
  const window = BrowserWindow.fromWebContents(event.sender);
  window.webContents.openDevTools();
});

ipcMain.on('show-context-menu', (event) => {
  const template = [
    { label: '撤销',role: 'undo' },
    { label: '恢复',role: 'redo' },
    { type: 'separator' },
    { label: '剪切',role: 'cut' },
    { label: '复制',role: 'copy' },
    { label: '粘贴',role: 'paste' },
    // { label: '删除',role: 'delete' },
    { type: 'separator' },
    { label: '全选',role: 'selectall' }
  ];
  

  const menu = Menu.buildFromTemplate(template);
  menu.popup({
    window: BrowserWindow.fromWebContents(event.sender)
  });
});