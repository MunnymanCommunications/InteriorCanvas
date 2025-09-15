/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

// Applies a sharpening effect to an image using a convolution matrix.
const applySharpen = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const weights = [0, -1, 0, -1, 5, -1, 0, -1, 0];
    const side = Math.round(Math.sqrt(weights.length));
    const halfSide = Math.floor(side / 2);

    const srcData = ctx.getImageData(0, 0, width, height);
    const dstData = ctx.createImageData(width, height);
    const src = srcData.data;
    const dst = dstData.data;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const dstOff = (y * width + x) * 4;
            let r = 0, g = 0, b = 0;

            for (let cy = 0; cy < side; cy++) {
                for (let cx = 0; cx < side; cx++) {
                    const scy = y + cy - halfSide;
                    const scx = x + cx - halfSide;

                    if (scy >= 0 && scy < height && scx >= 0 && scx < width) {
                        const srcOff = (scy * width + scx) * 4;
                        const wt = weights[cy * side + cx];
                        r += src[srcOff] * wt;
                        g += src[srcOff + 1] * wt;
                        b += src[srcOff + 2] * wt;
                    }
                }
            }

            dst[dstOff] = r;
            dst[dstOff + 1] = g;
            dst[dstOff + 2] = b;
            dst[dstOff + 3] = src[dstOff + 3]; // Keep original alpha
        }
    }

    ctx.putImageData(dstData, 0, 0);
};

/**
 * Enhances an image by applying a sharpening filter.
 * @param imageDataUrl The data URL of the image to enhance.
 * @returns A promise that resolves to the data URL of the enhanced image.
 */
export const enhanceImage = (imageDataUrl: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.src = imageDataUrl;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');

            if (!ctx) {
                return reject(new Error('Could not get canvas context.'));
            }
            
            ctx.drawImage(img, 0, 0);

            // Apply a sharpening filter
            applySharpen(ctx, canvas.width, canvas.height);
            
            resolve(canvas.toDataURL('image/jpeg', 0.98)); // Save with high quality
        };
        img.onerror = (err) => reject(new Error(`Image load error during enhancement: ${err}`));
    });
};
