import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Wand2 } from 'lucide-react';
import { BackgroundRemovalError, ImageKind, removeImageBackground } from '../removeImageBackground';
import { HeroData } from '../types';

interface Job {
    running: boolean;
    error?: string;
}

interface BackgroundRemovalContextValue {
    jobs: ReadonlyMap<string, Job>;
    start: (image: string, kind: ImageKind) => void;
}

const BackgroundRemovalContext = createContext<BackgroundRemovalContextValue | null>(null);

const replaceImage = <T,>(value: T, from: string, to: string): T => {
    if (typeof value === 'string') return (value === from ? to : value) as T;
    if (Array.isArray(value)) return value.map((item) => replaceImage(item, from, to)) as T;
    if (value && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, replaceImage(item, from, to)])) as T;
    }
    return value;
};

interface BackgroundRemovalProviderProps {
    heroData: HeroData;
    onChange: (data: HeroData) => void;
    children: React.ReactNode;
}

/**
 * Runs background removals above the editor tabs, so one keeps going when its button is off screen.
 * A job is tied to the image itself and its result goes into the latest hero data, so edits made
 * while it runs are kept, and nothing happens if the image was swapped or removed in the meantime.
 */
export const BackgroundRemovalProvider: React.FC<BackgroundRemovalProviderProps> = ({ heroData, onChange, children }) => {
    const [jobs, setJobs] = useState<ReadonlyMap<string, Job>>(new Map());
    const latest = useRef({ heroData, onChange });
    useEffect(() => {
        latest.current = { heroData, onChange };
    });

    const setJob = useCallback((image: string, job: Job | null) => {
        setJobs((prev) => {
            const next = new Map(prev);
            if (job) next.set(image, job);
            else next.delete(image);
            return next;
        });
    }, []);

    const start = useCallback(async (image: string, kind: ImageKind) => {
        setJob(image, { running: true });
        try {
            const result = await removeImageBackground(image, kind);
            const current = latest.current;
            const updated = replaceImage(current.heroData, image, result);
            if (JSON.stringify(updated) !== JSON.stringify(current.heroData)) current.onChange(updated);
            setJob(image, null);
        } catch (error) {
            console.error('Background removal error:', error);
            setJob(image, {
                running: false,
                error: error instanceof BackgroundRemovalError
                    ? error.message
                    : 'Background removal failed. Try a different image.',
            });
        }
    }, [setJob]);

    const value = useMemo(() => ({ jobs, start }), [jobs, start]);
    return <BackgroundRemovalContext.Provider value={value}>{children}</BackgroundRemovalContext.Provider>;
};

const SIZE_CLASSES = {
    icon: 'justify-center w-8 h-6',
    xs: 'gap-1 px-1.5 py-0.5 text-[10px] whitespace-nowrap',
    sm: 'gap-1 px-2 py-1 text-xs',
    md: 'gap-2 px-3 py-2 text-sm',
};

interface RemoveBackgroundButtonProps {
    image: string;
    kind: ImageKind;
    size?: keyof typeof SIZE_CLASSES;
}

export const RemoveBackgroundButton: React.FC<RemoveBackgroundButtonProps> = ({ image, kind, size = 'sm' }) => {
    const context = useContext(BackgroundRemovalContext);
    if (!context) return null;

    const job = context.jobs.get(image);
    const iconClass = size === 'md' ? 'w-4 h-4' : 'w-3 h-3';
    return (
        <>
            <button
                type="button"
                onClick={() => context.start(image, kind)}
                disabled={job?.running}
                title={job?.running ? 'Removing background. Photos can take a minute or more.' : 'Remove background'}
                aria-label="Remove background"
                className={`flex items-center rounded bg-purple-600 text-white hover:bg-purple-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${SIZE_CLASSES[size]}`}
            >
                {job?.running ? <Loader2 className={`${iconClass} animate-spin`} /> : <Wand2 className={iconClass} />}
                {size !== 'icon' && (job?.running ? 'Processing...' : 'Remove BG')}
            </button>
            {job?.error && <p role="alert" className="text-[10px] leading-tight text-red-400 max-w-48">{job.error}</p>}
        </>
    );
};
