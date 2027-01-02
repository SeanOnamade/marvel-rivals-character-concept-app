// Types for Marvel Rivals Hero Builder
export type Role = 'Strategist' | 'Duelist' | 'Vanguard';
export type ControlScheme = 'PC' | 'Console';

// Template file format for saving/loading hero configurations
export interface HeroTemplate {
    version: number;           // Schema version for future migrations
    name: string;              // Hero name from the template
    exportedAt: string;        // ISO date string
    heroData: HeroData;        // Full hero configuration
    displaySettings: Partial<DisplaySettings>;  // Display preferences
    thumbnail?: string;        // Optional base64 preview image
}

// Icon image position in pixels, relative to the center of its frame
export interface IconOffset {
    x: number; // Negative = left, positive = right
    y: number; // Negative = up, positive = down
}

export interface Ability {
    id: string;
    name: string;
    description: string;
    hotkey: string;
    hotkeyConsole?: string; // Console button equivalent
    icon?: string;
    iconScale?: number; // Icon scale (0.2 to 4, default 1)
    iconBreakout?: boolean; // If true, icon breaks out of container (higher z-index, no clipping)
    iconOffset?: IconOffset; // Moves the icon image inside its frame
    iconFlip?: boolean; // Mirror the icon left to right
    iconCrop?: CropBounds;
    isPassive?: boolean; // Passives appear at bottom of abilities column
    isUltimate?: boolean; // Style as ultimate ability (yellow glow) within blocks
}

export interface Attack {
    id: string;
    name: string;
    description: string;
    hotkey: string;
    hotkeyConsole?: string;
    icon?: string;
    iconScale?: number; // Icon scale (0.2 to 4, default 1)
    iconBreakout?: boolean; // If true, icon breaks out of container (higher z-index, no clipping)
    iconOffset?: IconOffset; // Moves the icon image inside its frame
    iconFlip?: boolean; // Mirror the icon left to right
    iconCrop?: CropBounds;
}

export interface TeamUpAbility {
    id: string;
    name: string;
    description: string;
    hotkey: string; // Team-ups have hotkeys like Z, C, etc.
    hotkeyConsole?: string;
    icon?: string;
    iconScale?: number; // Icon scale (0.2 to 4, default 1)
    iconBreakout?: boolean; // If true, icon breaks out of container (higher z-index, no clipping)
    iconOffset?: IconOffset; // Moves the icon image inside its frame
    iconFlip?: boolean; // Mirror the icon left to right
    iconCrop?: CropBounds;
    isPassive?: boolean; // Team-ups can be passive too
    isAnchor?: boolean; // true = hero is anchor, false = hero is secondary (default: true)
    anchorIcon?: string; // Icon for the anchor hero (if current hero is not anchor)
    anchorIconCrop?: CropBounds;
    partnerIcons?: string[]; // Icons for team-up partners (other heroes in the team-up)
    partnerIconCrops?: (CropBounds | null)[]; // In the same order as partnerIcons
    // Character image settings (when hero is anchor)
    characterImageUseCustom?: boolean; // true = use custom image, false/undefined = use hero portrait (cropped)
    characterImage?: string; // Custom character image (only used if characterImageUseCustom is true)
    characterImageCrop?: CropBounds; // Crop for the character image (defaults to hero's crop when using hero image)
}

// A content page (like "Healing Hearts", "Breaking Spades" for Gambit)
export interface ContentPage {
    id: string;
    title: string;
    icon?: string;
    iconCrop?: CropBounds;
    heroName?: string; // Override hero name for this page (for form-switching heroes like Cloak & Dagger)
    portraitImage?: string; // Override portrait image for this page (for form-switching heroes)
    portraitSettings?: HeroImageSettings; // Override portrait settings for this page
    abilities: Ability[];  // KEEP for backward compatibility
    blocks?: PageBlock[];  // NEW: Optional block-based content
    layout?: 'single' | 'two-column'; // NEW: Page layout option
    contentOffsetY?: number; // Per-page vertical offset (-100 to 100, default 0)
    abilitySpacing?: number; // Per-page ability spacing (0-24, uses global if not set)
    ultimate?: Ability; // Optional ultimate ability for this page
}

// ============================================
// Page Block Types (for flexible page builder)
// ============================================

export type PageBlockType = 'header' | 'ability' | 'attack' | 'teamup' | 'text' | 'columns' | 'divider';

export interface PageBlockBase {
    id: string;
    type: PageBlockType;
}

// Section header block (renders "ATTACKS" or "ABILITIES" style header with line)
export interface HeaderBlock extends PageBlockBase {
    type: 'header';
    text: string;
    variant: 'attacks' | 'abilities' | 'teamup' | 'custom';
}

// Ability block with diamond icon
export interface AbilityBlock extends PageBlockBase {
    type: 'ability';
    ability: Ability;
}

// Attack block with rectangle icon
export interface AttackBlock extends PageBlockBase {
    type: 'attack';
    attack: Attack;
}

// Team-up ability block
export interface TeamUpBlock extends PageBlockBase {
    type: 'teamup';
    teamUp: TeamUpAbility;
}

// Rich text block
export interface TextBlock extends PageBlockBase {
    type: 'text';
    content: string; // Supports [green], [blue], [orange] color tags
    size: number | keyof typeof NAMED_TEXT_SIZES; // In pixels. Older templates have a named size
    backgroundOpacity?: number; // Darkness of the box behind the text (10-100). No box if unset
}

const NAMED_TEXT_SIZES = { sm: 12, md: 14, lg: 16, xl: 20 };

/** The size of a text block in pixels */
export const getTextSize = (size: TextBlock['size']): number =>
    typeof size === 'number' ? size : NAMED_TEXT_SIZES[size] ?? NAMED_TEXT_SIZES.md;

// Column data for columns block
export interface ColumnData {
    id: string;
    title?: string;
    icon?: string;
    iconScale?: number;
    iconBreakout?: boolean; // If true, icon breaks out of container (higher z-index, no clipping)
    iconOffset?: IconOffset; // Moves the icon image inside its frame
    iconFlip?: boolean; // Mirror the icon left to right
    iconCrop?: CropBounds;
    blocks: PageBlock[];
}

// Two-column layout block (for side-by-side content like Gambit's modes)
export interface ColumnsBlock extends PageBlockBase {
    type: 'columns';
    columns: ColumnData[];
}

// Horizontal divider
export interface DividerBlock extends PageBlockBase {
    type: 'divider';
}

// Union type for all page blocks
export type PageBlock = 
    | HeaderBlock 
    | AbilityBlock 
    | AttackBlock 
    | TeamUpBlock 
    | TextBlock 
    | ColumnsBlock 
    | DividerBlock;

// Fold/edge settings for the banner
export interface FoldSettings {
    startY: number; // Where the fold starts vertically (0-100, default 70)
    endX: number; // How far right the fold extends (0-100, default 75)
    thickness: number; // Fold thickness in % (1-20, default 5)
    brightness: number; // Brightness multiplier (1.0-1.5, default 1.3)
}

// Image banner position settings
export interface ImageBannerSettings {
    foldOffsetX: number; // Horizontal offset for fold (-50 to 50, default 0)
    foldOffsetY: number; // Vertical offset for fold (-50 to 50, default 0)
    bannerOffsetX: number; // Horizontal offset for banner (-50 to 50, default 0)
    foldRotation: number; // Rotation in degrees (-5 to 5, default 0.5)
}

// Role badge size and position
export interface RoleBadgeSettings {
    scale: number; // Scale (0.5 to 3, default 1)
    offsetX: number; // Horizontal offset (-50 to 50, default 0)
    offsetY: number; // Vertical offset, positive is up (-50 to 50, default 0)
}

export const getDefaultRoleBadgeSettings = (): RoleBadgeSettings => ({
    scale: 1,
    offsetX: 0,
    offsetY: 0,
});

// Display settings
export interface DisplaySettings {
    showRoleBadge: boolean; // Show role badge on portrait (default: false)
    roleBadgeSettings?: RoleBadgeSettings; // Role badge size and position
    controlScheme: ControlScheme; // PC or Console controls
    currentPage: number; // Current page index (0 = main page)
    showBackground: boolean; // Show background image instead of black
    customBackground?: string; // Custom background image (data URL)
    backgroundCrop?: CropBounds;
    flipBackgroundHorizontally?: boolean; // Flip background image horizontally (default: false)
    foldSettings: FoldSettings; // Banner fold/edge settings
    useImageBanner: boolean; // Use image-based banner (true) or CSS-based (false)
    imageBannerSettings: ImageBannerSettings; // Position settings for image-based banner
    showUltimateLightning: boolean; // Show lightning overlay on ultimate icon (default: false)
    contentOffsetY: number; // Vertical offset for content sections (-100 to 100, default 0)
    abilitySpacing: number; // Spacing between abilities in pixels (0-24, default 16)
}

export const DEFAULT_BACKGROUND = '/backgrounds/q80thme87oag1.jpg';

// Crop bounds as percentages
export interface CropBounds {
    top: number;    // 0-100 percentage from top
    left: number;   // 0-100 percentage from left
    right: number;  // 0-100 percentage from right
    bottom: number; // 0-100 percentage from bottom
}

export const isCropped = (crop?: CropBounds | null): crop is CropBounds =>
    Boolean(crop && (crop.top > 0 || crop.left > 0 || crop.right > 0 || crop.bottom > 0));

// Hero image positioning
export interface HeroImageSettings {
    scale: number; // 0.5 to 3.0, default 1.0
    offsetX: number; // -100 to 100, percentage offset
    offsetY: number; // -100 to 100, percentage offset
    fadeAmount: number; // 0 to 100, how much fade on edges (default 50)
    rightFade?: number; // 0 to 100, fade towards the attacks column (default 0)
    cutAtBanner?: boolean; // Cut the portrait off along the banner's slanted right edge
    flip?: boolean; // Mirror the image left to right
    // Visual crop bounds
    crop?: CropBounds;
}

