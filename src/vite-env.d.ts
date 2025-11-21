/// <reference types="vite/client" />

interface ElectronAPI {
    selectFolder: () => Promise<string | undefined>;
    selectFile: (filters: any) => Promise<string | undefined>;
    analyzeVideo: (videoPath: string, outputDir: string, apiKey: string) => Promise<{ success: boolean; segments?: any[]; error?: string }>;
    generateXML: (projectName: string, clips: any[]) => Promise<{ success: boolean; filePath?: string; error?: string }>;
    scanVideos: (folderPath: string) => Promise<{ success: boolean; videos?: string[]; error?: string }>;
    generateBRoll: (segments: any[], targetDuration: number) => Promise<{ success: boolean; clips?: any[]; error?: string }>;
}

interface Window {
    electronAPI: ElectronAPI;
}
