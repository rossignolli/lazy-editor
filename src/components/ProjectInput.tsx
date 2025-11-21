

interface ProjectInputProps {
    onProjectSelected: (path: string) => void;
}

export default function ProjectInput({ onProjectSelected }: ProjectInputProps) {
    const handleSelectFolder = async () => {
        const path = await window.electronAPI.selectFolder();
        if (path) {
            onProjectSelected(path);
        }
    };

    return (
        <div className="space-y-4">
            <button
                onClick={handleSelectFolder}
                className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors flex items-center justify-center gap-2"
            >
                <span>📁</span> Select Project Folder
            </button>
            <p className="text-xs text-gray-400">
                Select a folder containing your gameplay clips.
            </p>
        </div>
    );
}