// Hero info (name/difficulty) positioning
export interface HeroInfoSettings {
    offsetX: number; // horizontal offset
    offsetY: number; // vertical offset from bottom
}

// Hero logo position settings
export interface HeroLogoSettings {
    offsetX: number; // Horizontal offset (-50 to 50, default 0)
    offsetY: number; // Vertical offset (-50 to 50, default 0)
    scale: number; // Scale (0.3 to 3, default 1)
    crop?: CropBounds; // Optional crop bounds for the logo
    solidColor?: 'black' | 'white'; // Draw the logo as a solid shape in this color
}

export const getDefaultHeroLogoSettings = (): HeroLogoSettings => ({
    offsetX: 0,
    offsetY: 0,
    scale: 1,
});

export interface HeroData {
    name: string;
    role: Role;
    difficulty: number; // 1-5
    portraitImage?: string;
    heroLogo?: string; // Hero logo image (appears in top-left of banner)
    heroLogoSettings?: HeroLogoSettings; // Logo position controls
    portraitSettings: HeroImageSettings; // Position and size controls
    heroInfoSettings: HeroInfoSettings; // Name/difficulty position controls
    bannerColor: string; // Base color for the gradient banner
    mainPageIcon?: string; // Icon for page 1 in page indicator
    mainPageIconCrop?: CropBounds; // Crop for main page icon
    attacks: Attack[]; // 1+ attacks
    teamUpAbilities: TeamUpAbility[]; // 0+ team-ups (separate from passives)
    abilities: Ability[]; // 1+ abilities with custom hotkeys
    passives: Ability[]; // 0+ passives (appear at bottom of abilities column)
    ultimate: Ability; // Appears at TOP of abilities column
    additionalPages: ContentPage[]; // Additional pages (like Gambit's card forms)
}

// The flip belongs to the image, so a page with its own portrait doesn't take on the main portrait's flip
export const isPortraitFlipped = (heroData: HeroData, page?: ContentPage | null): boolean =>
    Boolean((page?.portraitImage ? page.portraitSettings : heroData.portraitSettings)?.flip);

// Helper to generate unique IDs
export const generateId = (): string => {
    return Math.random().toString(36).substring(2, 9);
};

// Console button options for dropdown selection
export const CONSOLE_BUTTON_OPTIONS = [
    // Face buttons
    { value: 'Triangle', label: 'Triangle (△)' },
    { value: 'Square', label: 'Square (□)' },
    { value: 'Circle', label: 'Circle (○)' },
    { value: 'X', label: 'X (✕)' },
    // Shoulder buttons
    { value: 'L1', label: 'L1' },
    { value: 'R1', label: 'R1' },
    { value: 'L2', label: 'L2' },
    { value: 'R2', label: 'R2' },
    // Stick clicks
    { value: 'L3', label: 'L3' },
    { value: 'R3', label: 'R3' },
    { value: 'L3+R3', label: 'L3 + R3' },
    // Combos
    { value: 'L1+R1', label: 'L1 + R1' },
    { value: 'L2+R2', label: 'L2 + R2' },
    // D-Pad
    { value: 'D-Pad', label: 'D-Pad' },
    { value: 'D-Pad Up', label: 'D-Pad Up' },
    { value: 'D-Pad Down', label: 'D-Pad Down' },
    { value: 'D-Pad Left', label: 'D-Pad Left' },
    { value: 'D-Pad Right', label: 'D-Pad Right' },
];

// Attack-specific console options (includes triggers)
export const CONSOLE_ATTACK_OPTIONS = [
    { value: 'R2', label: 'R2 (Primary Fire)' },
    { value: 'L2', label: 'L2 (Secondary Fire/Aim)' },
    ...CONSOLE_BUTTON_OPTIONS.filter(o => o.value !== 'R2' && o.value !== 'L2'),
];

// Map PC hotkeys to console equivalents
export const PC_TO_CONSOLE_MAP: Record<string, string> = {
    'LSHIFT': 'L1',
    'F': 'Triangle',
    'Q': 'L3+R3',
    'E': 'R1',
    'R': 'Square',
    'C': 'Circle',
    'V': 'X',
    'SPACE': 'X',
    'LMB': 'R2',
    'RMB': 'L2',
};

// Get console equivalent for a PC hotkey
export const getConsoleEquivalent = (pcHotkey: string): string => {
    const upper = pcHotkey.toUpperCase();
    return PC_TO_CONSOLE_MAP[upper] || pcHotkey;
};

// Team-ups always use D-Pad on console
export const CONSOLE_TEAMUP_DEFAULT = 'D-Pad';

export const createDefaultAttack = (): Attack => ({
    id: generateId(),
    name: 'ATTACK NAME',
    description: 'Attack description goes here.',
    hotkey: 'LMB',
    hotkeyConsole: 'R2',
});

export const createDefaultAbility = (hotkey: string = 'LSHIFT'): Ability => ({
    id: generateId(),
    name: 'ABILITY NAME',
    description: 'Ability description goes here.',
    hotkey,
    hotkeyConsole: getConsoleEquivalent(hotkey),
    isPassive: false,
});

export const createDefaultPassive = (): Ability => ({
    id: generateId(),
    name: 'PASSIVE NAME',
    description: 'Passive ability description.',
    hotkey: 'PASSIVE',
    isPassive: true,
});

export const createDefaultTeamUp = (): TeamUpAbility => ({
    id: generateId(),
    name: 'TEAM-UP NAME',
    description: 'Team-up ability description.',
    hotkey: 'Z',
    hotkeyConsole: CONSOLE_TEAMUP_DEFAULT, // Team-ups always D-Pad on console
    isAnchor: true, // Hero is anchor by default
});

// ============================================
// Block creation helpers (for page builder)
// ============================================

export const createDefaultHeaderBlock = (text: string = 'SECTION', variant: HeaderBlock['variant'] = 'custom'): HeaderBlock => ({
    id: generateId(),
    type: 'header',
    text,
    variant,
});

export const createDefaultAbilityBlock = (): AbilityBlock => ({
    id: generateId(),
    type: 'ability',
    ability: createDefaultAbility(),
});

export const createDefaultAttackBlock = (): AttackBlock => ({
    id: generateId(),
    type: 'attack',
    attack: createDefaultAttack(),
});

export const createDefaultTeamUpBlock = (): TeamUpBlock => ({
    id: generateId(),
    type: 'teamup',
    teamUp: createDefaultTeamUp(),
});

export const createDefaultTextBlock = (): TextBlock => ({
    id: generateId(),
    type: 'text',
    content: 'Text content goes here.',
    size: 14,
});

export const createDefaultColumnData = (): ColumnData => ({
    id: generateId(),
    title: 'Column Title',
    blocks: [],
});

export const createDefaultColumnsBlock = (): ColumnsBlock => ({
    id: generateId(),
    type: 'columns',
    columns: [createDefaultColumnData(), createDefaultColumnData()],
});

export const createDefaultDividerBlock = (): DividerBlock => ({
    id: generateId(),
    type: 'divider',
});

export const getDefaultFoldSettings = (): FoldSettings => ({
    startY: 31,
    endX: 72,
    thickness: 10,
    brightness: 1.3,
});

export const getDefaultImageBannerSettings = (): ImageBannerSettings => ({
    foldOffsetX: 8,
    foldOffsetY: -15,
    bannerOffsetX: -5,
    foldRotation: 0.5,
});

export const getDefaultDisplaySettings = (): DisplaySettings => ({
    showRoleBadge: false,
    controlScheme: 'PC',
    currentPage: 0,
    showBackground: true, // Background on by default for better aesthetics
    customBackground: undefined,
    foldSettings: getDefaultFoldSettings(),
    useImageBanner: true, // Default to image-based banner
    imageBannerSettings: getDefaultImageBannerSettings(),
    showUltimateLightning: false, // Lightning off by default
    contentOffsetY: 0, // Content sections vertical offset
    abilitySpacing: 16, // Default spacing between abilities
});

export const createDefaultContentPage = (): ContentPage => ({
    id: generateId(),
    title: 'PAGE TITLE',
    abilities: [createDefaultAbility()],
});

export const getDefaultCropBounds = (): CropBounds => ({
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
});

export const getDefaultPortraitSettings = (): HeroImageSettings => ({
    scale: 1.0,
    offsetX: 0,
    offsetY: 0,
    fadeAmount: 50,
    crop: getDefaultCropBounds(),
});

export const getDefaultHeroInfoSettings = (): HeroInfoSettings => ({
    offsetX: 0,
    offsetY: 0,
});

export const getDefaultHeroData = (): HeroData => ({
    name: 'HERO NAME',
    role: 'Vanguard',
    difficulty: 1,
    bannerColor: '#dc2626', // Default red
    portraitSettings: getDefaultPortraitSettings(),
    heroInfoSettings: getDefaultHeroInfoSettings(),
    attacks: [
        {
            id: generateId(),
            name: 'ATTACK NAME',
            description: 'Attack description goes here.',
            hotkey: 'LMB',
            hotkeyConsole: 'R2',
        },
    ],
    teamUpAbilities: [
        {
            id: generateId(),
            name: 'TEAM-UP NAME',
            description: 'Team-up ability description goes here.',
            hotkey: 'Z',
            hotkeyConsole: 'D-Pad',
        },
    ],
    abilities: [
        {
            id: generateId(),
            name: 'ABILITY 1',
            description: 'First ability description.',
            hotkey: 'LSHIFT',
            hotkeyConsole: 'L1',
        },
        {
            id: generateId(),
            name: 'ABILITY 2',
            description: 'Second ability description.',
            hotkey: 'E',
            hotkeyConsole: 'R1',
        },
        {
            id: generateId(),
            name: 'ABILITY 3',
            description: 'Third ability description.',
            hotkey: 'F',
            hotkeyConsole: 'Triangle',
        },
    ],
    passives: [
        {
            id: generateId(),
            name: 'PASSIVE NAME',
            description: 'Passive ability description.',
            hotkey: 'PASSIVE',
            isPassive: true,
        },
    ],
    ultimate: {
        id: generateId(),
        name: 'ULTIMATE ABILITY',
        description: 'Ultimate ability description.',
        hotkey: 'Q',
        hotkeyConsole: 'L3+R3',
    },
    additionalPages: [],
});

