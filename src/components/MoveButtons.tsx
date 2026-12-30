import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface MoveButtonsProps {
    label: string; // What is being moved, e.g. "Ability 2"
    index: number;
    count: number;
    onMove: (toIndex: number) => void;
}

// Up/down buttons for reordering a list. Dragging doesn't work on touch screens.
const MoveButtons: React.FC<MoveButtonsProps> = ({ label, index, count, onMove }) => {
    if (count < 2) return null;

    const buttonClass = 'flex items-center justify-center p-0.5 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed';

    return (
        <div className="flex items-center">
            <button type="button" onClick={() => onMove(index - 1)} disabled={index === 0} aria-label={`Move ${label} up`} title="Move up" className={buttonClass}>
                <ChevronUp className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => onMove(index + 1)} disabled={index === count - 1} aria-label={`Move ${label} down`} title="Move down" className={buttonClass}>
                <ChevronDown className="w-4 h-4" />
            </button>
        </div>
    );
};

export default MoveButtons;
