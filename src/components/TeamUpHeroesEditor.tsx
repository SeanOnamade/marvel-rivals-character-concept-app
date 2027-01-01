import React, { useState } from 'react';
import { ChevronRight, Crop, Upload } from 'lucide-react';
import { CropBounds, HERO_ICONS, TeamUpAbility, getDefaultCropBounds } from '../types';
import { RemoveBackgroundButton } from './BackgroundRemoval';
import CropClipboardButtons from './CropClipboardButtons';
import CroppedImage from './CroppedImage';
import ImageCropEditor from './ImageCropEditor';
import ImageThumbnail from './ImageThumbnail';

interface TeamUpHeroesEditorProps {
    teamUp: TeamUpAbility;
    heroImage?: string; // Portrait used unless the team-up has its own character image
    heroCrop?: CropBounds;
    heroFlip?: boolean;
    onUpdate: (updates: Partial<TeamUpAbility>) => void;
}

const REMOVE_BUTTON_CLASS = 'absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity';

const ImageFileInput: React.FC<{ onLoad: (dataUrl: string) => void }> = ({ onLoad }) => (
    <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = () => onLoad(reader.result as string);
                reader.readAsDataURL(file);
            }
            e.target.value = '';
        }}
    />
);

const HeroGrid: React.FC<{
    selected: string[];
    onPick: (path: string) => void;
    titlePrefix?: string;
    hoverClass: string;
    selectedClass: string;
}> = ({ selected, onPick, titlePrefix = '', hoverClass, selectedClass }) => (
    <div className="grid grid-cols-8 gap-1 max-h-20 overflow-y-auto">
        {HERO_ICONS.map((hero) => (
            <button
                key={hero.path}
                type="button"
                onClick={() => onPick(hero.path)}
                className={`w-6 h-6 rounded overflow-hidden border transition-all ${hoverClass} ${
                    selected.includes(hero.path) ? selectedClass : 'border-transparent'
                }`}
                title={`${titlePrefix}${hero.name}`}
            >
                <img src={hero.path} alt={hero.name} loading="lazy" className="w-full h-full object-cover" />
            </button>
        ))}
    </div>
);

// Same crop math as PartnerIcon in AbilityPageRenderer
const CharacterPreview: React.FC<{ image?: string; crop: CropBounds }> = ({ image, crop }) => {
    if (!image) return <div className="w-full h-full bg-gradient-to-br from-gray-600/30 to-transparent" />;

    const hasCrop = crop.top > 0 || crop.left > 0 || crop.right > 0 || crop.bottom > 0;
    if (!hasCrop) return <img src={image} alt="" className="w-full h-full object-cover" />;

    const visibleWidth = 100 - crop.left - crop.right;
    const visibleHeight = 100 - crop.top - crop.bottom;
    const scale = Math.max(100 / visibleWidth, 100 / visibleHeight);
    const centerX = crop.left + visibleWidth / 2;
    const centerY = crop.top + visibleHeight / 2;

    return (
        <div style={{
            position: 'absolute',
            width: `${scale * 100}%`,
            height: `${scale * 100}%`,
            left: `${50 - centerX * scale}%`,
            top: `${50 - centerY * scale}%`,
        }}>
            <img src={image} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center' }} />
        </div>
    );
};