// Preset templates
export interface HeroPreset {
    name: string;
    data: HeroData;
}

export const getDoctorStrangePreset = (): HeroData => ({
    name: 'DOCTOR STRANGE',
    role: 'Vanguard',
    difficulty: 2,
    bannerColor: '#dc2626', // Red
    portraitImage: '/heroes/doctorstrange.png',
    heroLogo: '/logos/doctor-strange.png',
    heroLogoSettings: {
        offsetX: -60,
        offsetY: 54,
        scale: 1.3,
    },
    portraitSettings: {
        scale: 1.1,
        offsetX: -7,
        offsetY: 25,
        fadeAmount: 50,
        crop: {
            top: 0,
            left: 0,
            right: 0,
            bottom: 45,
        },
    },
    heroInfoSettings: {
        offsetX: 54,
        offsetY: 43,
    },
    attacks: [
        {
            id: generateId(),
            name: 'DAGGERS OF DENAK',
            description: 'Cast Daggers of Denak forward.',
            hotkey: 'LMB',
            hotkeyConsole: 'R2',
            icon: '/icons/doctor-strange/daggers-of-denak.png',
            iconScale: 0.9,
        },
    ],
    teamUpAbilities: [
        {
            id: generateId(),
            name: 'GAMMA MAELSTROM',
            description: 'Hulk charges Doctor Strange and Iron Man with gamma radiation. When Doctor Strange uses Maelstrom of Madness, he unleashes excess gamma energy. When Iron Man uses Armor Overdrive, he will initiate a gamma upgrade.',
            hotkey: 'E',
            hotkeyConsole: 'D-Pad',
            icon: '/icons/teamup-gammamaelstrom.png',
            isAnchor: false,
            anchorIcon: '/hero-icons/hulk_avatar.png',
            partnerIcons: ['/hero-icons/iron-man_avatar.png'],
            characterImageCrop: {
                top: 10.14,
                left: 51.62,
                right: 38.38,
                bottom: 77.07,
            },
        },
    ],
    abilities: [
        {
            id: generateId(),
            name: 'CLOAK OF LEVITATION',
            description: 'Ascend then enter a brief state of sustained flight.',
            hotkey: 'LSHIFT',
            hotkeyConsole: 'L1',
            icon: '/icons/doctor-strange/cloak-of-levitation.png',
            iconScale: 0.8,
        },
        {
            id: generateId(),
            name: 'MAELSTROM OF MADNESS',
            description: 'Release [orange]Dark Magic[/orange] to deal damage to nearby enemies.',
            hotkey: 'E',
            hotkeyConsole: 'R1',
            icon: '/icons/doctor-strange/maelstrom-of-madness.png',
            iconScale: 0.7,
        },
        {
            id: generateId(),
            name: 'PENTAGRAM OF FARALLAH',
            description: 'Open portals between two locations, enabling all units to travel through them.',
            hotkey: 'F',
            hotkeyConsole: 'Triangle',
            icon: '/icons/doctor-strange/pentagram-of-farallah.png',
            iconScale: 0.7,
        },
        {
            id: generateId(),
            name: 'SHIELD OF THE SERAPHIM',
            description: 'Create a protective barrier against damage.',
            hotkey: 'RMB',
            hotkeyConsole: 'L2',
            icon: '/icons/doctor-strange/shield-of-the-seraphim.png',
            iconScale: 0.9,
        },
    ],
    passives: [
        {
            id: generateId(),
            name: 'PRICE OF MAGIC',
            description: '[orange]Dark Magic[/orange] accumulates with every hit on an enemy. If [orange]Dark Magic[/orange] peaks for too long, Doctor Strange will be cursed with [blue]Anti-Heal[/blue].',
            hotkey: 'PASSIVE',
            isPassive: true,
            icon: '/icons/doctor-strange/price-of-magic.png',
            iconScale: 0.8,
        },
    ],
    ultimate: {
        id: generateId(),
        name: 'EYE OF AGAMOTTO',
        description: 'Separate nearby enemies\' [green]Souls[/green] from their bodies. Damage dealt to these [green]Souls[/green] is transferred to their physical bodies.',
        hotkey: 'Q',
        hotkeyConsole: 'L3+R3',
        icon: '/icons/doctor-strange/eye-of-agamotto.png',
        iconScale: 0.8,
    },
    additionalPages: [],
});

// Preset with optional display settings
export interface HeroPresetConfig {
    name: string;
    getData: () => HeroData;
    getDisplaySettings?: () => Partial<DisplaySettings>;
}

export const getSpotPreset = (): HeroData => ({
    name: 'THE SPOT',
    role: 'Strategist',
    difficulty: 5,
    bannerColor: '#8400ff', // Purple
    portraitImage: '/downloads/2cc0fccd-4b2f-451f-b4e2-751218d374e7-removebg-preview.png',
    heroLogo: '/logos/the-spot.png',
    heroLogoSettings: {
        offsetX: -93,
        offsetY: 67,
        scale: 1.5,
    },
    portraitSettings: {
        scale: 1.1,
        offsetX: -3,
        offsetY: 8,
        fadeAmount: 92,
        crop: {
            top: 0,
            left: 0,
            right: 0,
            bottom: 21,
        },
    },
    heroInfoSettings: {
        offsetX: 30,
        offsetY: 80,
    },
    attacks: [
        {
            id: generateId(),
            name: 'RIFT STRIKE',
            description: 'Launch a piercing spot that heals allies and damages enemies. Attacks restore [green]Warps[/green], and accrue [orange]Internal Instability[/orange]. Attacks on enemies grant the user lifesteal increasing with [orange]Instability[/orange].',
            hotkey: 'LMB',
            hotkeyConsole: 'R2',
            icon: '/downloads/4ae8899d-86f5-4e86-a8fa-337f78e61564.png',
            iconScale: 0.9,
        },
    ],
    teamUpAbilities: [
        {
            id: generateId(),
            name: 'SPOT ON',
            description: 'Spot grants Spider-Man a portion of his extradimensional power. Spider-Man can fire out a pair of [green]Warps[/green] that function as persistent, indestructible portals for him alone.',
            hotkey: 'PASSIVE',
            hotkeyConsole: 'D-Pad',
            isPassive: true,
            isAnchor: true,
            partnerIcons: ['/hero-icons/spider-man_avatar.png'],
            icon: '/downloads/23800b95-dad6-4c19-973b-a773e2a9dfb6-removebg-preview.png',
            iconScale: 1.2,
            characterImageCrop: {
                top: 8,
                left: 37,
                right: 34,
                bottom: 65,
            },
        },
    ],
    abilities: [
        {
            id: generateId(),
            name: 'SLIP VAULT',
            description: 'Consume a [green]Warp[/green] to launch in any direction through a portal. Become [blue]Intangible[/blue] upon cast.',
            hotkey: 'LSHIFT',
            hotkeyConsole: 'L1',
            icon: '/downloads/9533101f-cdc0-40b6-a31e-cbbd9bd85112.png',
            iconScale: 0.8,
        },
        {
            id: generateId(),
            name: 'INTANGIBLE PARRY',
            description: 'Consume two [green]Warps[/green] to select between Mass Intake or Vector Reversal. MI: Protect self or an ally with a portal, halving all incoming damage and accruing [orange]Instability[/orange]. VR: Deflect all incoming projectiles.',
            hotkey: 'E',
            hotkeyConsole: 'R1',
            icon: '/downloads/4a1c16ca-572b-4eb4-b44c-0908eed34fd2.png',
            iconScale: 0.8,
        },
        {
            id: generateId(),
            name: 'SPOTSTEP',
            description: 'Consume two [green]Warps[/green] to shoot a spot onto a surface or an ally. The spot heals allies within its radius, increasing with [orange]Instability[/orange]. At will, teleport to the spot, healing self and nearby allies.',
            hotkey: 'F',
            hotkeyConsole: 'Triangle',
            icon: '/downloads/content__1_-removebg-preview.png',
            iconScale: 1.2,
        },
        {
            id: generateId(),
            name: 'EVENT BREAK',
            description: 'Unleash all stored [orange]Instability[/orange] upon a selected target, healing allies and damaging enemies. Consume a [green]Warp[/green] right after to teleport towards the target, launching enemy targets upwards. Break with no target to vent [orange]Instability[/orange], unleashing energy in a small radius and restoring [green]Warps[/green].',
            hotkey: 'RMB',
            hotkeyConsole: 'L2',
            icon: '/downloads/d0702ff0-3dc3-41ad-a8f4-f2b97dd57ee6.png',
            iconScale: 0.9,
        },
    ],
    passives: [
        {
            id: generateId(),
            name: 'INTERNAL INSTABILITY',
            description: 'Internal Instability accumulates with blocking and attacking. If Instability peaks for too long, Spot receives [blue]Anti-Heal[/blue] for a short period, and the energy is released in a burst around him, launching him upwards.',
            hotkey: 'PASSIVE',
            isPassive: true,
            icon: '/downloads/b58bfe35-a1fb-4788-90ca-aeb452e1ecfa.png',
            iconScale: 0.8,
        },
    ],
    ultimate: {
        id: generateId(),
        name: 'GRAVITY WELL',
        description: 'Anchor and create a grounded disk that can be remotely piloted. Enemies above are [orange]grounded[/orange] and have mobility [blue]suppressed[/blue]. Enemy projectiles are absorbed while [green]healing energy[/green] radiates from Spot\'s anchor. Finally, absorbed energy is released in a concussive pulse, launching enemies upwards.',
        hotkey: 'Q',
        hotkeyConsole: 'L3+R3',
        icon: '/downloads/ChatGPT Image Feb 9, 2026, 04_17_47 AM.png',
        iconScale: 0.8,
    },
    additionalPages: [],
});

