import { ctx } from './world.js';
import { effects } from './state.js';

export function spawnEffect(effect) {
    effects.push(effect);
}

export function drawEffects(dt) {
    ctx.save();

    effects.forEach((ef, i) => {
        ef.life -= dt;
        if (ef.life <= 0) {
            effects.splice(i, 1);
            return;
        }

        ctx.globalAlpha = ef.life;
        ctx.font = '30px serif';
        ctx.textAlign = 'center';

        if (ef.type === 'heart') ctx.fillText('❤️', ef.x, ef.y - (1 - ef.life) * 50);
        if (ef.type === 'drop') ctx.fillText('💧', ef.x + Math.sin(ef.life * 10) * 20, ef.y - (1 - ef.life) * 100);
        if (ef.type === 'smoke') {
            ctx.fillStyle = 'gray';
            ctx.beginPath();
            ctx.arc(
                ef.x + (Math.random() * 40 - 20),
                ef.y - (1 - ef.life) * 50,
                20 * (1 - ef.life),
                0,
                Math.PI * 2
            );
            ctx.fill();
        }
    });

    ctx.restore();
}

