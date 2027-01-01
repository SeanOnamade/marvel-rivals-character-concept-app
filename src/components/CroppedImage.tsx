import React, { useState } from 'react';
import { CropBounds, isCropped } from '../types';

interface CroppedImageProps {
    src: string;
    crop?: CropBounds | null;
    frameAspect?: number; // Width / height of the parent
}

// Fills its parent with the cropped part of an image, like object-fit: cover. The parent needs a position and hidden overflow.
const CroppedImage: React.FC<CroppedImageProps> = ({ src, crop, frameAspect = 1 }) => {
    const [imageAspect, setImageAspect] = useState(1);

    if (!isCropped(crop)) return <img src={src} alt="" className="w-full h-full object-cover" />;

    const visibleWidth = 100 - crop.left - crop.right;
    const visibleHeight = 100 - crop.top - crop.bottom;
    const isWiderThanFrame = (imageAspect * visibleWidth) / visibleHeight >= frameAspect;

    return (
        <img
            src={src}
            alt=""
            onLoad={(e) => setImageAspect(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight || 1)}
            style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: isWiderThanFrame ? 'auto' : `${10000 / visibleWidth}%`,
                height: isWiderThanFrame ? `${10000 / visibleHeight}%` : 'auto',
                maxWidth: 'none',
                transform: `translate(${-(crop.left + visibleWidth / 2)}%, ${-(crop.top + visibleHeight / 2)}%)`,
            }}
        />
    );
};

export default CroppedImage;