export const getCloakAndDaggerPreset = (): HeroData => ({
    name: 'DAGGER',
    role: 'Strategist',
    difficulty: 3,
    bannerColor: '#4d5993', // Blue theme from template
    portraitImage: '/downloads/cnd/Marvel-Rivals-Dagger-abilitiies--removebg-preview.png',
    heroLogo: '/logos/cloak-and-dagger.png',
    heroLogoSettings: {
        offsetX: -60,
        offsetY: 54,
        scale: 1.3,
    },
    mainPageIcon: '/downloads/dagger-face.png', // Page 1 icon (Dagger)
    portraitSettings: {
        scale: 0.9,
        offsetX: 0,
        offsetY: 12,
        fadeAmount: 12,
        crop: {
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
        },
    },
    heroInfoSettings: {
        offsetX: 57,
        offsetY: 21,
    },
    attacks: [
        {
            id: generateId(),
            name: 'LIGHTFORCE DAGGER',
            description: 'Unleash a bouncing [orange]Lightforce Dagger[/orange] to damage enemies and heal nearby allies.',
            hotkey: 'LMB',
            hotkeyConsole: 'R2',
            icon: '/downloads/cnd/latest (4).png',
            iconScale: 0.8,
        },
    ],
    teamUpAbilities: [
        {
            id: generateId(),
            name: 'FROM SHADOW TO LIGHT',
            description: 'Cloak & Dagger share light and dark energy with [orange]Hawkeye[/orange] and [blue]Psylocke[/blue]. When Hawkeye uses [orange]Crescent Slash[/orange], he also releases a blade wave that heals and [green]boosts healing[/green] for teammates, while inflicting damage and [orange]Vulnerability[/orange] on enemies. Psylocke can launch a Light Boomerang Dart that heals allies, harms enemies, and provides her with temporary healing upon return. She can also unleash a ring of Dark Darts that slow enemies while she briefly enters a [blue]Phased[/blue] state.',
            hotkey: 'PASSIVE',
            hotkeyConsole: 'D-Pad',
            isPassive: true,
            isAnchor: true,
            icon: '/downloads/cnd/fromstol.png',
            iconScale: 0.8,
            partnerIcons: ['/hero-icons/hawkeye_avatar.png', '/hero-icons/psylocke_avatar.png'],
        },
    ],
    abilities: [
        {
            id: generateId(),
            name: 'SHADOW\'S EMBRACE',
            description: 'Switch to Cloak.',
            hotkey: 'LSHIFT',
            hotkeyConsole: 'L1',
            icon: '/downloads/cnd/64 (7).png',
            iconScale: 0.8,
        },
        {
            id: generateId(),
            name: 'VEIL OF LIGHTFORCE',
            description: 'Deploy a Veil of Lightforce to heal allies upon touch and grant them a [green]Healing Boost[/green].',
            hotkey: 'E',
            hotkeyConsole: 'R1',
            icon: '/downloads/cnd/64 (8).png',
            iconScale: 0.8,
        },
        {
            id: generateId(),
            name: 'DAGGER STORM',
            description: 'Launch a volley of daggers, creating a [green]Healing-Over-Time[/green] field in the impact area.',
            hotkey: 'RMB',
            hotkeyConsole: 'L2',
            icon: '/downloads/cnd/64 (6).png',
            iconScale: 0.8,
        },
    ],
    passives: [],
    ultimate: {
        id: generateId(),
        name: 'ETERNAL BOND',
        description: 'Perform three rapid dashes, healing allies and damaging enemies along the path.',
        hotkey: 'Q',
        hotkeyConsole: 'L3+R3',
        icon: '/downloads/cnd/64 (5).png',
        iconScale: 0.7,
    },
    additionalPages: [
        {
            id: generateId(),
            title: 'CLOAK',
            heroName: 'CLOAK', // Override hero name for this page
            portraitImage: '/downloads/cnd/content-removebg-preview.png',
            portraitSettings: {
                scale: 0.9,
                offsetX: 0,
                offsetY: 8,
                fadeAmount: 12,
                crop: { top: 0, left: 0, right: 0, bottom: 0 },
            },
            icon: '/downloads/e513dafc-6ac9-44af-a5f6-031d1986-removebg-preview.png', // Page 2 icon (Cloak)
            abilities: [], // Empty for legacy compat
            contentOffsetY: -25,
            blocks: [
                {
                    id: generateId(),
                    type: 'columns',
                    columns: [
                        {
                            id: generateId(),
                            title: 'ATTACKS',
                            blocks: [
                                {
                                    id: generateId(),
                                    type: 'attack',
                                    attack: {
                                        id: generateId(),
                                        name: 'DARKFORCE CLOAK',
                                        description: 'Inflict continuous damage to an enemy.',
                                        hotkey: 'LMB',
                                        hotkeyConsole: 'R2',
                                        icon: '/downloads/cnd/darkforce.png',
                                        iconScale: 0.8,
                                    },
                                } as AttackBlock,
                                {
                                    id: generateId(),
                                    type: 'header',
                                    text: 'TEAM-UP ABILITIES',
                                    variant: 'teamup',
                                } as HeaderBlock,
                                {
                                    id: generateId(),
                                    type: 'teamup',
                                    teamUp: {
                                        id: generateId(),
                                        name: 'FROM SHADOW TO LIGHT',
                                        description: 'Cloak & Dagger share light and dark energy with [orange]Hawkeye[/orange] and [blue]Psylocke[/blue]. When Hawkeye uses [orange]Crescent Slash[/orange], he also releases a blade wave that heals and [green]boosts healing[/green] for teammates, while inflicting damage and [orange]Vulnerability[/orange] on enemies. Psylocke can launch a Light Boomerang Dart that heals allies, harms enemies, and provides her with temporary healing upon return. She can also unleash a ring of Dark Darts that slow enemies while she briefly enters a [blue]Phased[/blue] state.',
                                        hotkey: 'PASSIVE',
                                        hotkeyConsole: 'D-Pad',
                                        isPassive: true,
                                        isAnchor: true,
                                        icon: '/downloads/cnd/fromstol.png',
                                        iconScale: 0.8,
                                        partnerIcons: ['/hero-icons/hawkeye_avatar.png', '/hero-icons/psylocke_avatar.png'],
                                    },
                                } as TeamUpBlock,
                            ],
                        },
                        {
                            id: generateId(),
                            title: 'ABILITIES',
                            blocks: [
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'ETERNAL BOND',
                                        description: 'Perform three rapid dashes, healing allies and damaging enemies along the path.',
                                        hotkey: 'Q',
                                        hotkeyConsole: 'L3+R3',
                                        isUltimate: true, // Styled as ultimate within the abilities column
                                        icon: '/downloads/cnd/64 (5).png',
                                        iconScale: 0.8,
                                    },
                                } as AbilityBlock,
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'LIGHT\'S EMBRACE',
                                        description: 'Switch to Dagger.',
                                        hotkey: 'LSHIFT',
                                        hotkeyConsole: 'L1',
                                        icon: '/downloads/cnd/lightemb.png',
                                        iconScale: 0.8,
                                    },
                                } as AbilityBlock,
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'TERROR CAPE',
                                        description: 'Deploy a Veil of Darkforce to damage enemies upon touch, applying [blue]Blind[/blue] to narrow their sight and [orange]Vulnerability[/orange] to amplify damage received.',
                                        hotkey: 'E',
                                        hotkeyConsole: 'R1',
                                        icon: '/downloads/cnd/64 (10).png',
                                        iconScale: 0.8,
                                    },
                                } as AbilityBlock,
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'DARK TELEPORTATION',
                                        description: 'Enshroud nearby allies in the Darkforce Dimension and grant them [green]Phased[/green], making them untargetable and invisible to enemies and granting them a [green]Movement Boost[/green].',
                                        hotkey: 'RMB',
                                        hotkeyConsole: 'L2',
                                        icon: '/downloads/cnd/darktele.png',
                                        iconScale: 0.8,
                                    },
                                } as AbilityBlock,
                            ],
                        },
                    ],
                } as ColumnsBlock,
            ],
        },
    ],
});

