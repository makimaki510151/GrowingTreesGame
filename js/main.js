import { TREE_TYPES, WEED_PLUCK_DAMAGE } from './config.js';
import { gameState, animals } from './state.js';
import { Tree } from './entities/Tree.js';
import { Animal } from './entities/Animal.js';
import { playSound } from './audio.js';
import { canvas, viewport, resize, getGroundY, ctx } from './world.js';
import { initWeeds, drawWeeds, hitTestWeed } from './weeds.js';
import { spawnEffect, drawEffects } from './effects.js';
import { drawBackground, drawFarForest, drawGround, drawTree } from './render.js';
import { bindControls, setTreeTypeName, updateStatusUI, updateForestViewUI } from './ui.js';

function initNewTree() {
    const type = TREE_TYPES[Math.floor(Math.random() * TREE_TYPES.length)];
    gameState.currentTree = new Tree(type);
    setTreeTypeName(type);
    updateStatusUI();
}

function saveGame() {
    if (!gameState.currentTree) return;

    const data = {
        forestLevel: gameState.forestLevel,
        grownTreeHistory: gameState.grownTreeHistory,
        currentTreeData: {
            typeId: gameState.currentTree.config.id,
            growth: gameState.currentTree.growth,
            water: gameState.currentTree.water,
            weed: gameState.currentTree.weed,
            happiness: gameState.currentTree.happiness
        },
        lastUpdate: Date.now()
    };

    localStorage.setItem('tinyForestSave_v2', JSON.stringify(data));
}

function loadGame() {
    const saved = localStorage.getItem('tinyForestSave_v2');
    if (!saved) {
        initNewTree();
        updateForestViewUI();
        return;
    }

    const data = JSON.parse(saved);
    gameState.forestLevel = data.forestLevel;
    gameState.grownTreeHistory = data.grownTreeHistory;

    const typeConfig = TREE_TYPES.find((t) => t.id === data.currentTreeData.typeId);
    gameState.currentTree = new Tree(typeConfig || TREE_TYPES[0]);
    gameState.currentTree.growth = data.currentTreeData.growth;
    gameState.currentTree.water = data.currentTreeData.water;
    gameState.currentTree.weed = data.currentTreeData.weed;
    gameState.currentTree.happiness = data.currentTreeData.happiness;

    setTreeTypeName(gameState.currentTree.config);

    const now = Date.now();
    const dt = (now - data.lastUpdate) / 1000;
    if (dt > 10) {
        // Offline penalty (no growth)
        gameState.currentTree.water = Math.max(
            0,
            gameState.currentTree.water - gameState.currentTree.config.waterDecay * dt
        );
        gameState.currentTree.weed = Math.min(
            100,
            gameState.currentTree.weed + gameState.currentTree.config.weedGrow * dt
        );
        gameState.currentTree.happiness = Math.max(
            0,
            gameState.currentTree.happiness - gameState.currentTree.config.happyDecay * dt
        );
    }

    updateStatusUI();
    updateForestViewUI();
}

function interact(type) {
    if (!gameState.currentTree) return;
    const tree = gameState.currentTree;

    switch (type) {
        case 'water':
            tree.water = 100;
            spawnEffect({ x: viewport.w / 2, y: viewport.h / 2, type: 'drop', life: 1 });
            break;
        case 'pet':
            tree.happiness = 100;
            spawnEffect({ x: viewport.w / 2, y: viewport.h / 2 - 50, type: 'heart', life: 1 });
            break;
    }

    playSound(type);
    updateStatusUI();
    saveGame();
}

function spawnAnimal() {
    if (gameState.forestLevel < 1) return;

    const groundY = getGroundY();
    const roll = Math.random() * gameState.forestLevel;

    if (roll > 10 && !animals.some((a) => a.type === 'deer')) {
        animals.push(new Animal('deer', groundY));
    } else if (roll > 5 && animals.filter((a) => a.type === 'rabbit').length < 2) {
        animals.push(new Animal('rabbit', groundY));
    } else if (roll > 1 && animals.filter((a) => a.type === 'bird').length < 3) {
        // birds are higher
        animals.push(new Animal('bird', groundY - 50 - Math.random() * 100));
    }
}

let lastFrameTime = Date.now();
let lastPluckAt = 0;

function pluckWeedAt(x, y) {
    if (!gameState.currentTree) return;
    const tree = gameState.currentTree;
    if (tree.weed <= 0) return;

    const idx = hitTestWeed(x, y, tree.weed);
    if (idx === null) return;

    tree.weed = Math.max(0, tree.weed - WEED_PLUCK_DAMAGE);
    spawnEffect({ x, y: y + 10, type: 'smoke', life: 1 });
    playSound('weed');
    updateStatusUI();
    saveGame();
}

function setupWeedTap() {
    canvas.addEventListener('pointerdown', (e) => {
        if (Date.now() - lastPluckAt < 120) return;
        if (!gameState.currentTree) return;

        const rect = canvas.getBoundingClientRect();
        const px = (e.clientX - rect.left) * (viewport.w / rect.width);
        const py = (e.clientY - rect.top) * (viewport.h / rect.height);

        const before = gameState.currentTree.weed;
        pluckWeedAt(px, py);
        const after = gameState.currentTree.weed;
        if (after !== before) lastPluckAt = Date.now();
    });
}

function loop() {
    const now = Date.now();
    const dt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;

    // Update
    if (gameState.currentTree) {
        gameState.currentTree.update(dt);

        if (gameState.currentTree.isComplete()) {
            playSound('complete');
            gameState.grownTreeHistory.push(gameState.currentTree.config.id);
            gameState.forestLevel = Math.floor(gameState.grownTreeHistory.length / 3);

            initNewTree();
            updateForestViewUI();
        }
    }

    if (Math.random() < 0.005) spawnAnimal();
    animals.forEach((a, i) => {
        a.update(dt);
        if (a.isOffscreen()) animals.splice(i, 1);
    });

    updateStatusUI();
    saveGame();

    // Draw
    ctxClear();
    drawBackground(gameState.forestLevel);
    drawFarForest(gameState.grownTreeHistory);
    drawGround(gameState.currentTree ? gameState.currentTree.water : 100);
    drawWeeds(gameState.currentTree ? gameState.currentTree.weed : 0);

    // Animals (back)
    animals.filter((a) => a.type === 'bird').forEach((a) => a.draw());

    // Tree
    if (gameState.currentTree) drawTree(viewport.w / 2, getGroundY(), gameState.currentTree);

    // Animals (front)
    animals.filter((a) => a.type !== 'bird').forEach((a) => a.draw());

    drawEffects(dt);

    requestAnimationFrame(loop);
}

function ctxClear() {
    // With world.js setTransform, coordinates are in CSS pixels.
    ctx.clearRect(0, 0, viewport.w, viewport.h);
}

// --- Bootstrap ---
function start() {
    // resize/weeds init
    resize();
    initWeeds();

    window.addEventListener('resize', () => {
        resize();
        initWeeds();
    });

    bindControls(interact);
    setupWeedTap();

    loadGame();
    requestAnimationFrame(loop);
}

start();

