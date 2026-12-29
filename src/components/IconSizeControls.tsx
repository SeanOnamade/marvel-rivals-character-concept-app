import React from 'react';

interface IconSizeControlsProps {
    icon?: string;
    scale?: number;
    breakout?: boolean;
    onChange: (field: 'iconScale' | 'iconBreakout', value: number | boolean) => void;
}

// Icon scale slider and Breakout toggle. Hidden until an icon is set.
const IconSizeControls: React.FC<IconSizeControlsProps> = ({ icon, scale = 1, breakout = false, onChange }) => {
    if (!icon) return null;

    return (
        <div className="flex items-center gap-2 text-[10px] text-gray-500">
            <label className="flex items-center gap-1 flex-1 min-w-0" title="Icon size">
                <span>Size</span>
                <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={scale}
                    onChange={(e) => onChange('iconScale', Number(e.target.value))}
                    className="flex-1 min-w-0 h-4"
                    aria-label="Icon size"
                />
                <span className="w-8 text-right">{scale}x</span>
            </label>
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
