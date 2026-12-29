import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Save } from 'lucide-react';
import { DisplaySettings, HeroData } from '../types';
import { downloadTemplate } from '../utils';

interface SaveTemplateButtonProps {
    heroData: HeroData;
    displaySettings: DisplaySettings;
    rendererRef?: React.RefObject<HTMLDivElement | null>;
    className?: string;
    children: React.ReactNode;
}

// Downloads the current hero as a template file. Asks first if there is no preview to take a thumbnail from.
const SaveTemplateButton: React.FC<SaveTemplateButtonProps> = ({ heroData, displaySettings, rendererRef, className = '', children }) => {
    const [isSaving, setIsSaving] = useState(false);
    const [showNoPreviewWarning, setShowNoPreviewWarning] = useState(false);

    const save = async () => {
        setShowNoPreviewWarning(false);
        setIsSaving(true);
        try {
            await downloadTemplate(heroData, displaySettings, rendererRef?.current);
        } finally {
            setIsSaving(false);
        }
    };

    const handleClick = () => {
        if (rendererRef?.current) {
            save();
        } else {
            setShowNoPreviewWarning(true);
        }
    };

    return (
        <>
            <button
                type="button"
                onClick={handleClick}
                disabled={isSaving}
                title="Download this hero as a template file"
                className={`flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
            >
                <Save className={`w-4 h-4 ${isSaving ? 'animate-pulse' : ''}`} />
                {isSaving ? 'Saving...' : children}
            </button>

            {showNoPreviewWarning && createPortal(
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
                    <div className="bg-marvel-metal border border-marvel-border rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl">
                        <div className="flex items-start gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
                                <AlertTriangle className="w-5 h-5 text-yellow-400" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white mb-1">Preview Hidden</h3>
                                <p className="text-sm text-gray-300">
                                    The template will be saved without a thumbnail preview image.
                                </p>
                            </div>
                        </div>
                        <p className="text-sm text-gray-400 mb-6">
                            Show the preview panel first to include a thumbnail, or continue without one.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button
                                type="button"
                                onClick={() => setShowNoPreviewWarning(false)}
                                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm text-white transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={save}
                                className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 rounded text-sm font-semibold text-white transition-colors"
                            >
                                Continue Without Thumbnail
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </>
    );
};

export default SaveTemplateButton;
