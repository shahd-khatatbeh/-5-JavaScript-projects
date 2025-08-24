// Import all the required modules
import { GameEngine } from './modules/GameEngine.js';
import { LevelManager } from './modules/LevelManager.js';
import { AudioManager } from './modules/AudioManager.js';
import { StorageManager } from './modules/StorageManager.js';
import { UIManager } from './modules/UIManager.js';

class StarRunnerGame {
    constructor() {
        this.gameEngine = null;
        this.currentState = 'menu';
        this.gameSettings = {
            difficulty: 'normal',
            soundEnabled: true,
            volume: 0.5
        };
        
        // Initialize managers
        this.levelManager = new LevelManager();
        this.audioManager = new AudioManager();
        this.storageManager = new StorageManager();
        this.uiManager = new UIManager();
        
        // Game data from storage
        this.gameData = this.storageManager.getGameData();
        
        this.init();
    }

    async init() {
        try {
            console.log('Initializing Star Runner...');
            
            // Initialize UI Manager
            this.uiManager.init();
            
            // Load levels
            await this.levelManager.loadLevels();
            
            // Load settings
            this.gameSettings = this.storageManager.getSettings();
            this.audioManager.setEnabled(this.gameSettings.soundEnabled);
            this.audioManager.setVolume(this.gameSettings.volume);
            
            this.setupEventListeners();
            this.updateHighScoreDisplay();
            this.loadSettings();
            this.createStarField();
            
            console.log('Star Runner initialized successfully');
        } catch (error) {
            console.error('Failed to initialize game:', error);
        }
    }

