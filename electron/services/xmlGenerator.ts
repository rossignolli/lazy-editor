import { create } from 'xmlbuilder2';
import { TimelineClip } from '../types.js';
import path from 'path';

export class XMLGenerator {
    generateFCPXML(projectName: string, clips: TimelineClip[], fps: number = 30): string {
        const duration = clips.reduce((acc, clip) => Math.max(acc, clip.timelineEnd), 0);
        const frameDuration = `100/${fps * 100}s`; // e.g. 100/3000s for 30fps

        const root = create({ version: '1.0', encoding: 'UTF-8' })
            .ele('fcpxml', { version: '1.9' })
            .ele('resources');

        // Add resources (files)
        const resources = new Map<string, string>(); // path -> id
        clips.forEach((clip, index) => {
            if (!resources.has(clip.videoPath)) {
                const id = `r${index + 1}`;
                resources.set(clip.videoPath, id);
                root.ele('asset', {
                    id,
                    name: path.basename(clip.videoPath),
                    uid: id,
                    src: `file://${clip.videoPath}`,
                    start: '0s',
                    duration: '0s', // TODO: Should be actual duration
                    hasVideo: '1',
                    hasAudio: '1'
                });
            }
        });

        const library = root.up().ele('library')
            .ele('event', { name: projectName })
            .ele('project', { name: projectName })
            .ele('sequence', { duration: `${duration}s`, format: 'r1', tcStart: '0s', tcFormat: 'NDF' })
            .ele('spine');

        // Add clips to spine
        clips.forEach((clip) => {
            const refId = resources.get(clip.videoPath);
            library.ele('asset-clip', {
                name: path.basename(clip.videoPath),
                ref: refId,
                offset: `${clip.timelineStart}s`,
                start: `${clip.inTime}s`,
                duration: `${clip.outTime - clip.inTime}s`
            });
        });

        return root.end({ prettyPrint: true });
    }

    generatePremiereXML(projectName: string, clips: TimelineClip[], fps: number = 30): string {
        // Placeholder for Premiere XML (xmeml) implementation
        // FCPXML is often compatible with Premiere via tools, but native XML is better
        return "<!-- Premiere XML not yet implemented -->";
    }
}
