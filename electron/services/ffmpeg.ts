import { createRequire } from 'module';
import path from 'path';
import fs from 'fs-extra';
import { app } from 'electron';
import type { FfprobeData } from 'fluent-ffmpeg';

const require = createRequire(import.meta.url);
const ffmpeg = require('fluent-ffmpeg');

// Ensure ffmpeg is available. In a real app, we might need to set the path explicitly
// if we bundle a static binary. For now, assume it's in PATH.

export const extractFrames = async (
    videoPath: string,
    outputDir: string,
    fps: number = 1,
    height: number = 480
): Promise<string[]> => {
    await fs.ensureDir(outputDir);

    const filename = path.basename(videoPath, path.extname(videoPath));
    const outputPathPattern = path.join(outputDir, `${filename}_%04d.jpg`);

    return new Promise((resolve, reject) => {
        ffmpeg(videoPath)
            .outputOptions([
                `-vf fps=${fps},scale=-1:${height}`,
                '-q:v 2' // High quality JPEG
            ])
            .output(outputPathPattern)
            .on('end', async () => {
                // Return list of generated files
                try {
                    const files = await fs.readdir(outputDir);
                    const frames = files
                        .filter(f => f.startsWith(filename) && f.endsWith('.jpg'))
                        .map(f => path.join(outputDir, f))
                        .sort();
                    resolve(frames);
                } catch (err) {
                    reject(err);
                }
            })
            .on('error', (err: any) => {
                console.error('FFmpeg error:', err);
                reject(err);
            })
            .run();
    });
};

export const getVideoMetadata = async (videoPath: string): Promise<any> => {
    return new Promise((resolve, reject) => {
        ffmpeg.ffprobe(videoPath, (err: any, metadata: any) => {
            if (err) reject(err);
            else resolve(metadata);
        });
    });
};
