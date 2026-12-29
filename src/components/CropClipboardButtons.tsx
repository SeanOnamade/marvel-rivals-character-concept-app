import React, { useEffect, useRef, useState } from 'react';
import { ClipboardPaste, Copy } from 'lucide-react';
import { CropBounds } from '../types';

const MIN_VISIBLE = 10; // Same minimum the crop editor's drag handles enforce

// Used when the browser blocks clipboard access or something else was copied since
let lastCopiedCrop: CropBounds | null = null;

const formatCrop = (crop: CropBounds): string =>
    (['top', 'left', 'right', 'bottom'] as const)
        .map((edge) => `${edge}: ${Number(crop[edge].toFixed(2))}`)
        .join(', ');

const parseCrop = (text: string): CropBounds | null => {
    const read = (edge: string) => {
        const match = text.match(new RegExp(`\\b${edge}\\b["']?\\s*[:=]\\s*(-?\\d+(?:\\.\\d+)?)`, 'i'));
        return match ? Number(match[1]) : NaN;
    };
    const crop = { top: read('top'), left: read('left'), right: read('right'), bottom: read('bottom') };
    const isValid =
        Object.values(crop).every((value) => value >= 0) &&
        crop.top + crop.bottom <= 100 - MIN_VISIBLE &&
        crop.left + crop.right <= 100 - MIN_VISIBLE;
    return isValid ? crop : null;
};

interface CropClipboardButtonsProps {
    crop: CropBounds;
    onPaste: (crop: CropBounds) => void;
    disabled?: boolean;
}

// Copies crop values as text (e.g. "top: 4, left: 41, right: 41, bottom: 80") and pastes them back
const CropClipboardButtons: React.FC<CropClipboardButtonsProps> = ({ crop, onPaste, disabled }) => {
    const [status, setStatus] = useState<string | null>(null);

    // Reading the clipboard can wait on a permission prompt, so call the newest handler afterwards
    const onPasteRef = useRef(onPaste);
    useEffect(() => {
        onPasteRef.current = onPaste;
    }, [onPaste]);

    useEffect(() => {
        if (!status) return;
        const timer = setTimeout(() => setStatus(null), 2000);
        return () => clearTimeout(timer);
    }, [status]);

    const handleCopy = async () => {
        lastCopiedCrop = { ...crop };
        try {
            await navigator.clipboard.writeText(formatCrop(crop));
        } catch {
            // lastCopiedCrop still lets it be pasted inside the app
        }
        setStatus('Copied');
    };

    const handlePaste = async () => {
        let text = '';
        try {
            text = await navigator.clipboard.readText();
        } catch {
            // Fall back to lastCopiedCrop
        }
        const pasted = parseCrop(text) ?? lastCopiedCrop;
        if (!pasted) {
            setStatus('No crop copied');
            return;
        }
        onPasteRef.current({ ...pasted });
        setStatus('Pasted');
    };

    const buttonClass = 'flex items-center gap-1 px-2 py-1 text-xs text-white bg-marvel-dark border border-marvel-border rounded hover:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed';

    return (
        <>
            <button type="button" onClick={handleCopy} disabled={disabled} className={buttonClass} title="Copy crop values">
                <Copy className="w-3 h-3" />
                Copy Crop
            </button>
            <button type="button" onClick={handlePaste} disabled={disabled} className={buttonClass} title="Paste crop values">
                <ClipboardPaste className="w-3 h-3" />
                Paste Crop
            </button>
            <span role="status" className="self-center text-[10px] text-gray-400">{status}</span>
        </>
    );
};

export default CropClipboardButtons;
