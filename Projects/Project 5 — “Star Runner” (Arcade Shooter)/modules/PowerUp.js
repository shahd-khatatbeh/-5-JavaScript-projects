// PowerUp.js - Power-up collectibles with different effects
export class PowerUp {
    constructor(x, y, type = null) {
        this.x = x;
        this.y = y;
        this.width = 25;
        this.height = 25;
        this.speed = 80;
        
        // Random type if not specified
        this.type = type || this.getRandomType();
        
        // Visual properties
        this.rotation = 0;
        this.rotationSpeed = 180; // degrees per second
        this.pulseTimer = 0;
        this.pulseSpeed = 0.005;
        
        // Type-specific properties
        this.setupTypeProperties();
    }

    getRandomType() {
        const types = ['speed', 'health', 'multishot', 'shield'];
        return types[Math.floor(Math.random() * types.length)];
    }

    setupTypeProperties() {
        const typeConfig = {
            speed: {
                color: '#ffff00',
                glowColor: '#ffff66',
                symbol: 'S',
                description: 'Speed Boost'
            },
            health: {
                color: '#ff0000',
                glowColor: '#ff6666',
                symbol: '+',
                description: 'Extra Life'
            },
            multishot: {
                color: '#ff00ff',
                glowColor: '#ff66ff',
                symbol: 'M',
                description: 'Multi Shot'
            },
            shield: {
                color: '#00ffff',
                glowColor: '#66ffff',
                symbol: 'S',
                description: 'Shield'
            }
        };

        const config = typeConfig[this.type];
        this.color = config.color;
        this.glowColor = config.glowColor;
        this.symbol = config.symbol;
        this.description = config.description;
    }

    update(deltaTime) {
        // Move downward
        const moveDistance = this.speed * (deltaTime / 1000);
        this.y += moveDistance;
        
        // Rotate
        this.rotation += this.rotationSpeed * (deltaTime / 1000);
        if (this.rotation >= 360) {
            this.rotation -= 360;
        }
        
        // Pulse animation
        this.pulseTimer += this.pulseSpeed * deltaTime;
    }

    render(ctx) {
        ctx.save();
        
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        
        // Translate and rotate
        ctx.translate(centerX, centerY);
        ctx.rotate((this.rotation * Math.PI) / 180);
        
        // Pulse effect
        const pulseScale = 1 + Math.sin(this.pulseTimer) * 0.2;
        ctx.scale(pulseScale, pulseScale);
        
        // Draw power-up
        this.drawPowerUp(ctx);
        
        ctx.restore();
    }

    drawPowerUp(ctx) {
        const size = this.width / 2;
        
        // Outer glow
        ctx.shadowColor = this.glowColor;
        ctx.shadowBlur = 15;
        
        // Main body - hexagon
        ctx.fillStyle = this.color;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI) / 3;
            const x = Math.cos(angle) * size;
            const y = Math.sin(angle) * size;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        
        // Inner core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.6, 0, Math.PI * 2);
        ctx.fill();
        
        // Symbol
        ctx.fillStyle = this.color;
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.symbol, 0, 0);
        
        // Border
        ctx.strokeStyle = this.glowColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI) / 3;
            const x = Math.cos(angle) * size;
            const y = Math.sin(angle) * size;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.stroke();
    }

    // Get collision bounds
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }

    // Check if power-up is off screen
    isOffScreen(canvasHeight) {
        return this.y > canvasHeight + this.height;
    }
}

// Rare Power-ups
export class RarePowerUp extends PowerUp {
    constructor(x, y, type = null) {
        const rareTypes = ['megashot', 'invincibility', 'scoreMultiplier'];
        super(x, y, type || rareTypes[Math.floor(Math.random() * rareTypes.length)]);
        
        this.width = 30;
        this.height = 30;
        this.rotationSpeed = 270; // Faster rotation for rare items
        
        this.setupRareTypeProperties();
    }

    setupRareTypeProperties() {
        const rareConfig = {
            megashot: {
                color: '#ffa500',
                glowColor: '#ffcc66',
                symbol: 'M',
                description: 'Mega Shot'
            },
            invincibility: {
                color: '#ff69b4',
                glowColor: '#ffb6c1',
                symbol: 'I',
                description: 'Invincibility'
            },
            scoreMultiplier: {
                color: '#9370db',
                glowColor: '#dda0dd',
                symbol: 'x2',
                description: 'Score x2'
            }
        };

        const config = rareConfig[this.type];
        if (config) {
            this.color = config.color;
            this.glowColor = config.glowColor;
            this.symbol = config.symbol;
            this.description = config.description;
        }
    }

    drawPowerUp(ctx) {
        const size = this.width / 2;
        
        // Extra glow for rare items
        ctx.shadowColor = this.glowColor;
        ctx.shadowBlur = 25;
        
        // Main body - star shape
        ctx.fillStyle = this.color;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
            const angle = (i * Math.PI) / 5;
            const radius = i % 2 === 0 ? size : size * 0.5;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        
        // Inner core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.4, 0, Math.PI * 2);
        ctx.fill();
        
        // Symbol
        ctx.fillStyle = this.color;
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.symbol, 0, 0);
    }
}