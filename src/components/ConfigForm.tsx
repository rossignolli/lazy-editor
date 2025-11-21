import React from 'react';
import type { ProjectConfig } from '../shared/types';

interface ConfigFormProps {
    config: ProjectConfig;
    onChange: (config: ProjectConfig) => void;
}

export default function ConfigForm({ config, onChange }: ConfigFormProps) {
    const handleChange = (key: keyof ProjectConfig, value: any) => {
        onChange({ ...config, [key]: value });
    };

    return (
        <div className="space-y-4 text-sm">
            <div>
                <label className="block text-gray-400 mb-1">Resolution</label>
                <select
                    value={config.resolution}
                    onChange={(e) => handleChange('resolution', e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white"
                >
                    <option value="480p">480p (Fastest)</option>
                    <option value="720p">720p</option>
                </select>
            </div>

            <div>
                <label className="block text-gray-400 mb-1">Frame Sampling (FPS)</label>
                <input
                    type="number"
                    step="0.1"
                    value={config.fps}
                    onChange={(e) => handleChange('fps', parseFloat(e.target.value))}
                    className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white"
                />
            </div>

            <div>
                <label className="block text-gray-400 mb-1">Tolerance Window (sec)</label>
                <input
                    type="number"
                    value={config.tolerance}
                    onChange={(e) => handleChange('tolerance', parseInt(e.target.value))}
                    className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white"
                />
            </div>

            <div>
                <label className="block text-gray-400 mb-1">Max Candidates</label>
                <input
                    type="number"
                    value={config.maxCandidates}
                    onChange={(e) => handleChange('maxCandidates', parseInt(e.target.value))}
                    className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white"
                />
            </div>

            <div>
                <label className="block text-gray-400 mb-1">Gemini API Key</label>
                <input
                    type="password"
                    value={config.apiKey || ''}
                    onChange={(e) => handleChange('apiKey', e.target.value)}
                    placeholder="Enter your Gemini API Key"
                    className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-white"
                />
            </div>
        </div>
    );
}
