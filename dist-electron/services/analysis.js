import path from 'path';
import fs from 'fs-extra';
import { v4 as uuidv4 } from 'uuid';
import { extractFrames } from './ffmpeg.js';
import { GeminiService } from './gemini.js';
export class AnalysisEngine {
    geminiService;
    dbPath;
    constructor(apiKey, userDataPath) {
        this.geminiService = new GeminiService(apiKey);
        this.dbPath = path.join(userDataPath, 'analysis_db.json');
    }
    async analyzeVideo(videoPath, outputDir, fps = 0.5) {
        // 1. Extract Frames
        console.log(`Extracting frames from ${videoPath}...`);
        const frames = await extractFrames(videoPath, outputDir, fps);
        const segments = [];
        // 2. Analyze each frame (Batching could be added here for optimization)
        for (const framePath of frames) {
            console.log(`Analyzing frame: ${framePath}`);
            // Upload to Gemini Files API
            const file = await this.geminiService.uploadFile(framePath, 'image/jpeg');
            // Analyze
            const analysisText = await this.geminiService.analyzeFrame(file.uri);
            let tags = {};
            try {
                // Clean up markdown code blocks if present
                const jsonStr = analysisText.replace(/```json/g, '').replace(/```/g, '').trim();
                tags = JSON.parse(jsonStr);
            }
            catch (e) {
                console.warn("Failed to parse Gemini JSON:", e);
                tags = { raw: analysisText };
            }
            // Cleanup cloud file
            await this.geminiService.deleteFile(file.name);
            // Create Segment Record
            // Assuming frame filename has timestamp or index, for now using simple index logic
            // In a real app, extractFrames should return timestamp info
            const frameName = path.basename(framePath);
            // Mock timestamp calculation based on frame index and fps
            const frameIndex = parseInt(frameName.split('_').pop()?.split('.')[0] || '0');
            const timestamp = frameIndex / fps;
            segments.push({
                id: uuidv4(),
                videoPath,
                startTime: timestamp,
                endTime: timestamp + (1 / fps), // Approximation
                duration: 1 / fps,
                tags
            });
        }
        // 3. Save to Local DB
        await this.saveToDb(segments);
        return segments;
    }
    async saveToDb(newSegments) {
        let db = [];
        if (await fs.pathExists(this.dbPath)) {
            db = await fs.readJSON(this.dbPath);
        }
        db = [...db, ...newSegments];
        await fs.writeJSON(this.dbPath, db, { spaces: 2 });
    }
}
