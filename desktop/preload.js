const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ember', {
  platform: () => ipcRenderer.invoke('app:platform'),
  shieldGet: () => ipcRenderer.invoke('shield:get'),
  shieldSet: on => ipcRenderer.invoke('shield:set', on),
  onBlocked: cb => ipcRenderer.on('shield:blocked', (_, d) => cb(d)),
  onOpenTab: cb => ipcRenderer.on('tab:open', (_, url) => cb(url))
});
