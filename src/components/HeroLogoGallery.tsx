import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { HERO_LOGOS } from '../types';
import GalleryDialog from './GalleryDialog';

interface HeroLogoGalleryProps {
    currentLogo?: string;
    onSelect: (path: string) => void;
    onClose: () => void;
}

const HeroLogoGallery: React.FC<HeroLogoGalleryProps> = ({ currentLogo, onSelect, onClose }) => {
    const [query, setQuery] = useState('');
    const logos = HERO_LOGOS.filter((logo) => logo.name.toLowerCase().includes(query.trim().toLowerCase()));

    return (
        <GalleryDialog
            title="Hero Logo Gallery"
            subtitle={
                <>
                    {`${logos.length} of ${HERO_LOGOS.length} logos · Logos via `}
                    <a
                        href="https://rivalskins.com/assets/hero-logos/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-white"
                    >
                        rivalskins.com
                    </a>
                    {' and the '}
                    <a
                        href="https://marvelrivals.fandom.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-white"
                    >
                        Marvel Rivals Wiki
                    </a>
                </>
            }
            onClose={onClose}
        >
            <div className="px-4 py-3 border-b border-marvel-border">
                <label className="relative block">
                    <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search hero"
                        className="w-full bg-marvel-dark border border-marvel-border rounded pl-8 pr-3 py-1.5 text-sm text-white focus:border-marvel-yellow focus:outline-none"
                        autoFocus
                    />
                </label>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
                {logos.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-10">No logos match that search.</p>
                ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2">
                        {logos.map((logo) => (
                            <button
                                key={logo.path}
                                type="button"
                                onClick={() => onSelect(logo.path)}
                                title={logo.name}
                                className={`group rounded border p-1.5 bg-marvel-dark transition-all hover:border-marvel-yellow ${
                                    currentLogo === logo.path
                                        ? 'border-marvel-yellow ring-1 ring-marvel-yellow/60'
                                        : 'border-marvel-border'
                                }`}
                            >
                                <img
                                    src={logo.path}
                                    alt=""
                                    loading="lazy"
                                    className="w-full aspect-square object-contain"
                                />
                                <div className="mt-1 text-[10px] leading-tight text-gray-400 group-hover:text-white truncate">
                                    {logo.name}
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </GalleryDialog>
    );
};

export default HeroLogoGallery;