export const getGambitPreset = (): HeroData => ({
    name: 'GAMBIT',
    role: 'Strategist',
    difficulty: 4,
    bannerColor: '#fe2aec', // Pink/Magenta
    portraitImage: '/heroes/gambit.png',
    heroLogo: '/heroes/gambit-logo.png',
    heroLogoSettings: {
        offsetX: -60,
        offsetY: 54,
        scale: 1.3,
    },
    mainPageIcon: '/hero-icons/gambit_avatar.png', // Page 1 icon
    portraitSettings: {
        scale: 1.2,
        offsetX: 0,
        offsetY: 21,
        fadeAmount: 50,
        crop: {
            top: 0,
            left: 0,
            right: 0,
            bottom: 48.79,
        },
    },
    heroInfoSettings: {
        offsetX: 44,
        offsetY: -1,
    },
    attacks: [
        {
            id: generateId(),
            name: 'KINETIC CARDS',
            description: 'Launch three kinetic-charged cards in an arc ahead. Each card detonates on impact, creating a single-target explosion that damages enemies and heals allies.',
            hotkey: 'LMB',
            hotkeyConsole: 'R2',
            icon: '/icons/gambit/kinetic-cards.png',
            iconScale: 0.9,
        },
    ],
    teamUpAbilities: [
        {
            id: generateId(),
            name: 'ACE OF ACES',
            description: 'Gambit shares kinetic energy with Magneto and Rogue. When Magneto activates this ability, [orange]Iron Volley[/orange] is replaced with [orange]Ace Greatsword[/orange], which detonates upon striking enemies. The explosion leaves residual kinetic energy within the target, inflicting secondary damage after a brief delay. When Rogue activates the ability, each of her attacks causes a kinetic explosion that damages nearby enemies and heals nearby allies.',
            hotkey: 'PASSIVE',
            hotkeyConsole: 'D-Pad',
            isPassive: true,
            isAnchor: true,
            icon: '/icons/gambit/ace-of-aces.png',
            characterImageCrop: { top: 4, left: 41, right: 41, bottom: 80 },
            partnerIcons: ['/hero-icons/magneto_avatar.png', '/hero-icons/rogue_avatar.png'],
        },
    ],
    abilities: [
        {
            id: generateId(),
            name: 'CAJUN CHARGE',
            description: 'Side-step forward with bo staff in hand, dashing a short distance.',
            hotkey: 'LSHIFT',
            hotkeyConsole: 'L1',
            icon: '/icons/gambit/cajun-charge.png',
            iconScale: 0.8,
        },
        {
            id: generateId(),
            name: 'HEALING HEARTS',
            description: 'Conjure a Heart card by consuming one stack of [orange]Sleight of Hand[/orange] to Heal and switch to the [green]Healing Hearts[/green] deck.',
            hotkey: 'E',
            hotkeyConsole: 'R1',
            icon: '/icons/gambit/healing-hearts.png',
            iconScale: 0.8,
        },
        {
            id: generateId(),
            name: 'BREAKING SPADES',
            description: 'Conjure a Spade card by consuming one stack of [orange]Sleight of Hand[/orange] to gain a [green]Damage Boost[/green] and switch to the [orange]Breaking Spades[/orange] deck.',
            hotkey: 'F',
            hotkeyConsole: 'Triangle',
            icon: '/icons/gambit/breaking-spades.png',
            iconScale: 0.8,
        },
        {
            id: generateId(),
            name: 'BAYOU BASH',
            description: 'Channel kinetic energy into the bo staff, then slam it into the ground after a sweeping strike, creating a shockwave that damages nearby enemies and heals allies. Follow up [orange]Cajun Charge[/orange] with [orange]Big Easy Impact[/orange] to sprint forward while striking with the bo staff, triggering three kinetic explosions along the path.',
            hotkey: 'RMB',
            hotkeyConsole: 'L2',
            icon: '/icons/gambit/bayou-bash.png',
            iconScale: 0.8,
        },
    ],
    passives: [], // Gambit has no passives displayed on main page
    ultimate: {
        id: generateId(),
        name: 'RAGIN\' ROYAL FLUSH',
        description: 'Lock onto an ally within sight and unleash multiple Aces that heal and [green]Purify[/green]. Both enter the [green]Kinetic Transfer[/green] state, granting increased [green]Movement Speed[/green] and [green]Jump Boost[/green], while enhancing attacks with additional single-target explosive damage and providing the ally with Ultimate Ability Charge Acceleration.',
        hotkey: 'Q',
        hotkeyConsole: 'L3+R3',
        icon: '/icons/gambit/ragin-royal-flush.png',
        iconScale: 0.8,
    },
    additionalPages: [
        {
            id: generateId(),
            title: 'DECK ABILITIES',
            icon: '/heroes/gambit-logo.png', // Hero logo for page 2
            abilities: [], // Empty for legacy compat
            contentOffsetY: -85,
            blocks: [
                {
                    id: generateId(),
                    type: 'columns',
                    columns: [
                        {
                            id: generateId(),
                            title: 'HEALING HEARTS',
                            icon: '/icons/gambit/healing-hearts.png',
                            iconScale: 0.8,
                            blocks: [
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'BRIDGE BOOST',
                                        description: 'While [green]Healing Hearts[/green] deck is active, trigger [orange]Flush Empowerment[/orange] to card spring and fire a full deck forward. Cards bounce between allies on impact, granting Health and a [green]Healing Boost[/green].',
                                        hotkey: 'E',
                                        hotkeyConsole: 'R1',
                                        icon: '/icons/gambit/bridge-boost.png',
                                        iconScale: 0.8,
                                    },
                                },
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'PURIFYING PICK-UP',
                                        description: 'While [green]Healing Hearts[/green] deck is active, trigger [orange]Raise Empowerment[/orange] to launch a cluster of cards in an arc ahead. Explosions heal nearby allies and [green]Purify[/green] them.',
                                        hotkey: 'F',
                                        hotkeyConsole: 'Triangle',
                                        icon: '/icons/gambit/purifying-pickup.png',
                                        iconScale: 0.8,
                                    },
                                },
                            ],
                        },
                        {
                            id: generateId(),
                            title: 'BREAKING SPADES',
                            icon: '/icons/gambit/breaking-spades.png',
                            iconScale: 0.8,
                            blocks: [
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'EXPLOSIVE TRICK',
                                        description: 'While [orange]Breaking Spades[/orange] deck is active, trigger [orange]Flush Empowerment[/orange] to fire a full set of cards forward. Cards explode on impact, dealing damage while inflicting [blue]Reduced Healing[/blue].',
                                        hotkey: 'E',
                                        hotkeyConsole: 'R1',
                                        icon: '/icons/gambit/explosive-trick.png',
                                        iconScale: 0.8,
                                    },
                                },
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'BIDDING BARRAGE',
                                        description: 'While [orange]Breaking Spades[/orange] deck is active, trigger [orange]Raise Empowerment[/orange] to scatter cards in an arc in all directions. Explosions damage enemies and [blue]Launch[/blue] them up.',
                                        hotkey: 'F',
                                        hotkeyConsole: 'Triangle',
                                        icon: '/icons/gambit/bidding-barrage.png',
                                        iconScale: 0.8,
                                    },
                                },
                            ],
                        },
                    ],
                } as ColumnsBlock,
            ],
        },
    ],
});

export const getElsaBloodstonePreset = (): HeroData => ({
    name: 'ELSA BLOODSTONE',
    role: 'Duelist',
    difficulty: 3,
    bannerColor: '#dc2626',
    portraitImage: '/downloads/elsa/elsa-portrait.png',
    heroLogo: '/downloads/elsa/logo.png',
    heroLogoSettings: {
        offsetX: -76,
        offsetY: 95,
        scale: 1.4,
        crop: {
            top: 12.06,
            left: 27.41,
            right: 24.85,
            bottom: 21.11,
        },
    },
    portraitSettings: {
        scale: 1,
        offsetX: -7,
        offsetY: 24,
        fadeAmount: 41,
        crop: {
            top: 0,
            left: 25.77,
            right: 31.8,
            bottom: 50.99,
        },
    },
    heroInfoSettings: {
        offsetX: 31,
        offsetY: -4,
    },
    attacks: [
        {
            id: generateId(),
            name: 'Breathing Gun',
            description: 'Fire your shotgun in bursts of two.',
            hotkey: 'LMB',
            hotkeyConsole: 'R2',
            icon: '/downloads/elsa/primary-sharpened.png',
            iconScale: 1.4,
        },
    ],
    teamUpAbilities: [
        {
            id: generateId(),
            name: "Mr. Pool's Interdimensional Toy Box",
            description: "Deadpool hands Jeff the Land Shark a plushie with attitude. Jeff can spit it ahead where it'll continuously [blue]Taunt [/blue]nearby enemies and [blue]Block Vision[/blue], while allies in range enjoy a plush-powered healing party! Elsa's Living Bullet is empowered, also [blue]Taunting[/blue] nearby enemies and [blue]Blocking Vision[/blue]. She can recall the round, [green]healing[/green] herself based on the damage dealt.",
            hotkey: 'RMB',
            hotkeyConsole: 'D-Pad',
            isAnchor: false,
            partnerIcons: ['/hero-icons/jeff-the-land-shark_avatar.png'],
            anchorIcon: '/hero-icons/deadpool_avatar.png',
            icon: '/downloads/elsa/teamup.png',
            characterImageCrop: {
                top: 8.22,
                left: 41.67,
                right: 42.21,
                bottom: 76.21,
            },
        },
    ],
    abilities: [
        {
            id: generateId(),
            name: 'Living Bullet',
            description: 'Fire a splintering shot that ricochets off surfaces towards nearby enemies.',
            hotkey: 'RMB',
            hotkeyConsole: 'L2',
            icon: '/downloads/elsa/rmb-sharpened.png',
            iconScale: 0.6,
            iconBreakout: true,
        },
        {
            id: generateId(),
            name: 'Monster Dash',
            description: 'Dash in any direction, gaining [green]Bonus Health[/green].',
            hotkey: 'LSHIFT',
            hotkeyConsole: 'L1',
            icon: '/downloads/elsa/lshift-sharpened.png',
            iconScale: 0.8,
            iconBreakout: true,
        },
        {
            id: generateId(),
            name: 'Gun Launch',
            description: 'Dash ahead, then launch yourself and a target with a special gunshot. Press again while airborne to launch again.',
            hotkey: 'E',
            hotkeyConsole: 'Triangle',
            icon: '/downloads/elsa/e-sharpened.png',
            iconScale: 0.7,
            iconBreakout: true,
        },
        {
            id: generateId(),
            name: 'Diablo Trap',
            description: 'Lay out a trap that snares an enemy, [orange]immobilizing[/orange] them. Once activated, press again to dash towards them.',
            hotkey: 'F',
            hotkeyConsole: 'L1',
            icon: '/downloads/elsa/f-sharpened.png',
        },
    ],
    passives: [
        {
            id: generateId(),
            name: 'Instinct',
            description: '[blue]Instinct[/blue] reduces ability cooldowns. [blue]Instinct [/blue]is built by getting eliminations.',
            hotkey: 'PASSIVE',
            isPassive: true,
            icon: '/downloads/elsa/logo.png',
            iconScale: 0.9,
        },
        {
            id: generateId(),
            name: 'Elephant Gun',
            description: 'After using a movement ability, load your elephant gun for an [blue]empowered[/blue], piercing attack.',
            hotkey: 'PASSIVE',
            isPassive: true,
            icon: '/downloads/elsa/elephantgun.png',
            iconScale: 0.8,
            iconBreakout: true,
        },
    ],
    ultimate: {
        id: generateId(),
        name: 'Dinnertime',
        description: 'Release the Glartrox, who charges at enemies straight ahead, [orange]immobilizing[/orange] them. Press again to recall him, finishing off with a devastating bite.',
        hotkey: 'Q',
        hotkeyConsole: 'L3+R3',
        icon: '/downloads/elsa/q-sharpened.png',
        iconScale: 1,
        iconBreakout: true,
    },
    additionalPages: [],
});

