export const TREE_TYPES = [
    // 成長完了まで最低1時間（秒）
    { id: 'oak', name: '樫の木', emoji: '🌳', time: 3600, waterDecay: 0.05, weedGrow: 0.03, happyDecay: 0.02, color: '#228B22' },
    { id: 'sakura', name: '桜の木', emoji: '🌸', time: 5400, waterDecay: 0.07, weedGrow: 0.05, happyDecay: 0.04, color: '#FFB7C5' },
    { id: 'bamboo', name: '竹', emoji: '🎍', time: 3600, waterDecay: 0.03, weedGrow: 0.08, happyDecay: 0.01, color: '#006400' }
];

export const GROUND_HEIGHT = 50;
export const GROUND_Y_OFFSET = 0; // reserved for future tweaks
export const WEED_PLUCK_DAMAGE = 12; // weed level reduction per tap
export const WEED_MAX_INSTANCES = 60; // visible/tappable weeds at weed=100

