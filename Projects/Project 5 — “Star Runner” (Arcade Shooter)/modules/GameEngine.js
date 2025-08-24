// GameEngine.js - Core game logic and rendering
import { Player } from './Player.js';
import { Enemy, FastEnemy, TankEnemy, BossEnemy, EnemyFactory } from './Enemy.js';
import { Bullet, LaserBullet, PlasmaBullet } from './Bullet.js';
import { PowerUp, RarePowerUp } from './PowerUp.js';
import { ParticleSystem } from './ParticleSystem.js';
import { EventBus } from './EventBus.js';

export class GameEngine {
    constructor(settings, levelManager, audioManager, callbacks) {
        this.canvas = null;
        this.ctx = null;
        this.settings = settings;
        this.levelManager = levelManager;
        this.audioManager = audioManager;
        this.callbacks = callbacks;
        
        // Game state - Start from level 1 (display level 1, but internal level 0)
        this.isRunning = false;
        this.isPaused = false;
        this.score = 0;
        this.lives = 3;
        this.level = 1; // Display level starts from 1
        this.internalLevel = 0; // Internal level for calculations
        this.gameSpeed = 1;
        this.lastEnemySpawn = 0;
        this.lastPowerUpSpawn = 0;
        
        // Game objects
        this.player = null;
        this.enemies = [];
        this.bullets = [];
        this.enemyBullets = [];
        this.powerUps = [];
        this.particles = new ParticleSystem();
        
        // Input handling
        this.keys = {};
        
        // Timing
        this.lastTime = 0;
        this.enemySpawnTimer = 0;
        this.powerUpSpawnTimer = 0;
        this.levelTimer = 0;
        this.enemySpawnRate = 1000;
        this.powerUpSpawnRate = 8000;
        
        // Event system
        this.eventBus = new EventBus();
        this.setupEventHandlers();
        
        // Animation frame ID
        this.animationId = null;
    }

    async init() {
        this.canvas = document.getElementById('gameCanvas');
        if (!this.canvas) {
            throw new Error('Game canvas not found');
        }
        
        this.ctx = this.canvas.getContext('2d');
        
        // Set canvas size
        this.canvas.width = 800;
        this.canvas.height = 600;
        
        // Initialize player
        this.player = new Player(
            this.canvas.width / 2,
            this.canvas.height - 50,
            this.eventBus
        );
        
        // Reset game state
        this.resetGameState();
        
        // Load level 0 settings but display as level 1
        this.levelManager.setCurrentLevel(0);
        const levelData = this.levelManager.getCurrentLevel();
        this.applyLevelSettings(levelData);
        
        console.log('Game Engine initialized');
    }

    setupEventHandlers() {
        this.eventBus.on('player-shoot', (data) => {
            this.createPlayerBullet(data.x, data.y);
        });

        this.eventBus.on('enemy-destroyed', (data) => {
            this.addScore(data.points);
            this.particles.createExplosion(data.x, data.y, '#ff6b6b');
            this.audioManager.playSound('explosion');
        });

        this.eventBus.on('player-hit', () => {
            this.playerHit();
        });

        this.eventBus.on('powerup-collected', (data) => {
            this.applyPowerUp(data.type);
        });
    }

    resetGameState() {
        this.score = 0;
        this.lives = 3;
        this.level = 1; // Display level starts from 1
        this.internalLevel = 0; // Internal level for calculations
        this.enemies = [];
        this.bullets = [];
        this.enemyBullets = [];
        this.powerUps = [];
        this.enemySpawnTimer = 0;
        this.powerUpSpawnTimer = 0;
        this.levelTimer = 0;
        
         this.enemySpawnRate = 1000;

        // Clear particles
        this.particles.clear();
        
        // Update UI immediately
        this.updateCallbacks();
    }

    applyLevelSettings(levelData) {
        this.gameSpeed = levelData.gameSpeed || 1;
         this.enemySpawnRate = Math.min(levelData.enemySpawnRate || 1000, 2000);
        this.powerUpSpawnRate = levelData.powerUpSpawnRate || 8000;
        
        console.log(`Applied level ${levelData.level} settings:`, levelData);
    }

    start() {
        this.isRunning = true;
        this.isPaused = false;
        this.lastTime = performance.now();

         this.enemySpawnTimer = 0;
    this.powerUpSpawnTimer = 0;
    this.levelTimer = 0;
        
        // Reset player position
        this.player.x = this.canvas.width / 2 - this.player.width / 2;
        this.player.y = this.canvas.height - this.player.height - 20;
        
        // Update UI immediately when game starts
        this.updateCallbacks();
        
        this.gameLoop();
        console.log('Game loop started');
    }

    pause() {
        this.isPaused = true;
    }

    resume() {
        this.isPaused = false;
        this.lastTime = performance.now();
        if (this.isRunning) {
            this.gameLoop();
        }
    }

