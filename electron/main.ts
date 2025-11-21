import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { extractFrames } from './services/ffmpeg.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

process.env.DIST = path.join(__dirname, '../dist');
process.env.VITE_PUBLIC = app.isPackaged ? (process.env.DIST || '') : path.join(process.env.DIST || '', '../public');

let win: BrowserWindow | null;
const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL'];

function createWindow() {
    win = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    });

    if (VITE_DEV_SERVER_URL) {
        win.loadURL(VITE_DEV_SERVER_URL);
    } else {
        win.loadFile(path.join(process.env.DIST || '', 'index.html'));
    }
}

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

app.whenReady().then(() => {
    createWindow();

    // IPC Handlers
    ipcMain.handle('select-folder', async () => {
        const result = await dialog.showOpenDialog(win!, {
            properties: ['openDirectory']
        });
        return result.filePaths[0];
    });

    ipcMain.handle('select-file', async (_, filters) => {
        const result = await dialog.showOpenDialog(win!, {
            properties: ['openFile'],
            filters
        });
        return result.filePaths[0];
    });

    ipcMain.handle('analyze-video', async (_, videoPath, outputDir, apiKey) => {
        try {
            console.log(`Analyzing video: ${videoPath}`);
            // Initialize engine with API key provided from frontend
            // In production, manage API keys more securely
            const { AnalysisEngine } = await import('./services/analysis.js');
            const engine = new AnalysisEngine(apiKey, app.getPath('userData'));

            const segments = await engine.analyzeVideo(videoPath, outputDir);
            return { success: true, segments };
        } catch (error: any) {
            console.error('Analysis failed:', error);
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('generate-xml', async (_, projectName, clips) => {
        try {
            const { XMLGenerator } = await import('./services/xmlGenerator.js');
            const generator = new XMLGenerator();
            const xmlContent = generator.generateFCPXML(projectName, clips);

            const { filePath } = await dialog.showSaveDialog(win!, {
                title: 'Save Timeline XML',
                defaultPath: `${projectName}.fcpxml`,
                filters: [{ name: 'FCPXML', extensions: ['fcpxml'] }]
            });

            if (filePath) {
                const fs = await import('fs-extra');
                await fs.writeFile(filePath, xmlContent);
                return { success: true, filePath };
            }
            return { success: false, error: 'Cancelled' };
        } catch (error: any) {
            console.error('XML Generation failed:', error);
            return { success: false, error: error.message };
        }
    });
});
