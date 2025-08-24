// StorageManager.js - Handles game data persistence with localStorage
export class StorageManager {
    constructor() {
        this.storageKey = 'starRunner';
        this.defaultSettings = {
            difficulty: 'normal',
            soundEnabled: true,
            volume: 0.5
        };
        
        this.defaultGameData = {
            highScore: 0,
            gamesPlayed: 0,
            totalScore: 0,
            achievements: []
        };
        
        // Check if localStorage is available
        this.storageAvailable = this.checkStorageAvailability();
        
        if (!this.storageAvailable) {
            console.warn('localStorage not available, using memory storage');
            this.memoryStorage = this.initializeMemoryStorage();
        }
    }

    checkStorageAvailability() {
        try {
            const test = 'storageTest';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (error) {
            return false;
        }
    }

    initializeMemoryStorage() {
        return {
            settings: { ...this.defaultSettings },
            gameData: { ...this.defaultGameData }
        };
    }

    // Settings management with localStorage
    getSettings() {
        try {
            if (this.storageAvailable) {
                const stored = localStorage.getItem(`${this.storageKey}_settings`);
                if (stored) {
                    return { ...this.defaultSettings, ...JSON.parse(stored) };
                }
                return { ...this.defaultSettings };
            } else {
                return { ...this.memoryStorage.settings };
            }
        } catch (error) {
            console.warn('Failed to load settings from localStorage:', error);
            return { ...this.defaultSettings };
        }
    }

    saveSettings(settings) {
        try {
            if (this.storageAvailable) {
                const settingsToSave = { 
                    ...this.defaultSettings, 
                    ...settings 
                };
                localStorage.setItem(`${this.storageKey}_settings`, JSON.stringify(settingsToSave));
                return true;
            } else {
                this.memoryStorage.settings = { 
                    ...this.defaultSettings, 
                    ...settings 
                };
                return true;
            }
        } catch (error) {
            console.error('Failed to save settings to localStorage:', error);
            return false;
        }
    }

    // High score management with localStorage
    getHighScore() {
        try {
            if (this.storageAvailable) {
                const gameData = this.getGameData();
                return gameData.highScore || 0;
            } else {
                return this.memoryStorage.gameData.highScore || 0;
            }
        } catch (error) {
            console.warn('Failed to load high score:', error);
            return 0;
        }
    }

    setHighScore(score) {
        try {
            const currentHighScore = this.getHighScore();
            if (score > currentHighScore) {
                if (this.storageAvailable) {
                    const gameData = this.getGameData();
                    gameData.highScore = score;
                    localStorage.setItem(`${this.storageKey}_gameData`, JSON.stringify(gameData));
                } else {
                    this.memoryStorage.gameData.highScore = score;
                }
                return true; // New high score
            }
            return false; // Not a high score
        } catch (error) {
            console.error('Failed to save high score:', error);
            return false;
        }
    }

    // Game statistics with localStorage
    getGameData() {
        try {
            if (this.storageAvailable) {
                const stored = localStorage.getItem(`${this.storageKey}_gameData`);
                if (stored) {
                    return { ...this.defaultGameData, ...JSON.parse(stored) };
                }
                return { ...this.defaultGameData };
            } else {
                return { ...this.memoryStorage.gameData };
            }
        } catch (error) {
            console.warn('Failed to load game data from localStorage:', error);
            return { ...this.defaultGameData };
        }
    }

    updateGameStats(gameResult) {
        try {
            if (this.storageAvailable) {
                const gameData = this.getGameData();
                
                gameData.gamesPlayed = (gameData.gamesPlayed || 0) + 1;
                gameData.totalScore = (gameData.totalScore || 0) + gameResult.score;
                
                if (gameResult.score > gameData.highScore) {
                    gameData.highScore = gameResult.score;
                }
                
                if (!gameData.maxLevelReached || gameResult.level > gameData.maxLevelReached) {
                    gameData.maxLevelReached = gameResult.level;
                }
                
                localStorage.setItem(`${this.storageKey}_gameData`, JSON.stringify(gameData));
                return true;
            } else {
                const gameData = this.memoryStorage.gameData;
                gameData.gamesPlayed = (gameData.gamesPlayed || 0) + 1;
                gameData.totalScore = (gameData.totalScore || 0) + gameResult.score;
                
                if (gameResult.score > gameData.highScore) {
                    gameData.highScore = gameResult.score;
                }
                
                if (!gameData.maxLevelReached || gameResult.level > gameData.maxLevelReached) {
                    gameData.maxLevelReached = gameResult.level;
                }
                return true;
            }
        } catch (error) {
            console.error('Failed to update game stats:', error);
            return false;
        }
    }

    // Achievement system with localStorage
    unlockAchievement(achievementId) {
        try {
            if (this.storageAvailable) {
                const gameData = this.getGameData();
                
                if (!gameData.achievements.includes(achievementId)) {
                    gameData.achievements.push(achievementId);
                    localStorage.setItem(`${this.storageKey}_gameData`, JSON.stringify(gameData));
                    return true; // Achievement unlocked
                }
                return false; // Already unlocked
            } else {
                const gameData = this.memoryStorage.gameData;
                if (!gameData.achievements.includes(achievementId)) {
                    gameData.achievements.push(achievementId);
                    return true;
                }
                return false;
            }
        } catch (error) {
            console.error('Failed to unlock achievement:', error);
            return false;
        }
    }

    hasAchievement(achievementId) {
        try {
            if (this.storageAvailable) {
                const gameData = this.getGameData();
                return gameData.achievements.includes(achievementId);
            } else {
                return this.memoryStorage.gameData.achievements.includes(achievementId);
            }
        } catch (error) {
            console.warn('Failed to check achievement:', error);
            return false;
        }
    }

    getAchievements() {
        try {
            if (this.storageAvailable) {
                const gameData = this.getGameData();
                return [...gameData.achievements];
            } else {
                return [...this.memoryStorage.gameData.achievements];
            }
        } catch (error) {
            console.warn('Failed to load achievements:', error);
            return [];
        }
    }

    // Level progress with localStorage
    saveLevelProgress(levelData) {
        try {
            if (this.storageAvailable) {
                const gameData = this.getGameData();
                gameData.levelProgress = levelData;
                localStorage.setItem(`${this.storageKey}_gameData`, JSON.stringify(gameData));
                return true;
            } else {
                this.memoryStorage.gameData.levelProgress = levelData;
                return true;
            }
        } catch (error) {
            console.error('Failed to save level progress:', error);
            return false;
        }
    }

    getLevelProgress() {
        try {
            if (this.storageAvailable) {
                const gameData = this.getGameData();
                return gameData.levelProgress || null;
            } else {
                return this.memoryStorage.gameData.levelProgress || null;
            }
        } catch (error) {
            console.warn('Failed to load level progress:', error);
            return null;
        }
    }

    // Clear all data from localStorage
    clearAllData() {
        try {
            if (this.storageAvailable) {
                localStorage.removeItem(`${this.storageKey}_settings`);
                localStorage.removeItem(`${this.storageKey}_gameData`);
            } else {
                this.memoryStorage = this.initializeMemoryStorage();
            }
            return true;
        } catch (error) {
            console.error('Failed to clear data:', error);
            return false;
        }
    }

    // Export/Import data
    exportData() {
        try {
            if (this.storageAvailable) {
                const data = {
                    settings: this.getSettings(),
                    gameData: this.getGameData()
                };
                return JSON.stringify(data);
            } else {
                return JSON.stringify(this.memoryStorage);
            }
        } catch (error) {
            console.error('Failed to export data:', error);
            return null;
        }
    }

    importData(dataString) {
        try {
            const importedData = JSON.parse(dataString);
            
            if (this.validateImportedData(importedData)) {
                if (this.storageAvailable) {
                    this.saveSettings(importedData.settings);
                    localStorage.setItem(`${this.storageKey}_gameData`, JSON.stringify(importedData.gameData));
                } else {
                    this.memoryStorage = {
                        settings: { ...this.defaultSettings, ...importedData.settings },
                        gameData: { ...this.defaultGameData, ...importedData.gameData }
                    };
                }
                return true;
            }
            return false;
        } catch (error) {
            console.error('Failed to import data:', error);
            return false;
        }
    }

    validateImportedData(data) {
        return data && 
               typeof data === 'object' && 
               data.settings && 
               data.gameData &&
               typeof data.settings === 'object' &&
               typeof data.gameData === 'object';
    }

    // Get storage info
    getStorageInfo() {
        if (this.storageAvailable) {
            const settingsSize = localStorage.getItem(`${this.storageKey}_settings`)?.length || 0;
            const gameDataSize = localStorage.getItem(`${this.storageKey}_gameData`)?.length || 0;
            
            return {
                available: true,
                type: 'localStorage',
                size: settingsSize + gameDataSize,
                lastModified: Date.now()
            };
        } else {
            return {
                available: false,
                type: 'memory',
                size: JSON.stringify(this.memoryStorage).length,
                lastModified: Date.now()
            };
        }
    }
}