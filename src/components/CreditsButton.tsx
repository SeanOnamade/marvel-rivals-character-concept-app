import React, { useState } from 'react';
import GalleryDialog from './GalleryDialog';

interface Credit {
    work: string;
    name: string;
    url: string;
}

// Add new credits here
const CREDITS: { title: string; items: Credit[] }[] = [
    {
        title: 'Art',
        items: [
            { work: 'Taskmaster art', name: 'Jackson Caspersz', url: 'https://www.instagram.com/jackson_caspersz/' },
        ],
    },
    {
        title: 'Game assets',
        items: [
            { work: 'Ability icons', name: 'PSYLOCKE.GG', url: 'https://psylocke.gg/assets' },
            { work: 'Hero logos and ability icons', name: 'rivalskins.com', url: 'https://rivalskins.com/assets/' },
            { work: 'Hero logos', name: 'Marvel Rivals Wiki', url: 'https://marvelrivals.fandom.com/' },
        ],
    },
];

const CreditsButton: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="!min-h-0 !min-w-0 py-1 sm:py-0 text-marvel-yellow/70 hover:text-marvel-yellow underline"
            >
                Credits
            </button>
            {isOpen && (
                <GalleryDialog
                    title="Credits"
                    subtitle="Thank you to the artists and sites whose work is used here"
                    onClose={() => setIsOpen(false)}
                    maxWidth="max-w-md"
                >
                    <div className="p-4 space-y-4 overflow-y-auto">
                        {CREDITS.map(({ title, items }) => (
                            <section key={title}>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">{title}</h4>
                                <ul className="space-y-2">
                                    {items.map(({ work, name, url }) => (
                                        <li key={work + name} className="flex flex-wrap justify-between gap-x-4 text-sm">
                                            <span className="text-gray-300">{work}</span>
                                            <a href={url} target="_blank" rel="noopener noreferrer" className="text-marvel-yellow hover:text-marvel-accent underline">
                                                {name}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ))}
                    </div>
                </GalleryDialog>
            )}
        </>
    );
};

export default CreditsButton;