export const getTaskmasterPreset = (): HeroData => ({
    name: 'Taskmaster',
    role: 'Duelist',
    difficulty: 5,
    bannerColor: '#ffd780',
    portraitImage: '/heroes/taskmaster/portrait.png',
    heroLogo: '/heroes/taskmaster/logo.png',
    heroLogoSettings: {
        offsetX: -9,
        offsetY: 22,
        scale: 1,
    },
    portraitSettings: {
        scale: 0.9,
        offsetX: -1,
        offsetY: 14,
        fadeAmount: 53,
        crop: {
            top: 0,
            left: 0,
            right: 0,
            bottom: 40.47,
        },
        flip: true,
        rightFade: 0,
        cutAtBanner: true,
    },
    heroInfoSettings: {
        offsetX: 38,
        offsetY: -51,
    },
    attacks: [
        {
            id: generateId(),
            name: 'Offensive Technique',
            description: 'Light attack with the [orange]stance[/orange] chosen. Hold to charge a heavy attack with extended range. Heavy attacks share a short cooldown across all [orange]stances[/orange].',
            hotkey: 'LMB',
            hotkeyConsole: 'R2',
            icon: '/heroes/taskmaster/offensive-technique.png',
        },
        {
            id: generateId(),
            name: 'Defensive Technique',
            description: 'Hold to block incoming frontal damage, based on the [orange]stance[/orange] chosen. Time the block perfectly to [orange]counter[/orange] nearby attackers (~5m), nullifying the damage, gaining [green]bonus health[/green], and refreshing [orange]Tactical Maneuvers[/orange]. Block strength and duration scale with the [orange]stance\'s [/orange]defense rating, while the counter window scales with its speed rating. Blocks share a short cooldown across all [orange]stances[/orange].',
            hotkey: 'RMB',
            hotkeyConsole: 'L2',
            icon: '/heroes/taskmaster/defensive-technique.png',
        },
    ],
    teamUpAbilities: [
        {
            id: generateId(),
            name: 'By the Book',
            description: 'Taskmaster takes a page out of Deadpool\'s book -- literally! Empower the next [orange]stance [/orange]entered, temporarily increasing its damage and [orange]combo[/orange] generation.',
            hotkey: 'Z',
            hotkeyConsole: 'D-Pad',
            isPassive: false,
            isAnchor: false,
            anchorIcon: '/hero-icons/deadpool_avatar.png',
            icon: '/heroes/taskmaster/by-the-book.png',
            characterImageCrop: { top: 5.67, left: 41.13, right: 46.96, bottom: 79.39 },
        },
        {
            id: generateId(),
            name: 'Reckless Imitation',
            description: 'Moon Knight imbues Taskmaster with Khonshu\'s power. The first attack landed after using [orange]Tactical Maneuvers[/orange] grants [green]bonus health[/green] based on damage dealt.',
            hotkey: 'Z',
            hotkeyConsole: 'D-Pad',
            isAnchor: false,
            isPassive: true,
            anchorIcon: '/hero-icons/moon-knight_avatar.png',
            icon: '/heroes/taskmaster/reckless-imitation.png',
            characterImageCrop: { top: 5.67, left: 41.13, right: 46.96, bottom: 79.39 },
        },
    ],
    abilities: [
        {
            id: generateId(),
            name: 'Stance Switch I',
            description: 'Switch [orange]stance[/orange]. No cooldown. E for [orange]Swordfighting[/orange]. F for [orange]Shieldfighting[/orange].',
            hotkey: 'E',
            hotkeyConsole: 'R1',
            icon: '/heroes/taskmaster/stance-switch-i.png',
            iconScale: 0.7,
        },
        {
            id: generateId(),
            name: 'Stance Switch II',
            description: 'Switch [orange]stance[/orange]. No cooldown. E for [orange]Brawling[/orange]. F for [orange]Archery[/orange].',
            hotkey: 'F',
            hotkeyConsole: 'Triangle',
            icon: '/heroes/taskmaster/stance-switch-ii.png',
            iconScale: 0.8,
        },
        {
            id: generateId(),
            name: 'Tactical Maneuvers',
            description: 'Move based on [orange]stance[/orange]. Shares a cooldown across all [orange]stances[/orange].',
            hotkey: 'LSHIFT',
            hotkeyConsole: 'L1',
            icon: '/heroes/taskmaster/tactical-maneuvers.png',
            iconScale: 0.6,
        },
    ],
    passives: [
        {
            id: generateId(),
            name: 'Muscle Memory',
            description: 'Performing any attack, block, or mobility ability puts the current [orange]stance[/orange] on a brief recovery cooldown (~1s). Switching [orange]stances[/orange] bypasses this recovery period, but not shared cooldowns.',
            hotkey: 'PASSIVE',
            isPassive: true,
            icon: '/heroes/taskmaster/muscle-memory.png',
            iconScale: 0.7,
            iconOffset: {
                x: 0,
                y: -1,
            },
        },
        {
            id: generateId(),
            name: 'Combo',
            description: 'Inflicting or blocking damage with interchanged [orange]stances[/orange] builds up a [orange]combo[/orange] meter, providing [green]bonus health[/green] and increasing [green]ability execution speed[/green]. [orange]Combos[/orange] rapidly charge Taskmaster\'s [orange]Ultimate Ability[/orange].',
            hotkey: 'PASSIVE',
            isPassive: true,
            icon: '/heroes/taskmaster/combo.png',
            iconScale: 0.7,
        },
        {
            id: generateId(),
            name: 'Fast Learner',
            description: 'Taking/dealing damage from/against an enemy charges your [orange]Mastery[/orange] against them, increasing the [orange]counter[/orange] window against them. [orange]Mastery[/orange] decays slowly over time.',
            hotkey: 'PASSIVE',
            isPassive: true,
            icon: '/heroes/taskmaster/fast-learner.png',
            iconScale: 0.7,
        },
    ],
    ultimate: {
        id: generateId(),
        name: 'Hard Light Arsenal',
        description: 'Attack or defend based on the current[orange] stance[/orange] with a hard light weapon.',
        hotkey: 'Q',
        hotkeyConsole: 'L3+R3',
        icon: '/heroes/taskmaster/hard-light-arsenal.png',
        iconScale: 0.6,
    },
    additionalPages: [
        {
            id: generateId(),
            title: 'Stances',
            abilities: [],
            blocks: [
                {
                    id: generateId(),
                    type: 'columns',
                    columns: [
                        {
                            id: generateId(),
                            title: 'Swordfighting',
                            blocks: [
                                {
                                    id: generateId(),
                                    type: 'attack',
                                    attack: {
                                        id: generateId(),
                                        name: 'Swordplay + Sweeper',
                                        description: 'Slash like Blade. Hold to perform a sweeping slash that can hit multiple enemies, lunging forwards.',
                                        hotkey: 'LMB',
                                        hotkeyConsole: 'R2',
                                        icon: '/icons/blade/ancestral-sword.png',
                                        iconScale: 0.9,
                                    },
                                },
                                {
                                    id: generateId(),
                                    type: 'attack',
                                    attack: {
                                        id: generateId(),
                                        name: 'Crossguard + Riposte',
                                        description: 'Block like Blade with a diagonal guard. [orange]Counter[/orange] with a lunging stab, moving forwards.',
                                        hotkey: 'RMB',
                                        hotkeyConsole: 'L2',
                                        icon: '/icons/blade/scarlet-shroud.png',
                                    },
                                },
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'Swift Step',
                                        description: 'Dash ahead like Magik and slash upon arrival.',
                                        hotkey: 'LSHIFT',
                                        hotkeyConsole: 'L1',
                                        isPassive: false,
                                        icon: '/icons/magik/umbral-incursion.png',
                                        iconScale: 0.7,
                                    },
                                },
                            ],
                        },
                        {
                            id: generateId(),
                            title: 'Shieldfighting',
                            blocks: [
                                {
                                    id: generateId(),
                                    type: 'attack',
                                    attack: {
                                        id: generateId(),
                                        name: 'Shield Bash + Ricochet',
                                        description: 'Bash with the shield like Cap. Hold to throw the shield, ricocheting once between enemies.',
                                        hotkey: 'LMB',
                                        hotkeyConsole: 'R2',
                                        icon: '/icons/captain-america/sentinel-strike.png',
                                    },
                                },
                                {
                                    id: generateId(),
                                    type: 'attack',
                                    attack: {
                                        id: generateId(),
                                        name: 'Bulwark + Iron Ram',
                                        description: 'Block with the shield like Cap, indefinitely, until it breaks. [orange]Counter[/orange] to bash, [blue]knocking[/blue] the enemy back.',
                                        hotkey: 'RMB',
                                        hotkeyConsole: 'L2',
                                        icon: '/icons/captain-america/liberty-rush.png',
                                    },
                                },
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'Shield Vault',
                                        description: 'Throw the shield to the ground, then bounce straight up off of it like Deadpool, grappling it back up to you.',
                                        hotkey: 'LSHIFT',
                                        hotkeyConsole: 'L1',
                                        isPassive: false,
                                        icon: '/icons/captain-america/super-soldier-slam.png',
                                        iconScale: 0.7,
                                    },
                                },
                            ],
                        },
                    ],
                },
                {
                    id: generateId(),
                    type: 'columns',
                    columns: [
                        {
                            id: generateId(),
                            title: 'Brawling',
                            blocks: [
                                {
                                    id: generateId(),
                                    type: 'attack',
                                    attack: {
                                        id: generateId(),
                                        name: 'Close Combat + Uppercut',
                                        description: 'Perform a melee combo like Iron Fist, sticking to the target. Hold to uppercut, [blue]launching[/blue] an enemy up.',
                                        hotkey: 'LMB',
                                        hotkeyConsole: 'R2',
                                        icon: '/icons/iron-fist/jeet-kune-do.png',
                                        iconScale: 0.8,
                                    },
                                },
                                {
                                    id: generateId(),
                                    type: 'attack',
                                    attack: {
                                        id: generateId(),
                                        name: 'Dutch Guard + Shoulder Throw',
                                        description: 'Block with a forearm guard like Iron Fist. [orange]Counter[/orange] to [blue]shoulder slam[/blue] the enemy behind you.',
                                        hotkey: 'RMB',
                                        hotkeyConsole: 'L2',
                                        icon: '/icons/iron-fist/dragons-defense.png',
                                    },
                                },
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'Acrobatics',
                                        description: 'Perform an omni-directional combat flip like Star Lord, ending with a spinning kick.',
                                        hotkey: 'LSHIFT',
                                        hotkeyConsole: 'L1',
                                        isPassive: false,
                                        icon: '/icons/star-lord/stellar-shift.png',
                                        iconScale: 0.8,
                                    },
                                },
                            ],
                        },
                        {
                            id: generateId(),
                            title: 'Archery',
                            blocks: [
                                {
                                    id: generateId(),
                                    type: 'attack',
                                    attack: {
                                        id: generateId(),
                                        name: 'Quickdraw + Longshot',
                                        description: 'Fire a quick arrow like Hawkeye. Hold to charge a shot.',
                                        hotkey: 'LMB',
                                        hotkeyConsole: 'R2',
                                        icon: '/icons/hawkeye/blast-arrow.png',
                                        iconScale: 0.9,
                                    },
                                },
                                {
                                    id: generateId(),
                                    type: 'attack',
                                    attack: {
                                        id: generateId(),
                                        name: 'Point-Blank + Parting Shot',
                                        description: 'Block with the bow. [orange]Counter[/orange] to quickly fire an explosive arrow that [blue]blasts[/blue] enemies and Taskmaster away from each other.',
                                        hotkey: 'RMB',
                                        hotkeyConsole: 'L2',
                                        icon: '/icons/hawkeye/hypersonic-arrow.png',
                                    },
                                },
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'Grappling Shot',
                                        description: 'Fire a grappling arrow to reposition like the Punisher.',
                                        hotkey: 'LSHIFT',
                                        hotkeyConsole: 'L1',
                                        isPassive: false,
                                        icon: '/icons/the-punisher/vantage-connection.png',
                                        iconScale: 0.7,
                                    },
                                },
                            ],
                        },
                    ],
                },
            ],
            contentOffsetY: 89,
        },
        {
            id: generateId(),
            title: 'Stance Ults and Ratings',
            abilities: [],
            blocks: [
                {
                    id: generateId(),
                    type: 'columns',
                    columns: [
                        {
                            id: generateId(),
                            title: 'Swordfighting',
                            blocks: [
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'Master of the Sword',
                                        description: 'Manifest an enormous hard-light sword and perform a sweeping slash, dealing tremendous damage to nearby enemies with damage falloff on the blade.',
                                        hotkey: 'Q',
                                        hotkeyConsole: 'L3+R3',
                                        isPassive: false,
                                        isUltimate: true,
                                        icon: '/heroes/taskmaster/master-of-the-sword.png',
                                        iconScale: 0.7,
                                    },
                                },
                                {
                                    id: generateId(),
                                    type: 'text',
                                    content: '[green]Damage: 5/5[/green]\n[blue]Speed: 4/5[/blue]\n[blue]Defense: 3/5[/blue]\n[orange]Range: 2/5[/orange]\n[orange]Utility: 1/5[/orange]',
                                    size: 'lg',
                                    backgroundOpacity: 50,
                                },
                            ],
                        },
                        {
                            id: generateId(),
                            title: 'Shieldfighting',
                            blocks: [
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'Master of the Shield',
                                        description: 'Manifest a massive hard-light shield that blocks all frontal damage for a duration. Move freely while maintaining the shield, but be unable to attack or use abilities.',
                                        hotkey: 'Q',
                                        hotkeyConsole: 'L3+R3',
                                        isPassive: false,
                                        isUltimate: true,
                                        icon: '/heroes/taskmaster/master-of-the-shield.png',
                                        iconScale: 0.7,
                                    },
                                },
                                {
                                    id: generateId(),
                                    type: 'text',
                                    content: '[orange]Damage: 2/5[/orange]\n[orange]Speed: 1/5[/orange]\n[green]Defense: 5/5[/green]\n[blue]Range: 4/5[/blue]\n[blue]Utility: 3/5[/blue]',
                                    size: 'lg',
                                    backgroundOpacity: 50,
                                },
                            ],
                        },
                    ],
                },
                {
                    id: generateId(),
                    type: 'columns',
                    columns: [
                        {
                            id: generateId(),
                            title: 'Brawling',
                            blocks: [
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'Master of the Brawl',
                                        description: 'Dash toward an enemy, [blue]seize[/blue] them with hard-light-enhanced gauntlets, leap into the air and piledrive them into the ground, damaging nearby enemies upon impact.',
                                        hotkey: 'Q',
                                        hotkeyConsole: 'L3+R3',
                                        isPassive: false,
                                        isUltimate: true,
                                        icon: '/heroes/taskmaster/master-of-the-brawl.png',
                                        iconScale: 0.6,
                                    },
                                },
                                {
                                    id: generateId(),
                                    type: 'text',
                                    content: '[blue]Damage: 3/5[/blue]\n[green]Speed: 5/5[/green]\n[orange]Defense: 2/5[/orange]\n[orange]Range: 1/5[/orange]\n[blue]Utility: 4/5[/blue]',
                                    size: 'lg',
                                    backgroundOpacity: 50,
                                },
                            ],
                        },
                        {
                            id: generateId(),
                            title: 'Archery',
                            blocks: [
                                {
                                    id: generateId(),
                                    type: 'ability',
                                    ability: {
                                        id: generateId(),
                                        name: 'Master of the Bow',
                                        description: 'Fire an enormous hard-light explosive arrow that [blue]knocks[/blue] back and [blue]slows[/blue] all enemies hit in the blast.',
                                        hotkey: 'Q',
                                        hotkeyConsole: 'L3+R3',
                                        isPassive: false,
                                        isUltimate: true,
                                        icon: '/heroes/taskmaster/master-of-the-bow.png',
                                        iconScale: 0.7,
                                        iconOffset: {
                                            x: -1,
                                            y: 0,
                                        },
                                    },
                                },
                                {
                                    id: generateId(),
                                    type: 'text',
                                    content: '[blue]Damage: 3/5[/blue]\n[orange]Speed:  2/5[/orange]\n[orange]Defense: 1/5[/orange]\n[green]Range: 5/5[/green]\n[blue]Utility: 4/5[/blue]',
                                    size: 'lg',
                                    backgroundOpacity: 50,
                                },
                            ],
                        },
                    ],
                },
            ],
            abilitySpacing: 19,
            contentOffsetY: 68,
        },
        {
            id: generateId(),
            title: 'Playstyle and Design',
            abilities: [],
            blocks: [
                {
                    id: generateId(),
                    type: 'text',
                    content: 'Taskmaster is a combo-oriented, all-rounder brawl Duelist who wants to constantly weave together his four distinct fighting styles, like moves in a fighting game.\n\nHe really just has an attack, block, and mobility move. The complexity shows up when stances come into play, which changes how these abilities work. Each stance offers unique strengths, allowing him to adapt his approach to any encounter. Swordfighting excels at dealing damage; shieldfighting, at protection; brawling at speed and CC; and archery at zoning.\n\nIdeally, approach enemies with Shieldfighting and Archery; counter their retaliation; then alternate between Swordfighting and Brawling to secure the kill.\n\nThe Muscle Memory passive encourages constant stance switching (he\'s way less effective if he doesn\'t switch his stance to get around the recovery period), while shared cooldowns for the heavy attacks, blocks, and movement abilities prevent spam.\n\nThe Combo passive rewards fluid stance switching with increased speed and survivability, while Fast Learner makes Taskmaster increasingly proficient against familiar opponents, reflecting his ability to study and adapt to opponents in the comics.\n\nHis ults are designed to charge quickly (second only to Deadpool) but be modest and situational.\n\nUltimately, his effectiveness depends not on mastering any single fighting style, but on knowing when and how to use each one.\n\nArt Credit: @jackson_caspersz on Instagram',
                    size: 18,
                    backgroundOpacity: 50,
                },
            ],
            contentOffsetY: 88,
        },
    ],
});

