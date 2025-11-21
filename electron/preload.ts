import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
    selectFolder: () => ipcRenderer.invoke('select-folder'),
    selectFile: (filters: any) => ipcRenderer.invoke('select-file', filters),
    analyzeVideo: (videoPath: string, outputDir: string, apiKey: string) => ipcRenderer.invoke('analyze-video', videoPath, outputDir, apiKey),
    generateXML: (projectName: string, clips: any[]) => ipcRenderer.invoke('generate-xml', projectName, clips),
    scanVideos: (folderPath: string) => ipcRenderer.invoke('scan-videos', folderPath),
    generateBRoll: (segments: any[], targetDuration: number) => ipcRenderer.invoke('generate-b-roll', segments, targetDuration),
});
