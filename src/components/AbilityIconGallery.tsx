import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Image, Search, Upload, X } from 'lucide-react';

export interface AbilityIconEntry {
    name: string;
    hero: string;
    path: string;
}

interface AbilityIconIndex {
    heroes: string[];
    icons: AbilityIconEntry[];
}

interface AbilityIconGalleryProps {
    currentIcon?: string;
    onSelect: (path: string) => void;
    onClose: () => void;
}

let cachedIndex: AbilityIconIndex | null = null;
let indexPromise: Promise<AbilityIconIndex> | null = null;

const FALLBACK_INDEX: AbilityIconIndex = {
    heroes: ['Doctor Strange', 'Gambit', 'Team-Up'],
    icons: [
        { name: 'Daggers Of Denak', hero: 'Doctor Strange', path: '/icons/doctor-strange/daggers-of-denak.png' },
        { name: 'Cloak Of Levitation', hero: 'Doctor Strange', path: '/icons/doctor-strange/cloak-of-levitation.png' },
        { name: 'Maelstrom Of Madness', hero: 'Doctor Strange', path: '/icons/doctor-strange/maelstrom-of-madness.png' },
        { name: 'Pentagram Of Farallah', hero: 'Doctor Strange', path: '/icons/doctor-strange/pentagram-of-farallah.png' },
        { name: 'Shield Of The Seraphim', hero: 'Doctor Strange', path: '/icons/doctor-strange/shield-of-the-seraphim.png' },
        { name: 'Price Of Magic', hero: 'Doctor Strange', path: '/icons/doctor-strange/price-of-magic.png' },
        { name: 'Eye Of Agamotto', hero: 'Doctor Strange', path: '/icons/doctor-strange/eye-of-agamotto.png' },
        { name: 'Kinetic Cards', hero: 'Gambit', path: '/icons/gambit/kinetic-cards.png' },
        { name: 'Ace Of Aces', hero: 'Gambit', path: '/icons/gambit/ace-of-aces.png' },
        { name: 'Cajun Charge', hero: 'Gambit', path: '/icons/gambit/cajun-charge.png' },
        { name: 'Healing Hearts', hero: 'Gambit', path: '/icons/gambit/healing-hearts.png' },
        { name: 'Breaking Spades', hero: 'Gambit', path: '/icons/gambit/breaking-spades.png' },
        { name: 'Bayou Bash', hero: 'Gambit', path: '/icons/gambit/bayou-bash.png' },
        { name: 'Ragin Royal Flush', hero: 'Gambit', path: '/icons/gambit/ragin-royal-flush.png' },
        { name: 'Bridge Boost', hero: 'Gambit', path: '/icons/gambit/bridge-boost.png' },
        { name: 'Purifying Pickup', hero: 'Gambit', path: '/icons/gambit/purifying-pickup.png' },
        { name: 'Explosive Trick', hero: 'Gambit', path: '/icons/gambit/explosive-trick.png' },
        { name: 'Bidding Barrage', hero: 'Gambit', path: '/icons/gambit/bidding-barrage.png' },
        { name: 'Teamup Gammamaelstrom', hero: 'Team-Up', path: '/icons/teamup-gammamaelstrom.png' },
    ],
};

async function loadAbilityIconIndex(): Promise<AbilityIconIndex> {
    if (cachedIndex) return cachedIndex;
    if (!indexPromise) {
        indexPromise = fetch('/icons/index.json')
            .then(async (response) => {
                if (!response.ok) throw new Error('Failed to load ability icon index');
                const data = await response.json() as AbilityIconIndex;
                cachedIndex = {
                    heroes: data.heroes ?? [],
                    icons: data.icons ?? [],
                };
                return cachedIndex;
            })
            .catch(() => {
                cachedIndex = FALLBACK_INDEX;
                return FALLBACK_INDEX;
            });
    }
    return indexPromise;
}

