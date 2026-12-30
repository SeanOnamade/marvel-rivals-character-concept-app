import { removeBackground } from '@imgly/background-removal';

/**
 * What the picture is, which decides how its background is removed:
 * - photo: always uses the AI model, which finds the subject
 * - logo: a flat background colour is removed everywhere, including inside letters
 * - icon: a flat background colour is removed from the edges inwards, so matching details inside stay
 * The AI model tends to erase flat artwork, so logos and icons only use it when their background isn't flat.
 */
export type ImageKind = 'photo' | 'logo' | 'icon';

/** An error whose message can be shown to the user as is */
export class BackgroundRemovalError extends Error {}

type Color = [number, number, number];

const FLAT_TOLERANCE = 48; // RGB distance that still counts as the background colour
const EDGE_WIDTH = 2; // Pixels around the cut that are blended with the background

const loadImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new BackgroundRemovalError('Could not read that image.'));
        image.src = url;
    });

const readAsDataUrl = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new BackgroundRemovalError('Failed to process the image.'));
        reader.readAsDataURL(blob);
    });

const drawToCanvas = async (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    try {
        const image = await loadImage(url);
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context || !canvas.width || !canvas.height) throw new BackgroundRemovalError('Could not read that image.');
        context.drawImage(image, 0, 0);
        return { canvas, context, pixels: context.getImageData(0, 0, canvas.width, canvas.height) };
    } finally {
        URL.revokeObjectURL(url);
    }
};

const isMostlyEmpty = ({ data }: ImageData): boolean => {
    let visible = 0;
    for (let i = 3; i < data.length; i += 4) {
        if (data[i] > 32) visible++;
    }
    return visible < (data.length / 4) * 0.005;
};

const distanceTo = (data: Uint8ClampedArray, pixel: number, [r, g, b]: Color): number =>
    Math.hypot(data[pixel * 4] - r, data[pixel * 4 + 1] - g, data[pixel * 4 + 2] - b);

const getBorderPixels = (width: number, height: number): number[] => {
    const border: number[] = [];
    for (let x = 0; x < width; x++) border.push(x, (height - 1) * width + x);
    for (let y = 1; y < height - 1; y++) border.push(y * width, y * width + width - 1);
    return border;
};

/** Finds the single colour that surrounds the picture, if there is one */
const findFlatBackground = ({ data, width, height }: ImageData): Color | 'transparent' | null => {
    const border = getBorderPixels(width, height);
    const opaque = border.filter((pixel) => data[pixel * 4 + 3] > 32);
    if (opaque.length < border.length * 0.4) return 'transparent';

    // Most common colour, grouped coarsely so compression noise doesn't split it
    const groups = new Map<number, { count: number; sum: Color }>();
    for (const pixel of opaque) {
        const [r, g, b] = data.subarray(pixel * 4, pixel * 4 + 3);
        const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
        const group = groups.get(key) ?? { count: 0, sum: [0, 0, 0] };
        group.count++;
        group.sum = [group.sum[0] + r, group.sum[1] + g, group.sum[2] + b];
        groups.set(key, group);
    }
    const { count, sum } = [...groups.values()].reduce((a, b) => (b.count > a.count ? b : a));
    const color: Color = [sum[0] / count, sum[1] / count, sum[2] / count];

    const matching = opaque.filter((pixel) => distanceTo(data, pixel, color) < FLAT_TOLERANCE).length;
    return matching >= opaque.length * 0.7 ? color : null;
};

const removeFlatBackground = (image: ImageData, background: Color, insideToo: boolean) => {
    const { data, width, height } = image;
    const original = data.slice();
    const removed = new Uint8Array(width * height);
    const matches = (pixel: number) =>
        original[pixel * 4 + 3] <= 32 || distanceTo(original, pixel, background) < FLAT_TOLERANCE;

    if (insideToo) {
        for (let pixel = 0; pixel < removed.length; pixel++) {
            if (matches(pixel)) removed[pixel] = 1;
        }
    } else {
        const queue: number[] = [];
        const visit = (pixel: number) => {
            if (!removed[pixel] && matches(pixel)) {
                removed[pixel] = 1;
                queue.push(pixel);
            }
        };
        getBorderPixels(width, height).forEach(visit);
        while (queue.length > 0) {
            const pixel = queue.pop()!;
            const x = pixel % width;
            if (x > 0) visit(pixel - 1);
            if (x < width - 1) visit(pixel + 1);
            if (pixel >= width) visit(pixel - width);
            if (pixel < width * (height - 1)) visit(pixel + width);
        }
    }

    const forNeighbours = (pixel: number, radius: number, callback: (neighbour: number) => void) => {
        const x = pixel % width;
        const y = (pixel - x) / width;
        for (let ny = Math.max(0, y - radius); ny <= Math.min(height - 1, y + radius); ny++) {
            for (let nx = Math.max(0, x - radius); nx <= Math.min(width - 1, x + radius); nx++) {
                callback(ny * width + nx);
            }
        }
    };

    for (let pixel = 0; pixel < removed.length; pixel++) {
        if (removed[pixel]) {
            data[pixel * 4 + 3] = 0;
            continue;
        }
        let onEdge = false;
        forNeighbours(pixel, EDGE_WIDTH, (neighbour) => {
            if (removed[neighbour]) onEdge = true;
        });
        if (!onEdge) continue;

        // Smooth edges are a mix of artwork and background. Take the artwork colour from the
        // least background-like pixel nearby, and turn the background's share into transparency.
        const distance = distanceTo(original, pixel, background);
        let strongest = pixel;
        let strongestDistance = distance;
        forNeighbours(pixel, EDGE_WIDTH + 1, (neighbour) => {
            if (removed[neighbour]) return;
            const neighbourDistance = distanceTo(original, neighbour, background);
            if (neighbourDistance > strongestDistance) {
                strongest = neighbour;
                strongestDistance = neighbourDistance;
            }
        });
        const share = distance / strongestDistance;
        if (share > 0.95) continue;
        data[pixel * 4] = original[strongest * 4];
        data[pixel * 4 + 1] = original[strongest * 4 + 1];
        data[pixel * 4 + 2] = original[strongest * 4 + 2];
        data[pixel * 4 + 3] = original[pixel * 4 + 3] * share;
    }
};

/** Returns the image as a PNG data URL with its background removed */
export const removeImageBackground = async (source: string, kind: ImageKind): Promise<string> => {
    const blob = await (await fetch(source)).blob();

    if (kind !== 'photo') {
        const { canvas, context, pixels } = await drawToCanvas(blob);
        const background = findFlatBackground(pixels);
        if (background === 'transparent') {
            throw new BackgroundRemovalError('This image already has a transparent background.');
        }
        if (background) {
            removeFlatBackground(pixels, background, kind === 'logo');
            if (isMostlyEmpty(pixels)) {
                throw new BackgroundRemovalError('Nothing would be left of this image, so it was not changed.');
            }
            context.putImageData(pixels, 0, 0);
            return canvas.toDataURL('image/png');
        }
    }

    const result = await removeBackground(blob);
    if (isMostlyEmpty((await drawToCanvas(result)).pixels)) {
        throw new BackgroundRemovalError('Could not find a subject in this image, so it was not changed.');
    }
    return readAsDataUrl(result);
};
