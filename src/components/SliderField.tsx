import React, { useId } from 'react';
import NumberField from './NumberField';

interface SliderFieldProps {
    label: string;
    value: number;
    onChange: (value: number) => void;
    min: number;
    max: number;
    step?: number;
    unit?: string;
    size?: 'sm' | 'md' | 'lg';
    sliderClassName?: string;
}

const STYLES = {
    sm: { row: 'text-[10px] text-gray-400', field: 'w-10 text-[10px]', slider: 'w-full h-1' },
    md: { row: 'text-xs text-gray-400', field: 'w-12 text-xs', slider: 'w-full' },
    lg: { row: 'text-sm font-medium', field: 'w-14 text-sm', slider: 'w-full' },
};

// A labelled slider whose value can also be typed. Typed values can be finer than the slider's steps.
const SliderField: React.FC<SliderFieldProps> = ({ label, value, onChange, min, max, step = 1, unit, size = 'md', sliderClassName }) => {
    const id = useId();
    const styles = STYLES[size];

    return (
        <div>
            <div className={`flex items-center justify-between gap-2 mb-1 ${styles.row}`}>
                <label htmlFor={id}>{label}</label>
                <NumberField label={label} value={value} onChange={onChange} min={min} max={max} step={step} decimals={step < 1 ? 2 : 0} unit={unit} className={styles.field} />
            </div>
            <input
                id={id}
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className={sliderClassName ?? styles.slider}
            />
        </div>
    );
};

export default SliderField;