const AbilityIconGallery: React.FC<AbilityIconGalleryProps> = ({ currentIcon, onSelect, onClose }) => {
    const [index, setIndex] = useState<AbilityIconIndex | null>(cachedIndex);
    const [query, setQuery] = useState('');
    const [heroFilter, setHeroFilter] = useState('all');
    const [uploadError, setUploadError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        loadAbilityIconIndex().then((data) => {
            if (!cancelled) setIndex(data);
        });
        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [onClose]);

    const filteredIcons = useMemo(() => {
        const icons = index?.icons ?? [];
        const normalizedQuery = query.trim().toLowerCase();
        return icons.filter((icon) => {
            if (heroFilter !== 'all' && icon.hero !== heroFilter) return false;
            if (!normalizedQuery) return true;
            return (
                icon.name.toLowerCase().includes(normalizedQuery) ||
                icon.hero.toLowerCase().includes(normalizedQuery)
            );
        });
    }, [heroFilter, index, query]);

    const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setUploadError('Please choose an image file.');
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            onSelect(reader.result as string);
        };
        reader.onerror = () => setUploadError('Could not read that image.');
        reader.readAsDataURL(file);
    };

    return createPortal(
        <div
            className="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <div
                className="bg-marvel-metal border border-marvel-border rounded-lg shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col"
                onClick={(event) => event.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="ability-icon-gallery-title"
            >
                <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-marvel-border">
                    <div>
                        <h3 id="ability-icon-gallery-title" className="text-sm font-bold text-marvel-yellow">
                            Ability Icon Gallery
                        </h3>
                        <p className="text-[11px] text-gray-500">
                            {index ? `${filteredIcons.length} of ${index.icons.length} icons` : 'Loading icons...'}
                            {' · Icons via '}
                            <a
                                href="https://psylocke.gg/assets?category=hero-ability-icons"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline hover:text-white"
                            >
                                PSYLOCKE.GG
                            </a>
                            {' and '}
                            <a
                                href="https://rivalskins.com/assets/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline hover:text-white"
                            >
                                rivalskins.com
                            </a>
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1 text-gray-400 hover:text-white"
                        aria-label="Close gallery"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="px-4 py-3 border-b border-marvel-border space-y-2">
                    <div className="flex flex-col sm:flex-row gap-2">
                        <label className="relative flex-1">
                            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="search"
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder="Search ability or hero"
                                className="w-full bg-marvel-dark border border-marvel-border rounded pl-8 pr-3 py-1.5 text-sm text-white focus:border-marvel-yellow focus:outline-none"
                                autoFocus
                            />
                        </label>
                        <select
                            value={heroFilter}
                            onChange={(event) => setHeroFilter(event.target.value)}
                            className="bg-marvel-dark border border-marvel-border rounded px-2 py-1.5 text-sm text-white focus:border-marvel-yellow focus:outline-none"
                        >
                            <option value="all">All heroes</option>
                            {(index?.heroes ?? []).map((hero) => (
                                <option key={hero} value={hero}>{hero}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-1.5 text-xs text-marvel-yellow hover:text-marvel-accent cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            Upload custom icon
                            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                        </label>
                        {uploadError && <span className="text-[11px] text-red-400">{uploadError}</span>}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                    {!index ? (
                        <p className="text-sm text-gray-500">Loading gallery...</p>
                    ) : filteredIcons.length === 0 ? (
                        <div className="text-center py-10 text-gray-500">
                            <Image className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p className="text-sm">No icons match that search.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                            {filteredIcons.map((icon) => {
                                const selected = currentIcon === icon.path;
                                return (
                                    <button
                                        key={icon.path}
                                        type="button"
                                        onClick={() => onSelect(icon.path)}
                                        title={`${icon.name} · ${icon.hero}`}
                                        className={`group rounded border p-1.5 bg-marvel-dark transition-all hover:border-marvel-yellow ${
                                            selected
                                                ? 'border-marvel-yellow ring-1 ring-marvel-yellow/60'
                                                : 'border-marvel-border'
                                        }`}
                                    >
                                        <div className="aspect-square flex items-center justify-center">
                                            <img
                                                src={icon.path}
                                                alt={icon.name}
                                                loading="lazy"
                                                className="max-w-full max-h-full object-contain"
                                            />
                                        </div>
                                        <div className="mt-1 text-[9px] leading-tight text-gray-400 group-hover:text-white truncate">
                                            {icon.name}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>,
        document.body
    );
};

export default AbilityIconGallery;
