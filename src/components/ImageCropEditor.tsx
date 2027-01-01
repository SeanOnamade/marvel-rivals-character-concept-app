import React, { useState, useRef, useCallback, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import CropClipboardButtons from './CropClipboardButtons';
import NumberField from './NumberField';

interface CropBounds {
    top: number;    // 0-100 percentage from top
    left: number;   // 0-100 percentage from left
    right: number;  // 0-100 percentage from right
    bottom: number; // 0-100 percentage from bottom
}

interface ImageCropEditorProps {
    imageUrl: string;
    initialCrop?: CropBounds;
    flip?: boolean; // Show the image mirrored, as it appears on the page
    onApply: (crop: CropBounds) => void;
    onCancel: () => void;
}

const NO_CROP: CropBounds = { top: 0, left: 0, right: 0, bottom: 0 };
const MIN_VISIBLE = 10; // Percentage of the image that always stays visible
const CROP_EDGES = [['Top', 'top', 'bottom'], ['Left', 'left', 'right'], ['Right', 'right', 'left'], ['Bottom', 'bottom', 'top']] as const;

const ImageCropEditor: React.FC<ImageCropEditorProps> = ({
    imageUrl,
    initialCrop,
    flip = false,
    onApply,
    onCancel,
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    // Crops are saved for the unflipped image, so left and right swap on the way in and out
    const mirror = (bounds: CropBounds): CropBounds =>
        flip ? { ...bounds, left: bounds.right, right: bounds.left } : bounds;
    const [crop, setCrop] = useState<CropBounds>(() => mirror(initialCrop || NO_CROP));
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

    const handleStyle = "absolute w-4 h-4 bg-white border-2 border-blue-500 rounded-full transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 hover:bg-blue-100";
    const edgeHandleStyle = "absolute bg-blue-500 z-20";

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 overflow-auto p-4">
            <div className="bg-gray-900 rounded-lg p-6 max-w-2xl w-full mx-4 my-auto">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">Crop Image</h3>
                    <p className="text-sm text-gray-400">Drag the handles or type values below</p>
                </div>

                {/* Centering wrapper for the image container */}
                <div className="flex justify-center">
                {/* Image container - sized to match image dimensions exactly */}
                {/* This ensures crop percentages are relative to the image, not a fixed container */}
                <div 
                    ref={containerRef}
                    className="relative bg-black rounded overflow-hidden mx-auto inline-block"
                    style={{ 
                        maxHeight: '50vh',
                        maxWidth: '100%',
                    }}
                >
                    {/* Image determines container size - no letterboxing */}
                    <img 
                        src={imageUrl} 
                        alt="Crop preview" 
                        className="block max-w-full max-h-[50vh] w-auto h-auto"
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
                        style={{ top: `${crop.top}%`, left: `${crop.left}%`, cursor: 'nwse-resize' }}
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
                <div className="flex justify-end gap-3 mt-4">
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
        </div>
    );
};

export default ImageCropEditor;