    stop() {
        this.isRunning = false;
        this.isPaused = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    gameLoop(currentTime = 0) {
        if (!this.isRunning || this.isPaused) return;

        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        const clampedDeltaTime = Math.min(deltaTime, 50);

        this.update(clampedDeltaTime);
        this.render();

        // Check game over
        if (this.lives <= 0) {
            this.stop();
            this.callbacks.onGameOver(this.score);
            return;
        }

        this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
    }

    update(deltaTime) {
       const timestamp = performance.now();
    
    // Update player
    this.player.update(deltaTime, this.keys);

    // Spawn enemies
    if (timestamp - this.lastEnemySpawn > this.enemySpawnRate) {
        this.spawnEnemy();
        this.lastEnemySpawn = timestamp;
    }

    // Spawn power-ups
    if (timestamp - this.lastPowerUpSpawn > this.powerUpSpawnRate) {
        this.spawnPowerUp();
        this.lastPowerUpSpawn = timestamp;
    }
    
        // Update game objects
        this.updateEnemies(deltaTime);
        this.updateBullets(deltaTime);
        this.updatePowerUps(deltaTime);
        this.particles.update(deltaTime);

        // Check collisions
        this.checkCollisions();

        // Level progression - increase level every 500 points
        this.checkLevelProgression();

        // Clean up off-screen objects
        this.cleanup();
    }

    updateEnemies(deltaTime) {
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.update(deltaTime);

            // Boss enemies can shoot
            if (enemy instanceof BossEnemy && Math.random() < 0.001) {
                this.createEnemyBullet(enemy.x + enemy.width / 2, enemy.y + enemy.height);
            }
            // Regular enemy shooting (less frequent)
            else if (Math.random() < 0.0003) {
                this.createEnemyBullet(enemy.x + enemy.width / 2, enemy.y + enemy.height);
            }

            // Remove enemies that are off-screen
            if (enemy.y > this.canvas.height + 50) {
                this.enemies.splice(i, 1);
            }
        }
    }

    updateBullets(deltaTime) {
        // Update player bullets
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            bullet.update(deltaTime);

            if (bullet.isOffScreen(this.canvas.height)) {
                this.bullets.splice(i, 1);
            }
        }

        // Update enemy bullets
        for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
            const bullet = this.enemyBullets[i];
            bullet.update(deltaTime);

