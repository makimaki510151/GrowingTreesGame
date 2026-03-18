export const canvas = document.getElementById('gameCanvas');
export const ctx = canvas.getContext('2d');

export const viewport = {
    w: 0,
    h: 0,
    dpr: window.devicePixelRatio || 1
};

export function getGroundY() {
    return viewport.h - 50;
}

export function resize() {
    viewport.dpr = window.devicePixelRatio || 1;
    viewport.w = window.innerWidth;
    viewport.h = window.innerHeight;

    canvas.width = Math.floor(viewport.w * viewport.dpr);
    canvas.height = Math.floor(viewport.h * viewport.dpr);

    // Reset transform to avoid cumulative scaling on resize.
    ctx.setTransform(viewport.dpr, 0, 0, viewport.dpr, 0, 0);

    canvas.style.width = viewport.w + 'px';
    canvas.style.height = viewport.h + 'px';
}

