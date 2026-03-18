import { ctx, viewport } from '../world.js';

export class Animal {
    constructor(type, y) {
        this.type = type; // 'bird', 'rabbit', 'deer'
        this.emoji = { bird: '🐤', rabbit: '🐇', deer: '🦌' }[type];
        this.size = { bird: 20, rabbit: 30, deer: 50 }[type];

        this.x = Math.random() < 0.5 ? -50 : viewport.w + 50;
        this.y = y - this.size;

        this.speed = (Math.random() * 20 + 10) * (this.x < 0 ? 1 : -1);
        this.targetX = viewport.w / 2 + (Math.random() * 200 - 100);

        this.state = 'walking'; // walking, stopping, leaving
        this.stopTime = 0;
    }

    update(dt) {
        if (this.state === 'walking') {
            this.x += this.speed * dt;
            const passed =
                (this.speed > 0 && this.x > this.targetX) ||
                (this.speed < 0 && this.x < this.targetX);

            if (passed) {
                this.x = this.targetX;
                this.state = 'stopping';
                this.stopTime = Math.random() * 10 + 5;
            }
        } else if (this.state === 'stopping') {
            this.stopTime -= dt;
            if (this.stopTime <= 0) {
                this.state = 'leaving';
                this.speed = Math.abs(this.speed) * (this.targetX > viewport.w / 2 ? 1 : -1);
            }
        } else if (this.state === 'leaving') {
            this.x += this.speed * dt;
        }
    }

    draw() {
        ctx.font = `${this.size}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';

        ctx.save();
        ctx.translate(this.x, this.y + this.size);
        if (this.speed < 0) ctx.scale(-1, 1);
        ctx.fillText(this.emoji, 0, 0);
        ctx.restore();
    }

    isOffscreen() {
        return this.state === 'leaving' && (this.x < -100 || this.x > viewport.w + 100);
    }
}

