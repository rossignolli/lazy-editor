import { useState } from 'react';
import ProjectInput from './components/ProjectInput';
import ConfigForm from './components/ConfigForm';
import TimelinePreviewComponent from './components/TimelinePreviewComponent';
import type { ProjectConfig, VideoSegment, TimelineClip } from './shared/types';

function App() {
  const [projectPath, setProjectPath] = useState<string | null>(null);
  const [config, setConfig] = useState<ProjectConfig>({
    resolution: '480p',
    fps: 1,
    tolerance: 30,
    maxCandidates: 3,
    apiKey: import.meta.env.VITE_GEMINI_API_KEY || ''
  });
  const [segments, setSegments] = useState<VideoSegment[]>([]);
  const [timeline, setTimeline] = useState<TimelineClip[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    if (!config.apiKey) {
      alert('Please enter a Gemini API Key');
      return;
    }
    if (!projectPath) return;

    setIsAnalyzing(true);
    try {
      console.log("Scanning for videos in", projectPath);
      const scanResult = await window.electronAPI.scanVideos(projectPath);

      if (!scanResult.success || !scanResult.videos || scanResult.videos.length === 0) {
        alert('No video files found in the selected folder.');
        setIsAnalyzing(false);
        return;
      }

      console.log(`Found ${scanResult.videos.length} videos. Starting analysis...`);
      const outputDir = projectPath + '/.analysis';
      let allSegments: VideoSegment[] = [];

      for (const videoPath of scanResult.videos) {
        console.log(`Analyzing ${videoPath}...`);
        const result = await window.electronAPI.analyzeVideo(videoPath, outputDir, config.apiKey);
        if (result.success && result.segments) {
          console.log(`Analysis complete for ${videoPath}`);
          allSegments = [...allSegments, ...result.segments];
        } else {
          console.error(`Analysis failed for ${videoPath}:`, result.error);
        }
      }

      setSegments(allSegments);
      alert(`Analysis complete! Processed ${allSegments.length} segments.`);
    } catch (e) {
      console.error("Analysis process failed:", e);
      alert('An error occurred during analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateBRoll = async () => {
    if (segments.length === 0) {
      alert('No analyzed segments available. Run analysis first.');
      return;
    }
    try {
      const targetDuration = 60; // Default 60s montage
      const result = await window.electronAPI.generateBRoll(segments, targetDuration);
      if (result.success && result.clips) {
        setTimeline(result.clips);
        alert('B-Roll generated successfully!');
      } else {
        alert('Failed to generate B-Roll: ' + result.error);
      }
    } catch (e) {
      console.error(e);
      alert('Error generating B-Roll');
    }
  };

  const handleExportXML = async () => {
    if (timeline.length === 0) {
      alert('No timeline to export.');
      return;
    }
    try {
      const projectName = projectPath?.split('/').pop() || 'Project';
      const result = await window.electronAPI.generateXML(projectName, timeline);
      if (result.success) {
        alert(`XML Exported to: ${result.filePath}`);
      } else {
        if (result.error !== 'Cancelled') {
          alert('Export failed: ' + result.error);
        }
      }
    } catch (e) {
      console.error(e);
      alert('Error exporting XML');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      <header className="bg-gray-800 p-4 shadow-md border-b border-gray-700">
        <h1 className="text-xl font-bold text-blue-400">Video Editor Assistant</h1>
      </header>

      <main className="p-6 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <section className="bg-gray-800 p-4 rounded-lg border border-gray-700">
            <h2 className="text-lg font-semibold mb-4 text-gray-200">Project Setup</h2>
            <ProjectInput onProjectSelected={setProjectPath} />
          </section>

          <section className="bg-gray-800 p-4 rounded-lg border border-gray-700">
            <h2 className="text-lg font-semibold mb-4 text-gray-200">Configuration</h2>
            <ConfigForm config={config} onChange={setConfig} />
          </section>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <section className="bg-gray-800 p-4 rounded-lg border border-gray-700 min-h-[500px]">
            <h2 className="text-lg font-semibold mb-4 text-gray-200">Timeline Preview</h2>
            {projectPath ? (
              <TimelinePreviewComponent
                projectPath={projectPath}
                segments={segments}
                timeline={timeline}
                isAnalyzing={isAnalyzing}
                onAnalyze={handleAnalyze}
                onGenerateBRoll={handleGenerateBRoll}
                onExportXML={handleExportXML}
              />
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                Select a project folder to begin
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