// All available presets
export const HERO_PRESETS: HeroPresetConfig[] = [
    { 
        name: 'Doctor Strange', 
        getData: getDoctorStrangePreset,
        getDisplaySettings: () => ({
            customBackground: '/backgrounds/q80thme87oag1.jpg',
            showBackground: true,
            contentOffsetY: 25,
            abilitySpacing: 16,
        }),
    },
    { 
        name: 'The Spot', 
        getData: getSpotPreset,
        getDisplaySettings: () => ({
            customBackground: '/backgrounds/marvel-rivals-main-menu-screen-2.png',
            showBackground: true,
            contentOffsetY: 78,
            abilitySpacing: 0,
        }),
    },
    { 
        name: 'Gambit', 
        getData: getGambitPreset,
        getDisplaySettings: () => ({
            customBackground: '/backgrounds/img_gallery_card_horizontal_01.png',
            showBackground: true,
            contentOffsetY: 46,
            abilitySpacing: 8,
        }),
    },
    { 
        name: 'Cloak & Dagger', 
        getData: getCloakAndDaggerPreset,
        getDisplaySettings: () => ({
            customBackground: '/backgrounds/img_gallerys1_card_horizontal_04.png',
            showBackground: true,
            contentOffsetY: -61,
            abilitySpacing: 24,
        }),
    },
    { 
        name: 'Elsa Bloodstone', 
        getData: getElsaBloodstonePreset,
        getDisplaySettings: () => ({
            customBackground: '/backgrounds/img_gallerys1_card_horizontal_03.png',
            showBackground: true,
            contentOffsetY: 76,
            abilitySpacing: 12,
        }),
    },
    { 
        name: 'Taskmaster', 
        getData: getTaskmasterPreset,
        getDisplaySettings: () => ({
            customBackground: '/backgrounds/marvel-rivals-roster.jpg',
            showBackground: true,
            contentOffsetY: 75,
            abilitySpacing: 10,
        }),
    },
];

