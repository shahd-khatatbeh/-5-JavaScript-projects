// Player.js - Player ship class with movement, shooting, and power-ups
export class Player {
    constructor(x, y, eventBus) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 40;
        this.speed = 250;
        this.baseSpeed = 250;
        
        this.eventBus = eventBus;
        
        // Shooting
        this.canShoot = true;
        this.shootCooldown = 250; // milliseconds
        this.lastShot = 0;
        this.multiShot = false;
        
        // Power-ups with closures for timed effects
        this.powerUps = {
            speed: this.createTimedPowerUp(() => {
                this.speed = this.baseSpeed * 1.5;
            }, () => {
                this.speed = this.baseSpeed;
            }),
            
            multishot: this.createTimedPowerUp(() => {
                this.multiShot = true;
            }, () => {
                this.multiShot = false;
            }),
            
            shield: this.createTimedPowerUp(() => {
                this.hasShield = true;
            }, () => {
                this.hasShield = false;
            })
        };
        
        // State
        this.isInvincible = false;
        this.invincibilityTimer = 0;
        this.hasShield = false;
        this.health = 1;
    }

    // Closure pattern for timed power-ups
    createTimedPowerUp(activateEffect, deactivateEffect) {
        let timeoutId = null;
        
        return {
            activate: (duration) => {
                // Clear existing timeout if any
                if (timeoutId) {
                    clearTimeout(timeoutId);
                }
                
                // Apply effect
                activateEffect();
                
                // Set timer to remove effect
                timeoutId = setTimeout(() => {
                    deactivateEffect();
                    timeoutId = null;
                }, duration);
            },
            
            isActive: () => timeoutId !== null,
            
            deactivate: () => {
                if (timeoutId) {
                    clearTimeout(timeoutId);
                    deactivateEffect();
                    timeoutId = null;
                }
            }
        };
    }

    update(deltaTime, keys) {
        // Handle movement
        this.handleMovement(deltaTime, keys);
        
        // Update invincibility
        if (this.isInvincible) {
            this.invincibilityTimer -= deltaTime;
            if (this.invincibilityTimer <= 0) {
                this.isInvincible = false;
            }
        }
        
        // Update shooting cooldown
        this.lastShot += deltaTime;
    }

    handleMovement(deltaTime, keys) {
        const moveDistance = this.speed * (deltaTime / 1000);
        
        // Horizontal movement
        if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
            this.x -= moveDistance;
        }
        if (keys['ArrowRight'] || keys['d'] || keys['D']) {
            this.x += moveDistance;
        }
        
        // Vertical movement
        if (keys['ArrowUp'] || keys['w'] || keys['W']) {
            this.y -= moveDistance;
        }
        if (keys['ArrowDown'] || keys['s'] || keys['S']) {
            this.y += moveDistance;
        }
        
        // Keep player within bounds
        this.x = Math.max(0, Math.min(this.x, 800 - this.width));
        this.y = Math.max(0, Math.min(this.y, 600 - this.height));
    }

    shoot() {
        if (this.canShoot && this.lastShot >= this.shootCooldown) {
            if (this.multiShot) {
                // Triple shot
                this.eventBus.emit('player-shoot', { 
                    x: this.x + this.width / 2 - 2, 
                    y: this.y 
                });
                this.eventBus.emit('player-shoot', { 
                    x: this.x + this.width / 2 - 10, 
                    y: this.y + 10 
                });
                this.eventBus.emit('player-shoot', { 
                    x: this.x + this.width / 2 + 6, 
                    y: this.y + 10 
                });
            } else {
                // Single shot
                this.eventBus.emit('player-shoot', { 
                    x: this.x + this.width / 2 - 2, 
                    y: this.y 
                });
            }
            
            this.lastShot = 0;
        }
    }

    applySpeedBoost(duration) {
        this.powerUps.speed.activate(duration);
    }

    applyMultiShot(duration) {
        this.powerUps.multishot.activate(duration);
    }

    applyShield(duration) {
        this.powerUps.shield.activate(duration);
    }

    makeInvincible(duration) {
        this.isInvincible = true;
        this.invincibilityTimer = duration;
    }

    takeDamage() {
        if (this.isInvincible) {
            return false;
        }
        
        if (this.hasShield) {
            this.powerUps.shield.deactivate();
            this.makeInvincible(1000); // Brief invincibility after shield breaks
            return false;
        }
        
        return true; // Player takes damage
    }

    render(ctx) {
        ctx.save();
        
        // Flicker effect when invincible
        if (this.isInvincible && Math.floor(Date.now() / 100) % 2) {
            ctx.globalAlpha = 0.5;
        }
        
        // Draw shield effect
        if (this.hasShield) {
            ctx.strokeStyle = '#00ffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(
                this.x + this.width / 2, 
                this.y + this.height / 2, 
                this.width / 2 + 5, 
                0, 
                Math.PI * 2
            );
            ctx.stroke();
        }
        
        // Draw player ship
        this.drawShip(ctx);
        
        // Draw power-up indicators
        this.drawPowerUpIndicators(ctx);
        
        ctx.restore();
    }

    drawShip(ctx) {
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        
        // Ship body
        ctx.fillStyle = '#00ff00';
        ctx.beginPath();
        ctx.moveTo(centerX, this.y);
        ctx.lineTo(this.x + this.width * 0.8, this.y + this.height);
        ctx.lineTo(this.x + this.width * 0.6, this.y + this.height * 0.8);
        ctx.lineTo(this.x + this.width * 0.4, this.y + this.height * 0.8);
        ctx.lineTo(this.x + this.width * 0.2, this.y + this.height);
        ctx.closePath();
        ctx.fill();
        
        // Ship details
        ctx.fillStyle = '#66ff66';
        ctx.fillRect(centerX - 2, this.y + 8, 4, 12);
        
        // Engine glow
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.ellipse(centerX, this.y + this.height, 8, 4, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    drawPowerUpIndicators(ctx) {
        let indicatorY = this.y - 20;
        
        // Speed boost indicator
        if (this.powerUps.speed.isActive()) {
            ctx.fillStyle = '#ffff00';
            ctx.fillText('SPEED', this.x, indicatorY);
            indicatorY -= 15;
        }
        
        // Multi-shot indicator
        if (this.powerUps.multishot.isActive()) {
            ctx.fillStyle = '#ff00ff';
            ctx.fillText('MULTI', this.x, indicatorY);
            indicatorY -= 15;
        }
        
        // Shield indicator
        if (this.hasShield) {
            ctx.fillStyle = '#00ffff';
            ctx.fillText('SHIELD', this.x, indicatorY);
        }
    }

    // Getters for collision detection
    get bounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}