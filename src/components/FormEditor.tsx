import React, { useState, useRef, useEffect, useCallback } from 'react';
import { HeroData, Role, Attack, Ability, TeamUpAbility, DisplaySettings, ContentPage, CropBounds, HeroImageSettings, IconOffset, createDefaultAttack, createDefaultAbility, createDefaultTeamUp, createDefaultPassive, createDefaultContentPage, getDefaultPortraitSettings, getDefaultHeroInfoSettings, getDefaultCropBounds, getDefaultHeroData, getDefaultFoldSettings, getDefaultDisplaySettings, HERO_PRESETS, HERO_ICONS, CONSOLE_BUTTON_OPTIONS, CONSOLE_ATTACK_OPTIONS, PageBlock, PageBlockType, HeaderBlock, AbilityBlock, AttackBlock, TeamUpBlock, TextBlock, ColumnsBlock, ColumnData, createDefaultHeaderBlock, createDefaultAbilityBlock, createDefaultAttackBlock, createDefaultTeamUpBlock, createDefaultTextBlock, createDefaultColumnsBlock, createDefaultDividerBlock, generateId } from '../types';
import { downloadTemplate, loadTemplateFromFile } from '../utils';
import { Plus, Trash2, Upload, Monitor, Gamepad2, ChevronDown, ChevronUp, ChevronRight, Move, Type, Crop, GripVertical, Download, FolderOpen, Wand2, Loader2, Palette, Swords, FileText, Image } from 'lucide-react';
import { removeBackground } from '@imgly/background-removal';
import ImageCropEditor from './ImageCropEditor';
import CropClipboardButtons from './CropClipboardButtons';
import CollapsibleSection from './CollapsibleSection';
import AbilityIconGallery from './AbilityIconGallery';
import IconPositionControls from './IconPositionControls';

interface FormEditorProps {
    heroData: HeroData;
    onChange: (data: HeroData) => void;
    displaySettings: DisplaySettings;
    onDisplaySettingsChange: (settings: DisplaySettings) => void;
    onBatchChange?: (heroData: HeroData, displaySettings: DisplaySettings) => void;
    rendererRef?: React.RefObject<HTMLDivElement | null>;
    previewScale: number;
    onPreviewScaleChange: (scale: number) => void;
}

interface IconUploadProps {
    icon?: string;
    onUpload: (dataUrl: string) => void;
    size?: 'sm' | 'md';
}

const IconUpload: React.FC<IconUploadProps> = ({ icon, onUpload, size = 'md' }) => {
    const [galleryOpen, setGalleryOpen] = useState(false);
    const sizeClasses = size === 'sm' ? 'w-10 h-10' : 'w-12 h-12';

    return (
        <>
            <button
                type="button"
                onClick={() => setGalleryOpen(true)}
                title="Choose ability icon"
                className={`${sizeClasses} border border-marvel-border bg-marvel-dark rounded cursor-pointer flex items-center justify-center overflow-hidden hover:border-marvel-yellow transition-colors`}
            >
                {icon ? (
                    <img src={icon} alt="Icon" className="w-full h-full object-cover" />
                ) : (
                    <Upload className="w-4 h-4 text-gray-500" />
                )}
            </button>
            {galleryOpen && (
                <AbilityIconGallery
                    currentIcon={icon}
                    onSelect={(url) => {
                        onUpload(url);
                        setGalleryOpen(false);
                    }}
                    onClose={() => setGalleryOpen(false)}
                />
            )}
        </>
    );
};

// Color text helper - buttons to wrap selected text with color tags
interface ColoredTextareaProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    rows?: number;
}

const ColoredTextarea: React.FC<ColoredTextareaProps> = ({ value, onChange, placeholder, rows = 2 }) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const wrapWithColor = (color: 'green' | 'blue' | 'orange') => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = value.substring(start, end);

        if (selectedText) {
            // Wrap selected text with color tags
            const newValue = 
                value.substring(0, start) + 
                `[${color}]${selectedText}[/${color}]` + 
                value.substring(end);
            onChange(newValue);
        } else {
            // Insert empty color tags at cursor
            const newValue = 
                value.substring(0, start) + 
                `[${color}][/${color}]` + 
                value.substring(end);
            onChange(newValue);
            // Move cursor between tags
            setTimeout(() => {
                textarea.focus();
                const newPos = start + color.length + 2;
                textarea.setSelectionRange(newPos, newPos);
            }, 0);
        }
    };

    return (
        <div className="space-y-1">
            <div className="flex items-center gap-1 mb-1">
                <span className="text-xs text-gray-500 mr-1">Colors:</span>
                <button
                    type="button"
                    onClick={() => wrapWithColor('green')}
                    className="w-5 h-5 rounded bg-green-500 hover:bg-green-400 transition-colors text-[10px] font-bold text-white"
                    title="Green (select text first)"
                >
                    G
                </button>
                <button
                    type="button"
                    onClick={() => wrapWithColor('blue')}
                    className="w-5 h-5 rounded bg-blue-500 hover:bg-blue-400 transition-colors text-[10px] font-bold text-white"
                    title="Blue (select text first)"
                >
                    B
                </button>
                <button
                    type="button"
                    onClick={() => wrapWithColor('orange')}
                    className="w-5 h-5 rounded bg-orange-500 hover:bg-orange-400 transition-colors text-[10px] font-bold text-white"
                    title="Orange (select text first)"
                >
                    O
                </button>
                <span className="text-xs text-gray-600 ml-1">(select text, then click)</span>
            </div>
            <textarea
                ref={textareaRef}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full bg-marvel-dark border border-marvel-border rounded px-3 py-2 text-white text-sm focus:border-marvel-yellow focus:outline-none resize-y min-h-[60px]"
                placeholder={placeholder}
                rows={rows}
            />
        </div>
    );
};

// Console button dropdown selector
interface ConsoleButtonSelectProps {
    value: string;
    onChange: (value: string) => void;
    options?: { value: string; label: string }[];
    placeholder?: string;
}

const ConsoleButtonSelect: React.FC<ConsoleButtonSelectProps> = ({ 
    value, 
    onChange, 
    options = CONSOLE_BUTTON_OPTIONS,
    placeholder = 'Console Button' 
}) => {
    return (
        <select
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-marvel-metal border border-marvel-border rounded px-2 py-1 text-sm text-white cursor-pointer hover:border-marvel-yellow focus:border-marvel-yellow focus:outline-none"
        >
            <option value="" disabled>{placeholder}</option>
            {options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                    {opt.label}
                </option>
            ))}
        </select>
    );
};

// Preset banner colors
const BANNER_PRESETS = [
    { name: 'Red', color: '#dc2626' },
    { name: 'Blue', color: '#2563eb' },
    { name: 'Green', color: '#16a34a' },
    { name: 'Purple', color: '#9333ea' },
    { name: 'Orange', color: '#ea580c' },
    { name: 'Pink', color: '#db2777' },
    { name: 'Teal', color: '#0d9488' },
    { name: 'Yellow', color: '#ca8a04' },
];

// Tab type for sidebar navigation
type EditorTab = 'appearance' | 'moveset' | 'pages';

