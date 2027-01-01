import React, { useState } from 'react';
import { CropBounds, isCropped } from '../types';
import ImageCropEditor from './ImageCropEditor';

interface ImageThumbnailProps {
    image: string;
    title: string;
    crop?: CropBounds | null;
    flip?: boolean;
    onCrop: (crop: CropBounds | undefined) => void; // undefined = not cropped
    onReplace?: () => void; // Adds a "Change" button to the lightbox
    className?: string;
    children: React.ReactNode;
}

// A thumbnail that opens its image in a lightbox, where it can also be cropped
const ImageThumbnail: React.FC<ImageThumbnailProps> = ({ image, title, crop, flip, onCrop, onReplace, className = '', children }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                title="View or crop"
                aria-label={`View or crop ${title.toLowerCase()}`}
                className={`relative block !min-h-0 !min-w-0 overflow-hidden cursor-zoom-in ${className}`}
            >
                {children}
            </button>
            {isOpen && (
                <ImageCropEditor
                    imageUrl={image}
                    title={title}
                    initialCrop={crop ?? undefined}
                    flip={flip}
                    onApply={(next) => {
                        onCrop(isCropped(next) ? next : undefined);
                        setIsOpen(false);
                    }}
                    onCancel={() => setIsOpen(false)}
                    onReplace={onReplace && (() => {
                        setIsOpen(false);
                        onReplace();
                    })}
                />
            )}
        </>
    );
};

export default ImageThumbnail;
