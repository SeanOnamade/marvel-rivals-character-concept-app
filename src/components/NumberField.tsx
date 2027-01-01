import React, { useState } from 'react';

interface NumberFieldProps {
    label: string; // For screen readers
    value: number;
    onChange: (value: number) => void;
    min: number;
    max: number;
    step?: number; // Used by the up and down keys
    decimals?: number;
    unit?: string;
    className?: string;
}

// A number that can be typed. It applies on Enter or when leaving the field, limited to min and max.
const NumberField: React.FC<NumberFieldProps> = ({ label, value, onChange, min, max, step = 1, decimals = 0, unit, className = 'w-12 text-xs' }) => {
    const [draft, setDraft] = useState<string | null>(null); // Set while typing

    const round = (number: number) => Number(number.toFixed(decimals));
    const parseDraft = () => draft === null ? NaN : parseFloat(draft.replace(',', '.'));

    const apply = (number: number) => {
        const next = Math.max(min, Math.min(max, round(number)));
        if (next !== round(value)) onChange(next);
        setDraft(null);
    };

    const handleBlur = () => {
        const typed = parseDraft();
        if (Number.isNaN(typed)) setDraft(null);
        else apply(typed);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.currentTarget.blur();
        } else if (e.key === 'Escape') {
            if (draft !== null) e.stopPropagation(); // Keeps a popup around the field open
            setDraft(null);
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            const typed = parseDraft();
            apply((Number.isNaN(typed) ? value : typed) + (e.key === 'ArrowUp' ? step : -step));
        }
    };

    return (
        <span className="inline-flex items-center gap-0.5 flex-shrink-0">
            <input
                type="text"
                // Phone number pads often have no minus key
                inputMode={min < 0 ? 'text' : 'decimal'}
                value={draft ?? String(round(value))}
                onChange={(e) => setDraft(e.target.value)}
                onFocus={(e) => e.currentTarget.select()}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                aria-label={`${label} value`}
                title={`Type a value from ${min} to ${round(max)}`}
                className={`bg-marvel-dark border border-marvel-border rounded px-1 py-0.5 text-right text-white hover:border-marvel-yellow/50 focus:border-marvel-yellow focus:outline-none ${className}`}
            />
            {unit && <span className="w-[1.25em]">{unit}</span>}
        </span>
    );
};

export default NumberField;
