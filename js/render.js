import { ctx, viewport, getGroundY } from './world.js';
import { TREE_TYPES, GROUND_HEIGHT } from './config.js';

export function drawBackground(forestLevel) {
    // Clear is done in main loop.
    const skyB = Math.max(100, 235 - forestLevel * 5);
    ctx.fillStyle = `rgb(135, 206, ${skyB})`;
    ctx.fillRect(0, 0, viewport.w, viewport.h);
}

export function drawFarForest(grownTreeHistory) {
    const totalGrown = grownTreeHistory.length;
    ctx.font = '20px serif';
    ctx.textAlign = 'center';

    for (let i = 0; i < totalGrown; i++) {
        const x = (viewport.w / (totalGrown + 1)) * (i + 1);
        const config = TREE_TYPES.find((t) => t.id === grownTreeHistory[i]);
        if (!config) continue;
        ctx.globalAlpha = 0.3;
        ctx.fillText(config.emoji, x, viewport.h - 60);
        ctx.globalAlpha = 1.0;
    }
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function lerpColor(hexA, hexB, t) {
    const parse = (hex) => {
        const h = hex.replace('#', '');
        const n = parseInt(h, 16);
        return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    };
    const A = parse(hexA);
    const B = parse(hexB);
    const r = Math.round(lerp(A.r, B.r, t));
    const g = Math.round(lerp(A.g, B.g, t));
    const b = Math.round(lerp(A.b, B.b, t));
    return `rgb(${r},${g},${b})`;
}

export function drawGround(waterLevel = 100) {
    // 土の渇きを色で表現（乾燥ほど暗く、くすむ）
    const water = Math.max(0, Math.min(100, waterLevel));
    const dryness = 1 - water / 100; // 0=湿ってる, 1=乾いてる

    // 湿っている土 / 乾いている土の色を明確に分ける
    const wet = '#9B6B3D'; // 明るめブラウン
    const dry = '#6B3E1E'; // 暗めブラウン
    const veryDry = '#3E3E3E'; // 乾燥で灰色寄り

    // まず乾くと土が茶色っぽくなり、さらに乾くと灰色寄りに
    const t1 = Math.min(1, dryness / 0.7);
    const base = lerpColor(wet, dry, t1);
    const t2 = Math.max(0, (dryness - 0.7) / 0.3);
    const finalColor = lerpColor(base, veryDry, t2);

    ctx.fillStyle = finalColor;
    ctx.fillRect(0, getGroundY(), viewport.w, GROUND_HEIGHT);
}

export function drawTree(x, y, tree) {
    const scale = (tree.growth / tree.config.time) * 0.8 + 0.2;
    const type = tree.config.id;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (type === 'oak') {
        // trunk
        ctx.fillStyle = '#5D4037';
        ctx.fillRect(-15, -150, 30, 150);
        // leaves
        ctx.fillStyle = tree.water < 20 ? '#8B814C' : tree.config.color;
        ctx.beginPath();
        ctx.arc(0, -150, 60, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-40, -120, 50, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(40, -120, 50, 0, Math.PI * 2);
        ctx.fill();
    } else if (type === 'sakura') {
        ctx.fillStyle = '#6D4C41';
        ctx.fillRect(-10, -180, 20, 180);
        ctx.fillStyle = tree.water < 20 ? '#D2B48C' : tree.config.color;
        for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            ctx.arc(Math.sin(i) * 30, -180 + Math.cos(i) * 30, 50, 0, Math.PI * 2);
            ctx.fill();
        }
    } else if (type === 'bamboo') {
        ctx.fillStyle = tree.water < 20 ? '#BCB88A' : tree.config.color;
        const segs = 5;
        const segH = 200 / segs;
        for (let i = 0; i < segs; i++) {
            ctx.fillRect(-8, -i * segH - segH + 2, 16, segH - 4);
            ctx.fillStyle = '#004d00';
            ctx.fillRect(-10, -i * segH - segH, 20, 4); // node
            ctx.fillStyle = tree.water < 20 ? '#BCB88A' : tree.config.color;
        }
    }

    // lonely icon
    if (tree.happiness < 30 && (Date.now() % 1000 < 500)) {
        ctx.font = '40px sans-serif';
        ctx.fillText('💧', 50, -100);
    }

    ctx.restore();
}

