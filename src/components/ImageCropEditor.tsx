import React, { useState, useRef, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Check, Image } from 'lucide-react';
import { CropBounds } from '../types';
import CropClipboardButtons from './CropClipboardButtons';
import NumberField from './NumberField';

interface ImageCropEditorProps {
    imageUrl: string;
    title?: string;
    initialCrop?: CropBounds;
    flip?: boolean; // Show the image mirrored, as it appears on the page
    onApply: (crop: CropBounds) => void;
    onCancel: () => void;
    onReplace?: () => void; // Shows a "Change" button
}

const NO_CROP: CropBounds = { top: 0, left: 0, right: 0, bottom: 0 };
const MIN_HEIGHT = 320; // Small icons are enlarged to this many pixels, so there is something to see and drag
const CHECKERBOARD: React.CSSProperties = {
    background: 'repeating-conic-gradient(#4b5563 0% 25%, #6b7280 0% 50%) 50% / 20px 20px',
};
const MIN_VISIBLE = 10; // Percentage of the image that always stays visible
const CROP_EDGES = [['Top', 'top', 'bottom'], ['Left', 'left', 'right'], ['Right', 'right', 'left'], ['Bottom', 'bottom', 'top']] as const;

const ImageCropEditor: React.FC<ImageCropEditorProps> = ({
    imageUrl,
    title = 'Crop Image',
    initialCrop,
    flip = false,
    onApply,
    onCancel,
    onReplace,
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    // Crops are saved for the unflipped image, so left and right swap on the way in and out
    const mirror = (bounds: CropBounds): CropBounds =>
        flip ? { ...bounds, left: bounds.right, right: bounds.left } : bounds;
    const [crop, setCrop] = useState<CropBounds>(() => mirror(initialCrop || NO_CROP));
    const [imageSize, setImageSize] = useState<{ aspect: number; height: number } | null>(null);
    const pressedBackdrop = useRef(false);
    const [dragging, setDragging] = useState<string | null>(null);
    const [startPos, setStartPos] = useState({ x: 0, y: 0 });
    const [startCrop, setStartCrop] = useState<CropBounds>(crop);

    // Shared logic for starting drag (mouse or touch)
    const startDrag = useCallback((edge: string, clientX: number, clientY: number) => {
        setDragging(edge);
        setStartPos({ x: clientX, y: clientY });
        setStartCrop({ ...crop });
    }, [crop]);

    const handleMouseDown = useCallback((edge: string, e: React.MouseEvent) => {
        e.preventDefault();
        startDrag(edge, e.clientX, e.clientY);
    }, [startDrag]);

    const handleTouchStart = useCallback((edge: string, e: React.TouchEvent) => {
        e.preventDefault();
        const touch = e.touches[0];
        startDrag(edge, touch.clientX, touch.clientY);
    }, [startDrag]);

    // Shared logic for handling drag movement
    const handleMove = useCallback((clientX: number, clientY: number) => {
        if (!dragging || !containerRef.current) return;

        const rect = containerRef.current.getBoundingClientRect();
        const deltaX = ((clientX - startPos.x) / rect.width) * 100;
        const deltaY = ((clientY - startPos.y) / rect.height) * 100;

        const newCrop = { ...startCrop };

        switch (dragging) {
            case 'top':
                newCrop.top = Math.max(0, Math.min(100 - newCrop.bottom - MIN_VISIBLE, startCrop.top + deltaY));
                break;
            case 'bottom':
                newCrop.bottom = Math.max(0, Math.min(100 - newCrop.top - MIN_VISIBLE, startCrop.bottom - deltaY));
                break;
            case 'left':
                newCrop.left = Math.max(0, Math.min(100 - newCrop.right - MIN_VISIBLE, startCrop.left + deltaX));
                break;
            case 'right':
                newCrop.right = Math.max(0, Math.min(100 - newCrop.left - MIN_VISIBLE, startCrop.right - deltaX));
                break;
            case 'top-left':
                newCrop.top = Math.max(0, Math.min(100 - newCrop.bottom - MIN_VISIBLE, startCrop.top + deltaY));
                newCrop.left = Math.max(0, Math.min(100 - newCrop.right - MIN_VISIBLE, startCrop.left + deltaX));
                break;
            case 'top-right':
                newCrop.top = Math.max(0, Math.min(100 - newCrop.bottom - MIN_VISIBLE, startCrop.top + deltaY));
                newCrop.right = Math.max(0, Math.min(100 - newCrop.left - MIN_VISIBLE, startCrop.right - deltaX));
                break;
            case 'bottom-left':
                newCrop.bottom = Math.max(0, Math.min(100 - newCrop.top - MIN_VISIBLE, startCrop.bottom - deltaY));
                newCrop.left = Math.max(0, Math.min(100 - newCrop.right - MIN_VISIBLE, startCrop.left + deltaX));
                break;
            case 'bottom-right':
                newCrop.bottom = Math.max(0, Math.min(100 - newCrop.top - MIN_VISIBLE, startCrop.bottom - deltaY));
                newCrop.right = Math.max(0, Math.min(100 - newCrop.left - MIN_VISIBLE, startCrop.right - deltaX));
                break;
        }

        setCrop(newCrop);
    }, [dragging, startPos, startCrop]);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        handleMove(e.clientX, e.clientY);
    }, [handleMove]);

    const handleTouchMove = useCallback((e: TouchEvent) => {
        if (e.touches.length > 0) {
            const touch = e.touches[0];
            handleMove(touch.clientX, touch.clientY);
        }
    }, [handleMove]);

    const handleEnd = useCallback(() => {
        setDragging(null);
    }, []);

    useEffect(() => {
        if (dragging) {
            // Mouse events
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleEnd);
            // Touch events
            window.addEventListener('touchmove', handleTouchMove, { passive: false });
            window.addEventListener('touchend', handleEnd);
            window.addEventListener('touchcancel', handleEnd);
            return () => {
                window.removeEventListener('mousemove', handleMouseMove);
                window.removeEventListener('mouseup', handleEnd);
                window.removeEventListener('touchmove', handleTouchMove);
                window.removeEventListener('touchend', handleEnd);
                window.removeEventListener('touchcancel', handleEnd);
            };
        }
    }, [dragging, handleMouseMove, handleTouchMove, handleEnd]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onCancel();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [onCancel]);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    // A click outside closes the lightbox, unless that would lose a new crop or is the end of a drag
    const handleBackdropClick = (e: React.MouseEvent) => {
        const savedCrop = mirror(initialCrop || NO_CROP);
        const isChanged = CROP_EDGES.some(([, edge]) => crop[edge] !== savedCrop[edge]);
        if (e.target === e.currentTarget && pressedBackdrop.current && !isChanged) onCancel();
    };

    const handleStyle = "absolute w-4 h-4 bg-white border-2 border-blue-500 rounded-full z-20 hover:bg-blue-100";
    const edgeHandleStyle = "absolute bg-blue-500 z-20";

    return createPortal(
        <div
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-[80] overflow-auto p-4"
            onMouseDown={(e) => { pressedBackdrop.current = e.target === e.currentTarget; }}
            onClick={handleBackdropClick}
        >
            <div role="dialog" aria-modal="true" aria-label={title} className="bg-gray-900 rounded-lg p-4 sm:p-6 max-w-4xl w-full my-auto">
                <div className="flex items-center justify-between gap-4 mb-4">
                    <h3 className="text-lg font-bold text-white">{title}</h3>
                    <p className="text-sm text-gray-400">To crop, drag the handles or type values below</p>
                </div>

                {/* Centering wrapper for the image container */}
                <div className="flex justify-center">
                {/* Image container - sized to match image dimensions exactly */}
                {/* This ensures crop percentages are relative to the image, not a fixed container */}
                <div 
                    ref={containerRef}
                    className="relative"
                    style={{
                        ...CHECKERBOARD,
                        width: imageSize
                            ? `min(100%, ${60 * imageSize.aspect}vh, ${Math.max(MIN_HEIGHT, imageSize.height) * imageSize.aspect}px)`
                            : undefined,
                    }}
                >
                    {/* Image determines container size - no letterboxing */}
                    <img 
                        src={imageUrl} 
                        alt="Crop preview" 
                        className={`block h-auto ${imageSize ? 'w-full' : 'max-w-full max-h-[60vh]'}`}
                        onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) => {
                            if (naturalWidth && naturalHeight) setImageSize({ aspect: naturalWidth / naturalHeight, height: naturalHeight });
                        }}
                        style={flip ? { transform: 'scaleX(-1)' } : undefined}
                    />

                    {/* Darkened overlay for cropped areas */}
                    <div 
                        className="absolute bg-black/60 pointer-events-none"
                        style={{ top: 0, left: 0, right: 0, height: `${crop.top}%` }}
                    />
                    <div 
                        className="absolute bg-black/60 pointer-events-none"
                        style={{ bottom: 0, left: 0, right: 0, height: `${crop.bottom}%` }}
                    />
                    <div 
                        className="absolute bg-black/60 pointer-events-none"
                        style={{ top: `${crop.top}%`, bottom: `${crop.bottom}%`, left: 0, width: `${crop.left}%` }}
                    />
                    <div 
                        className="absolute bg-black/60 pointer-events-none"
                        style={{ top: `${crop.top}%`, bottom: `${crop.bottom}%`, right: 0, width: `${crop.right}%` }}
                    />

                    {/* Crop border */}
                    <div 
                        className="absolute border-2 border-blue-500 pointer-events-none"
                        style={{
                            top: `${crop.top}%`,
                            left: `${crop.left}%`,
                            right: `${crop.right}%`,
                            bottom: `${crop.bottom}%`,
                        }}
                    />

                    {/* Edge handles */}
                    {/* Top edge */}
                    <div 
                        className={`${edgeHandleStyle} cursor-ns-resize touch-none`}
                        style={{
                            top: `${crop.top}%`,
                            left: `${crop.left + 2}%`,
                            right: `${crop.right + 2}%`,
                            height: '4px',
                            transform: 'translateY(-50%)',
                        }}
                        onMouseDown={(e) => handleMouseDown('top', e)}
                        onTouchStart={(e) => handleTouchStart('top', e)}
                    />
                    {/* Bottom edge */}
                    <div 
                        className={`${edgeHandleStyle} cursor-ns-resize touch-none`}
                        style={{
                            bottom: `${crop.bottom}%`,
                            left: `${crop.left + 2}%`,
                            right: `${crop.right + 2}%`,
                            height: '4px',
                            transform: 'translateY(50%)',
                        }}
                        onMouseDown={(e) => handleMouseDown('bottom', e)}
                        onTouchStart={(e) => handleTouchStart('bottom', e)}
                    />
                    {/* Left edge */}
                    <div 
                        className={`${edgeHandleStyle} cursor-ew-resize touch-none`}
                        style={{
                            left: `${crop.left}%`,
                            top: `${crop.top + 2}%`,
                            bottom: `${crop.bottom + 2}%`,
                            width: '4px',
                            transform: 'translateX(-50%)',
                        }}
                        onMouseDown={(e) => handleMouseDown('left', e)}
                        onTouchStart={(e) => handleTouchStart('left', e)}
                    />
                    {/* Right edge */}
                    <div 
                        className={`${edgeHandleStyle} cursor-ew-resize touch-none`}
                        style={{
                            right: `${crop.right}%`,
                            top: `${crop.top + 2}%`,
                            bottom: `${crop.bottom + 2}%`,
                            width: '4px',
                            transform: 'translateX(50%)',
                        }}
                        onMouseDown={(e) => handleMouseDown('right', e)}
                        onTouchStart={(e) => handleTouchStart('right', e)}
                    />

                    {/* Corner handles */}
                    <div 
                        className={`${handleStyle} touch-none`}
                        style={{ top: `${crop.top}%`, left: `${crop.left}%`, transform: 'translate(-50%, -50%)', cursor: 'nwse-resize' }}
                        onMouseDown={(e) => handleMouseDown('top-left', e)}
                        onTouchStart={(e) => handleTouchStart('top-left', e)}
                    />
                    <div 
                        className={`${handleStyle} touch-none`}
                        style={{ top: `${crop.top}%`, right: `${crop.right}%`, left: 'auto', transform: 'translate(50%, -50%)', cursor: 'nesw-resize' }}
                        onMouseDown={(e) => handleMouseDown('top-right', e)}
                        onTouchStart={(e) => handleTouchStart('top-right', e)}
                    />
                    <div 
                        className={`${handleStyle} touch-none`}
                        style={{ bottom: `${crop.bottom}%`, left: `${crop.left}%`, top: 'auto', transform: 'translate(-50%, 50%)', cursor: 'nesw-resize' }}
                        onMouseDown={(e) => handleMouseDown('bottom-left', e)}
                        onTouchStart={(e) => handleTouchStart('bottom-left', e)}
                    />
                    <div 
                        className={`${handleStyle} touch-none`}
                        style={{ bottom: `${crop.bottom}%`, right: `${crop.right}%`, top: 'auto', left: 'auto', transform: 'translate(50%, 50%)', cursor: 'nwse-resize' }}
                        onMouseDown={(e) => handleMouseDown('bottom-right', e)}
                        onTouchStart={(e) => handleTouchStart('bottom-right', e)}
                    />
                </div>
                </div>

                {/* Crop values */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 text-sm text-gray-400">
                    {CROP_EDGES.map(([label, edge, opposite]) => (
                        <span key={edge} className="flex items-center gap-1.5">
                            {label}
                            <NumberField
                                label={`${label} crop`}
                                unit="%"
                                min={0}
                                max={100 - MIN_VISIBLE - crop[opposite]}
                                decimals={1}
                                value={crop[edge]}
                                onChange={(value) => setCrop({ ...crop, [edge]: value })}
                                className="w-14 text-sm"
                            />
                        </span>
                    ))}
                    <div className="flex gap-2">
                        <CropClipboardButtons crop={mirror(crop)} onPaste={(pasted) => setCrop(mirror(pasted))} />
                    </div>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap justify-end gap-3 mt-4">
                    {onReplace && (
                        <button
                            type="button"
                            onClick={onReplace}
                            className="flex items-center gap-2 px-4 py-2 mr-auto border border-marvel-border text-white rounded hover:border-marvel-yellow transition-colors"
                        >
                            <Image className="w-4 h-4" />
                            Change
                        </button>
                    )}
                    <button
                        onClick={() => setCrop(NO_CROP)}
                        className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                    >
                        Reset
                    </button>
                    <button
                        onClick={onCancel}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
                    >
                        <X className="w-4 h-4" />
                        Cancel
                    </button>
                    <button
                        onClick={() => onApply(mirror(crop))}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-500 transition-colors"
                    >
                        <Check className="w-4 h-4" />
                        Apply
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default ImageCropEditor;
