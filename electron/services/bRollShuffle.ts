import { VideoSegment, TimelineClip } from '../types.js';
import { v4 as uuidv4 } from 'uuid';

export class BRollShuffle {
    /**
     * Generates a random sequence of clips from the available segments.
     * @param segments Available video segments (analysis results)
     * @param targetDuration Total duration needed for the timeline (in seconds)
     * @param minClipDuration Minimum duration for a single clip
     * @param maxClipDuration Maximum duration for a single clip
     */
    generateShuffle(
        segments: VideoSegment[],
        targetDuration: number,
        minClipDuration: number = 2,
        maxClipDuration: number = 5
    ): TimelineClip[] {
        const timeline: TimelineClip[] = [];
        let currentTimelineTime = 0;

        // Filter out segments that are too short
        const validSegments = segments.filter(s => s.duration >= minClipDuration);

        if (validSegments.length === 0) {
            throw new Error("No valid segments found for B-Roll shuffle.");
        }

        // Simple shuffle algorithm
        // In a real app, we would use the embeddings/tags to ensure variety
        // For now, random selection with basic constraints

        while (currentTimelineTime < targetDuration) {
            // Pick a random segment
            const randomSegment = validSegments[Math.floor(Math.random() * validSegments.length)];

            // Determine clip duration
            const clipDuration = Math.min(
                maxClipDuration,
                Math.max(minClipDuration, Math.random() * (maxClipDuration - minClipDuration) + minClipDuration)
            );

            // Ensure we don't exceed the segment's actual duration
            const actualDuration = Math.min(clipDuration, randomSegment.duration);

            // Calculate in/out points
            // Random start point within the segment, ensuring we have enough duration
            const maxStartTime = randomSegment.startTime + (randomSegment.duration - actualDuration);
            const inTime = Math.max(randomSegment.startTime, Math.random() * (maxStartTime - randomSegment.startTime) + randomSegment.startTime);
            const outTime = inTime + actualDuration;

            timeline.push({
                id: uuidv4(),
                videoPath: randomSegment.videoPath,
                inTime: inTime,
                outTime: outTime,
                timelineStart: currentTimelineTime,
                timelineEnd: currentTimelineTime + actualDuration
            });

            currentTimelineTime += actualDuration;
        }

        return timeline;
    }
}
