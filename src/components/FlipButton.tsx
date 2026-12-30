import React from 'react';
import { FlipHorizontal2 } from 'lucide-react';

const SIZE_CLASSES = {
    xs: 'gap-1 px-1.5 py-0.5 text-[10px]',
    sm: 'gap-1 px-2 py-1 text-xs',
    md: 'gap-2 px-3 py-2 text-sm',
};

interface FlipButtonProps {
    flipped?: boolean;
    onChange: (flipped: boolean) => void;
    size?: keyof typeof SIZE_CLASSES;
}

// Mirrors an image left to right. The flip is saved as a setting, so the image itself doesn't change.
const FlipButton: React.FC<FlipButtonProps> = ({ flipped = false, onChange, size = 'sm' }) => (
    <button
        type="button"
        onClick={() => onChange(!flipped)}
        aria-pressed={flipped}
        title="Flip left to right"
        className={`flex items-center rounded border transition-colors ${SIZE_CLASSES[size]} ${
            flipped
                ? 'bg-marvel-yellow/20 border-marvel-yellow text-marvel-yellow'
                : 'bg-marvel-metal border-marvel-border text-white hover:border-marvel-yellow'
        }`}
    >
        <FlipHorizontal2 className={size === 'md' ? 'w-4 h-4' : 'w-3 h-3'} />
        Flip
    </button>
);

export default FlipButton;