// All available hero icons for team-up selection
export const HERO_ICONS: { name: string; path: string }[] = [
    { name: 'Adam Warlock', path: '/hero-icons/adam-warlock_avatar.png' },
    { name: 'Angela', path: '/hero-icons/angela_avatar.png' },
    { name: 'Black Cat', path: '/hero-icons/black-cat_avatar.png' },
    { name: 'Black Panther', path: '/hero-icons/black-panther_avatar.png' },
    { name: 'Black Widow', path: '/hero-icons/black-widow_avatar.png' },
    { name: 'Blade', path: '/hero-icons/blade_avatar.png' },
    { name: 'Captain America', path: '/hero-icons/captain-america_avatar.png' },
    { name: 'Cloak & Dagger', path: '/hero-icons/cloak-and-dagger_avatar.png' },
    { name: 'Cyclops', path: '/hero-icons/cyclops_avatar.png' },
    { name: 'Daredevil', path: '/hero-icons/daredevil_avatar.png' },
    { name: 'Deadpool', path: '/hero-icons/deadpool_avatar.png' },
    { name: 'Devil Dinosaur', path: '/hero-icons/devil-dinosaur_avatar.png' },
    { name: 'Doctor Strange', path: '/hero-icons/doctor-strange_avatar.png' },
    { name: 'Dracula', path: '/hero-icons/dracula_avatar.png' },
    { name: 'Elsa Bloodstone', path: '/hero-icons/elsa-bloodstone_avatar.png' },
    { name: 'Emma Frost', path: '/hero-icons/emma-frost_avatar.png' },
    { name: 'Gambit', path: '/hero-icons/gambit_avatar.png' },
    { name: 'Gorr the God Butcher', path: '/hero-icons/gorr-the-god-butcher_avatar.png' },
    { name: 'Groot', path: '/hero-icons/groot_avatar.png' },
    { name: 'Hawkeye', path: '/hero-icons/hawkeye_avatar.png' },
    { name: 'Hela', path: '/hero-icons/hela_avatar.png' },
    { name: 'Hulk', path: '/hero-icons/hulk_avatar.png' },
    { name: 'Human Torch', path: '/hero-icons/human-torch_avatar.png' },
    { name: 'Invisible Woman', path: '/hero-icons/invisible-woman_avatar.png' },
    { name: 'Iron Fist', path: '/hero-icons/iron-fist_avatar.png' },
    { name: 'Iron Man', path: '/hero-icons/iron-man_avatar.png' },
    { name: 'Jeff', path: '/hero-icons/jeff-the-land-shark_avatar.png' },
    { name: 'Jubilee', path: '/hero-icons/jubilee_avatar.png' },
    { name: 'Loki', path: '/hero-icons/loki_avatar.png' },
    { name: 'Luna Snow', path: '/hero-icons/luna-snow_avatar.png' },
    { name: 'Magik', path: '/hero-icons/magik_avatar.png' },
    { name: 'Magneto', path: '/hero-icons/magneto_avatar.png' },
    { name: 'Mantis', path: '/hero-icons/mantis_avatar.png' },
    { name: 'Mister Fantastic', path: '/hero-icons/mister-fantastic_avatar.png' },
    { name: 'Moon Knight', path: '/hero-icons/moon-knight_avatar.png' },
    { name: 'Namor', path: '/hero-icons/namor_avatar.png' },
    { name: 'Nightcrawler', path: '/hero-icons/nightcrawler_avatar.png' },
    { name: 'Peni Parker', path: '/hero-icons/peni-parker_avatar.png' },
    { name: 'Phoenix', path: '/hero-icons/phoenix_avatar.png' },
    { name: 'Psylocke', path: '/hero-icons/psylocke_avatar.png' },
    { name: 'Rocket Raccoon', path: '/hero-icons/rocket-raccoon_avatar.png' },
    { name: 'Rogue', path: '/hero-icons/rogue_avatar.png' },
    { name: 'Scarlet Witch', path: '/hero-icons/scarlet-witch_avatar.png' },
    { name: 'Spider-Man', path: '/hero-icons/spider-man_avatar.png' },
    { name: 'Squirrel Girl', path: '/hero-icons/squirrel-girl_avatar.png' },
    { name: 'Star-Lord', path: '/hero-icons/star-lord_avatar.png' },
    { name: 'Storm', path: '/hero-icons/storm_avatar.png' },
    { name: 'The Hood', path: '/hero-icons/the-hood_avatar.png' },
    { name: 'The Punisher', path: '/hero-icons/the-punisher_avatar.png' },
    { name: 'The Thing', path: '/hero-icons/the-thing_avatar.png' },
    { name: 'Thor', path: '/hero-icons/thor_avatar.png' },
    { name: 'Ultron', path: '/hero-icons/ultron_avatar.png' },
    { name: 'Venom', path: '/hero-icons/venom_avatar.png' },
    { name: 'White Fox', path: '/hero-icons/white-fox_avatar.png' },
    { name: 'Winter Soldier', path: '/hero-icons/winter-soldier_avatar.png' },
    { name: 'Wolverine', path: '/hero-icons/wolverine_avatar.png' },
];

// Hero logos for the logo gallery, all 600x600 or close to it
export const HERO_LOGOS: { name: string; path: string }[] = [
    { name: 'Adam Warlock', path: '/logos/adam-warlock.png' },
    { name: 'Angela', path: '/logos/angela.png' },
    { name: 'Black Cat', path: '/logos/black-cat.png' },
    { name: 'Black Panther', path: '/logos/black-panther.png' },
    { name: 'Black Widow', path: '/logos/black-widow.png' },
    { name: 'Blade', path: '/logos/blade.png' },
    { name: 'Captain America', path: '/logos/captain-america.png' },
    { name: 'Cloak & Dagger', path: '/logos/cloak-and-dagger.png' },
    { name: 'Cyclops', path: '/logos/cyclops.png' },
    { name: 'Daredevil', path: '/logos/daredevil.png' },
    { name: 'Deadpool', path: '/logos/deadpool.png' },
    { name: 'Devil Dinosaur', path: '/logos/devil-dinosaur.png' },
    { name: 'Doctor Strange', path: '/logos/doctor-strange.png' },
    { name: 'Dracula', path: '/logos/dracula.png' },
    { name: 'Elsa Bloodstone', path: '/logos/elsa-bloodstone.png' },
    { name: 'Emma Frost', path: '/logos/emma-frost.png' },
    { name: 'Gambit', path: '/logos/gambit.png' },
    { name: 'Gorr the God Butcher', path: '/logos/gorr-the-god-butcher.png' },
    { name: 'Groot', path: '/logos/groot.png' },
    { name: 'Hawkeye', path: '/logos/hawkeye.png' },
    { name: 'Hela', path: '/logos/hela.png' },
    { name: 'Hulk', path: '/logos/hulk.png' },
    { name: 'Human Torch', path: '/logos/human-torch.png' },
    { name: 'Invisible Woman', path: '/logos/invisible-woman.png' },
    { name: 'Iron Fist', path: '/logos/iron-fist.png' },
    { name: 'Iron Man', path: '/logos/iron-man.png' },
    { name: 'Jeff', path: '/logos/jeff-the-land-shark.png' },
    { name: 'Jubilee', path: '/logos/jubilee.png' },
    { name: 'Loki', path: '/logos/loki.png' },
    { name: 'Luna Snow', path: '/logos/luna-snow.png' },
    { name: 'Magik', path: '/logos/magik.png' },
    { name: 'Magneto', path: '/logos/magneto.png' },
    { name: 'Mantis', path: '/logos/mantis.png' },
    { name: 'Mister Fantastic', path: '/logos/mister-fantastic.png' },
    { name: 'Moon Knight', path: '/logos/moon-knight.png' },
    { name: 'Namor', path: '/logos/namor.png' },
    { name: 'Nightcrawler', path: '/logos/nightcrawler.png' },
    { name: 'Peni Parker', path: '/logos/peni-parker.png' },
    { name: 'Phoenix', path: '/logos/phoenix.png' },
    { name: 'Psylocke', path: '/logos/psylocke.png' },
    { name: 'Rocket Raccoon', path: '/logos/rocket-raccoon.png' },
    { name: 'Rogue', path: '/logos/rogue.png' },
    { name: 'Scarlet Witch', path: '/logos/scarlet-witch.png' },
    { name: 'Spider-Man', path: '/logos/spider-man.png' },
    { name: 'Squirrel Girl', path: '/logos/squirrel-girl.png' },
    { name: 'Star-Lord', path: '/logos/star-lord.png' },
    { name: 'Storm', path: '/logos/storm.png' },
    { name: 'The Hood', path: '/logos/the-hood.png' },
    { name: 'The Punisher', path: '/logos/the-punisher.png' },
    { name: 'The Spot', path: '/logos/the-spot.png' },
    { name: 'The Thing', path: '/logos/the-thing.png' },
    { name: 'Thor', path: '/logos/thor.png' },
    { name: 'Ultron', path: '/logos/ultron.png' },
    { name: 'Venom', path: '/logos/venom.png' },
    { name: 'White Fox', path: '/logos/white-fox.png' },
    { name: 'Winter Soldier', path: '/logos/winter-soldier.png' },
    { name: 'Wolverine', path: '/logos/wolverine.png' },
];
