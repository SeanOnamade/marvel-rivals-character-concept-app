import React, { useState } from 'react';
import { X } from 'lucide-react';

/** Shown while autosave is failing. Closing it lasts until autosave works again. */
const AutosaveWarning: React.FC = () => {
    const [dismissed, setDismissed] = useState(false);
    if (dismissed) return null;

    return (
        <div
            role="status"
            className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-max max-w-[calc(100vw-1.5rem)] flex items-center gap-2 pl-4 pr-2 py-1 rounded-lg border border-red-500 bg-marvel-metal text-sm text-red-400 shadow-2xl"
        >
            <span>Autosave isn't working right now. Use Save Template to keep your work.</span>
            <button
                type="button"
                onClick={() => setDismissed(true)}
                className="flex items-center justify-center p-1.5 hover:text-white transition-colors"
                aria-label="Dismiss"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    );
};

export default AutosaveWarning;
