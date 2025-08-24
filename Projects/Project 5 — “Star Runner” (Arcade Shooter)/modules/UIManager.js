// UIManager.js - Handles all UI state changes and animations
export class UIManager {
    constructor() {
        this.elements = {};
    }

    init() {
        // Cache DOM elements
        this.elements = {
            mainMenu: document.getElementById('mainMenu'),
            settingsMenu: document.getElementById('settingsMenu'),
            gameUI: document.getElementById('gameUI'),
            pauseMenu: document.getElementById('pauseMenu'),
            gameOverMenu: document.getElementById('gameOverMenu'),
            loadingScreen: document.getElementById('loadingScreen'),
            
            // Displays
            scoreDisplay: document.getElementById('scoreDisplay'),
            livesDisplay: document.getElementById('livesDisplay'),
            levelDisplay: document.getElementById('levelDisplay'),
            highScoreDisplay: document.getElementById('highScoreDisplay'),
            finalScore: document.getElementById('finalScore'),
            newHighScore: document.getElementById('newHighScore'),
            loadingText: document.getElementById('loadingText')
        };
    }

    showMainMenu() {
        this.hideAll();
        this.show(this.elements.mainMenu);
    }

    showSettings() {
        this.hideAll();
        this.show(this.elements.settingsMenu);
    }

    showGame() {
        this.hideAll();
        this.show(this.elements.gameUI);
    }

    showPause() {
        this.show(this.elements.pauseMenu);
    }

    showGameOver(finalScore, isNewHighScore) {
        this.hideAll();
        this.elements.finalScore.textContent = finalScore.toLocaleString();
        
        if (isNewHighScore) {
            this.elements.newHighScore.classList.remove('d-none');
        } else {
            this.elements.newHighScore.classList.add('d-none');
        }
        
        this.show(this.elements.gameOverMenu);
    }

    showLoading(message = 'Loading...') {
        this.hideAll();
        this.elements.loadingText.textContent = message;
        this.show(this.elements.loadingScreen);
    }

    hideLoading() {
        this.hide(this.elements.loadingScreen);
    }

    updateLoadingText(text) {
        this.elements.loadingText.textContent = text;
    }

    updateScore(score) {
        this.elements.scoreDisplay.textContent = score.toLocaleString();
    }

    updateLives(lives) {
        this.elements.livesDisplay.textContent = lives;
    }

    updateLevel(level) {
        this.elements.levelDisplay.textContent = level;
    }

    updateHighScore(score) {
        this.elements.highScoreDisplay.textContent = score.toLocaleString();
    }

    hideAll() {
        Object.values(this.elements).forEach(element => {
            if (element && element.classList) {
                this.hide(element);
            }
        });
    }

    show(element) {
        if (element) {
            element.classList.remove('d-none');
            element.classList.add('fade-in');
            
            // Remove animation class after animation completes
            setTimeout(() => {
                element.classList.remove('fade-in');
            }, 500);
        }
    }

    hide(element) {
        if (element) {
            element.classList.add('d-none');
            element.classList.remove('fade-in');
        }
    }

    fadeOut(element, callback) {
        if (element) {
            element.classList.add('fade-out');
            setTimeout(() => {
                this.hide(element);
                element.classList.remove('fade-out');
                if (callback) callback();
            }, 500);
        }
    }
}