export class Tree {
    constructor(typeConfig) {
        this.config = typeConfig;
        this.growth = 0; // seconds
        this.water = 100;
        this.weed = 0;
        this.happiness = 100;
    }

    update(dt) {
        // State deterioration
        this.water = Math.max(0, this.water - this.config.waterDecay * dt);
        this.weed = Math.min(100, this.weed + this.config.weedGrow * dt);
        this.happiness = Math.max(0, this.happiness - this.config.happyDecay * dt);

        // Growth logic (not constant)
        let growthMultiplier = 1.0;

        if (this.water < 20) growthMultiplier *= 0.2; // drought
        if (this.weed > 60) growthMultiplier *= 0.5; // weeds steal nutrients
        if (this.happiness < 30) growthMultiplier *= 0.7; // lonely

        // Critical state: growth stops
        if (this.water <= 0 || this.weed >= 100) growthMultiplier = 0;

        this.growth += dt * growthMultiplier;
    }

    getHealthStatus() {
        if (this.water <= 0) return '枯れそう (要：水)';
        if (this.weed >= 100) return '雑草まみれ (要：草むしり)';
        if (this.water < 20 || this.weed > 60 || this.happiness < 30) return '元気が無い';
        return '良好';
    }

    isComplete() {
        return this.growth >= this.config.time;
    }
}

