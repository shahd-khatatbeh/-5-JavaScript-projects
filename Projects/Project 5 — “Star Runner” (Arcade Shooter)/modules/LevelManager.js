// LevelManager.js - Manages game levels and progression starting from Level 0
export class LevelManager {
    constructor() {
        this.levels = new Map();
        this.currentLevel = 0; // Start from level 0
        this.defaultLevelData = {
            level: 0,
            name: "Space Training",
            gameSpeed: 1.0,
            enemySpawnRate: 2000,
            powerUpSpawnRate: 8000,
            enemyTypes: ['basic'],
            background: 'stars',
            music: 'level0'
        };
    }

    async loadLevels() {
        try {

            this.createDefaultLevels();
            
            // Simulate async loading
            await new Promise(resolve => setTimeout(resolve, 500));
            
            console.log(`Loaded ${this.levels.size} levels`);
            return true;
        } catch (error) {
            console.error('Failed to load levels:', error);
            this.createDefaultLevels(); // Fallback to defaults
            return false;
        }
    }

    createDefaultLevels() {
        this.levels.set(0, {
            level: 0,
            name: "Space Training",
            description: "Welcome to training, rookie pilot!",
            gameSpeed: 1.0,
            enemySpawnRate: 3500,
            powerUpSpawnRate: 12000,
            enemyTypes: ['basic'],
            maxEnemies: 2,
            background: 'stars',
            music: 'training',
            objectives: ['Score 500 points to reach Level 1', 'Learn the basics'],
            rewards: ['Basic training completed']
        });
        this.levels.set(1, {
            level: 1,
            name: "Space Frontier",
            description: "First real mission in the cosmos!",
            gameSpeed: 1.0,
            enemySpawnRate: 3000,
            powerUpSpawnRate: 10000,
            enemyTypes: ['basic'],
            maxEnemies: 3,
            background: 'stars',
            music: 'level1',
            objectives: ['Score 1000 points to reach Level 2', 'Destroy 10 enemies'],
            rewards: ['Speed boost unlocked']
        });
        this.levels.set(2, {
            level: 2,
            name: "Asteroid Field",
            description: "Navigate through the dangerous asteroid field",
            gameSpeed: 1.1,
            enemySpawnRate: 2500,
            powerUpSpawnRate: 9000,
            enemyTypes: ['basic', 'fast'],
            maxEnemies: 4,
            background: 'asteroids',
            music: 'level2',
            objectives: ['Score 1500 points to reach Level 3', 'Collect 3 power-ups'],
            rewards: ['Multi-shot unlocked']
        });
        this.levels.set(3, {
            level: 3,
            name: "Enemy Stronghold",
            description: "Heavy resistance ahead - tank units deployed",
            gameSpeed: 1.2,
            enemySpawnRate: 2000,
            powerUpSpawnRate: 8000,
            enemyTypes: ['basic', 'fast', 'tank'],
            maxEnemies: 5,
            background: 'nebula',
            music: 'level3',
            objectives: ['Score 2000 points to reach Level 4', 'Destroy 3 tank enemies'],
            rewards: ['Shield power-up unlocked']
        });
        this.levels.set(4, {
            level: 4,
            name: "Solar Storm",
            description: "Intense solar activity makes everything more chaotic",
            gameSpeed: 1.3,
            enemySpawnRate: 1800,
            powerUpSpawnRate: 7500,
            enemyTypes: ['basic', 'fast', 'tank'],
            maxEnemies: 6,
            background: 'solar',
            music: 'level4',
            objectives: ['Score 2500 points to reach Level 5', 'Maintain 3 lives'],
            rewards: ['Rapid fire unlocked']
        });
        this.levels.set(5, {
            level: 5,
            name: "Admiral's Fleet",
            description: "Face the enemy admiral's flagship",
            gameSpeed: 1.4,
            enemySpawnRate: 1500,
            powerUpSpawnRate: 7000,
            enemyTypes: ['basic', 'fast', 'tank', 'boss'],
            maxEnemies: 7,
            background: 'fleet',
            music: 'boss1',
            objectives: ['Score 3000 points to reach Level 6', 'Defeat the Admiral'],
            rewards: ['Plasma cannon unlocked'],
            isBossLevel: true
        });
        for (let i = 6; i <= 20; i++) {
            this.levels.set(i, {
                level: i,
                name: `Sector ${i}`,
                description: `Advanced combat zone ${i}`,
                gameSpeed: 1.0 + (i * 0.1),
                enemySpawnRate: Math.max(800, 3000 - (i * 100)),
                powerUpSpawnRate: Math.max(5000, 10000 - (i * 200)),
                enemyTypes: this.getEnemyTypesForLevel(i),
                maxEnemies: Math.min(10, 3 + i),
                background: this.getBackgroundForLevel(i),
                music: `level${Math.min(5, Math.ceil(i / 4))}`,
                objectives: [`Score ${(i + 1) * 500} points to reach Level ${i + 1}`, `Survive sector ${i}`],
                rewards: this.getRewardsForLevel(i),
                isBossLevel: i % 5 === 0
            });
        }
    }

