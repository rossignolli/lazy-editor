import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('electronAPI', {
    selectFolder: () => ipcRenderer.invoke('select-folder'),
    selectFile: (filters) => ipcRenderer.invoke('select-file', filters),
    analyzeVideo: (videoPath, outputDir, apiKey) => ipcRenderer.invoke('analyze-video', videoPath, outputDir, apiKey),
    generateXML: (projectName, clips) => ipcRenderer.invoke('generate-xml', projectName, clips),
    scanVideos: (folderPath) => ipcRenderer.invoke('scan-videos', folderPath),
    generateBRoll: (segments, targetDuration) => ipcRenderer.invoke('generate-b-roll', segments, targetDuration),
});
