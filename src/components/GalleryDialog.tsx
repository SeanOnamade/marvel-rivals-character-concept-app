import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface GalleryDialogProps {
    title: string;
    subtitle: React.ReactNode;
    onClose: () => void;
    maxWidth?: string; // Tailwind max width class
    children: React.ReactNode;
}

/** Full-screen popup used by the image galleries and credits. Closes with Escape or a click outside. */
const GalleryDialog: React.FC<GalleryDialogProps> = ({ title, subtitle, onClose, maxWidth = 'max-w-3xl', children }) => {
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [onClose]);

    return createPortal(
        <div
            className="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <div
                className={`bg-marvel-metal border border-marvel-border rounded-lg shadow-2xl w-full ${maxWidth} max-h-[85vh] flex flex-col`}
                onClick={(event) => event.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="gallery-dialog-title"
            >
                <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-marvel-border">
                    <div>
                        <h3 id="gallery-dialog-title" className="text-sm font-bold text-marvel-yellow">
                            {title}
                        </h3>
                        <p className="text-[11px] text-gray-500">{subtitle}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1 text-gray-400 hover:text-white"
                        aria-label="Close"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
                {children}
            </div>
        </div>,
        document.body
    );
};

export default GalleryDialog;
