import React, { useState, useEffect } from 'react';
import { Download, Loader2, Check, AlertCircle, Share2, Files } from 'lucide-react';
import { downloadBlob, exportToBlob } from '../utils';

interface ExportButtonProps {
    targetRef: React.RefObject<HTMLDivElement | null>;
    /** File name without the page number or extension */
    baseFilename: string;
    pageCount: number;
    currentPage: number;
    /** Shows a page in the preview so it can be captured. null goes back to the user's page. */
    onShowPage: (page: number | null) => void;
    onExportStateChange?: (isExporting: boolean) => void;
}

// Browsers can drop downloads that start too close together
const DOWNLOAD_GAP_MS = 300;

// Check if Web Share API with file sharing is available
const canShare = (): boolean => {
    return typeof navigator !== 'undefined' && 
           typeof navigator.share === 'function' && 
           typeof navigator.canShare === 'function';
};

// Get initial mobile state to avoid flicker
const getInitialMobile = () => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
};

const waitForImages = (element: HTMLElement) =>
    Promise.all([...element.querySelectorAll('img')].map((img) => img.decode().catch(() => undefined)));

const ExportButton: React.FC<ExportButtonProps> = ({ targetRef, baseFilename, pageCount, currentPage, onShowPage, onExportStateChange }) => {
    const [isExporting, setIsExporting] = useState(false);
    const [exportStatus, setExportStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [error, setError] = useState<string | null>(null);
    const [isMobile, setIsMobile] = useState(getInitialMobile);

    // Track resize changes
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const getFilename = (page: number) =>
        pageCount > 1 ? `${baseFilename}-page-${page + 1}.png` : `${baseFilename}-ability-page.png`;

    const capturePages = async (canvas: HTMLElement, pages: number[]): Promise<File[]> => {
        const files: File[] = [];
        for (const page of pages) {
            onShowPage(page);
            await waitForImages(canvas);
            const blob = await exportToBlob(canvas);
            files.push(new File([blob], getFilename(page), { type: 'image/png' }));
        }
        return files;
    };

    // Returns false if sharing isn't possible, so the files can be downloaded instead
    const shareFiles = async (files: File[]): Promise<'shared' | 'cancelled' | false> => {
        if (!isMobile || !canShare() || !navigator.canShare({ files })) return false;
        try {
            await navigator.share({ files, title: 'Marvel Rivals Ability Page' });
            return 'shared';
        } catch (err) {
            if ((err as Error).name === 'AbortError') return 'cancelled';
            console.error('Share failed, downloading instead:', err);
            return false;
        }
    };

    const exportPages = async (pages: number[]) => {
        const canvas = targetRef.current;
        // The preview is what gets captured, so it has to be on screen
        if (!canvas || canvas.offsetWidth === 0) {
            setExportStatus('error');
            setError('Show the preview first, then export.');
            return;
        }

        setIsExporting(true);
        setExportStatus('idle');
        setError(null);
        onExportStateChange?.(true);

        try {
            const files = await capturePages(canvas, pages);
            const shareResult = await shareFiles(files);
            if (shareResult === 'cancelled') return;
            if (!shareResult) {
                for (const [index, file] of files.entries()) {
                    if (index > 0) await new Promise((resolve) => setTimeout(resolve, DOWNLOAD_GAP_MS));
                    downloadBlob(file, file.name);
                }
            }
            setExportStatus('success');
            // Reset success state after 2 seconds
            setTimeout(() => setExportStatus('idle'), 2000);
        } catch (err) {
            setExportStatus('error');
            setError('Failed to export image. Please try again.');
            console.error(err);
        } finally {
            onShowPage(null);
            setIsExporting(false);
            onExportStateChange?.(false);
        }
    };

    const getButtonContent = () => {
        const useShare = isMobile && canShare();
        
        if (isExporting) {
            return (
                <>
                    <Loader2 className="animate-spin" size={20} />
                    <span className="hidden sm:inline">{useShare ? 'Sharing...' : 'Exporting...'}</span>
                    <span className="sm:hidden">{useShare ? 'Share' : 'Export'}</span>
                </>
            );
        }
        if (exportStatus === 'success') {
            return (
                <>
                    <Check size={20} />
                    <span className="hidden sm:inline">{useShare ? 'Shared!' : 'Exported!'}</span>
                    <span className="sm:hidden">Done!</span>
                </>
            );
        }
        if (exportStatus === 'error') {
            return (
                <>
                    <AlertCircle size={20} />
                    <span className="hidden sm:inline">Try Again</span>
                    <span className="sm:hidden">Retry</span>
                </>
            );
        }
        return (
            <>
                {useShare ? <Share2 size={20} /> : <Download size={20} />}
                <span className="hidden sm:inline">{useShare ? 'Share Image' : 'Export as PNG'}</span>
                <span className="sm:hidden">{useShare ? 'Share' : 'Export'}</span>
            </>
        );
    };

    const getButtonClasses = () => {
        const base = "px-3 py-2 sm:px-6 sm:py-3 rounded-lg font-bold uppercase tracking-wider transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm sm:text-base whitespace-nowrap";
        if (exportStatus === 'success') {
            return `${base} bg-green-500 text-white`;
        }
        if (exportStatus === 'error') {
            return `${base} bg-red-500 text-white hover:bg-red-600`;
        }
        return `${base} bg-marvel-yellow text-black hover:bg-marvel-accent`;
    };

    return (
        <div>
            <div className="flex items-center gap-2">
                <button
                    onClick={() => exportPages([currentPage])}
                    disabled={isExporting}
                    title={pageCount > 1 ? `Export page ${currentPage + 1}` : undefined}
                    className={getButtonClasses()}
                >
                    {getButtonContent()}
                </button>
                {pageCount > 1 && (
                    <button
                        onClick={() => exportPages([...Array(pageCount).keys()])}
                        disabled={isExporting}
                        title={`Export all ${pageCount} pages as separate PNGs`}
                        className="px-3 py-2 sm:px-4 sm:py-3 rounded-lg border border-marvel-yellow/50 bg-marvel-metal text-marvel-yellow font-bold uppercase tracking-wider text-sm sm:text-base whitespace-nowrap hover:bg-marvel-yellow/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <Files size={18} className="hidden sm:block" />
                        All {pageCount}
                    </button>
                )}
            </div>
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </div>
    );
};

export default ExportButton;
