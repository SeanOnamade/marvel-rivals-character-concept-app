import React, { useLayoutEffect, useRef } from 'react';

const GROWS_WITH_CSS = typeof CSS !== 'undefined' && CSS.supports('field-sizing', 'content');

const fitToText = (textarea: HTMLTextAreaElement) => {
    textarea.style.height = 'auto';
    const borders = textarea.offsetHeight - textarea.clientHeight;
    textarea.style.height = `${textarea.scrollHeight + borders}px`;
};

interface AutoGrowTextareaProps extends Omit<React.ComponentProps<'textarea'>, 'ref'> {
    ref?: React.RefObject<HTMLTextAreaElement | null>;
}

/** A textarea that is always tall enough to show all of its text */
const AutoGrowTextarea: React.FC<AutoGrowTextareaProps> = ({ ref, className = '', value, ...props }) => {
    const ownRef = useRef<HTMLTextAreaElement>(null);
    const textareaRef = ref ?? ownRef;

    // Browsers without field-sizing need measuring, both when the text changes and when the width does
    useLayoutEffect(() => {
        if (!GROWS_WITH_CSS && textareaRef.current) fitToText(textareaRef.current);
    }, [textareaRef, value]);

    useLayoutEffect(() => {
        const textarea = textareaRef.current;
        if (GROWS_WITH_CSS || !textarea) return;
        let lastWidth = textarea.offsetWidth;
        const observer = new ResizeObserver(() => {
            if (textarea.offsetWidth === lastWidth) return;
            lastWidth = textarea.offsetWidth;
            fitToText(textarea);
        });
        observer.observe(textarea);
        return () => observer.disconnect();
    }, [textareaRef]);

    return (
        <textarea
            ref={textareaRef}
            value={value}
            className={`field-sizing-content resize-none overflow-hidden ${className}`}
            {...props}
        />
    );
};

export default AutoGrowTextarea;