    setupEventListeners() {
        // Menu buttons
        document.getElementById('startGameBtn')?.addEventListener('click', () => {
            console.log('Start game clicked');
            this.audioManager.initializeOnUserInteraction(); // Required for Chrome
            this.startGame();
        });

        document.getElementById('settingsBtn')?.addEventListener('click', () => {
            this.showSettings();
        });

        document.getElementById('saveSettingsBtn')?.addEventListener('click', () => {
            this.saveSettings();
        });

        document.getElementById('backToMenuBtn')?.addEventListener('click', () => {
            this.showMainMenu();
        });

        // Game buttons
        document.getElementById('pauseBtn')?.addEventListener('click', () => {
            this.pauseGame();
        });

        document.getElementById('resumeBtn')?.addEventListener('click', () => {
            this.resumeGame();
        });

        document.getElementById('mainMenuBtn')?.addEventListener('click', () => {
            this.exitToMainMenu();
        });

        // Game over buttons
        document.getElementById('playAgainBtn')?.addEventListener('click', () => {
            this.startGame();
        });

        document.getElementById('backToMainBtn')?.addEventListener('click', () => {
            this.showMainMenu();
        });

        // Keyboard events
        document.addEventListener('keydown', (e) => {
            if (this.currentState === 'playing' && this.gameEngine) {
                this.gameEngine.handleKeyDown(e);
            }
            
            if (e.key === 'Escape') {
                e.preventDefault();
                if (this.currentState === 'playing') {
                    this.pauseGame();
                } else if (this.currentState === 'paused') {
                    this.resumeGame();
                }
            }
        });

        document.addEventListener('keyup', (e) => {
            if (this.currentState === 'playing' && this.gameEngine) {
                this.gameEngine.handleKeyUp(e);
            }
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    async startGame() {
        console.log('Starting game...');
        this.currentState = 'loading';
        this.showLoading('Starting game...');
        
        try {
            // Initialize the advanced game engine with all features
            this.gameEngine = new GameEngine(
                this.gameSettings,
                this.levelManager,
                this.audioManager,
                {
                    onScoreUpdate: (score) => {
                        console.log('Score updated:', score);
                        this.updateScore(score);
                    },
                    onLivesUpdate: (lives) => {
                        console.log('Lives updated:', lives);
                        this.updateLives(lives);
                    },
                    onLevelUpdate: (level) => {
                        console.log('Level updated:', level);
                        this.updateLevel(level);
                    },
                    onGameOver: (finalScore) => {
                        console.log('Game over, final score:', finalScore);
                        this.onGameOver(finalScore);
                    }
                }
            );
            
            await this.gameEngine.init();

            this.gameEngine.enemySpawnTimer = 0;
        this.gameEngine.powerUpSpawnTimer = 0;
        this.gameEngine.levelTimer = 0;
            
            this.currentState = 'playing';
            this.showGame();
            this.hideLoading();
            
            // Small delay to ensure UI is ready
            setTimeout(() => {
                this.gameEngine.start();
                console.log('Game started successfully');
            }, 100);
            
        } catch (error) {
            console.error('Failed to start game:', error);
            this.hideLoading();
            this.showMainMenu();
        }
    }

    pauseGame() {
        if (this.currentState === 'playing' && this.gameEngine) {
            this.gameEngine.pause();
            this.currentState = 'paused';
            this.showPause();
        }
    }

    resumeGame() {
        if (this.currentState === 'paused' && this.gameEngine) {
            this.gameEngine.resume();
            this.currentState = 'playing';
            this.showGame();
        }
    }

    exitToMainMenu() {
        if (this.gameEngine) {
            this.gameEngine.stop();
            this.gameEngine = null;
        }
        this.currentState = 'menu';
        this.showMainMenu();
    }

    onGameOver(finalScore) {
        this.currentState = 'gameOver';
        
        // Update game statistics
        const gameResult = {
            score: finalScore,
            level: this.gameEngine ? this.gameEngine.level : 0
        };
        
        this.storageManager.updateGameStats(gameResult);
        
        // Check for new high score
        const isNewHighScore = this.storageManager.setHighScore(finalScore);
        this.gameData = this.storageManager.getGameData();

        if (this.gameEngine) {
        this.gameEngine.stop();
        this.gameEngine.enemySpawnTimer = 0;
        this.gameEngine.powerUpSpawnTimer = 0;
        this.gameEngine.levelTimer = 0;
        this.gameEngine = null;
        } 

        
        this.updateHighScoreDisplay();
        this.showGameOver(finalScore, isNewHighScore);
    }

    // UI Methods
    showMainMenu() {
        this.hideAll();
        document.getElementById('mainMenu')?.classList.remove('d-none');
        this.updateHighScoreDisplay();
    }

    showSettings() {
        this.hideAll();
        document.getElementById('settingsMenu')?.classList.remove('d-none');
    }

    showGame() {
        this.hideAll();
        document.getElementById('gameUI')?.classList.remove('d-none');
    }

    showPause() {
        document.getElementById('pauseMenu')?.classList.remove('d-none');
    }

    showGameOver(score, isNewHighScore) {
        this.hideAll();
        const gameOverMenu = document.getElementById('gameOverMenu');
        if (gameOverMenu) {
            gameOverMenu.classList.remove('d-none');
            document.getElementById('finalScore').textContent = score.toLocaleString();
            
            const newHighScoreEl = document.getElementById('newHighScore');
            if (isNewHighScore && newHighScoreEl) {
                newHighScoreEl.classList.remove('d-none');
            } else if (newHighScoreEl) {
                newHighScoreEl.classList.add('d-none');
            }
        }
    }

    showLoading(text) {
        this.hideAll();
        const loadingScreen = document.getElementById('loadingScreen');
        const loadingText = document.getElementById('loadingText');
        if (loadingScreen && loadingText) {
            loadingScreen.classList.remove('d-none');
            loadingText.textContent = text;
        }
    }

    hideLoading() {
        document.getElementById('loadingScreen')?.classList.add('d-none');
    }

    hideAll() {
        const overlays = ['mainMenu', 'settingsMenu', 'gameUI', 'pauseMenu', 'gameOverMenu', 'loadingScreen'];
        overlays.forEach(id => {
            document.getElementById(id)?.classList.add('d-none');
        });
    }

    loadSettings() {
        const diffSelect = document.getElementById('difficultySelect');
        const soundToggle = document.getElementById('soundToggle');
        
        if (diffSelect) diffSelect.value = this.gameSettings.difficulty;
        if (soundToggle) soundToggle.checked = this.gameSettings.soundEnabled;
    }

    saveSettings() {
        const diffSelect = document.getElementById('difficultySelect');
        const soundToggle = document.getElementById('soundToggle');
        
        if (diffSelect && soundToggle) {
            this.gameSettings.difficulty = diffSelect.value;
            this.gameSettings.soundEnabled = soundToggle.checked;
            
            // Apply audio settings
            this.audioManager.setEnabled(this.gameSettings.soundEnabled);
            
            // Save to storage
            this.storageManager.saveSettings(this.gameSettings);
        }
        
        this.showMainMenu();
    }

    updateHighScoreDisplay() {
        const display = document.getElementById('highScoreDisplay');
        if (display) {
            display.textContent = (this.gameData.highScore || 0).toLocaleString();
        }
    }

    updateScore(score) {
        const display = document.getElementById('scoreDisplay');
        if (display) {
            display.textContent = score.toLocaleString();
        }
    }

    updateLives(lives) {
        const display = document.getElementById('livesDisplay');
        if (display) {
            display.textContent = lives;
        }
    }

    updateLevel(level) {
        const display = document.getElementById('levelDisplay');
        if (display) {
            display.textContent = level;
        }
    }

    createStarField() {
        const starField = document.getElementById('starField');
        if (!starField) return;
        
        starField.innerHTML = '';
        
        for (let i = 0; i < 100; i++) {
            const star = document.createElement('div');
            star.className = 'star';
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            star.style.width = (Math.random() * 3 + 1) + 'px';
            star.style.height = star.style.width;
            star.style.animationDelay = Math.random() * 3 + 's';
            starField.appendChild(star);
        }
    }

    handleResize() {
        if (this.gameEngine) {
            this.gameEngine.handleResize();
        }
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌟 Initializing Star Runner Game...');
    const game = new StarRunnerGame();
    
    // Make game instance available globally
    window.starRunner = game;
    
    console.log('🌟 Star Runner Game Loaded!');
    console.log('Type "starRunner" in console for debug access');
});