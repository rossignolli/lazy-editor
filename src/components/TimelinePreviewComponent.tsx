import type { VideoSegment, TimelineClip } from '../shared/types';

interface TimelinePreviewProps {
    projectPath: string;
    segments: VideoSegment[];
    timeline: TimelineClip[];
    isAnalyzing: boolean;
    onAnalyze: () => void;
    onGenerateBRoll: () => void;
    onExportXML: () => void;
}

// Component for previewing the generated timeline
export default function TimelinePreview({
    projectPath,
    segments,
    timeline,
    isAnalyzing,
    onAnalyze,
    onGenerateBRoll,
    onExportXML
}: TimelinePreviewProps) {
    return (
        <div className="bg-gray-900 p-4 rounded border border-gray-800 h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <p className="text-gray-400">Project: <span className="text-blue-400">{projectPath}</span></p>
                <div className="text-xs text-gray-500">
                    {segments.length} segments | {timeline.length} clips
                </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
                {/* Segments Visualization */}
                <div className="bg-gray-800 p-3 rounded border border-gray-700">
                    <h3 className="text-xs uppercase text-gray-500 font-bold mb-2">Analyzed Segments</h3>
                    <div className="flex flex-wrap gap-1">
                        {segments.length === 0 ? (
                            <span className="text-gray-600 text-sm italic">No segments yet. Run analysis.</span>
                        ) : (
                            segments.map((seg) => (
                                <div key={seg.id} className="w-8 h-8 bg-blue-900 rounded border border-blue-700 hover:bg-blue-700 title" title={JSON.stringify(seg.tags)}></div>
                            ))
                        )}
                    </div>
                </div>

                {/* Timeline Visualization */}
                <div className="bg-gray-800 p-3 rounded border border-gray-700">
                    <h3 className="text-xs uppercase text-gray-500 font-bold mb-2">Generated Timeline</h3>
                    <div className="flex gap-1 overflow-x-auto pb-2">
                        {timeline.length === 0 ? (
                            <span className="text-gray-600 text-sm italic">No timeline generated.</span>
                        ) : (
                            timeline.map((clip) => (
                                <div
                                    key={clip.id}
                                    className="h-16 bg-green-900 rounded border border-green-700 flex-shrink-0 flex items-center justify-center text-xs text-green-200"
                                    style={{ width: `${(clip.outTime - clip.inTime) * 10}px`, minWidth: '40px' }}
                                >
                                    {(clip.outTime - clip.inTime).toFixed(1)}s
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-auto grid grid-cols-3 gap-4">
                <button
                    onClick={onAnalyze}
                    disabled={isAnalyzing}
                    className={`px-4 py-3 rounded font-medium transition-colors ${isAnalyzing ? 'bg-gray-600 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white'}`}
                >
                    {isAnalyzing ? 'Analyzing...' : '1. Analyze Video'}
                </button>

                <button
                    onClick={onGenerateBRoll}
                    disabled={segments.length === 0}
                    className={`px-4 py-3 rounded font-medium transition-colors ${segments.length === 0 ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-500 text-white'}`}
                >
                    2. Shuffle B-Roll
                </button>

                <button
                    onClick={onExportXML}
                    disabled={timeline.length === 0}
                    className={`px-4 py-3 rounded font-medium transition-colors ${timeline.length === 0 ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-green-600 hover:bg-green-500 text-white'}`}
                >
                    3. Export XML
                </button>
            </div>
        </div>
    );
}
