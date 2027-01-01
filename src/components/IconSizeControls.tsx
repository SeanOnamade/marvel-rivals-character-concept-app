import React from 'react';
import FlipButton from './FlipButton';
import NumberField from './NumberField';

const MIN_SCALE = 0.2;
const MAX_SCALE = 4;

interface IconSizeControlsProps {
    icon?: string;
    scale?: number;
    breakout?: boolean;
    flip?: boolean;
    onChange: (field: 'iconScale' | 'iconBreakout' | 'iconFlip', value: number | boolean) => void;
}

// Icon scale slider, Flip and Breakout toggles. Hidden until an icon is set.
const IconSizeControls: React.FC<IconSizeControlsProps> = ({ icon, scale = 1, breakout = false, flip, onChange }) => {
    if (!icon) return null;

    return (
        <div className="flex items-center gap-2 text-[10px] text-gray-500">
            <label className="flex items-center gap-1 flex-1 min-w-0" title="Icon size">
                <span>Size</span>
                <input
                    type="range"
                    min={MIN_SCALE}
                    max={MAX_SCALE}
                    step="0.1"
                    value={scale}
                    onChange={(e) => onChange('iconScale', Number(e.target.value))}
                    className="flex-1 min-w-0 h-4"
                    aria-label="Icon size"
                />
                <NumberField label="Icon size" unit="x" min={MIN_SCALE} max={MAX_SCALE} step={0.1} decimals={2} value={scale} onChange={(value) => onChange('iconScale', value)} className="w-8 text-[10px]" />
            </label>
            <FlipButton flipped={flip} onChange={(value) => onChange('iconFlip', value)} size="xs" />
            <label className="flex items-center gap-1" title="Icon breaks out of container">
                <input
                    type="checkbox"
                    checked={breakout}
                    onChange={(e) => onChange('iconBreakout', e.target.checked)}
                    className="w-3 h-3"
                />
                <span>Breakout</span>
            </label>
        </div>
    );
};

export default IconSizeControls;