    getEnemyTypesForLevel(level) {
        const types = ['basic'];
        
        if (level >= 2) types.push('fast');
        if (level >= 3) types.push('tank');
        if (level >= 5 && level % 5 === 0) types.push('boss');
        
        return types;
    }

    getBackgroundForLevel(level) {
        const backgrounds = ['stars', 'asteroids', 'nebula', 'solar', 'fleet'];
        return backgrounds[Math.floor(level / 4) % backgrounds.length];
    }

    getObjectivesForLevel(level) {
        const baseObjectives = [
            `Score ${(level + 1) * 500} points to reach Level ${level + 1}`,
            `Survive sector ${level}`
        ];
        
        if (level % 5 === 0 && level > 0) {
            baseObjectives.push('Defeat the boss');
        }
        
        return baseObjectives;
    }

    getRewardsForLevel(level) {
        const rewards = [];
        
        if (level === 1) rewards.push('Speed boost unlocked');
        if (level === 2) rewards.push('Multi-shot unlocked');
        if (level === 3) rewards.push('Shield unlocked');
        if (level === 5) rewards.push('Plasma cannon unlocked');
        if (level % 10 === 0) rewards.push('Extra life');
        
        return rewards;
    }

    // Get level data
    getLevel(levelNumber) {
        return this.levels.get(levelNumber) || this.createDynamicLevel(levelNumber);
    }

    getCurrentLevel() {
        return this.getLevel(this.currentLevel);
    }

    setCurrentLevel(levelNumber) {
        this.currentLevel = levelNumber;
    }

    getNextLevel() {
        return this.getLevel(this.currentLevel + 1);
    }

    hasNextLevel() {
        return this.levels.has(this.currentLevel + 1) || this.currentLevel < 100;
    }

    createDynamicLevel(levelNumber) {
        if (levelNumber > 100) levelNumber = 100; // Cap at level 100
        
        return {
            level: levelNumber,
            name: `Endless Sector ${levelNumber}`,
            description: `Procedurally generated combat zone`,
            gameSpeed: Math.min(3.0, 1.0 + (levelNumber * 0.05)),
            enemySpawnRate: Math.max(500, 2000 - (levelNumber * 50)),
            powerUpSpawnRate: Math.max(3000, 8000 - (levelNumber * 100)),
            enemyTypes: ['basic', 'fast', 'tank', 'boss'],
            maxEnemies: Math.min(15, 5 + levelNumber),
            background: this.getBackgroundForLevel(levelNumber),
            music: 'endless',
            objectives: [`Score ${(levelNumber + 1) * 500} points to reach Level ${levelNumber + 1}`, `Survive level ${levelNumber}`],
            rewards: levelNumber % 10 === 0 ? ['Bonus points'] : [],
            isBossLevel: levelNumber % 5 === 0,
            isEndless: true
        };
    }

    // Level progression
    advanceLevel() {
        this.currentLevel++;
        return this.getCurrentLevel();
    }

    // Get level statistics
    getLevelStats() {
        return {
            current: this.currentLevel,
            total: this.levels.size,
            hasNext: this.hasNextLevel(),
            isEndless: this.currentLevel > 20
        };
    }

    // Reset to first level (level 0)
    reset() {
        this.currentLevel = 0;
    }

    // Get all level names for UI
    getAllLevelNames() {
        const names = [];
        for (let [levelNum, levelData] of this.levels) {
            names.push({
                level: levelNum,
                name: levelData.name,
                isBoss: levelData.isBossLevel || false
            });
        }
        return names.sort((a, b) => a.level - b.level);
    }

    // Validate level data
    validateLevelData(levelData) {
        const required = [
            'level', 'name', 'gameSpeed', 'enemySpawnRate', 
            'powerUpSpawnRate', 'enemyTypes'
        ];
        
        return required.every(prop => levelData.hasOwnProperty(prop));
    }
}