import { ctx, viewport, getGroundY } from './world.js';
import { WEED_MAX_INSTANCES } from './config.js';

const HIT_Y_PADDING = 6;
const HIT_X_PADDING = 10; // 判定を広げる

let weedInstances = [];

function computeAliveCount(weedLevel) {
    const level = Math.max(0, Math.min(100, weedLevel));
    return Math.round((level / 100) * weedInstances.length);
}

function weedColor(i) {
    // 少しだけ色味を変えて「雑草っぽさ」を出す
    const palettes = ['#1a4a15', '#2f6b25', '#154012'];
    return palettes[i % palettes.length];
}

export function initWeeds() {
    const centerX = viewport.w / 2;
    const range = Math.min(240, Math.max(120, viewport.w * 0.28));
    const baseY = getGroundY();

    weedInstances = Array.from({ length: WEED_MAX_INSTANCES }, (_, i) => {
        const h = 10 + Math.random() * 18;
        const spread = 4 + Math.random() * 9;
        const tilt = (Math.random() * 2 - 1) * 0.6;
        return {
            x: centerX + (Math.random() * 2 - 1) * range,
            h,
            spread,
            tilt,
            baseY,
            seed: i
        };
    });
}

function ensureWeeds() {
    if (weedInstances.length === 0) initWeeds();
}

function drawWeedBlade(x0, y0, x1, y1, width, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 2, x1, y1);
    ctx.stroke();
}

export function drawWeeds(weedLevel) {
    ensureWeeds();

    const baseY = getGroundY();
    const aliveCount = computeAliveCount(weedLevel);

    for (let i = 0; i < aliveCount; i++) {
        const w = weedInstances[i];
        const topY = baseY - w.h;

        // 1本あたり複数の茎で雑草っぽくする
        const bladeCount = 2 + (w.seed % 2);
        for (let b = 0; b < bladeCount; b++) {
            const angleOffset = (b - (bladeCount - 1) / 2) * 0.25;
            const x1 = w.x + (w.spread * (b - 0.5)) - w.h * w.tilt * (1 + angleOffset);
            const y1 = topY;
            drawWeedBlade(
                w.x + (b - 0.5) * 2,
                baseY,
                x1,
                y1,
                2 + (w.h / 30),
                weedColor(i)
            );
        }
    }
}

export function hitTestWeed(x, y, weedLevel) {
    ensureWeeds();

    const aliveCount = computeAliveCount(weedLevel);
    const baseY = getGroundY();

    for (let i = 0; i < aliveCount; i++) {
        const w = weedInstances[i];
        const topY = baseY - w.h;

        // 判定の許容範囲を広げる（タップしやすくする）
        if (y < topY - HIT_Y_PADDING || y > baseY + HIT_Y_PADDING) continue;

        // 高さが上がるほど横に広がるイメージ
        const t = (y - topY) / w.h; // 0..1付近
        const clamped = Math.max(0, Math.min(1, t));
        const halfWidth = w.spread * (1 - clamped) + HIT_X_PADDING;

        if (Math.abs(x - w.x) <= halfWidth) return i;
    }

    return null;
}

