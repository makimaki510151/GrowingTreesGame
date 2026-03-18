import { TREE_TYPES } from './config.js';
import { gameState } from './state.js';

export function bindControls(onInteract) {
    const waterBtn = document.getElementById('btn-water');
    const petBtn = document.getElementById('btn-pet');

    if (waterBtn) waterBtn.addEventListener('click', () => onInteract('water'));
    if (petBtn) petBtn.addEventListener('click', () => onInteract('pet'));
}

export function setTreeTypeName(typeConfig) {
    document.getElementById('treeTypeName').innerText = typeConfig.name;
}

export function updateStatusUI() {
    if (!gameState.currentTree) return;

    const tree = gameState.currentTree;
    document.getElementById('treeStatus').innerText = tree.getHealthStatus();

    const progress = Math.min(100, (tree.growth / tree.config.time) * 100);
    document.getElementById('growth-bar-fill').style.width = `${progress}%`;
}

export function updateForestViewUI() {
    const view = document.getElementById('forest-view');
    view.innerHTML = '';

    gameState.grownTreeHistory.forEach((treeId) => {
        const config = TREE_TYPES.find((t) => t.id === treeId);
        if (!config) return;
        const span = document.createElement('span');
        span.className = 'mini-tree';
        span.innerText = config.emoji;
        view.appendChild(span);
    });

    view.scrollLeft = view.scrollWidth;

    document.getElementById('forestLevel').innerText = gameState.forestLevel;
    document.getElementById('totalTrees').innerText = gameState.grownTreeHistory.length;
}

