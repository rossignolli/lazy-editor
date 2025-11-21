export interface VideoSegment {
    id: string;
    videoPath: string;
    startTime: number;
    endTime: number;
    duration: number;
    embeddingVector?: number[];
    tags?: any; // Gemini JSON output
}

export interface NarrationSegment {
    id: string;
    text: string;
    startTime: number;
    endTime: number;
    duration: number;
    topicEmbedding?: number[];
}

export interface TimelineClip {
    id: string;
    videoPath: string;
    inTime: number;
    outTime: number;
    timelineStart: number;
    timelineEnd: number;
}

export interface ProjectConfig {
    resolution: '720p' | '480p';
    fps: number;
    tolerance: number;
    maxCandidates: number;
    apiKey?: string;
}
