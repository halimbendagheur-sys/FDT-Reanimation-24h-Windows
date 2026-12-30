const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('fdtDesktop', {
  isElectron: true,
  getInfo: () => ipcRenderer.invoke('fdt:get-info'),
  loadDb: () => ipcRenderer.invoke('fdt:load-db'),
  saveDb: (data) => ipcRenderer.invoke('fdt:save-db', data),
  loadState: () => ipcRenderer.invoke('fdt:load-state'),
  saveState: (data) => ipcRenderer.invoke('fdt:save-state', data),
  openDataFolder: () => ipcRenderer.invoke('fdt:open-data-folder'),
  saveDialogJson: (defaultName, content) =>
    ipcRenderer.invoke('fdt:save-dialog-json', { defaultName, content }),
  printPage: () => ipcRenderer.invoke('fdt:print-page'),
  onMenuAction: (callback) => {
    const listener = (_event, action) => callback(action);
    ipcRenderer.on('fdt:menu-action', listener);
    return () => ipcRenderer.removeListener('fdt:menu-action', listener);
  },
});