const FormEditor: React.FC<FormEditorProps> = ({ heroData, onChange, displaySettings, onDisplaySettingsChange, onBatchChange, rendererRef, previewScale, onPreviewScaleChange }) => {
    const [activeTab, setActiveTab] = useState<EditorTab>('appearance');
    const [showCropEditor, setShowCropEditor] = useState(false);
    const [showLogoCropEditor, setShowLogoCropEditor] = useState(false); // Logo crop editor
    const [characterCropEditorId, setCharacterCropEditorId] = useState<string | null>(null); // Team-up ID for character crop editor
    const [showMainPageIconCrop, setShowMainPageIconCrop] = useState(false); // Page 1 icon crop editor
    const [foldExpanded, setFoldExpanded] = useState(false);
    const [heroImageExpanded, setHeroImageExpanded] = useState(false);
    const [heroNameExpanded, setHeroNameExpanded] = useState(false);
    const [imageBannerExpanded, setImageBannerExpanded] = useState(false);
    
    // Drag and drop state
    const [draggedItem, setDraggedItem] = useState<{ type: string; index: number } | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
    
    // Template loading
    const templateInputRef = useRef<HTMLInputElement>(null);
    const [templateError, setTemplateError] = useState<string | null>(null);
    const [pendingTemplate, setPendingTemplate] = useState<{
        heroData: HeroData;
        displaySettings?: Partial<DisplaySettings>;
        name: string;
        role: string;
        abilitiesCount: number;
        attacksCount: number;
        thumbnail?: string;
    } | null>(null);
    const [showSuccessToast, setShowSuccessToast] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [showNoPreviewWarning, setShowNoPreviewWarning] = useState(false);
    const [isRemovingBackground, setIsRemovingBackground] = useState(false);
    const [bgRemovalError, setBgRemovalError] = useState<string | null>(null);
    const [isRemovingLogoBg, setIsRemovingLogoBg] = useState(false);
    const [logoBgRemovalError, setLogoBgRemovalError] = useState<string | null>(null);
    const [removingPageBgId, setRemovingPageBgId] = useState<string | null>(null);
    const [pageBgRemovalError, setPageBgRemovalError] = useState<string | null>(null);
    const [galleryOpen, setGalleryOpen] = useState(false);
    const [backgroundsToShow, setBackgroundsToShow] = useState(6);
    const [zoomInputValue, setZoomInputValue] = useState(String(previewScale));
    
    // Sync zoom input when slider changes
    useEffect(() => {
        setZoomInputValue(String(previewScale));
    }, [previewScale]);

    // Background removal handler for portrait
    const handleRemoveBackground = async () => {
        if (!heroData.portraitImage) return;
        
        setIsRemovingBackground(true);
        setBgRemovalError(null);
        
        try {
            // Convert data URL to blob for processing
            const response = await fetch(heroData.portraitImage);
            const blob = await response.blob();
            
            // Remove background
            const resultBlob = await removeBackground(blob, {
                progress: (key, current, total) => {
                    console.log(`Background removal: ${key} ${current}/${total}`);
                }
            });
            
            // Convert result back to data URL
            const reader = new FileReader();
            reader.onload = () => {
                const dataUrl = reader.result as string;
                updateField('portraitImage', dataUrl);
                setIsRemovingBackground(false);
            };
            reader.onerror = () => {
                setBgRemovalError('Failed to process the image');
                setIsRemovingBackground(false);
            };
            reader.readAsDataURL(resultBlob);
        } catch (error) {
            console.error('Background removal error:', error);
            setBgRemovalError('Background removal failed. Try a different image.');
            setIsRemovingBackground(false);
        }
    };

    // Background removal handler for logo
    const handleRemoveLogoBg = async () => {
        if (!heroData.heroLogo) return;
        
        setIsRemovingLogoBg(true);
        setLogoBgRemovalError(null);
        
        try {
            // Convert data URL to blob for processing
            const response = await fetch(heroData.heroLogo);
            const blob = await response.blob();
            
            // Remove background
            const resultBlob = await removeBackground(blob, {
                progress: (key, current, total) => {
                    console.log(`Logo background removal: ${key} ${current}/${total}`);
                }
            });
            
            // Convert result back to data URL
            const reader = new FileReader();
            reader.onload = () => {
                const dataUrl = reader.result as string;
                updateField('heroLogo', dataUrl);
                setIsRemovingLogoBg(false);
            };
            reader.onerror = () => {
                setLogoBgRemovalError('Failed to process the image');
                setIsRemovingLogoBg(false);
            };
            reader.readAsDataURL(resultBlob);
        } catch (error) {
            console.error('Logo background removal error:', error);
            setLogoBgRemovalError('Background removal failed. Try a different image.');
            setIsRemovingLogoBg(false);
        }
    };

    // Background removal handler for page portraits
    const handleRemovePageBg = async (pageId: string, portraitImage: string) => {
        if (!portraitImage) return;
        
        setRemovingPageBgId(pageId);
        setPageBgRemovalError(null);
        
        try {
            // Convert data URL to blob for processing
            const response = await fetch(portraitImage);
            const blob = await response.blob();
            
            // Remove background
            const resultBlob = await removeBackground(blob, {
                progress: (key, current, total) => {
                    console.log(`Page portrait background removal: ${key} ${current}/${total}`);
                }
            });
            
            // Convert result back to data URL
            const reader = new FileReader();
            reader.onload = () => {
                const dataUrl = reader.result as string;
                updatePage(pageId, 'portraitImage', dataUrl);
                setRemovingPageBgId(null);
            };
            reader.onerror = () => {
                setPageBgRemovalError('Failed to process the image');
                setRemovingPageBgId(null);
            };
            reader.readAsDataURL(resultBlob);
        } catch (error) {
            console.error('Page portrait background removal error:', error);
            setPageBgRemovalError('Background removal failed. Try a different image.');
            setRemovingPageBgId(null);
        }
    };

    const handleLoadTemplate = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        
        try {
            setTemplateError(null);
            const template = await loadTemplateFromFile(file);
            
            // Show confirmation modal with preview instead of applying immediately
            setPendingTemplate({
                heroData: template.heroData,
                displaySettings: template.displaySettings,
                name: template.heroData.name || 'Untitled Hero',
                role: template.heroData.role || 'Unknown',
                abilitiesCount: (template.heroData.abilities?.length || 0) + (template.heroData.passives?.length || 0),
                attacksCount: template.heroData.attacks?.length || 0,
                thumbnail: template.thumbnail,
            });
        } catch (error) {
            setTemplateError(error instanceof Error ? error.message : 'Failed to load template.');
        }
        
        // Reset input so the same file can be loaded again
        e.target.value = '';
    };

    const handleDownloadTemplate = async () => {
        // Check if preview is visible for thumbnail capture
        if (!rendererRef?.current) {
            setShowNoPreviewWarning(true);
            return;
        }
        
        await executeDownload(true);
    };

    const executeDownload = async (withThumbnail: boolean) => {
        setIsDownloading(true);
        setShowNoPreviewWarning(false);
        try {
            await downloadTemplate(
                heroData, 
                displaySettings, 
                withThumbnail ? rendererRef?.current : null
            );
        } finally {
            setIsDownloading(false);
        }
    };

    const confirmLoadTemplate = () => {
        if (!pendingTemplate) return;
        
        const baseDisplaySettings = pendingTemplate.displaySettings
            ? { ...getDefaultDisplaySettings(), ...pendingTemplate.displaySettings }
            : displaySettings;
        
        // Always reset to first page when loading a template
        const newDisplaySettings = { ...baseDisplaySettings, currentPage: 0 };
        
        // Use batch change if available (single undo step), otherwise fall back to separate calls
        if (onBatchChange) {
            onBatchChange(pendingTemplate.heroData, newDisplaySettings);
        } else {
            onChange(pendingTemplate.heroData);
            onDisplaySettingsChange(newDisplaySettings);
        }
        
        // Close modal and show success toast
        setPendingTemplate(null);
        setShowSuccessToast(true);
        setTimeout(() => setShowSuccessToast(false), 3000);
    };

    const cancelLoadTemplate = () => {
        setPendingTemplate(null);
    };
    
    // Auto-scroll during drag
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const scrollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const SCROLL_ZONE_SIZE = 80; // pixels from edge to trigger scroll
    const SCROLL_SPEED = 8; // pixels per frame

    const handleAutoScroll = useCallback((e: React.DragEvent) => {
        if (!scrollContainerRef.current || !draggedItem) return;
        
        const container = scrollContainerRef.current;
        const rect = container.getBoundingClientRect();
        const mouseY = e.clientY;
        
        // Clear any existing scroll interval
        if (scrollIntervalRef.current) {
            clearInterval(scrollIntervalRef.current);
            scrollIntervalRef.current = null;
        }
        
        // Check if near top edge
        if (mouseY < rect.top + SCROLL_ZONE_SIZE) {
            const intensity = 1 - (mouseY - rect.top) / SCROLL_ZONE_SIZE;
            scrollIntervalRef.current = setInterval(() => {
                container.scrollTop -= SCROLL_SPEED * intensity;
            }, 16);
        }
        // Check if near bottom edge
        else if (mouseY > rect.bottom - SCROLL_ZONE_SIZE) {
            const intensity = 1 - (rect.bottom - mouseY) / SCROLL_ZONE_SIZE;
            scrollIntervalRef.current = setInterval(() => {
                container.scrollTop += SCROLL_SPEED * intensity;
            }, 16);
        }
    }, [draggedItem]);

    // Clean up scroll interval on drag end
    useEffect(() => {
        if (!draggedItem && scrollIntervalRef.current) {
            clearInterval(scrollIntervalRef.current);
            scrollIntervalRef.current = null;
        }
    }, [draggedItem]);

    // Clean up on unmount
    useEffect(() => {
        return () => {
            if (scrollIntervalRef.current) {
                clearInterval(scrollIntervalRef.current);
            }
        };
    }, []);

    const updateField = <K extends keyof HeroData>(field: K, value: HeroData[K]) => {
        onChange({ ...heroData, [field]: value });
    };

    // Helper to swap array items
    const swapArrayItems = <T,>(arr: T[], fromIndex: number, toIndex: number): T[] => {
        const newArr = [...arr];
        // Swap the two items
        [newArr[fromIndex], newArr[toIndex]] = [newArr[toIndex], newArr[fromIndex]];
        return newArr;
    };

    // Reorder functions for drag and drop (swap behavior)
    const reorderAttacks = (fromIndex: number, toIndex: number) => {
        onChange({ ...heroData, attacks: swapArrayItems(heroData.attacks, fromIndex, toIndex) });
    };

    const reorderAbilities = (fromIndex: number, toIndex: number) => {
        onChange({ ...heroData, abilities: swapArrayItems(heroData.abilities, fromIndex, toIndex) });
    };

    const reorderTeamUps = (fromIndex: number, toIndex: number) => {
        onChange({ ...heroData, teamUpAbilities: swapArrayItems(heroData.teamUpAbilities, fromIndex, toIndex) });
    };

    const reorderPassives = (fromIndex: number, toIndex: number) => {
        onChange({ ...heroData, passives: swapArrayItems(heroData.passives, fromIndex, toIndex) });
    };

    // Drag handlers
    const handleDragStart = (type: string, index: number) => {
        setDraggedItem({ type, index });
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        setDragOverIndex(index);
    };

    const handleDragEnd = () => {
        setDraggedItem(null);
        setDragOverIndex(null);
        // Clear auto-scroll
        if (scrollIntervalRef.current) {
            clearInterval(scrollIntervalRef.current);
            scrollIntervalRef.current = null;
        }
    };

    const handleDrop = (type: string, toIndex: number) => {
        if (!draggedItem || draggedItem.type !== type) return;
        
        const fromIndex = draggedItem.index;
        if (fromIndex === toIndex) {
            handleDragEnd();
            return;
        }

        switch (type) {
            case 'attack':
                reorderAttacks(fromIndex, toIndex);
                break;
            case 'ability':
                reorderAbilities(fromIndex, toIndex);
                break;
            case 'teamup':
                reorderTeamUps(fromIndex, toIndex);
                break;
            case 'passive':
                reorderPassives(fromIndex, toIndex);
                break;
        }
        
        handleDragEnd();
    };

    const handleCropApply = (crop: CropBounds) => {
        updateField('portraitSettings', {
            ...heroData.portraitSettings || getDefaultPortraitSettings(),
            crop,
        });
        setShowCropEditor(false);
    };

    const updateDisplaySetting = <K extends keyof DisplaySettings>(field: K, value: DisplaySettings[K]) => {
        onDisplaySettingsChange({ ...displaySettings, [field]: value });
    };

    // Attack handlers
    const updateAttack = (id: string, field: keyof Attack, value: string | number | boolean | IconOffset) => {
        const newAttacks = heroData.attacks.map(attack =>
            attack.id === id ? { ...attack, [field]: value } : attack
        );
        onChange({ ...heroData, attacks: newAttacks });
    };

    const addAttack = () => {
        onChange({ ...heroData, attacks: [...heroData.attacks, createDefaultAttack()] });
    };

    const removeAttack = (id: string) => {
        if (heroData.attacks.length > 1) {
            onChange({ ...heroData, attacks: heroData.attacks.filter(a => a.id !== id) });
        }
    };

    // Team-up handlers
    const updateTeamUp = (id: string, field: keyof TeamUpAbility, value: string | number | boolean | IconOffset | undefined) => {
        const newTeamUps = heroData.teamUpAbilities.map(tu =>
            tu.id === id ? { ...tu, [field]: value } : tu
        );
        onChange({ ...heroData, teamUpAbilities: newTeamUps });
    };

    const addTeamUp = () => {
        onChange({ ...heroData, teamUpAbilities: [...heroData.teamUpAbilities, createDefaultTeamUp()] });
    };

    const removeTeamUp = (id: string) => {
        onChange({ ...heroData, teamUpAbilities: heroData.teamUpAbilities.filter(tu => tu.id !== id) });
    };

    // Team-up partner icons handlers
    const addPartnerIcon = (teamUpId: string, iconUrl: string) => {
        const newTeamUps = heroData.teamUpAbilities.map(tu => {
            if (tu.id === teamUpId) {
                const currentIcons = tu.partnerIcons || [];
                return { ...tu, partnerIcons: [...currentIcons, iconUrl] };
            }
            return tu;
        });
        onChange({ ...heroData, teamUpAbilities: newTeamUps });
    };

    const removePartnerIcon = (teamUpId: string, iconIndex: number) => {
        const newTeamUps = heroData.teamUpAbilities.map(tu => {
            if (tu.id === teamUpId) {
                const newIcons = [...(tu.partnerIcons || [])];
                newIcons.splice(iconIndex, 1);
                return { ...tu, partnerIcons: newIcons };
            }
            return tu;
        });
        onChange({ ...heroData, teamUpAbilities: newTeamUps });
    };

    // Character image handlers for team-ups
    const updateCharacterImageCrop = (teamUpId: string, crop: CropBounds) => {
        const newTeamUps = heroData.teamUpAbilities.map(tu => {
            if (tu.id === teamUpId) {
                return { ...tu, characterImageCrop: crop };
            }
            return tu;
        });
        onChange({ ...heroData, teamUpAbilities: newTeamUps });
        setCharacterCropEditorId(null);
    };

    const uploadCharacterImage = (teamUpId: string, dataUrl: string) => {
        const newTeamUps = heroData.teamUpAbilities.map(tu => {
            if (tu.id === teamUpId) {
                return { 
                    ...tu, 
                    characterImage: dataUrl, 
                    characterImageUseCustom: true,
                    characterImageCrop: getDefaultCropBounds() // Reset crop for new image
                };
            }
            return tu;
        });
        onChange({ ...heroData, teamUpAbilities: newTeamUps });
    };

    const clearCharacterImage = (teamUpId: string) => {
        const newTeamUps = heroData.teamUpAbilities.map(tu => {
            if (tu.id === teamUpId) {
                return { 
                    ...tu, 
                    characterImage: undefined, 
                    characterImageUseCustom: false,
                    characterImageCrop: heroData.portraitSettings?.crop // Reset to hero's crop
                };
            }
            return tu;
        });
        onChange({ ...heroData, teamUpAbilities: newTeamUps });
    };

    // Get the current team-up being edited for crop
    const getTeamUpForCrop = () => {
        if (!characterCropEditorId) return null;
        return heroData.teamUpAbilities.find(tu => tu.id === characterCropEditorId);
    };

    // Ability handlers
    const updateAbility = (id: string, field: keyof Ability, value: string | number | boolean | IconOffset) => {
        const newAbilities = heroData.abilities.map(ability =>
            ability.id === id ? { ...ability, [field]: value } : ability
        );
        onChange({ ...heroData, abilities: newAbilities });
    };

    const addAbility = () => {
        const hotkeys = ['LSHIFT', 'E', 'F', 'R', 'SPACE', 'C', 'V'];
        const usedHotkeys = heroData.abilities.map(a => a.hotkey);
        const nextHotkey = hotkeys.find(h => !usedHotkeys.includes(h)) || 'KEY';
        onChange({ ...heroData, abilities: [...heroData.abilities, createDefaultAbility(nextHotkey)] });
    };

    const removeAbility = (id: string) => {
        if (heroData.abilities.length > 1) {
            onChange({ ...heroData, abilities: heroData.abilities.filter(a => a.id !== id) });
        }
    };

    // Passive handlers
    const updatePassive = (id: string, field: keyof Ability, value: string | number | boolean | IconOffset) => {
        const newPassives = heroData.passives.map(passive =>
            passive.id === id ? { ...passive, [field]: value } : passive
        );
        onChange({ ...heroData, passives: newPassives });
    };

    const addPassive = () => {
        onChange({ ...heroData, passives: [...heroData.passives, createDefaultPassive()] });
    };

    const removePassive = (id: string) => {
        onChange({ ...heroData, passives: heroData.passives.filter(p => p.id !== id) });
    };

    // Ultimate handlers
    const updateUltimate = (field: keyof Ability, value: string | number | boolean | IconOffset) => {
        onChange({ ...heroData, ultimate: { ...heroData.ultimate, [field]: value } });
    };

    // Additional pages handlers
    const addPage = () => {
        onChange({ ...heroData, additionalPages: [...(heroData.additionalPages || []), createDefaultContentPage()] });
    };

    const removePage = (id: string) => {
        onChange({ ...heroData, additionalPages: heroData.additionalPages?.filter(p => p.id !== id) || [] });
    };

    const updatePage = (id: string, field: keyof ContentPage, value: string | number | HeroImageSettings | undefined) => {
        const newPages = heroData.additionalPages?.map(page =>
            page.id === id ? { ...page, [field]: value } : page
        ) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };
    
    const updatePagePortraitSettings = (pageId: string, settings: Partial<HeroImageSettings>) => {
        const newPages = heroData.additionalPages?.map(page => {
            if (page.id === pageId) {
                return {
                    ...page,
                    portraitSettings: {
                        ...(page.portraitSettings || getDefaultPortraitSettings()),
                        ...settings,
                    },
                };
            }
            return page;
        }) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    const addAbilityToPage = (pageId: string) => {
        const newPages = heroData.additionalPages?.map(page =>
            page.id === pageId ? { ...page, abilities: [...page.abilities, createDefaultAbility()] } : page
        ) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    const removeAbilityFromPage = (pageId: string, abilityId: string) => {
        const newPages = heroData.additionalPages?.map(page =>
            page.id === pageId ? { ...page, abilities: page.abilities.filter(a => a.id !== abilityId) } : page
        ) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    const updatePageAbility = (pageId: string, abilityId: string, field: keyof Ability, value: string | boolean | IconOffset) => {
        const newPages = heroData.additionalPages?.map(page => {
            if (page.id === pageId) {
                const newAbilities = page.abilities.map(a =>
                    a.id === abilityId ? { ...a, [field]: value } : a
                );
                return { ...page, abilities: newAbilities };
            }
            return page;
        }) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // ============================================
    // Block-based page handlers (new page builder)
    // ============================================
    
    // Toggle page to use blocks mode
    const togglePageBlockMode = (pageId: string) => {
        const newPages = heroData.additionalPages?.map(page => {
            if (page.id === pageId) {
                // If switching to blocks and no blocks exist, initialize with empty array
                if (!page.blocks) {
                    return { ...page, blocks: [] };
                }
                // If already has blocks, clear them to go back to simple mode
                return { ...page, blocks: undefined };
            }
            return page;
        }) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // Update page layout
    const updatePageLayout = (pageId: string, layout: 'single' | 'two-column') => {
        const newPages = heroData.additionalPages?.map(page =>
            page.id === pageId ? { ...page, layout } : page
        ) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // Update page content offset
    const updatePageContentOffset = (pageId: string, offset: number) => {
        const newPages = heroData.additionalPages?.map(page =>
            page.id === pageId ? { ...page, contentOffsetY: offset } : page
        ) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // Update page ability spacing
    const updatePageAbilitySpacing = (pageId: string, spacing: number) => {
        const newPages = heroData.additionalPages?.map(page =>
            page.id === pageId ? { ...page, abilitySpacing: spacing } : page
        ) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // Update page ultimate ability
    const updatePageUltimate = (pageId: string, field: string, value: string | boolean | number | IconOffset | undefined) => {
        const newPages = heroData.additionalPages?.map(page => {
            if (page.id !== pageId) return page;
            const currentUltimate = page.ultimate || {
                id: generateId(),
                name: 'ULTIMATE ABILITY',
                description: 'Ultimate ability description.',
                hotkey: 'Q',
                hotkeyConsole: 'L3+R3',
            };
            return { ...page, ultimate: { ...currentUltimate, [field]: value } };
        }) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // Toggle page ultimate (add or remove)
    const togglePageUltimate = (pageId: string, hasUltimate: boolean) => {
        const newPages = heroData.additionalPages?.map(page => {
            if (page.id !== pageId) return page;
            if (hasUltimate) {
                return { ...page, ultimate: {
                    id: generateId(),
                    name: 'ULTIMATE ABILITY',
                    description: 'Ultimate ability description.',
                    hotkey: 'Q',
                    hotkeyConsole: 'L3+R3',
                }};
            } else {
                const { ultimate, ...rest } = page;
                return rest as typeof page;
            }
        }) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // Add block to page
    const addBlockToPage = (pageId: string, blockType: PageBlockType) => {
        let newBlock: PageBlock;
        switch (blockType) {
            case 'header':
                newBlock = createDefaultHeaderBlock();
                break;
            case 'ability':
                newBlock = createDefaultAbilityBlock();
                break;
            case 'attack':
                newBlock = createDefaultAttackBlock();
                break;
            case 'teamup':
                newBlock = createDefaultTeamUpBlock();
                break;
            case 'text':
                newBlock = createDefaultTextBlock();
                break;
            case 'columns':
                newBlock = createDefaultColumnsBlock();
                break;
            case 'divider':
                newBlock = createDefaultDividerBlock();
                break;
            default:
                return;
        }
        
        const newPages = heroData.additionalPages?.map(page =>
            page.id === pageId ? { ...page, blocks: [...(page.blocks || []), newBlock] } : page
        ) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // Remove block from page
    const removeBlockFromPage = (pageId: string, blockId: string) => {
        const newPages = heroData.additionalPages?.map(page =>
            page.id === pageId ? { ...page, blocks: page.blocks?.filter(b => b.id !== blockId) || [] } : page
        ) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // Update block in page
    const updateBlock = (pageId: string, blockId: string, updates: Partial<PageBlock>) => {
        const newPages = heroData.additionalPages?.map(page => {
            if (page.id === pageId) {
                const newBlocks = page.blocks?.map(block =>
                    block.id === blockId ? { ...block, ...updates } as PageBlock : block
                ) || [];
                return { ...page, blocks: newBlocks };
            }
            return page;
        }) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // Move block up/down in page
    const moveBlock = (pageId: string, blockId: string, direction: 'up' | 'down') => {
        const newPages = heroData.additionalPages?.map(page => {
            if (page.id === pageId && page.blocks) {
                const blocks = [...page.blocks];
                const index = blocks.findIndex(b => b.id === blockId);
                if (index === -1) return page;
                
                const newIndex = direction === 'up' ? index - 1 : index + 1;
                if (newIndex < 0 || newIndex >= blocks.length) return page;
                
                [blocks[index], blocks[newIndex]] = [blocks[newIndex], blocks[index]];
                return { ...page, blocks };
            }
            return page;
        }) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // Add block to column within a columns block
    const addBlockToColumn = (pageId: string, columnsBlockId: string, columnId: string, blockType: PageBlockType) => {
        let newBlock: PageBlock;
        switch (blockType) {
            case 'header':
                newBlock = createDefaultHeaderBlock();
                break;
            case 'ability':
                newBlock = createDefaultAbilityBlock();
                break;
            case 'attack':
                newBlock = createDefaultAttackBlock();
                break;
            case 'teamup':
                newBlock = createDefaultTeamUpBlock();
                break;
            case 'text':
                newBlock = createDefaultTextBlock();
                break;
            case 'divider':
                newBlock = createDefaultDividerBlock();
                break;
            default:
                return;
        }
        
        const newPages = heroData.additionalPages?.map(page => {
            if (page.id === pageId) {
                const newBlocks = page.blocks?.map(block => {
                    if (block.id === columnsBlockId && block.type === 'columns') {
                        const columnsBlock = block as ColumnsBlock;
                        const newColumns = columnsBlock.columns.map(col =>
                            col.id === columnId ? { ...col, blocks: [...col.blocks, newBlock] } : col
                        );
                        return { ...columnsBlock, columns: newColumns };
                    }
                    return block;
                }) || [];
                return { ...page, blocks: newBlocks };
            }
            return page;
        }) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // Remove block from column
    const removeBlockFromColumn = (pageId: string, columnsBlockId: string, columnId: string, blockId: string) => {
        const newPages = heroData.additionalPages?.map(page => {
            if (page.id === pageId) {
                const newBlocks = page.blocks?.map(block => {
                    if (block.id === columnsBlockId && block.type === 'columns') {
                        const columnsBlock = block as ColumnsBlock;
                        const newColumns = columnsBlock.columns.map(col =>
                            col.id === columnId ? { ...col, blocks: col.blocks.filter(b => b.id !== blockId) } : col
                        );
                        return { ...columnsBlock, columns: newColumns };
                    }
                    return block;
                }) || [];
                return { ...page, blocks: newBlocks };
            }
            return page;
        }) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // Update block within a column
    const updateColumnBlock = (pageId: string, columnsBlockId: string, columnId: string, blockId: string, updates: Partial<PageBlock>) => {
        const newPages = heroData.additionalPages?.map(page => {
            if (page.id === pageId) {
                const newBlocks = page.blocks?.map(block => {
                    if (block.id === columnsBlockId && block.type === 'columns') {
                        const columnsBlock = block as ColumnsBlock;
                        const newColumns = columnsBlock.columns.map(col => {
                            if (col.id === columnId) {
                                const newColBlocks = col.blocks.map(b =>
                                    b.id === blockId ? { ...b, ...updates } as PageBlock : b
                                );
                                return { ...col, blocks: newColBlocks };
                            }
                            return col;
                        });
                        return { ...columnsBlock, columns: newColumns };
                    }
                    return block;
                }) || [];
                return { ...page, blocks: newBlocks };
            }
            return page;
        }) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // Update column properties
    const updateColumn = (pageId: string, columnsBlockId: string, columnId: string, updates: Partial<ColumnData>) => {
        const newPages = heroData.additionalPages?.map(page => {
            if (page.id === pageId) {
                const newBlocks = page.blocks?.map(block => {
                    if (block.id === columnsBlockId && block.type === 'columns') {
                        const columnsBlock = block as ColumnsBlock;
                        const newColumns = columnsBlock.columns.map(col =>
                            col.id === columnId ? { ...col, ...updates } : col
                        );
                        return { ...columnsBlock, columns: newColumns };
                    }
                    return block;
                }) || [];
                return { ...page, blocks: newBlocks };
            }
            return page;
        }) || [];
        onChange({ ...heroData, additionalPages: newPages });
    };

    // Toggle team-up isPassive
    const toggleTeamUpPassive = (id: string) => {
        const newTeamUps = heroData.teamUpAbilities.map(tu =>
            tu.id === id ? { ...tu, isPassive: !tu.isPassive } : tu
        );
        onChange({ ...heroData, teamUpAbilities: newTeamUps });
    };

    const hotkeyLabel = displaySettings.controlScheme === 'PC' ? 'PC Hotkey' : 'Console Button';

    return (
        <div 
            ref={scrollContainerRef}
            className="bg-marvel-metal rounded-lg p-6 h-full overflow-y-auto"
            onDragOver={handleAutoScroll}
        >
            <h2 className="text-2xl font-bold mb-4 text-marvel-yellow uppercase tracking-wider">
                Hero Editor
            </h2>

            {/* Tab Navigation */}
            <div className="flex gap-1 mb-6 bg-marvel-dark rounded-lg p-1 border border-marvel-border">
                <button
                    onClick={() => setActiveTab('appearance')}
                    className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
                        activeTab === 'appearance'
                            ? 'bg-marvel-yellow text-black'
                            : 'text-gray-400 hover:text-white hover:bg-marvel-metal'
                    }`}
                >
                    <Palette className="w-4 h-4" />
                    <span className="hidden sm:inline">Appearance</span>
                </button>
                <button
                    onClick={() => setActiveTab('moveset')}
                    className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
                        activeTab === 'moveset'
                            ? 'bg-marvel-yellow text-black'
                            : 'text-gray-400 hover:text-white hover:bg-marvel-metal'
                    }`}
                >
                    <Swords className="w-4 h-4" />
                    <span className="hidden sm:inline">Moveset</span>
                </button>
                <button
                    onClick={() => setActiveTab('pages')}
                    className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
                        activeTab === 'pages'
                            ? 'bg-marvel-yellow text-black'
                            : 'text-gray-400 hover:text-white hover:bg-marvel-metal'
                    }`}
                >
                    <FileText className="w-4 h-4" />
                    <span className="hidden sm:inline">Pages</span>
                </button>
            </div>

            {/* ========== APPEARANCE TAB ========== */}
            {activeTab === 'appearance' && (
            <>
            {/* Quick Start */}
            <div className="mb-6 p-4 bg-marvel-dark rounded-lg border border-marvel-border">
                <h3 className="text-lg font-semibold mb-3 text-marvel-accent">Quick Start</h3>
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={() => {
                            const newHeroData = getDefaultHeroData();
                            const newDisplaySettings = {
                                ...displaySettings,
                                contentOffsetY: 0,
                                abilitySpacing: 16,
                                showBackground: false,
                                customBackground: undefined,
                                currentPage: 0, // Reset to first page
                            };
                            if (onBatchChange) {
                                onBatchChange(newHeroData, newDisplaySettings);
                            } else {
                                onChange(newHeroData);
                                onDisplaySettingsChange(newDisplaySettings);
                            }
                        }}
                        className="px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm transition-colors"
                    >
                        New Blank Template
                    </button>
                    {HERO_PRESETS.map((preset) => (
                        <button
                            key={preset.name}
                            onClick={() => {
                                const newHeroData = preset.getData();
                                const presetDisplaySettings = preset.getDisplaySettings?.() || {};
                                const newDisplaySettings = {
                                    ...displaySettings,
                                    ...presetDisplaySettings,
                                    currentPage: 0, // Reset to first page when loading preset
                                };
                                if (onBatchChange) {
                                    onBatchChange(newHeroData, newDisplaySettings);
                                } else {
                                    onChange(newHeroData);
                                    onDisplaySettingsChange(newDisplaySettings);
                                }
                            }}
                            className="px-3 py-2 bg-blue-600 hover:bg-blue-500 rounded text-sm transition-colors"
                        >
                            Load {preset.name}
                        </button>
                    ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">Load a preset template or start fresh. Your current work will be replaced.</p>
                
                {/* Template Save/Load */}
                <div className="mt-4 pt-4 border-t border-marvel-border">
                    <h4 className="text-sm font-semibold mb-2 text-gray-300">Your Templates</h4>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={handleDownloadTemplate}
                            disabled={isDownloading}
                            className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-500 rounded text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Download className={`w-4 h-4 ${isDownloading ? 'animate-pulse' : ''}`} />
                            {isDownloading ? 'Saving...' : 'Download Template'}
                        </button>
                        <button
                            onClick={() => templateInputRef.current?.click()}
                            className="flex items-center gap-2 px-3 py-2 bg-purple-600 hover:bg-purple-500 rounded text-sm transition-colors"
                        >
                            <FolderOpen className="w-4 h-4" />
                            Load Template...
                        </button>
                        <input
                            ref={templateInputRef}
                            type="file"
                            accept=".json,application/json"
                            onChange={handleLoadTemplate}
                            className="hidden"
                        />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                        Save your current hero as a .json file or load a previously saved template.
                    </p>
                    {templateError && (
                        <p className="text-xs text-red-400 mt-2">{templateError}</p>
                    )}
                </div>
            </div>

            {/* Display Settings */}
            <CollapsibleSection title="Display Settings" defaultOpen={false} className="mb-6 bg-marvel-dark rounded-lg border border-marvel-border">
                {/* Preview Zoom */}
                <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium">Preview Zoom: {previewScale}%</label>
                        {previewScale !== 75 && (
                            <button
                                onClick={() => onPreviewScaleChange(75)}
                                className="text-xs text-gray-500 hover:text-white transition-colors"
                            >
                                Reset to 75%
                            </button>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <input
                            type="range"
                            min="25"
                            max="150"
                            step="1"
                            value={previewScale}
                            onChange={(e) => onPreviewScaleChange(parseInt(e.target.value))}
                            className="flex-1"
                        />
                        <input
                            type="text"
                            inputMode="numeric"
                            value={zoomInputValue}
                            onChange={(e) => setZoomInputValue(e.target.value)}
                            onBlur={() => {
                                const val = parseInt(zoomInputValue);
                                if (isNaN(val) || val < 25) {
                                    onPreviewScaleChange(25);
                                } else if (val > 150) {
                                    onPreviewScaleChange(150);
                                } else {
                                    onPreviewScaleChange(val);
                                }
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    (e.target as HTMLInputElement).blur();
                                }
                            }}
                            className="w-14 bg-marvel-metal border border-marvel-border rounded px-2 py-1 text-sm text-white text-center"
                        />
                        <span className="text-sm text-gray-400">%</span>
                    </div>
                </div>

                {/* Control Scheme Toggle */}
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">Control Scheme</label>
                    <div className="flex gap-2">
                        <button
                            onClick={() => updateDisplaySetting('controlScheme', 'PC')}
                            className={`flex items-center gap-2 px-4 py-2 rounded ${
                                displaySettings.controlScheme === 'PC'
                                    ? 'bg-marvel-yellow text-black'
                                    : 'bg-marvel-metal text-white border border-marvel-border'
                            }`}
                        >
                            <Monitor className="w-4 h-4" /> PC
                        </button>
                        <button
                            onClick={() => updateDisplaySetting('controlScheme', 'Console')}
                            className={`flex items-center gap-2 px-4 py-2 rounded ${
                                displaySettings.controlScheme === 'Console'
                                    ? 'bg-marvel-yellow text-black'
                                    : 'bg-marvel-metal text-white border border-marvel-border'
                            }`}
                        >
                            <Gamepad2 className="w-4 h-4" /> Console
                        </button>
                    </div>
                </div>

                {/* Background Toggle */}
                <div className="mb-4">
                    <label className="flex items-center gap-2 mb-2">
                        <input
                            type="checkbox"
                            checked={displaySettings.showBackground}
                            onChange={(e) => updateDisplaySetting('showBackground', e.target.checked)}
                            className="w-5 h-5 rounded"
                        />
                        <span className="text-sm">Show Background Image</span>
                    </label>
                    {displaySettings.showBackground && (
                        <div className="ml-7 space-y-3">
                            <p className="text-xs text-gray-400">
                                {displaySettings.customBackground ? 'Using custom background' : 'Using default Marvel Rivals background'}
                            </p>
                            <div className="flex gap-2 flex-wrap">
                                <label className="flex items-center gap-2 px-3 py-1.5 bg-marvel-metal border border-marvel-border rounded text-sm hover:border-marvel-yellow transition-colors cursor-pointer">
                                    <Upload className="w-4 h-4" />
                                    <span>Upload Custom</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                const reader = new FileReader();
                                                reader.onload = (event) => {
                                                    updateDisplaySetting('customBackground', event.target?.result as string);
                                                };
                                                reader.readAsDataURL(file);
                                            }
                                        }}
                                    />
                                </label>
                                {displaySettings.customBackground && (
                                    <button
                                        onClick={() => updateDisplaySetting('customBackground', undefined)}
                                        className="px-3 py-1.5 bg-red-600/20 border border-red-600/50 rounded text-sm text-red-400 hover:bg-red-600/30 transition-colors"
                                    >
                                        Use Default
                                    </button>
                                )}
                                {/* Flip Background Toggle */}
                                <button
                                    onClick={() => updateDisplaySetting('flipBackgroundHorizontally', !displaySettings.flipBackgroundHorizontally)}
                                    className={`px-3 py-1.5 rounded text-sm transition-colors ${
                                        displaySettings.flipBackgroundHorizontally
                                            ? 'bg-marvel-yellow/20 border border-marvel-yellow text-marvel-yellow'
                                            : 'bg-marvel-metal border border-marvel-border text-white hover:border-marvel-yellow'
                                    }`}
                                >
                                    {displaySettings.flipBackgroundHorizontally ? '↔ Flipped' : '↔ Flip'}
                                </button>
                            </div>
                            
                            {/* Background Gallery */}
                            <div className="mt-3">
                                <button
                                    onClick={() => {
                                        const newOpen = !galleryOpen;
                                        setGalleryOpen(newOpen);
                                        if (!newOpen) setBackgroundsToShow(6);
                                    }}
                                    className="text-xs text-marvel-yellow font-bold cursor-pointer hover:text-marvel-accent flex items-center gap-2"
                                >
                                    <ChevronRight className={`w-3 h-3 transition-transform ${galleryOpen ? 'rotate-90' : ''}`} />
                                    Choose from gallery
                                </button>
                                {galleryOpen && (
                                    <div className="mt-2">
                                        <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto p-1">
                                            {(() => {
                                                const allBackgrounds = [
                                                    '/backgrounds/q80thme87oag1.jpg',
                                                    '/backgrounds/marvel-rivals-main-menu-screen-2.png',
                                                    '/backgrounds/img_gallery_card_horizontal_01.png',
                                                    '/backgrounds/img_gallery_card_horizontal_02.png',
                                                    '/backgrounds/img_gallery_card_horizontal_03.png',
                                                    '/backgrounds/img_gallery_card_horizontal_04.png',
                                                    '/backgrounds/img_gallery_card_horizontal_05.png',
                                                    '/backgrounds/img_gallery_card_horizontal_06.png',
                                                    '/backgrounds/img_gallerys1_card_horizontal_01.png',
                                                    '/backgrounds/img_gallerys1_card_horizontal_02.png',
                                                    '/backgrounds/img_gallerys1_card_horizontal_03.png',
                                                    '/backgrounds/img_gallerys1_card_horizontal_04.png',
                                                    '/backgrounds/img_gallerys1_card_horizontal_05.png',
                                                    '/backgrounds/img_gallerys1_card_horizontal_06.png',
                                                    '/backgrounds/img_gallerys1_card_horizontal_07.png',
                                                    '/backgrounds/img_gallerys1_card_horizontal_08.png',
                                                    '/backgrounds/img_gallerys2_card_horizontal_01.png',
                                                    '/backgrounds/img_gallerys2_card_horizontal_02.png',
                                                    '/backgrounds/img_gallerys2_card_horizontal_03.png',
                                                    '/backgrounds/img_gallerys2_card_horizontal_04.png',
                                                    '/backgrounds/img_gallerys2_card_horizontal_05.png',
                                                    '/backgrounds/img_gallerys2_card_horizontal_06.png',
                                                    '/backgrounds/img_gallerys2_card_horizontal_07.png',
                                                    '/backgrounds/img_gallerys2_magazine_01.png',
                                                    '/backgrounds/img_gallerys3_card_horizontal_03.png',
                                                    '/backgrounds/img_gallerys3_card_horizontal_04.png',
                                                    '/backgrounds/img_gallerys3_card_horizontal_05.png',
                                                    '/backgrounds/img_gallerys3_card_horizontal_06.png',
                                                    '/backgrounds/img_gallerys3_magazine_02.png',
                                                    '/backgrounds/img_gallerys4_card_horizontal_01.png',
                                                    '/backgrounds/img_gallerys4_card_horizontal_03.png',
                                                    '/backgrounds/img_gallerys4_card_horizontal_04.png',
                                                    '/backgrounds/img_gallerys4_magazine_01.png',
                                                    '/backgrounds/img_gallerys5_card_horizontal_01.png',
                                                    '/backgrounds/img_gallerys5_card_horizontal_02.png',
                                                    '/backgrounds/img_gallerys5_card_horizontal_03.png',
                                                    '/backgrounds/Marvel_Rivals_Best_Settings_for.png',
                                                ];
                                                const visibleBackgrounds = allBackgrounds.slice(0, backgroundsToShow);
                                                const remaining = allBackgrounds.length - backgroundsToShow;
                                                return (
                                                    <>
                                                        {visibleBackgrounds.map((bg) => (
                                                            <button
                                                                key={bg}
                                                                onClick={() => updateDisplaySetting('customBackground', bg)}
                                                                className={`relative aspect-video rounded overflow-hidden border-2 transition-all hover:border-marvel-yellow ${
                                                                    displaySettings.customBackground === bg 
                                                                        ? 'border-marvel-yellow ring-2 ring-marvel-yellow/50' 
                                                                        : 'border-marvel-border'
                                                                }`}
                                                            >
                                                                <img 
                                                                    src={bg} 
                                                                    alt="" 
                                                                    loading="lazy"
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            </button>
                                                        ))}
                                                        {remaining > 0 && (
                                                            <button
                                                                onClick={() => setBackgroundsToShow(prev => Math.min(prev + 6, allBackgrounds.length))}
                                                                className="text-xs text-marvel-yellow hover:text-white transition-colors w-full text-center py-2 border border-marvel-border rounded hover:border-marvel-yellow"
                                                            >
                                                                Load more ({remaining} remaining)
                                                            </button>
                                                        )}
                                                    </>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Content Vertical Offset */}
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">Content Vertical Offset: {displaySettings.contentOffsetY || 0}px</label>
                    <input
                        type="range"
                        min="-100"
                        max="100"
                        value={displaySettings.contentOffsetY || 0}
                        onChange={(e) => updateDisplaySetting('contentOffsetY', parseInt(e.target.value))}
                        className="w-full"
                    />
                    <p className="text-xs text-gray-500 mt-1">Move content sections up (positive) or down (negative) to fit more text</p>
                </div>

                {/* Ability Spacing */}
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">Ability Spacing: {displaySettings.abilitySpacing ?? 16}px</label>
                    <input
                        type="range"
                        min="0"
                        max="24"
                        value={displaySettings.abilitySpacing ?? 16}
                        onChange={(e) => updateDisplaySetting('abilitySpacing', parseInt(e.target.value))}
                        className="w-full"
                    />
                    <p className="text-xs text-gray-500 mt-1">Reduce spacing to fit more abilities on the page</p>
                </div>
            </CollapsibleSection>

            {/* Basic Info */}
            <CollapsibleSection title="Basic Information" defaultOpen={true} className="mb-6">
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">Hero Name</label>
                    <input
                        type="text"
                        value={heroData.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        className="w-full bg-marvel-dark border border-marvel-border rounded px-3 py-2 text-white focus:border-marvel-yellow focus:outline-none"
                        placeholder="Enter hero name"
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">Role</label>
                    <select
                        value={heroData.role}
                        onChange={(e) => updateField('role', e.target.value as Role)}
                        className="w-full bg-marvel-dark border border-marvel-border rounded px-3 py-2 text-white focus:border-marvel-yellow focus:outline-none"
                    >
                        <option value="Strategist">Strategist</option>
                        <option value="Duelist">Duelist</option>
                        <option value="Vanguard">Vanguard</option>
                    </select>
                    
                    {/* Show Role Badge Toggle */}
                    <label className="flex items-center gap-3 cursor-pointer mt-3">
                        <input
                            type="checkbox"
                            checked={displaySettings.showRoleBadge}
                            onChange={(e) => updateDisplaySetting('showRoleBadge', e.target.checked)}
                            className="w-4 h-4 rounded"
                        />
                        <span className="text-sm text-gray-400">Show Role Badge on Portrait</span>
                    </label>
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">Difficulty (1-5)</label>
                    <input
                        type="range"
                        min="1"
                        max="5"
                        value={heroData.difficulty}
                        onChange={(e) => updateField('difficulty', parseInt(e.target.value))}
                        className="w-full"
                    />
                    <div className="text-center text-marvel-yellow font-bold">{heroData.difficulty} Stars</div>
                </div>
            </CollapsibleSection>

            {/* Portrait & Banner Section */}
            <CollapsibleSection title="Portrait & Banner" defaultOpen={true} className="mb-6">
                {/* Hero Image Upload - Primary Action */}
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">Hero Portrait Image</label>
                    <div className="flex flex-col gap-3">
                        {/* Preview thumbnail */}
                        {heroData.portraitImage && (
                            <div className="w-full h-32 border border-marvel-border rounded bg-marvel-dark overflow-hidden">
                                <img src={heroData.portraitImage} alt="Hero Portrait" className="w-full h-full object-contain" />
                            </div>
                        )}
                        
                        {/* Action buttons */}
                        <div className="flex flex-wrap gap-2">
                            <label className="flex items-center gap-2 px-4 py-2 bg-marvel-yellow text-black rounded font-medium text-sm hover:bg-yellow-400 transition-colors cursor-pointer">
                                <Image className="w-4 h-4" />
                                <span>{heroData.portraitImage ? 'Change Image' : 'Upload Image'}</span>
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg,image/gif,image/webp,image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            const reader = new FileReader();
                                            reader.onload = (event) => {
                                                updateField('portraitImage', event.target?.result as string);
                                            };
                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                />
                            </label>
                            
                            {heroData.portraitImage && (
                                <>
                                    <button
                                        onClick={handleRemoveBackground}
                                        disabled={isRemovingBackground}
                                        className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded text-sm hover:bg-purple-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isRemovingBackground ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Processing...
                                            </>
                                        ) : (
                                            <>
                                                <Wand2 className="w-4 h-4" />
                                                Remove BG
                                            </>
                                        )}
                                    </button>
                                    <button
                                        onClick={() => setShowCropEditor(true)}
                                        className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-500 transition-colors"
                                    >
                                        <Crop className="w-4 h-4" />
                                        Crop
                                    </button>
                                    <button
                                        onClick={() => updateField('portraitImage', undefined)}
                                        className="px-3 py-2 bg-red-600/20 border border-red-600/50 rounded text-sm text-red-400 hover:bg-red-600/30 transition-colors"
                                    >
                                        Remove
                                    </button>
                                </>
                            )}
                        </div>
                        {bgRemovalError && (
                            <p className="text-xs text-red-400">{bgRemovalError}</p>
                        )}
                    </div>
                </div>

                {/* Hero Image Position - Collapsible */}
                <div className="mb-4 p-3 bg-marvel-dark/50 rounded border border-marvel-border">
                    <button
                        onClick={() => setHeroImageExpanded(!heroImageExpanded)}
                        className="w-full flex items-center justify-between text-sm font-medium text-marvel-accent hover:text-white transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <Move className="w-4 h-4" />
                            <span>Hero Image Position</span>
                        </div>
                        {heroImageExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    
                    {heroImageExpanded && (
                    <div className="space-y-3 mt-3">
                        <div>
                            <label className="block text-xs text-gray-400 mb-1">Scale: {(heroData.portraitSettings?.scale || 1).toFixed(1)}x</label>
                            <input
                                type="range"
                                min="0.5"
                                max="3"
                                step="0.1"
                                value={heroData.portraitSettings?.scale || 1}
                                onChange={(e) => updateField('portraitSettings', { 
                                    ...heroData.portraitSettings || getDefaultPortraitSettings(), 
                                    scale: parseFloat(e.target.value) 
                                })}
                                className="w-full"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-xs text-gray-400 mb-1">Horizontal: {heroData.portraitSettings?.offsetX || 0}%</label>
                            <input
                                type="range"
                                min="-50"
                                max="50"
                                value={heroData.portraitSettings?.offsetX || 0}
                                onChange={(e) => updateField('portraitSettings', { 
                                    ...heroData.portraitSettings || getDefaultPortraitSettings(), 
                                    offsetX: parseInt(e.target.value) 
                                })}
                                className="w-full"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-xs text-gray-400 mb-1">Vertical: {heroData.portraitSettings?.offsetY || 0}%</label>
                            <input
                                type="range"
                                min="-50"
                                max="50"
                                value={heroData.portraitSettings?.offsetY || 0}
                                onChange={(e) => updateField('portraitSettings', { 
                                    ...heroData.portraitSettings || getDefaultPortraitSettings(), 
                                    offsetY: parseInt(e.target.value) 
                                })}
                                className="w-full"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-xs text-gray-400 mb-1">Edge Fade: {heroData.portraitSettings?.fadeAmount ?? 50}%</label>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={heroData.portraitSettings?.fadeAmount ?? 50}
                                onChange={(e) => updateField('portraitSettings', { 
                                    ...heroData.portraitSettings || getDefaultPortraitSettings(), 
                                    fadeAmount: parseInt(e.target.value) 
                                })}
                                className="w-full"
                            />
                        </div>
                        
                        <button
                            onClick={() => updateField('portraitSettings', getDefaultPortraitSettings())}
                            className="text-xs text-gray-500 hover:text-white transition-colors"
                        >
                            Reset to default
                        </button>
                    </div>
                    )}
                </div>

                {/* Hero Name Position - Collapsible */}
                <div className="mb-4 p-3 bg-marvel-dark/50 rounded border border-marvel-border">
                    <button
                        onClick={() => setHeroNameExpanded(!heroNameExpanded)}
                        className="w-full flex items-center justify-between text-sm font-medium text-marvel-accent hover:text-white transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <Type className="w-4 h-4" />
                            <span>Hero Name Position</span>
                        </div>
                        {heroNameExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    
                    {heroNameExpanded && (
                    <div className="space-y-3 mt-3">
                        <div>
                            <label className="block text-xs text-gray-400 mb-1">Horizontal: {heroData.heroInfoSettings?.offsetX || 0}px</label>
                            <input
                                type="range"
                                min="-100"
                                max="100"
                                value={heroData.heroInfoSettings?.offsetX || 0}
                                onChange={(e) => updateField('heroInfoSettings', { 
                                    ...heroData.heroInfoSettings || getDefaultHeroInfoSettings(), 
                                    offsetX: parseInt(e.target.value) 
                                })}
                                className="w-full"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-xs text-gray-400 mb-1">Vertical: {heroData.heroInfoSettings?.offsetY || 0}px</label>
                            <input
                                type="range"
                                min="-200"
                                max="200"
                                value={heroData.heroInfoSettings?.offsetY || 0}
                                onChange={(e) => updateField('heroInfoSettings', { 
                                    ...heroData.heroInfoSettings || getDefaultHeroInfoSettings(), 
                                    offsetY: parseInt(e.target.value) 
                                })}
                                className="w-full"
                            />
                        </div>
                        
                        <button
                            onClick={() => updateField('heroInfoSettings', getDefaultHeroInfoSettings())}
                            className="text-xs text-gray-500 hover:text-white transition-colors"
                        >
                            Reset to default
                        </button>
                    </div>
                    )}
                </div>

                {/* Banner Color */}
                <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">Banner Color</label>
                    <div className="flex items-center gap-3 mb-2">
                        <input
                            type="color"
                            value={heroData.bannerColor}
                            onChange={(e) => updateField('bannerColor', e.target.value)}
                            className="w-12 h-10 rounded cursor-pointer border-0"
                        />
                        <input
                            type="text"
                            value={heroData.bannerColor}
                            onChange={(e) => updateField('bannerColor', e.target.value)}
                            className="w-24 bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-sm text-white"
                        />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {BANNER_PRESETS.map((preset) => (
                            <button
                                key={preset.name}
                                onClick={() => updateField('bannerColor', preset.color)}
                                className="w-6 h-6 rounded border-2 border-transparent hover:border-white transition-colors"
                                style={{ backgroundColor: preset.color }}
                                title={preset.name}
                            />
                        ))}
                    </div>
                </div>

                {/* Banner Fold/Edge - Collapsible */}
                <div className="mb-4 p-3 bg-marvel-dark/50 rounded border border-marvel-border">
                    <button
                        onClick={() => setFoldExpanded(!foldExpanded)}
                        className="w-full flex items-center justify-between text-sm font-medium text-marvel-accent hover:text-white transition-colors"
                    >
                        <span>Banner Fold/Edge</span>
                        {foldExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    
                    {foldExpanded && (
                        <div className="space-y-3 mt-3">
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">
                                    Start Y: {displaySettings.foldSettings?.startY ?? 70}%
                                </label>
                                <input
                                    type="range"
                                    min="0"
                                    max="90"
                                    value={displaySettings.foldSettings?.startY ?? 70}
                                    onChange={(e) => updateDisplaySetting('foldSettings', {
                                        ...displaySettings.foldSettings || getDefaultFoldSettings(),
                                        startY: Number(e.target.value)
                                    })}
                                    className="w-full"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">
                                    End X: {displaySettings.foldSettings?.endX ?? 75}%
                                </label>
                                <input
                                    type="range"
                                    min="20"
                                    max="100"
                                    value={displaySettings.foldSettings?.endX ?? 75}
                                    onChange={(e) => updateDisplaySetting('foldSettings', {
                                        ...displaySettings.foldSettings || getDefaultFoldSettings(),
                                        endX: Number(e.target.value)
                                    })}
                                    className="w-full"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">
                                    Thickness: {displaySettings.foldSettings?.thickness ?? 5}%
                                </label>
                                <input
                                    type="range"
                                    min="1"
                                    max="20"
                                    value={displaySettings.foldSettings?.thickness ?? 5}
                                    onChange={(e) => updateDisplaySetting('foldSettings', {
                                        ...displaySettings.foldSettings || getDefaultFoldSettings(),
                                        thickness: Number(e.target.value)
                                    })}
                                    className="w-full"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">
                                    Brightness: {(displaySettings.foldSettings?.brightness ?? 1.3).toFixed(2)}x
                                </label>
                                <input
                                    type="range"
                                    min="100"
                                    max="150"
                                    value={(displaySettings.foldSettings?.brightness ?? 1.3) * 100}
                                    onChange={(e) => updateDisplaySetting('foldSettings', {
                                        ...displaySettings.foldSettings || getDefaultFoldSettings(),
                                        brightness: Number(e.target.value) / 100
                                    })}
                                    className="w-full"
                                />
                            </div>
                            
                            <button
                                onClick={() => updateDisplaySetting('foldSettings', getDefaultFoldSettings())}
                                className="text-xs text-gray-500 hover:text-white transition-colors"
                            >
                                Reset to default
                            </button>
                        </div>
                    )}
                </div>

                {/* Specialized Image Banner Toggle */}
                <div className="mb-2 p-3 bg-marvel-dark/50 rounded border border-marvel-border">
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={displaySettings.useImageBanner}
                            onChange={(e) => updateDisplaySetting('useImageBanner', e.target.checked)}
                            className="w-4 h-4 rounded"
                        />
                        <span className="text-sm">Use Specialized Image Banner</span>
                    </label>
                    <p className="text-xs text-gray-500 ml-7 mt-1">
                        {displaySettings.useImageBanner 
                            ? 'Using image-based banner (matches official template)' 
                            : 'Using CSS banner (better color accuracy)'}
                    </p>
                    
                    {/* Image Banner Position Controls */}
                    {displaySettings.useImageBanner && (
                        <div className="mt-3 pt-3 border-t border-marvel-border">
                            <button
                                onClick={() => setImageBannerExpanded(!imageBannerExpanded)}
                                className="w-full flex items-center justify-between text-xs text-marvel-yellow font-bold hover:text-white transition-colors"
                            >
                                <span>Image Banner Position</span>
                                {imageBannerExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </button>
                            
                            {imageBannerExpanded && (
                                <div className="space-y-3 mt-3">
                                    <div>
                                        <label className="text-xs text-gray-400">Fold X: {displaySettings.imageBannerSettings?.foldOffsetX || 0}px</label>
                                        <input
                                            type="range"
                                            min="-50"
                                            max="50"
                                            value={displaySettings.imageBannerSettings?.foldOffsetX || 0}
                                            onChange={(e) => updateDisplaySetting('imageBannerSettings', {
                                                ...displaySettings.imageBannerSettings,
                                                foldOffsetX: parseInt(e.target.value),
                                            })}
                                            className="w-full"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="text-xs text-gray-400">Fold Y: {displaySettings.imageBannerSettings?.foldOffsetY || 0}px</label>
                                        <input
                                            type="range"
                                            min="-50"
                                            max="50"
                                            value={displaySettings.imageBannerSettings?.foldOffsetY || 0}
                                            onChange={(e) => updateDisplaySetting('imageBannerSettings', {
                                                ...displaySettings.imageBannerSettings,
                                                foldOffsetY: parseInt(e.target.value),
                                            })}
                                            className="w-full"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="text-xs text-gray-400">Fold Rotation: {displaySettings.imageBannerSettings?.foldRotation || 0.5}°</label>
                                        <input
                                            type="range"
                                            min="-5"
                                            max="5"
                                            step="0.5"
                                            value={displaySettings.imageBannerSettings?.foldRotation || 0.5}
                                            onChange={(e) => updateDisplaySetting('imageBannerSettings', {
                                                ...displaySettings.imageBannerSettings,
                                                foldRotation: parseFloat(e.target.value),
                                            })}
                                            className="w-full"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="text-xs text-gray-400">Banner X: {displaySettings.imageBannerSettings?.bannerOffsetX || 0}px</label>
                                        <input
                                            type="range"
                                            min="-50"
                                            max="50"
                                            value={displaySettings.imageBannerSettings?.bannerOffsetX || 0}
                                            onChange={(e) => updateDisplaySetting('imageBannerSettings', {
                                                ...displaySettings.imageBannerSettings,
                                                bannerOffsetX: parseInt(e.target.value),
                                            })}
                                            className="w-full"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Hero Logo Upload */}
                <div className="mb-4 p-3 bg-marvel-dark/50 rounded border border-marvel-border">
                    <label className="block text-sm font-medium mb-2">Hero Logo (optional)</label>
                    <div className="flex items-center gap-3">
                        {heroData.heroLogo ? (
                            <div className="w-16 h-16 border border-marvel-border rounded bg-marvel-dark overflow-hidden">
                                <img src={heroData.heroLogo} alt="Hero Logo" className="w-full h-full object-contain" />
                            </div>
                        ) : (
                            <div className="w-16 h-16 border border-marvel-border rounded bg-marvel-dark flex items-center justify-center">
                                <span className="text-xs text-gray-500">No logo</span>
                            </div>
                        )}
                        <div className="flex flex-col gap-2">
                            <label className="flex items-center gap-2 px-3 py-1.5 bg-marvel-metal border border-marvel-border rounded text-sm hover:border-marvel-yellow transition-colors cursor-pointer min-h-[44px]">
                                <Upload className="w-4 h-4" />
                                <span>Upload Logo</span>
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg,image/gif,image/webp,image/*"
                                    multiple={false}
                                    className="hidden"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            const reader = new FileReader();
                                            reader.onload = (event) => {
                                                updateField('heroLogo', event.target?.result as string);
                                            };
                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                />
                            </label>
                            {heroData.heroLogo && (
                                <>
                                    <button
                                        onClick={handleRemoveLogoBg}
                                        disabled={isRemovingLogoBg}
                                        className="flex items-center gap-1 px-2 py-1 bg-purple-600 text-white rounded text-xs hover:bg-purple-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isRemovingLogoBg ? (
                                            <>
                                                <Loader2 className="w-3 h-3 animate-spin" />
                                                Processing...
                                            </>
                                        ) : (
                                            <>
                                                <Wand2 className="w-3 h-3" />
                                                Remove BG
                                            </>
                                        )}
                                    </button>
                                    <button
                                        onClick={() => setShowLogoCropEditor(true)}
                                        className="flex items-center gap-1 px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-500 transition-colors"
                                    >
                                        <Crop className="w-3 h-3" />
                                        Crop Logo
                                    </button>
                                    <button
                                        onClick={() => updateField('heroLogo', undefined)}
                                        className="text-xs text-red-400 hover:text-red-300"
                                    >
                                        Remove logo
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                    {logoBgRemovalError && (
                        <p className="text-xs text-red-400 mt-1">{logoBgRemovalError}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">Appears behind hero in top-left of banner</p>
                    
                    {/* Logo Position Controls - Collapsible */}
                    {heroData.heroLogo && (
                        <details className="mt-3 group">
                            <summary className="text-xs text-marvel-yellow font-bold cursor-pointer hover:text-marvel-accent p-2 bg-marvel-dark rounded border border-marvel-border flex items-center gap-2">
                                <ChevronRight className="w-3 h-3 transition-transform group-open:rotate-90" />
                                Logo Position
                            </summary>
                            <div className="space-y-3 p-3 bg-marvel-dark rounded-b border border-t-0 border-marvel-border">
                                <div>
                                    <label className="text-xs text-gray-400">X: {heroData.heroLogoSettings?.offsetX || 0}px</label>
                                    <input
                                        type="range"
                                        min="-100"
                                        max="100"
                                        value={heroData.heroLogoSettings?.offsetX || 0}
                                        onChange={(e) => updateField('heroLogoSettings', {
                                            ...heroData.heroLogoSettings,
                                            offsetX: parseInt(e.target.value),
                                            offsetY: heroData.heroLogoSettings?.offsetY || 0,
                                            scale: heroData.heroLogoSettings?.scale || 1,
                                        })}
                                        className="w-full"
                                    />
                                </div>
                                
                                <div>
                                    <label className="text-xs text-gray-400">Y: {heroData.heroLogoSettings?.offsetY || 0}px</label>
                                    <input
                                        type="range"
                                        min="-100"
                                        max="100"
                                        value={heroData.heroLogoSettings?.offsetY || 0}
                                        onChange={(e) => updateField('heroLogoSettings', {
                                            ...heroData.heroLogoSettings,
                                            offsetX: heroData.heroLogoSettings?.offsetX || 0,
                                            offsetY: parseInt(e.target.value),
                                            scale: heroData.heroLogoSettings?.scale || 1,
                                        })}
                                        className="w-full"
                                    />
                                </div>
                                
                                <div>
                                    <label className="text-xs text-gray-400">Scale: {heroData.heroLogoSettings?.scale || 1}x</label>
                                    <input
                                        type="range"
                                        min="0.5"
                                        max="2"
                                        step="0.1"
                                        value={heroData.heroLogoSettings?.scale || 1}
                                        onChange={(e) => updateField('heroLogoSettings', {
                                            ...heroData.heroLogoSettings,
                                            offsetX: heroData.heroLogoSettings?.offsetX || 0,
                                            offsetY: heroData.heroLogoSettings?.offsetY || 0,
                                            scale: parseFloat(e.target.value),
                                        })}
                                        className="w-full"
                                    />
                                </div>
                            </div>
                        </details>
                    )}
                </div>
            </CollapsibleSection>
            </>
            )}

            {/* ========== MOVESET TAB ========== */}
            {activeTab === 'moveset' && (
            <>
            {/* Attacks */}
            <CollapsibleSection title="Attacks" defaultOpen={true} className="mb-6">
                <div className="flex justify-end mb-3">
                    <button onClick={addAttack} className="flex items-center gap-1 text-sm text-marvel-yellow hover:text-marvel-accent">
                        <Plus className="w-4 h-4" /> Add
                    </button>
                </div>

                {heroData.attacks.map((attack, index) => (
                    <div 
                        key={attack.id} 
                        className={`mb-4 p-3 bg-marvel-dark rounded transition-all ${
                            draggedItem?.type === 'attack' && dragOverIndex === index 
                                ? 'border-2 border-marvel-yellow border-dashed' 
                                : 'border-2 border-transparent'
                        }`}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDrop={() => handleDrop('attack', index)}
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <div 
                                    className="cursor-grab active:cursor-grabbing text-gray-500 hover:text-gray-300 p-1 -m-1"
                                    draggable
                                    onDragStart={() => handleDragStart('attack', index)}
                                    onDragEnd={handleDragEnd}
                                >
                                    <GripVertical className="w-4 h-4" />
                                </div>
                                <h4 className="text-sm font-bold text-marvel-yellow">Attack {index + 1}</h4>
                            </div>
                            <div className="flex items-center gap-2">
                                <IconUpload icon={attack.icon} onUpload={(url) => updateAttack(attack.id, 'icon', url)} size="sm" />
                                {attack.icon && (
                                    <div className="flex items-center gap-1">
                                        <input
                                            type="range"
                                            min="0.5"
                                            max="2"
                                            step="0.1"
                                            value={attack.iconScale || 1}
                                            onChange={(e) => updateAttack(attack.id, 'iconScale', parseFloat(e.target.value))}
                                            className="w-16 h-4"
                                            title={`Scale: ${attack.iconScale || 1}x`}
                                        />
                                        <span className="text-[10px] text-gray-500 w-6">{attack.iconScale || 1}x</span>
                                        <label className="flex items-center gap-1 ml-2" title="Icon breaks out of container">
                                            <input
                                                type="checkbox"
                                                checked={attack.iconBreakout || false}
                                                onChange={(e) => updateAttack(attack.id, 'iconBreakout', e.target.checked)}
                                                className="w-3 h-3"
                                            />
                                            <span className="text-[9px] text-gray-500">Breakout</span>
                                        </label>
                                    </div>
                                )}
                                {heroData.attacks.length > 1 && (
                                    <button onClick={() => removeAttack(attack.id)} className="text-red-500 hover:text-red-400">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>
                        <IconPositionControls icon={attack.icon} offset={attack.iconOffset} onChange={(iconOffset) => updateAttack(attack.id, 'iconOffset', iconOffset)} />
                        <div className="grid grid-cols-2 gap-2 mb-2">
                            <input type="text" value={attack.name} onChange={(e) => updateAttack(attack.id, 'name', e.target.value)} placeholder="Name" className="w-full bg-marvel-metal border border-marvel-border rounded px-2 py-1 text-sm text-white" />
                            {displaySettings.controlScheme === 'PC' ? (
                                <input type="text" value={attack.hotkey} onChange={(e) => updateAttack(attack.id, 'hotkey', e.target.value)} placeholder={hotkeyLabel} className="w-full bg-marvel-metal border border-marvel-border rounded px-2 py-1 text-sm text-white" />
                            ) : (
                                <ConsoleButtonSelect
                                    value={attack.hotkeyConsole || ''}
                                    onChange={(val) => updateAttack(attack.id, 'hotkeyConsole', val)}
                                    options={CONSOLE_ATTACK_OPTIONS}
                                    placeholder="Console Button"
                                />
                            )}
                        </div>
                        <ColoredTextarea value={attack.description} onChange={(val) => updateAttack(attack.id, 'description', val)} placeholder="Description" rows={2} />
                    </div>
                ))}
            </CollapsibleSection>

            {/* Team-Up Abilities */}
            <CollapsibleSection title="Team-Up Abilities" defaultOpen={false} className="mb-6">
                <div className="flex justify-end mb-3">
                    <button onClick={addTeamUp} className="flex items-center gap-1 text-sm text-marvel-yellow hover:text-marvel-accent">
                        <Plus className="w-4 h-4" /> Add
                    </button>
                </div>

                {heroData.teamUpAbilities.length === 0 && <p className="text-gray-500 text-sm italic">No team-up abilities added.</p>}

                {heroData.teamUpAbilities.map((teamUp, index) => (
                    <div 
                        key={teamUp.id} 
                        className={`mb-4 p-3 bg-marvel-dark rounded transition-all ${
                            draggedItem?.type === 'teamup' && dragOverIndex === index 
                                ? 'border-2 border-marvel-yellow border-dashed' 
                                : 'border-2 border-transparent'
                        }`}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDrop={() => handleDrop('teamup', index)}
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <div 
                                    className="cursor-grab active:cursor-grabbing text-gray-500 hover:text-gray-300 p-1 -m-1"
                                    draggable
                                    onDragStart={() => handleDragStart('teamup', index)}
                                    onDragEnd={handleDragEnd}
                                >
                                    <GripVertical className="w-4 h-4" />
                                </div>
                                <h4 className="text-sm font-bold text-marvel-yellow">Team-Up {index + 1}</h4>
                            </div>
                            <div className="flex items-center gap-2">
                                <IconUpload icon={teamUp.icon} onUpload={(url) => updateTeamUp(teamUp.id, 'icon', url)} size="sm" />
                                {teamUp.icon && (
                                    <div className="flex items-center gap-1">
                                        <input
                                            type="range"
                                            min="0.5"
                                            max="2"
                                            step="0.1"
                                            value={teamUp.iconScale || 1}
                                            onChange={(e) => updateTeamUp(teamUp.id, 'iconScale', parseFloat(e.target.value))}
                                            className="w-16 h-4"
                                            title={`Scale: ${teamUp.iconScale || 1}x`}
                                        />
                                        <span className="text-[10px] text-gray-500 w-6">{teamUp.iconScale || 1}x</span>
                                        <label className="flex items-center gap-1 ml-2" title="Icon breaks out of container">
                                            <input
                                                type="checkbox"
                                                checked={teamUp.iconBreakout || false}
                                                onChange={(e) => updateTeamUp(teamUp.id, 'iconBreakout', e.target.checked)}
                                                className="w-3 h-3"
                                            />
                                            <span className="text-[9px] text-gray-500">Breakout</span>
                                        </label>
                                    </div>
                                )}
                                <button onClick={() => removeTeamUp(teamUp.id)} className="text-red-500 hover:text-red-400">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <IconPositionControls icon={teamUp.icon} offset={teamUp.iconOffset} onChange={(iconOffset) => updateTeamUp(teamUp.id, 'iconOffset', iconOffset)} />
                        <div className="grid grid-cols-2 gap-2 mb-2">
                            <input type="text" value={teamUp.name} onChange={(e) => updateTeamUp(teamUp.id, 'name', e.target.value)} placeholder="Name" className="w-full bg-marvel-metal border border-marvel-border rounded px-2 py-1 text-sm text-white" />
                            {!teamUp.isPassive && (
                                displaySettings.controlScheme === 'PC' ? (
                                    <input type="text" value={teamUp.hotkey} onChange={(e) => updateTeamUp(teamUp.id, 'hotkey', e.target.value)} placeholder={hotkeyLabel} className="w-full bg-marvel-metal border border-marvel-border rounded px-2 py-1 text-sm text-white" />
                                ) : (
                                    <ConsoleButtonSelect
                                        value={teamUp.hotkeyConsole || 'D-Pad'}
                                        onChange={(val) => updateTeamUp(teamUp.id, 'hotkeyConsole', val)}
                                        placeholder="Console Button"
                                    />
                                )
                            )}
                        </div>
                        <div className="flex gap-4 mb-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={teamUp.isPassive || false}
                                    onChange={() => toggleTeamUpPassive(teamUp.id)}
                                    className="w-4 h-4"
                                />
                                <span className="text-xs text-gray-400">Is Passive</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={teamUp.isAnchor !== false}
                                    onChange={() => updateTeamUp(teamUp.id, 'isAnchor', !teamUp.isAnchor)}
                                    className="w-4 h-4"
                                />
                                <span className="text-xs text-gray-400">Hero is Anchor</span>
                            </label>
                        </div>
                        <ColoredTextarea value={teamUp.description} onChange={(val) => updateTeamUp(teamUp.id, 'description', val)} placeholder="Description" rows={2} />
                        
                        {/* Team-Up Heroes Section */}
                        <details className="mt-2 pt-2 border-t border-marvel-border group">
                            <summary className="text-xs text-marvel-yellow font-bold cursor-pointer hover:text-marvel-accent flex items-center gap-2 list-none">
                                <ChevronRight className="w-3 h-3 transition-transform group-open:rotate-90" />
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
                                                    <div className="w-8 h-8 rounded overflow-hidden border-2 border-yellow-500">
                                                        <img src={teamUp.anchorIcon} alt="" className="w-full h-full object-cover" />
                                                    </div>
                                                    <button 
                                                        onClick={() => updateTeamUp(teamUp.id, 'anchorIcon', undefined)}
                                                        className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="text-xs text-gray-500 italic">Click a hero below to set</span>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-8 gap-1 max-h-20 overflow-y-auto">
                                            {HERO_ICONS.map((hero) => (
                                                <button
                                                    key={hero.path}
                                                    onClick={() => updateTeamUp(teamUp.id, 'anchorIcon', hero.path)}
                                                    className={`w-6 h-6 rounded overflow-hidden border transition-all hover:border-yellow-500 ${
                                                        teamUp.anchorIcon === hero.path ? 'border-yellow-500 ring-1 ring-yellow-500' : 'border-transparent'
                                                    }`}
                                                    title={hero.name}
                                                >
                                                    <img src={hero.path} alt={hero.name} className="w-full h-full object-cover" />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Character Image (for your hero in the team-up) */}
                                <div className="p-2 bg-marvel-metal rounded">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-xs text-blue-400 font-bold">YOUR CHARACTER:</span>
                                            {teamUp.characterImageUseCustom && teamUp.characterImage && (
                                                <button 
                                                    onClick={() => clearCharacterImage(teamUp.id)}
                                                    className="text-xs text-gray-500 hover:text-red-400 transition-colors"
                                                >
                                                    Use Hero Image
                                                </button>
                                            )}
                                        </div>
                                        <div className="flex items-start gap-3">
                                            {/* Preview of current character image */}
                                            <div className="relative">
                                                <div className="w-12 h-12 rounded overflow-hidden border-2 border-blue-500 bg-marvel-dark relative">
                                                    {(() => {
                                                        const imageUrl = teamUp.characterImageUseCustom && teamUp.characterImage
                                                            ? teamUp.characterImage
                                                            : heroData.portraitImage;
                                                        const cropBounds = teamUp.characterImageUseCustom && teamUp.characterImage
                                                            ? teamUp.characterImageCrop
                                                            : (teamUp.characterImageCrop || heroData.portraitSettings?.crop);
                                                        
                                                        if (!imageUrl) {
                                                            return <div className="w-full h-full bg-gradient-to-br from-gray-600/30 to-transparent" />;
                                                        }
                                                        
                                                        // Apply cropping similar to PartnerIcon
                                                        const hasCrop = cropBounds && (cropBounds.top > 0 || cropBounds.left > 0 || cropBounds.right > 0 || cropBounds.bottom > 0);
                                                        
                                                        if (hasCrop && cropBounds) {
                                                            const visibleWidth = 100 - cropBounds.left - cropBounds.right;
                                                            const visibleHeight = 100 - cropBounds.top - cropBounds.bottom;
                                                            const scale = Math.max(100 / visibleWidth, 100 / visibleHeight);
                                                            const centerX = cropBounds.left + visibleWidth / 2;
                                                            const centerY = cropBounds.top + visibleHeight / 2;
                                                            
                                                            return (
                                                                <div style={{
                                                                    position: 'absolute',
                                                                    width: `${scale * 100}%`,
                                                                    height: `${scale * 100}%`,
                                                                    left: `${50 - centerX * scale}%`,
                                                                    top: `${50 - centerY * scale}%`,
                                                                }}>
                                                                    <img src={imageUrl} alt="" style={{
                                                                        width: '100%',
                                                                        height: '100%',
                                                                        objectFit: 'contain',
                                                                        objectPosition: 'center',
                                                                    }} />
                                                                </div>
                                                            );
                                                        }
                                                        
                                                        return <img src={imageUrl} alt="" className="w-full h-full object-cover" />;
                                                    })()}
                                                </div>
                                            </div>
                                            
                                            {/* Actions */}
                                            <div className="flex-1 space-y-1">
                                                <p className="text-[10px] text-gray-500">
                                                    {teamUp.characterImageUseCustom && teamUp.characterImage 
                                                        ? 'Using custom image' 
                                                        : 'Using hero image (cropped)'}
                                                    {' · '}
                                                    {teamUp.isAnchor !== false 
                                                        ? 'Shows first (anchor)' 
                                                        : 'Shows after anchor'}
                                                </p>
                                                <div className="flex flex-wrap gap-2">
                                                    {/* Crop button */}
                                                    <button
                                                        onClick={() => setCharacterCropEditorId(teamUp.id)}
                                                        disabled={!heroData.portraitImage && !teamUp.characterImage}
                                                        className="flex items-center gap-1 px-2 py-1 text-xs bg-marvel-dark border border-marvel-border rounded hover:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <Crop className="w-3 h-3" />
                                                        Adjust Crop
                                                    </button>
                                                    <CropClipboardButtons
                                                        crop={(teamUp.characterImageUseCustom && teamUp.characterImage
                                                            ? teamUp.characterImageCrop
                                                            : (teamUp.characterImageCrop || heroData.portraitSettings?.crop)) || getDefaultCropBounds()}
                                                        onPaste={(crop) => updateCharacterImageCrop(teamUp.id, crop)}
                                                        disabled={!heroData.portraitImage && !teamUp.characterImage}
                                                    />
                                                    
                                                    {/* Upload custom image button */}
                                                    <label className="flex items-center gap-1 px-2 py-1 text-xs bg-marvel-dark border border-marvel-border rounded hover:border-marvel-yellow cursor-pointer transition-colors">
                                                        <Upload className="w-3 h-3" />
                                                        Upload New
                                                        <input 
                                                            type="file" 
                                                            accept="image/*" 
                                                            className="hidden"
                                                            onChange={(e) => {
                                                                const file = e.target.files?.[0];
                                                                if (file) {
                                                                    const reader = new FileReader();
                                                                    reader.onload = (event) => {
                                                                        uploadCharacterImage(teamUp.id, event.target?.result as string);
                                                                    };
                                                                    reader.readAsDataURL(file);
                                                                }
                                                                e.target.value = '';
                                                            }}
                                                        />
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                {/* Partners Selection */}
                                <div className="p-2 bg-marvel-metal rounded">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xs text-gray-300 font-bold">PARTNERS:</span>
                                        {(teamUp.partnerIcons || []).map((icon, iconIdx) => (
                                            <div key={iconIdx} className="relative group">
                                                <div className="w-8 h-8 rounded overflow-hidden border border-marvel-border">
                                                    <img src={icon} alt="" className="w-full h-full object-cover" />
                                                </div>
                                                <button 
                                                    onClick={() => removePartnerIcon(teamUp.id, iconIdx)}
                                                    className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                        <label className="w-8 h-8 border border-dashed border-gray-600 rounded cursor-pointer flex items-center justify-center hover:border-marvel-yellow transition-colors" title="Upload custom">
                                            <Upload className="w-3 h-3 text-gray-500" />
                                            <input 
                                                type="file" 
                                                accept="image/*" 
                                                className="hidden"
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) {
                                                        const reader = new FileReader();
                                                        reader.onload = (event) => {
                                                            addPartnerIcon(teamUp.id, event.target?.result as string);
                                                        };
                                                        reader.readAsDataURL(file);
                                                    }
                                                    e.target.value = '';
                                                }}
                                            />
                                        </label>
                                    </div>
                                    <p className="text-[10px] text-gray-500 mb-1">Click to add partner:</p>
                                    <div className="grid grid-cols-8 gap-1 max-h-20 overflow-y-auto">
                                        {HERO_ICONS.map((hero) => (
                                            <button
                                                key={hero.path}
                                                onClick={() => addPartnerIcon(teamUp.id, hero.path)}
                                                className={`w-6 h-6 rounded overflow-hidden border transition-all hover:border-green-500 ${
                                                    (teamUp.partnerIcons || []).includes(hero.path) ? 'border-green-500 ring-1 ring-green-500' : 'border-transparent'
                                                }`}
                                                title={`Add ${hero.name}`}
                                            >
                                                <img src={hero.path} alt={hero.name} className="w-full h-full object-cover" />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </details>
                    </div>
                ))}
            </CollapsibleSection>

            {/* Ultimate */}
            <CollapsibleSection title="Ultimate (Top of Abilities)" defaultOpen={true} className="mb-6">
                {/* Ultimate Lightning Toggle */}
                <label className="flex items-center gap-3 cursor-pointer mb-4 p-2 bg-marvel-dark/50 rounded border border-marvel-border">
                    <input
                        type="checkbox"
                        checked={displaySettings.showUltimateLightning === true}
                        onChange={(e) => updateDisplaySetting('showUltimateLightning', e.target.checked)}
                        className="w-4 h-4 rounded"
                    />
                    <span className="text-sm text-gray-300">Show Lightning Effect on Ultimate Icon</span>
                </label>
                
                <div className="p-3 bg-marvel-dark rounded border border-marvel-yellow/30">
                    <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-bold text-marvel-yellow">Ultimate</h4>
                        <div className="flex items-center gap-2">
                            <IconUpload icon={heroData.ultimate.icon} onUpload={(url) => updateUltimate('icon', url)} size="sm" />
                            {heroData.ultimate.icon && (
                                <div className="flex items-center gap-1">
                                    <input
                                        type="range"
                                        min="0.5"
                                        max="2"
                                        step="0.1"
                                        value={heroData.ultimate.iconScale || 1}
                                        onChange={(e) => updateUltimate('iconScale', parseFloat(e.target.value))}
                                        className="w-16 h-4"
                                        title={`Scale: ${heroData.ultimate.iconScale || 1}x`}
                                    />
                                    <span className="text-[10px] text-gray-500 w-6">{heroData.ultimate.iconScale || 1}x</span>
                                    <label className="flex items-center gap-1 ml-2" title="Icon breaks out of container">
                                        <input
                                            type="checkbox"
                                            checked={heroData.ultimate.iconBreakout || false}
                                            onChange={(e) => updateUltimate('iconBreakout', e.target.checked)}
                                            className="w-3 h-3"
                                        />
                                        <span className="text-[9px] text-gray-500">Breakout</span>
                                    </label>
                                </div>
                            )}
                        </div>
                    </div>
                    <IconPositionControls icon={heroData.ultimate.icon} offset={heroData.ultimate.iconOffset} onChange={(iconOffset) => updateUltimate('iconOffset', iconOffset)} />
                    <div className="grid grid-cols-2 gap-2 mb-2">
                        <input type="text" value={heroData.ultimate.name} onChange={(e) => updateUltimate('name', e.target.value)} placeholder="Name" className="w-full bg-marvel-metal border border-marvel-border rounded px-2 py-1 text-sm text-white" />
                        {displaySettings.controlScheme === 'PC' ? (
                            <input type="text" value={heroData.ultimate.hotkey} onChange={(e) => updateUltimate('hotkey', e.target.value)} placeholder={hotkeyLabel} className="w-full bg-marvel-metal border border-marvel-border rounded px-2 py-1 text-sm text-white" />
                        ) : (
                            <ConsoleButtonSelect
                                value={heroData.ultimate.hotkeyConsole || ''}
                                onChange={(val) => updateUltimate('hotkeyConsole', val)}
                                placeholder="Console Button"
                            />
                        )}
                    </div>
                    <ColoredTextarea value={heroData.ultimate.description} onChange={(val) => updateUltimate('description', val)} placeholder="Description" rows={3} />
                </div>
            </CollapsibleSection>

            {/* Abilities */}
            <CollapsibleSection title="Abilities" defaultOpen={true} className="mb-6">
                <div className="flex justify-end mb-3">
                    <button onClick={addAbility} className="flex items-center gap-1 text-sm text-marvel-yellow hover:text-marvel-accent">
                        <Plus className="w-4 h-4" /> Add
                    </button>
                </div>

                {heroData.abilities.map((ability, index) => (
                    <div 
                        key={ability.id} 
                        className={`mb-4 p-3 bg-marvel-dark rounded transition-all ${
                            draggedItem?.type === 'ability' && dragOverIndex === index 
                                ? 'border-2 border-marvel-yellow border-dashed' 
                                : 'border-2 border-transparent'
                        }`}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDrop={() => handleDrop('ability', index)}
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <div 
                                    className="cursor-grab active:cursor-grabbing text-gray-500 hover:text-gray-300 p-1 -m-1"
                                    draggable
                                    onDragStart={() => handleDragStart('ability', index)}
                                    onDragEnd={handleDragEnd}
                                >
                                    <GripVertical className="w-4 h-4" />
                                </div>
                                <h4 className="text-sm font-bold text-marvel-yellow">Ability {index + 1}</h4>
                            </div>
                            <div className="flex items-center gap-2">
                                <IconUpload icon={ability.icon} onUpload={(url) => updateAbility(ability.id, 'icon', url)} size="sm" />
                                {ability.icon && (
                                    <div className="flex items-center gap-1">
                                        <input
                                            type="range"
                                            min="0.5"
                                            max="2"
                                            step="0.1"
                                            value={ability.iconScale || 1}
                                            onChange={(e) => updateAbility(ability.id, 'iconScale', parseFloat(e.target.value))}
                                            className="w-16 h-4"
                                            title={`Scale: ${ability.iconScale || 1}x`}
                                        />
                                        <span className="text-[10px] text-gray-500 w-6">{ability.iconScale || 1}x</span>
                                        <label className="flex items-center gap-1 ml-2" title="Icon breaks out of container">
                                            <input
                                                type="checkbox"
                                                checked={ability.iconBreakout || false}
                                                onChange={(e) => updateAbility(ability.id, 'iconBreakout', e.target.checked)}
                                                className="w-3 h-3"
                                            />
                                            <span className="text-[9px] text-gray-500">Breakout</span>
                                        </label>
                                    </div>
                                )}
                                {heroData.abilities.length > 1 && (
                                    <button onClick={() => removeAbility(ability.id)} className="text-red-500 hover:text-red-400">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>
                        <IconPositionControls icon={ability.icon} offset={ability.iconOffset} onChange={(iconOffset) => updateAbility(ability.id, 'iconOffset', iconOffset)} />
                        <div className="grid grid-cols-2 gap-2 mb-2">
                            <input type="text" value={ability.name} onChange={(e) => updateAbility(ability.id, 'name', e.target.value)} placeholder="Name" className="w-full bg-marvel-metal border border-marvel-border rounded px-2 py-1 text-sm text-white" />
                            {displaySettings.controlScheme === 'PC' ? (
                                <input type="text" value={ability.hotkey} onChange={(e) => updateAbility(ability.id, 'hotkey', e.target.value)} placeholder={hotkeyLabel} className="w-full bg-marvel-metal border border-marvel-border rounded px-2 py-1 text-sm text-white" />
                            ) : (
                                <ConsoleButtonSelect
                                    value={ability.hotkeyConsole || ''}
                                    onChange={(val) => updateAbility(ability.id, 'hotkeyConsole', val)}
                                    placeholder="Console Button"
                                />
                            )}
                        </div>
                        <ColoredTextarea value={ability.description} onChange={(val) => updateAbility(ability.id, 'description', val)} placeholder="Description" rows={2} />
                    </div>
                ))}
            </CollapsibleSection>

            {/* Passives */}
            <CollapsibleSection title="Passives (Bottom of Abilities)" defaultOpen={false} className="mb-6">
                <div className="flex justify-end mb-3">
                    <button onClick={addPassive} className="flex items-center gap-1 text-sm text-marvel-yellow hover:text-marvel-accent">
                        <Plus className="w-4 h-4" /> Add
                    </button>
                </div>

                {heroData.passives.length === 0 && <p className="text-gray-500 text-sm italic">No passives added.</p>}

                {heroData.passives.map((passive, index) => (
                    <div 
                        key={passive.id} 
                        className={`mb-4 p-3 bg-marvel-dark rounded transition-all ${
                            draggedItem?.type === 'passive' && dragOverIndex === index 
                                ? 'border-2 border-marvel-yellow border-dashed' 
                                : 'border-2 border-transparent'
                        }`}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDrop={() => handleDrop('passive', index)}
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <div 
                                    className="cursor-grab active:cursor-grabbing text-gray-500 hover:text-gray-300 p-1 -m-1"
                                    draggable
                                    onDragStart={() => handleDragStart('passive', index)}
                                    onDragEnd={handleDragEnd}
                                >
                                    <GripVertical className="w-4 h-4" />
                                </div>
                                <h4 className="text-sm font-bold text-marvel-yellow">Passive {index + 1}</h4>
                            </div>
                            <div className="flex items-center gap-2">
                                <IconUpload icon={passive.icon} onUpload={(url) => updatePassive(passive.id, 'icon', url)} size="sm" />
                                {passive.icon && (
                                    <div className="flex items-center gap-1">
                                        <input
                                            type="range"
                                            min="0.5"
                                            max="2"
                                            step="0.1"
                                            value={passive.iconScale || 1}
                                            onChange={(e) => updatePassive(passive.id, 'iconScale', parseFloat(e.target.value))}
                                            className="w-16 h-4"
                                            title={`Scale: ${passive.iconScale || 1}x`}
                                        />
                                        <span className="text-[10px] text-gray-500 w-6">{passive.iconScale || 1}x</span>
                                        <label className="flex items-center gap-1 ml-2" title="Icon breaks out of container">
                                            <input
                                                type="checkbox"
                                                checked={passive.iconBreakout || false}
                                                onChange={(e) => updatePassive(passive.id, 'iconBreakout', e.target.checked)}
                                                className="w-3 h-3"
                                            />
                                            <span className="text-[9px] text-gray-500">Breakout</span>
                                        </label>
                                    </div>
                                )}
                                <button onClick={() => removePassive(passive.id)} className="text-red-500 hover:text-red-400">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <IconPositionControls icon={passive.icon} offset={passive.iconOffset} onChange={(iconOffset) => updatePassive(passive.id, 'iconOffset', iconOffset)} />
                        <input type="text" value={passive.name} onChange={(e) => updatePassive(passive.id, 'name', e.target.value)} placeholder="Name" className="w-full bg-marvel-metal border border-marvel-border rounded px-2 py-1 text-sm text-white mb-2" />
                        <ColoredTextarea value={passive.description} onChange={(val) => updatePassive(passive.id, 'description', val)} placeholder="Description" rows={2} />
                    </div>
                ))}
            </CollapsibleSection>
            </>
            )}

            {/* ========== PAGES TAB ========== */}
            {activeTab === 'pages' && (
            <>
            {/* Page 1 Icon */}
            <CollapsibleSection title="Page 1 Icon" defaultOpen={true} className="mb-6">
                <p className="text-xs text-gray-500 mb-3">Upload an icon for the main page (page 1) shown in the page indicator. Leave empty to show "1".</p>
                <div className="flex items-center gap-3">
                    <IconUpload 
                        icon={heroData.mainPageIcon} 
                        onUpload={(url) => onChange({ ...heroData, mainPageIcon: url })} 
                        size="md" 
                    />
                    <div className="flex flex-col gap-1">
                        <span className="text-sm text-gray-400">Page 1 Icon</span>
                        {heroData.mainPageIcon && (
                            <button
                                onClick={() => setShowMainPageIconCrop(true)}
                                className="flex items-center gap-1 text-xs text-marvel-yellow hover:text-marvel-accent"
                            >
                                <Crop className="w-3 h-3" /> Adjust Crop
                            </button>
                        )}
                    </div>
                </div>
            </CollapsibleSection>

            {/* Additional Pages */}
            <CollapsibleSection title="Additional Pages" defaultOpen={true} className="mb-6">
                <div className="flex justify-end mb-3">
                    <button onClick={addPage} className="flex items-center gap-1 text-sm text-marvel-yellow hover:text-marvel-accent">
                        <Plus className="w-4 h-4" /> Add Page
                    </button>
                </div>
                
                <p className="text-xs text-gray-500 mb-3">Add extra pages like Gambit's card forms. Users can scroll between pages.</p>

                {(!heroData.additionalPages || heroData.additionalPages.length === 0) && (
                    <p className="text-gray-500 text-sm italic">No additional pages. Content fits on main page.</p>
                )}

                {heroData.additionalPages?.map((page, pageIndex) => {
                    const isBlockMode = page.blocks !== undefined;
                    
                    return (
                    <div key={page.id} className="mb-4 p-3 bg-marvel-dark rounded border border-marvel-border">
                        {/* Page Header */}
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-bold text-marvel-yellow">Page {pageIndex + 2}</h4>
                            <div className="flex items-center gap-2">
                                <IconUpload icon={page.icon} onUpload={(url) => updatePage(page.id, 'icon', url)} size="sm" />
                                <button onClick={() => removePage(page.id)} className="text-red-500 hover:text-red-400">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        
                        {/* Page Title */}
                        <input
                            type="text"
                            value={page.title}
                            onChange={(e) => updatePage(page.id, 'title', e.target.value)}
                            placeholder="Page Title (e.g., HEALING HEARTS)"
                            className="w-full bg-marvel-metal border border-marvel-border rounded px-2 py-1 text-sm text-white mb-2"
                        />
                        
                        {/* Hero Name Override (for form-switching heroes) */}
                        <div className="mb-2">
                            <label className="text-xs text-gray-400 block mb-1">Hero Name Override (optional)</label>
                            <input
                                type="text"
                                value={page.heroName || ''}
                                onChange={(e) => updatePage(page.id, 'heroName', e.target.value || undefined)}
                                placeholder="Override hero name (e.g., CLOAK)"
                                className="w-full bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-xs text-white"
                            />
                        </div>
                        
                        {/* Portrait Image Override (for form-switching heroes) */}
                        <div className="mb-3 p-2 bg-marvel-metal rounded">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-gray-400">Portrait Image Override</span>
                                <div className="flex items-center gap-2">
                                    {page.portraitImage && (
                                        <button
                                            onClick={() => updatePage(page.id, 'portraitImage', undefined)}
                                            className="text-xs text-red-400 hover:text-red-300"
                                        >
                                            Clear
                                        </button>
                                    )}
                                    <label className="cursor-pointer text-xs text-marvel-yellow hover:text-marvel-accent flex items-center gap-1">
                                        <Upload className="w-3 h-3" />
                                        Upload
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    const reader = new FileReader();
                                                    reader.onload = (ev) => {
                                                        updatePage(page.id, 'portraitImage', ev.target?.result as string);
                                                    };
                                                    reader.readAsDataURL(file);
                                                }
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>
                            {page.portraitImage && (
                                <div className="flex items-start gap-2">
                                    <div className="w-16 h-16 rounded border border-marvel-border overflow-hidden flex-shrink-0">
                                        <img src={page.portraitImage} alt="Portrait" className="w-full h-full object-cover" />
                                    </div>
                                    <button
                                        onClick={() => handleRemovePageBg(page.id, page.portraitImage!)}
                                        disabled={removingPageBgId === page.id}
                                        className="flex items-center gap-1 px-2 py-1 bg-purple-600 text-white rounded text-[10px] hover:bg-purple-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {removingPageBgId === page.id ? (
                                            <>
                                                <Loader2 className="w-3 h-3 animate-spin" />
                                                Processing...
                                            </>
                                        ) : (
                                            <>
                                                <Wand2 className="w-3 h-3" />
                                                Remove BG
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                            {pageBgRemovalError && (
                                <p className="text-[10px] text-red-400 mt-1">{pageBgRemovalError}</p>
                            )}
                            <p className="text-[10px] text-gray-500 mt-1">Use a different portrait for this page (e.g., Cloak vs Dagger)</p>
                            
                            {/* Portrait Settings for this page */}
                            {page.portraitImage && (
                                <div className="space-y-2 mt-3 pt-3 border-t border-marvel-border/50">
                                    <div>
                                        <label className="block text-[10px] text-gray-400 mb-1">Scale: {(page.portraitSettings?.scale || 1).toFixed(1)}x</label>
                                        <input
                                            type="range"
                                            min="0.5"
                                            max="3"
                                            step="0.1"
                                            value={page.portraitSettings?.scale || 1}
                                            onChange={(e) => updatePagePortraitSettings(page.id, { scale: parseFloat(e.target.value) })}
                                            className="w-full h-1"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-[10px] text-gray-400 mb-1">Horizontal: {page.portraitSettings?.offsetX || 0}%</label>
                                        <input
                                            type="range"
                                            min="-50"
                                            max="50"
                                            value={page.portraitSettings?.offsetX || 0}
                                            onChange={(e) => updatePagePortraitSettings(page.id, { offsetX: parseInt(e.target.value) })}
                                            className="w-full h-1"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-[10px] text-gray-400 mb-1">Vertical: {page.portraitSettings?.offsetY || 0}%</label>
                                        <input
                                            type="range"
                                            min="-50"
                                            max="50"
                                            value={page.portraitSettings?.offsetY || 0}
                                            onChange={(e) => updatePagePortraitSettings(page.id, { offsetY: parseInt(e.target.value) })}
                                            className="w-full h-1"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-[10px] text-gray-400 mb-1">Edge Fade: {page.portraitSettings?.fadeAmount ?? 50}%</label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            value={page.portraitSettings?.fadeAmount ?? 50}
                                            onChange={(e) => updatePagePortraitSettings(page.id, { fadeAmount: parseInt(e.target.value) })}
                                            className="w-full h-1"
                                        />
                                    </div>
                                    
                                    <button
                                        onClick={() => updatePage(page.id, 'portraitSettings', getDefaultPortraitSettings())}
                                        className="text-[10px] text-gray-500 hover:text-white transition-colors"
                                    >
                                        Reset to default
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Mode Toggle */}
                        <div className="flex items-center justify-between mb-3 p-2 bg-marvel-metal rounded">
                            <div className="flex items-center gap-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={isBlockMode}
                                        onChange={() => togglePageBlockMode(page.id)}
                                        className="w-4 h-4 accent-marvel-yellow"
                                    />
                                    <span className="text-xs text-gray-300">Advanced Block Editor</span>
                                </label>
                            </div>
                            {isBlockMode && (
                                <select
                                    value={page.layout || 'single'}
                                    onChange={(e) => updatePageLayout(page.id, e.target.value as 'single' | 'two-column')}
                                    className="text-xs bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-white"
                                >
                                    <option value="single">Single Column</option>
                                    <option value="two-column">Two Columns</option>
                                </select>
                            )}
                        </div>

                        {/* Per-Page Content Offset */}
                        <div className="mb-3 p-2 bg-marvel-metal rounded">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-gray-400">Content Vertical Offset</span>
                                <span className="text-xs text-marvel-yellow">{page.contentOffsetY ?? 0}px</span>
                            </div>
                            <input
                                type="range"
                                min="-100"
                                max="100"
                                value={page.contentOffsetY ?? 0}
                                onChange={(e) => updatePageContentOffset(page.id, parseInt(e.target.value))}
                                className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-marvel-yellow"
                            />
                        </div>

                        {/* Per-Page Ability Spacing */}
                        <div className="mb-3 p-2 bg-marvel-metal rounded">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-gray-400">Ability Spacing</span>
                                <span className="text-xs text-marvel-yellow">{page.abilitySpacing ?? displaySettings.abilitySpacing ?? 16}px</span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="24"
                                value={page.abilitySpacing ?? displaySettings.abilitySpacing ?? 16}
                                onChange={(e) => updatePageAbilitySpacing(page.id, parseInt(e.target.value))}
                                className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-marvel-yellow"
                            />
                        </div>

                        {/* Per-Page Ultimate Ability */}
                        <div className="mb-3 p-2 bg-marvel-metal rounded">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs text-gray-400">Ultimate Ability</span>
                                <label className="flex items-center gap-1 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={!!page.ultimate}
                                        onChange={(e) => togglePageUltimate(page.id, e.target.checked)}
                                        className="w-3 h-3"
                                    />
                                    <span className="text-[10px] text-gray-400">Has Ultimate</span>
                                </label>
                            </div>
                            {page.ultimate && (
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            value={page.ultimate.name}
                                            onChange={(e) => updatePageUltimate(page.id, 'name', e.target.value)}
                                            placeholder="Ultimate Name"
                                            className="flex-1 bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-xs text-white"
                                        />
                                        <IconUpload 
                                            icon={page.ultimate.icon} 
                                            onUpload={(url) => updatePageUltimate(page.id, 'icon', url)} 
                                            size="sm" 
                                        />
                                    </div>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={page.ultimate.hotkey}
                                            onChange={(e) => updatePageUltimate(page.id, 'hotkey', e.target.value)}
                                            placeholder="Hotkey"
                                            className="w-16 bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-xs text-white"
                                        />
                                        <select
                                            value={page.ultimate.hotkeyConsole || 'L3+R3'}
                                            onChange={(e) => updatePageUltimate(page.id, 'hotkeyConsole', e.target.value)}
                                            className="flex-1 bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-xs text-white"
                                        >
                                            {CONSOLE_BUTTON_OPTIONS.map(opt => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <IconPositionControls icon={page.ultimate.icon} offset={page.ultimate.iconOffset} onChange={(iconOffset) => updatePageUltimate(page.id, 'iconOffset', iconOffset)} />
                                    <ColoredTextarea
                                        value={page.ultimate.description}
                                        onChange={(val) => updatePageUltimate(page.id, 'description', val)}
                                        placeholder="Ultimate description..."
                                        rows={2}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Simple Mode: Abilities Only (Legacy) */}
                        {!isBlockMode && (
                            <>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs text-gray-400">Abilities on this page:</span>
                                    <button onClick={() => addAbilityToPage(page.id)} className="flex items-center gap-1 text-xs text-marvel-yellow hover:text-marvel-accent">
                                        <Plus className="w-3 h-3" /> Add
                                    </button>
                                </div>

                                {page.abilities.map((ability, abilityIndex) => (
                                    <div key={ability.id} className="mb-2 p-2 bg-marvel-metal rounded">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-xs text-gray-400">Ability {abilityIndex + 1}</span>
                                            <div className="flex items-center gap-1">
                                                <IconUpload icon={ability.icon} onUpload={(url) => updatePageAbility(page.id, ability.id, 'icon', url)} size="sm" />
                                                {page.abilities.length > 1 && (
                                                    <button onClick={() => removeAbilityFromPage(page.id, ability.id)} className="text-red-500 hover:text-red-400">
                                                        <Trash2 className="w-3 h-3" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <input type="text" value={ability.name} onChange={(e) => updatePageAbility(page.id, ability.id, 'name', e.target.value)} placeholder="Name" className="w-full bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-xs text-white mb-1" />
                                        <div className="flex gap-2 mb-1">
                                            <input type="text" value={ability.hotkey} onChange={(e) => updatePageAbility(page.id, ability.id, 'hotkey', e.target.value)} placeholder="Hotkey" className="w-20 bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-xs text-white" />
                                            <label className="flex items-center gap-1 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={ability.isPassive || false}
                                                    onChange={(e) => updatePageAbility(page.id, ability.id, 'isPassive', e.target.checked)}
                                                    className="w-3 h-3"
                                                />
                                                <span className="text-[10px] text-gray-400">Passive</span>
                                            </label>
                                        </div>
                                        <IconPositionControls icon={ability.icon} offset={ability.iconOffset} onChange={(iconOffset) => updatePageAbility(page.id, ability.id, 'iconOffset', iconOffset)} />
                                        <ColoredTextarea value={ability.description} onChange={(val) => updatePageAbility(page.id, ability.id, 'description', val)} placeholder="Description" rows={2} />
                                    </div>
                                ))}
                            </>
                        )}

                        {/* Block Mode: Advanced Editor */}
                        {isBlockMode && (
                            <>
                                {/* Add Block Dropdown */}
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="text-xs text-gray-400">Add Block:</span>
                                    <div className="flex flex-wrap gap-1">
                                        <button onClick={() => addBlockToPage(page.id, 'header')} className="px-2 py-1 text-[10px] bg-marvel-metal hover:bg-marvel-border rounded text-gray-300">Header</button>
                                        <button onClick={() => addBlockToPage(page.id, 'ability')} className="px-2 py-1 text-[10px] bg-marvel-metal hover:bg-marvel-border rounded text-gray-300">Ability</button>
                                        <button onClick={() => addBlockToPage(page.id, 'attack')} className="px-2 py-1 text-[10px] bg-marvel-metal hover:bg-marvel-border rounded text-gray-300">Attack</button>
                                        <button onClick={() => addBlockToPage(page.id, 'teamup')} className="px-2 py-1 text-[10px] bg-marvel-metal hover:bg-marvel-border rounded text-gray-300">Team-Up</button>
                                        <button onClick={() => addBlockToPage(page.id, 'text')} className="px-2 py-1 text-[10px] bg-marvel-metal hover:bg-marvel-border rounded text-gray-300">Text</button>
                                        <button onClick={() => addBlockToPage(page.id, 'columns')} className="px-2 py-1 text-[10px] bg-marvel-metal hover:bg-marvel-border rounded text-gray-300">Columns</button>
                                        <button onClick={() => addBlockToPage(page.id, 'divider')} className="px-2 py-1 text-[10px] bg-marvel-metal hover:bg-marvel-border rounded text-gray-300">Divider</button>
                                    </div>
                                </div>

                                {/* Blocks List */}
                                {(!page.blocks || page.blocks.length === 0) && (
                                    <p className="text-gray-500 text-xs italic mb-2">No blocks yet. Add blocks above.</p>
                                )}

                                {page.blocks?.map((block, blockIndex) => (
                                    <div key={block.id} className="mb-2 p-2 bg-marvel-metal rounded border-l-2 border-marvel-yellow">
                                        {/* Block Header */}
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-xs font-bold text-marvel-yellow uppercase">{block.type}</span>
                                            <div className="flex items-center gap-1">
                                                {blockIndex > 0 && (
                                                    <button onClick={() => moveBlock(page.id, block.id, 'up')} className="text-gray-400 hover:text-white p-1">
                                                        <ChevronUp className="w-3 h-3" />
                                                    </button>
                                                )}
                                                {page.blocks && blockIndex < page.blocks.length - 1 && (
                                                    <button onClick={() => moveBlock(page.id, block.id, 'down')} className="text-gray-400 hover:text-white p-1">
                                                        <ChevronDown className="w-3 h-3" />
                                                    </button>
                                                )}
                                                <button onClick={() => removeBlockFromPage(page.id, block.id)} className="text-red-500 hover:text-red-400 p-1">
                                                    <Trash2 className="w-3 h-3" />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Block-specific editors */}
                                        {block.type === 'header' && (
                                            <div className="space-y-1">
                                                <input
                                                    type="text"
                                                    value={(block as HeaderBlock).text}
                                                    onChange={(e) => updateBlock(page.id, block.id, { text: e.target.value })}
                                                    placeholder="Header Text"
                                                    className="w-full bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-xs text-white"
                                                />
                                                <select
                                                    value={(block as HeaderBlock).variant}
                                                    onChange={(e) => updateBlock(page.id, block.id, { variant: e.target.value as HeaderBlock['variant'] })}
                                                    className="text-xs bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-white"
                                                >
                                                    <option value="attacks">Attacks Style</option>
                                                    <option value="abilities">Abilities Style</option>
                                                    <option value="teamup">Team-Up Style</option>
                                                    <option value="custom">Custom</option>
                                                </select>
                                            </div>
                                        )}

                                        {block.type === 'ability' && (
                                            <div className="space-y-1">
                                                <div className="flex gap-2 items-start">
                                                    <IconUpload 
                                                        icon={(block as AbilityBlock).ability.icon} 
                                                        onUpload={(url) => updateBlock(page.id, block.id, { ability: { ...(block as AbilityBlock).ability, icon: url } })} 
                                                        size="sm" 
                                                    />
                                                    <div className="flex-1 space-y-1">
                                                        <input
                                                            type="text"
                                                            value={(block as AbilityBlock).ability.name}
                                                            onChange={(e) => updateBlock(page.id, block.id, { ability: { ...(block as AbilityBlock).ability, name: e.target.value } })}
                                                            placeholder="Ability Name"
                                                            className="w-full bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-xs text-white"
                                                        />
                                                        <div className="flex gap-2">
                                                            <input
                                                                type="text"
                                                                value={(block as AbilityBlock).ability.hotkey}
                                                                onChange={(e) => updateBlock(page.id, block.id, { ability: { ...(block as AbilityBlock).ability, hotkey: e.target.value } })}
                                                                placeholder="Hotkey"
                                                                className="w-20 bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-xs text-white"
                                                            />
                                                            <label className="flex items-center gap-1 cursor-pointer">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={(block as AbilityBlock).ability.isPassive || false}
                                                                    onChange={(e) => updateBlock(page.id, block.id, { ability: { ...(block as AbilityBlock).ability, isPassive: e.target.checked } })}
                                                                    className="w-3 h-3"
                                                                />
                                                                <span className="text-[10px] text-gray-400">Passive</span>
                                                            </label>
                                                            <label className="flex items-center gap-1 cursor-pointer">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={(block as AbilityBlock).ability.isUltimate || false}
                                                                    onChange={(e) => updateBlock(page.id, block.id, { ability: { ...(block as AbilityBlock).ability, isUltimate: e.target.checked } })}
                                                                    className="w-3 h-3"
                                                                />
                                                                <span className="text-[10px] text-yellow-400">Ultimate</span>
                                                            </label>
                                                        </div>
                                                    </div>
                                                </div>
                                                <IconPositionControls icon={(block as AbilityBlock).ability.icon} offset={(block as AbilityBlock).ability.iconOffset} onChange={(iconOffset) => updateBlock(page.id, block.id, { ability: { ...(block as AbilityBlock).ability, iconOffset } })} />
                                                <ColoredTextarea 
                                                    value={(block as AbilityBlock).ability.description} 
                                                    onChange={(val) => updateBlock(page.id, block.id, { ability: { ...(block as AbilityBlock).ability, description: val } })} 
                                                    placeholder="Description" 
                                                    rows={2} 
                                                />
                                            </div>
                                        )}

                                        {block.type === 'attack' && (
                                            <div className="space-y-1">
                                                <div className="flex gap-2 items-start">
                                                    <IconUpload 
                                                        icon={(block as AttackBlock).attack.icon} 
                                                        onUpload={(url) => updateBlock(page.id, block.id, { attack: { ...(block as AttackBlock).attack, icon: url } })} 
                                                        size="sm" 
                                                    />
                                                    <div className="flex-1 space-y-1">
                                                        <input
                                                            type="text"
                                                            value={(block as AttackBlock).attack.name}
                                                            onChange={(e) => updateBlock(page.id, block.id, { attack: { ...(block as AttackBlock).attack, name: e.target.value } })}
                                                            placeholder="Attack Name"
                                                            className="w-full bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-xs text-white"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={(block as AttackBlock).attack.hotkey}
                                                            onChange={(e) => updateBlock(page.id, block.id, { attack: { ...(block as AttackBlock).attack, hotkey: e.target.value } })}
                                                            placeholder="Hotkey"
                                                            className="w-20 bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-xs text-white"
                                                        />
                                                    </div>
                                                </div>
                                                <IconPositionControls icon={(block as AttackBlock).attack.icon} offset={(block as AttackBlock).attack.iconOffset} onChange={(iconOffset) => updateBlock(page.id, block.id, { attack: { ...(block as AttackBlock).attack, iconOffset } })} />
                                                <ColoredTextarea 
                                                    value={(block as AttackBlock).attack.description} 
                                                    onChange={(val) => updateBlock(page.id, block.id, { attack: { ...(block as AttackBlock).attack, description: val } })} 
                                                    placeholder="Description" 
                                                    rows={2} 
                                                />
                                            </div>
                                        )}

                                        {block.type === 'teamup' && (
                                            <div className="space-y-1">
                                                <div className="flex gap-2 items-start">
                                                    <IconUpload 
                                                        icon={(block as TeamUpBlock).teamUp.icon} 
                                                        onUpload={(url) => updateBlock(page.id, block.id, { teamUp: { ...(block as TeamUpBlock).teamUp, icon: url } })} 
                                                        size="sm" 
                                                    />
                                                    <div className="flex-1 space-y-1">
                                                        <input
                                                            type="text"
                                                            value={(block as TeamUpBlock).teamUp.name}
                                                            onChange={(e) => updateBlock(page.id, block.id, { teamUp: { ...(block as TeamUpBlock).teamUp, name: e.target.value } })}
                                                            placeholder="Team-Up Name"
                                                            className="w-full bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-xs text-white"
                                                        />
                                                        <div className="flex gap-2">
                                                            <input
                                                                type="text"
                                                                value={(block as TeamUpBlock).teamUp.hotkey}
                                                                onChange={(e) => updateBlock(page.id, block.id, { teamUp: { ...(block as TeamUpBlock).teamUp, hotkey: e.target.value } })}
                                                                placeholder="Hotkey"
                                                                className="w-20 bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-xs text-white"
                                                            />
                                                            <label className="flex items-center gap-1 cursor-pointer">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={(block as TeamUpBlock).teamUp.isPassive || false}
                                                                    onChange={(e) => updateBlock(page.id, block.id, { teamUp: { ...(block as TeamUpBlock).teamUp, isPassive: e.target.checked } })}
                                                                    className="w-3 h-3"
                                                                />
                                                                <span className="text-[10px] text-gray-400">Passive</span>
                                                            </label>
                                                        </div>
                                                    </div>
                                                </div>
                                                <IconPositionControls icon={(block as TeamUpBlock).teamUp.icon} offset={(block as TeamUpBlock).teamUp.iconOffset} onChange={(iconOffset) => updateBlock(page.id, block.id, { teamUp: { ...(block as TeamUpBlock).teamUp, iconOffset } })} />
                                                <ColoredTextarea 
                                                    value={(block as TeamUpBlock).teamUp.description} 
                                                    onChange={(val) => updateBlock(page.id, block.id, { teamUp: { ...(block as TeamUpBlock).teamUp, description: val } })} 
                                                    placeholder="Description" 
                                                    rows={2} 
                                                />
                                            </div>
                                        )}

                                        {block.type === 'text' && (
                                            <div className="space-y-1">
                                                <select
                                                    value={(block as TextBlock).size}
                                                    onChange={(e) => updateBlock(page.id, block.id, { size: e.target.value as TextBlock['size'] })}
                                                    className="text-xs bg-marvel-dark border border-marvel-border rounded px-2 py-1 text-white"
                                                >
                                                    <option value="sm">Small</option>
                                                    <option value="md">Medium</option>
                                                    <option value="lg">Large</option>
                                                </select>
                                                <ColoredTextarea 
                                                    value={(block as TextBlock).content} 
                                                    onChange={(val) => updateBlock(page.id, block.id, { content: val })} 
                                                    placeholder="Text content..." 
                                                    rows={3} 
                                                />
                                            </div>
                                        )}

                                        {block.type === 'divider' && (
                                            <p className="text-xs text-gray-500 italic">Horizontal divider line</p>
                                        )}

                                        {block.type === 'columns' && (
                                            <div className="space-y-2">
                                                {(block as ColumnsBlock).columns.map((column, colIndex) => (
                                                    <div key={column.id} className="p-2 bg-marvel-dark rounded border border-marvel-border">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className="text-[10px] text-gray-400">Column {colIndex + 1}</span>
                                                            <input
                                                                type="text"
                                                                value={column.title || ''}
                                                                onChange={(e) => updateColumn(page.id, block.id, column.id, { title: e.target.value })}
                                                                placeholder="Column Title"
                                                                className="flex-1 bg-marvel-metal border border-marvel-border rounded px-2 py-0.5 text-xs text-white"
                                                            />
                                                            <IconUpload 
                                                                icon={column.icon} 
                                                                onUpload={(url) => updateColumn(page.id, block.id, column.id, { icon: url })} 
                                                                size="sm" 
                                                            />
                                                        </div>
                                                        <div className="flex items-center gap-1 mb-2">
                                                            <span className="text-[9px] text-gray-500">Icon Size:</span>
                                                            <input
                                                                type="range"
                                                                min="0.5"
                                                                max="1.5"
                                                                step="0.1"
                                                                value={column.iconScale || 1}
                                                                onChange={(e) => updateColumn(page.id, block.id, column.id, { iconScale: parseFloat(e.target.value) })}
                                                                className="flex-1 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-marvel-yellow"
                                                            />
                                                            <span className="text-[9px] text-marvel-yellow w-6">{column.iconScale || 1}</span>
                                                            <label className="flex items-center gap-1 ml-1" title="Icon breaks out of container">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={column.iconBreakout || false}
                                                                    onChange={(e) => updateColumn(page.id, block.id, column.id, { iconBreakout: e.target.checked })}
                                                                    className="w-2 h-2"
                                                                />
                                                                <span className="text-[8px] text-gray-500">Breakout</span>
                                                            </label>
                                                        </div>
                                                        
                                                        <IconPositionControls icon={column.icon} offset={column.iconOffset} onChange={(iconOffset) => updateColumn(page.id, block.id, column.id, { iconOffset })} />
                                                        {/* Add block to column */}
                                                        <div className="flex flex-wrap gap-1 mb-2">
                                                            <button onClick={() => addBlockToColumn(page.id, block.id, column.id, 'ability')} className="px-1 py-0.5 text-[9px] bg-marvel-metal hover:bg-marvel-border rounded text-gray-400">+Ability</button>
                                                            <button onClick={() => addBlockToColumn(page.id, block.id, column.id, 'attack')} className="px-1 py-0.5 text-[9px] bg-marvel-metal hover:bg-marvel-border rounded text-gray-400">+Attack</button>
                                                            <button onClick={() => addBlockToColumn(page.id, block.id, column.id, 'text')} className="px-1 py-0.5 text-[9px] bg-marvel-metal hover:bg-marvel-border rounded text-gray-400">+Text</button>
                                                            <button onClick={() => addBlockToColumn(page.id, block.id, column.id, 'header')} className="px-1 py-0.5 text-[9px] bg-marvel-metal hover:bg-marvel-border rounded text-gray-400">+Header</button>
                                                        </div>

                                                        {/* Column blocks */}
                                                        {column.blocks.map((colBlock) => (
                                                            <div key={colBlock.id} className="mb-1 p-1 bg-marvel-metal rounded text-xs">
                                                                <div className="flex items-center justify-between mb-1">
                                                                    <span className="text-[10px] text-marvel-yellow">{colBlock.type}</span>
                                                                    <button onClick={() => removeBlockFromColumn(page.id, block.id, column.id, colBlock.id)} className="text-red-500 hover:text-red-400">
                                                                        <Trash2 className="w-2.5 h-2.5" />
                                                                    </button>
                                                                </div>
                                                                
                                                                {/* Simplified inline editors for column blocks */}
                                                                {colBlock.type === 'header' && (
                                                                    <input
                                                                        type="text"
                                                                        value={(colBlock as HeaderBlock).text}
                                                                        onChange={(e) => updateColumnBlock(page.id, block.id, column.id, colBlock.id, { text: e.target.value })}
                                                                        placeholder="Header"
                                                                        className="w-full bg-marvel-dark border border-marvel-border rounded px-1 py-0.5 text-[10px] text-white"
                                                                    />
                                                                )}
                                                                {colBlock.type === 'ability' && (
                                                                    <div className="space-y-0.5">
                                                                        <div className="flex gap-1 items-start">
                                                                            <IconUpload 
                                                                                icon={(colBlock as AbilityBlock).ability.icon} 
                                                                                onUpload={(url) => updateColumnBlock(page.id, block.id, column.id, colBlock.id, { ability: { ...(colBlock as AbilityBlock).ability, icon: url } })} 
                                                                                size="sm" 
                                                                            />
                                                                            <input
                                                                                type="text"
                                                                                value={(colBlock as AbilityBlock).ability.name}
                                                                                onChange={(e) => updateColumnBlock(page.id, block.id, column.id, colBlock.id, { ability: { ...(colBlock as AbilityBlock).ability, name: e.target.value } })}
                                                                                placeholder="Name"
                                                                                className="flex-1 bg-marvel-dark border border-marvel-border rounded px-1 py-0.5 text-[10px] text-white"
                                                                            />
                                                                        </div>
                                                                        <div className="flex items-center gap-1">
                                                                            <span className="text-[9px] text-gray-500">Size:</span>
                                                                            <input
                                                                                type="range"
                                                                                min="0.5"
                                                                                max="1.5"
                                                                                step="0.1"
                                                                                value={(colBlock as AbilityBlock).ability.iconScale || 1}
                                                                                onChange={(e) => updateColumnBlock(page.id, block.id, column.id, colBlock.id, { ability: { ...(colBlock as AbilityBlock).ability, iconScale: parseFloat(e.target.value) } })}
                                                                                className="flex-1 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-marvel-yellow"
                                                                            />
                                                                            <span className="text-[9px] text-marvel-yellow w-6">{(colBlock as AbilityBlock).ability.iconScale || 1}</span>
                                                                            <label className="flex items-center gap-1 ml-1" title="Icon breaks out of container">
                                                                                <input
                                                                                    type="checkbox"
                                                                                    checked={(colBlock as AbilityBlock).ability.iconBreakout || false}
                                                                                    onChange={(e) => updateColumnBlock(page.id, block.id, column.id, colBlock.id, { ability: { ...(colBlock as AbilityBlock).ability, iconBreakout: e.target.checked } })}
                                                                                    className="w-2 h-2"
                                                                                />
                                                                                <span className="text-[8px] text-gray-500">Breakout</span>
                                                                            </label>
                                                                        </div>
                                                                        <IconPositionControls icon={(colBlock as AbilityBlock).ability.icon} offset={(colBlock as AbilityBlock).ability.iconOffset} onChange={(iconOffset) => updateColumnBlock(page.id, block.id, column.id, colBlock.id, { ability: { ...(colBlock as AbilityBlock).ability, iconOffset } })} />
                                                                        <textarea
                                                                            value={(colBlock as AbilityBlock).ability.description}
                                                                            onChange={(e) => updateColumnBlock(page.id, block.id, column.id, colBlock.id, { ability: { ...(colBlock as AbilityBlock).ability, description: e.target.value } })}
                                                                            placeholder="Description"
                                                                            className="w-full bg-marvel-dark border border-marvel-border rounded px-1 py-0.5 text-[10px] text-white resize-none"
                                                                            rows={2}
                                                                        />
                                                                    </div>
                                                                )}
                                                                {colBlock.type === 'attack' && (
                                                                    <div className="space-y-0.5">
                                                                        <div className="flex gap-1 items-start">
                                                                            <IconUpload 
                                                                                icon={(colBlock as AttackBlock).attack.icon} 
                                                                                onUpload={(url) => updateColumnBlock(page.id, block.id, column.id, colBlock.id, { attack: { ...(colBlock as AttackBlock).attack, icon: url } })} 
                                                                                size="sm" 
                                                                            />
                                                                            <input
                                                                                type="text"
                                                                                value={(colBlock as AttackBlock).attack.name}
                                                                                onChange={(e) => updateColumnBlock(page.id, block.id, column.id, colBlock.id, { attack: { ...(colBlock as AttackBlock).attack, name: e.target.value } })}
                                                                                placeholder="Name"
                                                                                className="flex-1 bg-marvel-dark border border-marvel-border rounded px-1 py-0.5 text-[10px] text-white"
                                                                            />
                                                                        </div>
                                                                        <div className="flex items-center gap-1">
                                                                            <span className="text-[9px] text-gray-500">Size:</span>
                                                                            <input
                                                                                type="range"
                                                                                min="0.5"
                                                                                max="1.5"
                                                                                step="0.1"
                                                                                value={(colBlock as AttackBlock).attack.iconScale || 1}
                                                                                onChange={(e) => updateColumnBlock(page.id, block.id, column.id, colBlock.id, { attack: { ...(colBlock as AttackBlock).attack, iconScale: parseFloat(e.target.value) } })}
                                                                                className="flex-1 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-marvel-yellow"
                                                                            />
                                                                            <span className="text-[9px] text-marvel-yellow w-6">{(colBlock as AttackBlock).attack.iconScale || 1}</span>
                                                                            <label className="flex items-center gap-1 ml-1" title="Icon breaks out of container">
                                                                                <input
                                                                                    type="checkbox"
                                                                                    checked={(colBlock as AttackBlock).attack.iconBreakout || false}
                                                                                    onChange={(e) => updateColumnBlock(page.id, block.id, column.id, colBlock.id, { attack: { ...(colBlock as AttackBlock).attack, iconBreakout: e.target.checked } })}
                                                                                    className="w-2 h-2"
                                                                                />
                                                                                <span className="text-[8px] text-gray-500">Breakout</span>
                                                                            </label>
                                                                        </div>
                                                                        <IconPositionControls icon={(colBlock as AttackBlock).attack.icon} offset={(colBlock as AttackBlock).attack.iconOffset} onChange={(iconOffset) => updateColumnBlock(page.id, block.id, column.id, colBlock.id, { attack: { ...(colBlock as AttackBlock).attack, iconOffset } })} />
                                                                        <textarea
                                                                            value={(colBlock as AttackBlock).attack.description}
                                                                            onChange={(e) => updateColumnBlock(page.id, block.id, column.id, colBlock.id, { attack: { ...(colBlock as AttackBlock).attack, description: e.target.value } })}
                                                                            placeholder="Description"
                                                                            className="w-full bg-marvel-dark border border-marvel-border rounded px-1 py-0.5 text-[10px] text-white resize-none"
                                                                            rows={2}
                                                                        />
                                                                    </div>
                                                                )}
                                                                {colBlock.type === 'text' && (
                                                                    <textarea
                                                                        value={(colBlock as TextBlock).content}
                                                                        onChange={(e) => updateColumnBlock(page.id, block.id, column.id, colBlock.id, { content: e.target.value })}
                                                                        placeholder="Text"
                                                                        className="w-full bg-marvel-dark border border-marvel-border rounded px-1 py-0.5 text-[10px] text-white resize-none"
                                                                        rows={2}
                                                                    />
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                    );
                })}
            </CollapsibleSection>
            </>
            )}

            {/* Crop Editor Modal */}
            {showCropEditor && heroData.portraitImage && (
                <ImageCropEditor
                    imageUrl={heroData.portraitImage}
                    initialCrop={heroData.portraitSettings?.crop || getDefaultCropBounds()}
                    onApply={handleCropApply}
                    onCancel={() => setShowCropEditor(false)}
                />
            )}

            {/* Character Image Crop Editor Modal (for team-ups) */}
            {characterCropEditorId && (() => {
                const teamUp = getTeamUpForCrop();
                if (!teamUp) return null;
                
                // Determine which image and initial crop to use
                const imageUrl = teamUp.characterImageUseCustom && teamUp.characterImage
                    ? teamUp.characterImage
                    : heroData.portraitImage;
                    
                const initialCrop = teamUp.characterImageUseCustom && teamUp.characterImage
                    ? (teamUp.characterImageCrop || getDefaultCropBounds())
                    : (teamUp.characterImageCrop || heroData.portraitSettings?.crop || getDefaultCropBounds());
                
                if (!imageUrl) return null;
                
                return (
                    <ImageCropEditor
                        imageUrl={imageUrl}
                        initialCrop={initialCrop}
                        onApply={(crop) => updateCharacterImageCrop(teamUp.id, crop)}
                        onCancel={() => setCharacterCropEditorId(null)}
                    />
                );
            })()}

            {/* Logo Crop Editor Modal */}
            {showLogoCropEditor && heroData.heroLogo && (
                <ImageCropEditor
                    imageUrl={heroData.heroLogo}
                    initialCrop={heroData.heroLogoSettings?.crop || getDefaultCropBounds()}
                    onApply={(crop) => {
                        updateField('heroLogoSettings', {
                            ...heroData.heroLogoSettings,
                            offsetX: heroData.heroLogoSettings?.offsetX || 0,
                            offsetY: heroData.heroLogoSettings?.offsetY || 0,
                            scale: heroData.heroLogoSettings?.scale || 1,
                            crop,
                        });
                        setShowLogoCropEditor(false);
                    }}
                    onCancel={() => setShowLogoCropEditor(false)}
                />
            )}

            {/* Page 1 Icon Crop Editor Modal */}
            {showMainPageIconCrop && heroData.mainPageIcon && (
                <ImageCropEditor
                    imageUrl={heroData.mainPageIcon}
                    initialCrop={heroData.mainPageIconCrop || getDefaultCropBounds()}
                    onApply={(crop) => {
                        onChange({ ...heroData, mainPageIconCrop: crop });
                        setShowMainPageIconCrop(false);
                    }}
                    onCancel={() => setShowMainPageIconCrop(false)}
                />
            )}

            {/* Template Load Confirmation Modal */}
            {pendingTemplate && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
                    <div className="bg-marvel-metal border border-marvel-border rounded-lg p-6 max-w-lg w-full mx-4 shadow-2xl">
                        <h3 className="text-xl font-bold text-marvel-yellow mb-4">Load Template?</h3>
                        
                        {/* Thumbnail Preview (if available) */}
                        {pendingTemplate.thumbnail && (
                            <div className="mb-4 rounded-lg overflow-hidden border border-marvel-border bg-marvel-dark">
                                <img 
                                    src={pendingTemplate.thumbnail} 
                                    alt={`Preview of ${pendingTemplate.name}`}
                                    className="w-full h-auto"
                                />
                            </div>
                        )}
                        
                        {/* Template Info */}
                        <div className="bg-marvel-dark rounded-lg p-4 mb-4">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-12 h-12 rounded-full bg-marvel-border flex items-center justify-center text-2xl font-bold text-marvel-yellow">
                                    {pendingTemplate.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-bold text-white text-lg">{pendingTemplate.name}</p>
                                    <p className="text-sm text-gray-400">{pendingTemplate.role}</p>
                                </div>
                            </div>
                            <div className="flex gap-4 text-sm text-gray-300">
                                <span>{pendingTemplate.attacksCount} Attack{pendingTemplate.attacksCount !== 1 ? 's' : ''}</span>
                                <span>{pendingTemplate.abilitiesCount} Abilit{pendingTemplate.abilitiesCount !== 1 ? 'ies' : 'y'}</span>
                            </div>
                        </div>
                        
                        {/* Warning */}
                        <p className="text-sm text-gray-300 mb-6">
                            This will <span className="text-yellow-400 font-semibold">replace your current work</span>. Make sure to download your current template first if you want to keep it.
                        </p>
                        
                        {/* Actions */}
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={cancelLoadTemplate}
                                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmLoadTemplate}
                                className="px-4 py-2 bg-green-600 hover:bg-green-500 rounded text-sm font-semibold transition-colors"
                            >
                                Load Template
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* No Preview Warning Modal */}
            {showNoPreviewWarning && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
                    <div className="bg-marvel-metal border border-marvel-border rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl">
                        <div className="flex items-start gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
                                <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white mb-1">Preview Hidden</h3>
                                <p className="text-sm text-gray-300">
                                    The template will be saved without a thumbnail preview image.
                                </p>
                            </div>
                        </div>
                        
                        <p className="text-sm text-gray-400 mb-6">
                            Show the preview panel first to include a thumbnail, or continue without one.
                        </p>
                        
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setShowNoPreviewWarning(false)}
                                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => executeDownload(false)}
                                className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 rounded text-sm font-semibold transition-colors"
                            >
                                Continue Without Thumbnail
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Toast */}
            {showSuccessToast && (
                <div className="fixed bottom-6 right-6 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-pulse">
                    <div className="flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="font-semibold">Template loaded successfully!</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FormEditor;
