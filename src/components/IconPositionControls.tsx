import React from 'react';
import { IconOffset } from '../types';
import NumberField from './NumberField';

const MAX_OFFSET = 50;

interface IconPositionControlsProps {
    icon?: string;
    offset?: IconOffset;
    onChange: (offset: IconOffset) => void;
}

// Sliders that move an icon image inside its frame. Hidden until an icon is set.
const IconPositionControls: React.FC<IconPositionControlsProps> = ({ icon, offset, onChange }) => {
    if (!icon) return null;

    const { x, y } = offset ?? { x: 0, y: 0 };
    // Saved offsets grow downwards, but every vertical slider in the editor moves things up as it grows
    const up = y === 0 ? 0 : -y;

    return (
        <div className="flex items-center gap-2 mb-2 text-[10px] text-gray-500">
            <label className="flex items-center gap-1 flex-1 min-w-0" title="Move icon left / right">
                <span>X</span>
                <input
                    type="range"
                    min={-MAX_OFFSET}
                    max={MAX_OFFSET}
                    step="1"
                    value={x}
                    onChange={(e) => onChange({ x: Number(e.target.value), y })}
                    className="flex-1 min-w-0 h-4"
                    aria-label="Icon horizontal position"
                />
                <NumberField label="Icon horizontal position" unit="px" min={-MAX_OFFSET} max={MAX_OFFSET} value={x} onChange={(value) => onChange({ x: value, y })} className="w-8 text-[10px]" />
            </label>
            <label className="flex items-center gap-1 flex-1 min-w-0" title="Move icon up / down">
                <span>Y</span>
                <input
                    type="range"
                    min={-MAX_OFFSET}
                    max={MAX_OFFSET}
                    step="1"
                    value={up}
                    onChange={(e) => onChange({ x, y: 0 - Number(e.target.value) })}
                    className="flex-1 min-w-0 h-4"
                    aria-label="Icon vertical position"
                />
                <NumberField label="Icon vertical position" unit="px" min={-MAX_OFFSET} max={MAX_OFFSET} value={up} onChange={(value) => onChange({ x, y: 0 - value })} className="w-8 text-[10px]" />
            </label>
            <button
                type="button"
                onClick={() => onChange({ x: 0, y: 0 })}
                disabled={x === 0 && y === 0}
                className="text-marvel-yellow hover:text-marvel-accent disabled:opacity-30"
                title="Center the icon"
            >
                Reset
            </button>
        </div>
    );
};

export default IconPositionControls;