// Anchor, character image and partner pickers for a team-up. Used on the main page and in page blocks.
const TeamUpHeroesEditor: React.FC<TeamUpHeroesEditorProps> = ({ teamUp, heroImage, heroCrop, heroFlip, onUpdate }) => {
    const [isCropping, setIsCropping] = useState(false);

    const usesCustomImage = Boolean(teamUp.characterImageUseCustom && teamUp.characterImage);
    const characterImage = usesCustomImage ? teamUp.characterImage : heroImage;
    const crop = teamUp.characterImageCrop || (usesCustomImage ? undefined : heroCrop) || getDefaultCropBounds();
    const flip = !usesCustomImage && heroFlip;
    const partnerIcons = teamUp.partnerIcons || [];
    const partnerCrops = partnerIcons.map((_, i) => teamUp.partnerIconCrops?.[i] ?? null);

    const addPartner = (icon: string) => onUpdate({ partnerIcons: [...partnerIcons, icon] });

    return (
        <details className="mt-2 pt-2 border-t border-marvel-border group/heroes">
            <summary className="text-xs text-marvel-yellow font-bold cursor-pointer hover:text-marvel-accent flex items-center gap-2 list-none">
                <ChevronRight className="w-3 h-3 transition-transform group-open/heroes:rotate-90" />
                Team-Up Heroes
            </summary>
            <div className="mt-2 space-y-3">
                {/* Anchor Selection (when hero is not anchor) */}
                {teamUp.isAnchor === false && (
                    <div className="p-2 bg-marvel-metal rounded">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs text-yellow-400 font-bold">ANCHOR:</span>
                            {teamUp.anchorIcon ? (
                                <div className="relative group">
                                    <ImageThumbnail
                                        image={teamUp.anchorIcon}
                                        title="Anchor"
                                        crop={teamUp.anchorIconCrop}
                                        onCrop={(anchorIconCrop) => onUpdate({ anchorIconCrop })}
                                        className="w-8 h-8 rounded border-2 border-yellow-500"
                                    >
                                        <CroppedImage src={teamUp.anchorIcon} crop={teamUp.anchorIconCrop} />
                                    </ImageThumbnail>
                                    <button type="button" onClick={() => onUpdate({ anchorIcon: undefined, anchorIconCrop: undefined })} className={REMOVE_BUTTON_CLASS}>
                                        ×
                                    </button>
                                </div>
                            ) : (
                                <span className="text-xs text-gray-500 italic">Click a hero below to set</span>
                            )}
                        </div>
                        <HeroGrid
                            selected={teamUp.anchorIcon ? [teamUp.anchorIcon] : []}
                            onPick={(anchorIcon) => onUpdate({ anchorIcon, anchorIconCrop: undefined })}
                            hoverClass="hover:border-yellow-500"
                            selectedClass="border-yellow-500 ring-1 ring-yellow-500"
                        />
                    </div>
                )}

                {/* Character Image (for your hero in the team-up) */}
                <div className="p-2 bg-marvel-metal rounded">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-blue-400 font-bold">YOUR CHARACTER:</span>
                        {usesCustomImage && (
                            <button
                                type="button"
                                onClick={() => onUpdate({
                                    characterImage: undefined,
                                    characterImageUseCustom: false,
                                    characterImageCrop: heroCrop,
                                })}
                                className="text-xs text-gray-500 hover:text-red-400 transition-colors"
                            >
                                Use Hero Image
                            </button>
                        )}
                    </div>
                    <div className="flex items-start gap-3">
                        <button
                            type="button"
                            onClick={() => setIsCropping(true)}
                            disabled={!characterImage}
                            title="View or crop"
                            aria-label="View or crop your character"
                            className="!min-h-0 !min-w-0 w-12 h-12 flex-shrink-0 rounded overflow-hidden border-2 border-blue-500 bg-marvel-dark relative enabled:cursor-zoom-in"
                            style={flip ? { transform: 'scaleX(-1)' } : undefined}
                        >
                            <CharacterPreview image={characterImage} crop={crop} />
                        </button>

                        <div className="flex-1 space-y-1">
                            <p className="text-[10px] text-gray-500">
                                {usesCustomImage ? 'Using custom image' : 'Using hero image (cropped)'}
                                {' · '}
                                {teamUp.isAnchor !== false ? 'Shows first (anchor)' : 'Shows after anchor'}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsCropping(true)}
                                    disabled={!characterImage}
                                    className="flex items-center gap-1 px-2 py-1 text-xs text-white bg-marvel-dark border border-marvel-border rounded hover:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Crop className="w-3 h-3" />
                                    Adjust Crop
                                </button>
                                <CropClipboardButtons
                                    crop={crop}
                                    onPaste={(characterImageCrop) => onUpdate({ characterImageCrop })}
                                    disabled={!characterImage}
                                />
                                <label className="flex items-center gap-1 px-2 py-1 text-xs text-white bg-marvel-dark border border-marvel-border rounded hover:border-marvel-yellow cursor-pointer transition-colors">
                                    <Upload className="w-3 h-3" />
                                    Upload New
                                    <ImageFileInput
                                        onLoad={(image) => onUpdate({
                                            characterImage: image,
                                            characterImageUseCustom: true,
                                            characterImageCrop: getDefaultCropBounds(), // Reset crop for new image
                                        })}
                                    />
                                </label>
                                {usesCustomImage && teamUp.characterImage && (
                                    <RemoveBackgroundButton image={teamUp.characterImage} kind="photo" />
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Partners Selection */}
                <div className="p-2 bg-marvel-metal rounded">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-xs text-gray-300 font-bold">PARTNERS:</span>
                        {partnerIcons.map((icon, index) => (
                            <div key={index} className="relative group">
                                <ImageThumbnail
                                    image={icon}
                                    title="Partner"
                                    crop={partnerCrops[index]}
                                    onCrop={(next) => onUpdate({ partnerIconCrops: partnerCrops.map((old, i) => (i === index ? next ?? null : old)) })}
                                    className="w-8 h-8 rounded border border-marvel-border"
                                >
                                    <CroppedImage src={icon} crop={partnerCrops[index]} />
                                </ImageThumbnail>
                                <button
                                    type="button"
                                    onClick={() => onUpdate({
                                        partnerIcons: partnerIcons.filter((_, i) => i !== index),
                                        partnerIconCrops: partnerCrops.filter((_, i) => i !== index),
                                    })}
                                    className={REMOVE_BUTTON_CLASS}
                                >
                                    ×
                                </button>
                                {icon.startsWith('data:') && (
                                    <div className="mt-1">
                                        <RemoveBackgroundButton image={icon} kind="icon" size="icon" />
                                    </div>
                                )}
                            </div>
                        ))}
                        <label className="w-8 h-8 border border-dashed border-gray-600 rounded cursor-pointer flex items-center justify-center hover:border-marvel-yellow transition-colors" title="Upload custom">
                            <Upload className="w-3 h-3 text-gray-500" />
                            <ImageFileInput onLoad={addPartner} />
                        </label>
                    </div>
                    <p className="text-[10px] text-gray-500 mb-1">Click to add partner:</p>
                    <HeroGrid
                        selected={partnerIcons}
                        onPick={addPartner}
                        titlePrefix="Add "
                        hoverClass="hover:border-green-500"
                        selectedClass="border-green-500 ring-1 ring-green-500"
                    />
                </div>
            </div>

            {isCropping && characterImage && (
                <ImageCropEditor
                    imageUrl={characterImage}
                    title="Your Character"
                    initialCrop={crop}
                    flip={flip}
                    onApply={(characterImageCrop) => {
                        onUpdate({ characterImageCrop });
                        setIsCropping(false);
                    }}
                    onCancel={() => setIsCropping(false)}
                />
            )}
        </details>
    );
};

export default TeamUpHeroesEditor;