            if (bullet.isOffScreen(this.canvas.height)) {
                this.enemyBullets.splice(i, 1);
            }
        }
    }

    updatePowerUps(deltaTime) {
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const powerUp = this.powerUps[i];
            powerUp.update(deltaTime);

            if (powerUp.isOffScreen(this.canvas.height)) {
                this.powerUps.splice(i, 1);
            }
        }
    }

    checkCollisions() {
        // Player bullets vs enemies
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            
            for (let j = this.enemies.length - 1; j >= 0; j--) {
                const enemy = this.enemies[j];
                
                if (this.checkCollision(bullet, enemy)) {
                    this.bullets.splice(i, 1);
                    
                    // Check if enemy is destroyed
                    if (enemy.takeDamage(bullet.damage)) {
                        this.enemies.splice(j, 1);
                        this.eventBus.emit('enemy-destroyed', {
                            x: enemy.x + enemy.width / 2,
                            y: enemy.y + enemy.height / 2,
                            points: enemy.points
                        });
                    }
                    break;
                }
            }
        }

        // Enemy bullets vs player
        for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
            const bullet = this.enemyBullets[i];
            
            if (this.checkCollision(bullet, this.player)) {
                this.enemyBullets.splice(i, 1);
                this.eventBus.emit('player-hit');
            }
        }

        // Enemies vs player
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            
            if (this.checkCollision(enemy, this.player)) {
                this.enemies.splice(i, 1);
                this.eventBus.emit('player-hit');
            }
        }

        // Power-ups vs player
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const powerUp = this.powerUps[i];
            
            if (this.checkCollision(powerUp, this.player)) {
                this.powerUps.splice(i, 1);
                this.eventBus.emit('powerup-collected', { type: powerUp.type });
            }
        }
    }

    checkCollision(obj1, obj2) {
        return obj1.x < obj2.x + obj2.width &&
               obj1.x + obj1.width > obj2.x &&
               obj1.y < obj2.y + obj2.height &&
               obj1.y + obj1.height > obj2.y;
    }

    spawnEnemy() {
        const x = Math.random() * (this.canvas.width - 40);
        const enemyType = EnemyFactory.getRandomEnemyType(this.internalLevel);
        const enemy = EnemyFactory.createEnemy(enemyType, x, -40, this.internalLevel);
        this.enemies.push(enemy);
        console.log('Enemy spawned:', enemy);
    }

    spawnPowerUp() {
        if (Math.random() < 0.3) { // 30% chance
            const x = Math.random() * (this.canvas.width - 30);
            const powerUp = new PowerUp(x, -30);
            this.powerUps.push(powerUp);
        }
    }

    createPlayerBullet(x, y) {
        const bullet = new Bullet(x, y, -400, '#00ff00');
        this.bullets.push(bullet);
        this.audioManager.playSound('shoot');
    }

    createEnemyBullet(x, y) {
        const bullet = new Bullet(x, y, 300, '#ff0000');
        this.enemyBullets.push(bullet);
    }

    playerHit() {
        if (this.player.takeDamage()) {
            this.lives--;
            this.particles.createExplosion(
                this.player.x + this.player.width / 2,
                this.player.y + this.player.height / 2,
                '#ff6b6b'
            );
            
            this.audioManager.playSound('playerHit');

            if (this.lives > 0) {
                this.callbacks.onLivesUpdate(this.lives);
                // Brief invincibility
                this.player.makeInvincible(2000);
            }
        }
    }

    applyPowerUp(type) {
        const powerUpEffects = {
            speed: () => this.player.applySpeedBoost(5000),
            health: () => {
                this.lives = Math.min(this.lives + 1, 5);
                this.callbacks.onLivesUpdate(this.lives);
            },
            multishot: () => this.player.applyMultiShot(10000),
            shield: () => this.player.applyShield(8000)
        };

        if (powerUpEffects[type]) {
            powerUpEffects[type]();
        }

        this.particles.createPowerUpEffect(
            this.player.x + this.player.width / 2,
            this.player.y + this.player.height / 2,
            '#00ff00'
        );
        
        this.audioManager.playSound('powerup');
    }

    addScore(points) {
        this.score += points * this.level; // Use display level for multiplier
        this.callbacks.onScoreUpdate(this.score);
    }

    checkLevelProgression() {
        // Level up every 500 points - display level starts from 1
        const newDisplayLevel = Math.floor(this.score / 500) + 1;
        
        if (newDisplayLevel > this.level) {
            this.level = newDisplayLevel; // Display level
            this.internalLevel = this.level - 1; // Internal level for calculations
            
            this.callbacks.onLevelUpdate(this.level);
            this.levelManager.setCurrentLevel(this.internalLevel);
            
            // Load next level
            const levelData = this.levelManager.getLevel(this.internalLevel);
            if (levelData) {
                this.applyLevelSettings(levelData);
            }
            
            console.log(`Level up! Display level: ${this.level}, Internal level: ${this.internalLevel}, Score: ${this.score}`);
        }
    }

    cleanup() {
        // Remove off-screen objects to prevent memory leaks
        this.bullets = this.bullets.filter(bullet => !bullet.isOffScreen(this.canvas.height));
        this.enemyBullets = this.enemyBullets.filter(bullet => !bullet.isOffScreen(this.canvas.height));
        this.enemies = this.enemies.filter(enemy => enemy.y < this.canvas.height + 100);
        this.powerUps = this.powerUps.filter(powerUp => !powerUp.isOffScreen(this.canvas.height));
    }

    render() {
        // Clear canvas with starfield effect
        this.ctx.fillStyle = '#000011';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw animated stars
        this.drawAnimatedStars();

        // Render game objects with their proper shapes
        this.player.render(this.ctx);
        console.log('Enemies count:', this.enemies.length);
        this.enemies.forEach(enemy => enemy.render(this.ctx));
        this.bullets.forEach(bullet => bullet.render(this.ctx));
        this.enemyBullets.forEach(bullet => bullet.render(this.ctx));
        this.powerUps.forEach(powerUp => powerUp.render(this.ctx));
        
        this.particles.render(this.ctx);
        
        // Draw UI overlays
        this.drawGameInfo();
    }

    drawAnimatedStars() {
        // Enhanced moving star effect
        this.ctx.fillStyle = '#ffffff';
        const time = Date.now() * 0.0001;
        
        for (let i = 0; i < 50; i++) {
            const x = (i * 37) % this.canvas.width;
            const y = ((i * 43 + time * 5000) % (this.canvas.height + 100)) - 50;
            const size = (i % 3) + 1;
            const opacity = 0.3 + (i % 4) * 0.2;
            
            this.ctx.globalAlpha = opacity;
            this.ctx.fillRect(x, y, size, size);
        }
        this.ctx.globalAlpha = 1.0;
    }

    drawGameInfo() {
        // Draw level info in corner
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '14px Arial';
        this.ctx.textAlign = 'left';
        
        const levelData = this.levelManager.getCurrentLevel();
        if (levelData) {
            this.ctx.fillText(`Level ${this.level}: ${levelData.name}`, 10, this.canvas.height - 10);
        }
    }

    updateCallbacks() {
        // Force update all UI elements
        if (this.callbacks.onScoreUpdate) {
            this.callbacks.onScoreUpdate(this.score);
        }
        if (this.callbacks.onLivesUpdate) {
            this.callbacks.onLivesUpdate(this.lives);
        }
        if (this.callbacks.onLevelUpdate) {
            this.callbacks.onLevelUpdate(this.level);
        }
    }

    handleKeyDown(e) {
        this.keys[e.key] = true;
        
       if (e.key === ' ' || e.key === 'Spacebar') {
    e.preventDefault();
    this.eventBus.emit('player-shoot', {
        x: this.player.x + this.player.width / 2 - 2,
        y: this.player.y
    });
}
    }

    handleKeyUp(e) {
        this.keys[e.key] = false;
    }

    handleResize() {
        // Adjust canvas size if needed
        if (window.innerWidth < 768) {
            this.canvas.style.width = '95vw';
            this.canvas.style.height = 'auto';
        } else {
            this.canvas.style.width = '800px';
            this.canvas.style.height = '600px';
        }
    }
}