// Autosave: keeps the current work in the browser so a refresh or closed tab doesn't lose it.
// Uses IndexedDB because uploaded images are stored inline and can exceed localStorage's ~5 MB limit.
import { DisplaySettings, HeroData, getDefaultDisplaySettings } from './types';
import { normalizeHeroData } from './utils';

export interface SessionState {
    heroData: HeroData;
    displaySettings: DisplaySettings;
}

const DB_NAME = 'marvel-rivals-builder';
const STORE = 'session';
const KEY = 'current';

let dbPromise: Promise<IDBDatabase> | null = null;

const openDb = (): Promise<IDBDatabase> => {
    dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => request.result.createObjectStore(STORE);
        request.onsuccess = () => {
            const db = request.result;
            db.onclose = () => {
                dbPromise = null; // The browser closed it, so the next save needs a new connection
            };
            resolve(db);
        };
        request.onerror = () => reject(request.error);
    }).catch((error) => {
        dbPromise = null; // Let the next save try again
        throw error;
    });
    return dbPromise;
};

const writeSession = async (state: SessionState): Promise<void> => {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
        const transaction = db.transaction(STORE, 'readwrite');
        transaction.objectStore(STORE).put(state, KEY);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
    });
};

export const saveSession = async (state: SessionState): Promise<void> => {
    try {
        await writeSession(state);
    } catch {
        // The connection may have gone bad, so try once more with a new one
        const oldDb = dbPromise;
        dbPromise = null;
        oldDb?.then((db) => db.close(), () => {});
        await writeSession(state);
    }
};

// Returns null when there is nothing usable to restore
export const loadSession = async (): Promise<SessionState | null> => {
    try {
        const db = await openDb();
        const saved = await new Promise<Partial<SessionState> | undefined>((resolve, reject) => {
            const request = db.transaction(STORE).objectStore(STORE).get(KEY);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
        if (typeof saved?.heroData?.name !== 'string') return null;
        return {
            heroData: normalizeHeroData(saved.heroData),
            displaySettings: { ...getDefaultDisplaySettings(), ...saved.displaySettings },
        };
    } catch (error) {
        console.error('Could not restore the last session:', error);
        return null;
    }
};
