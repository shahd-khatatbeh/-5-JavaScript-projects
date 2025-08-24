// Enemy.js - Enemy classes with inheritance pattern
export class Enemy {
    constructor(x, y, level = 1) {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 30;
        this.speed = 100 + (level * 20);
        this.health = 1;
        this.points = 10;
        this.level = level;
        this.color = '#ff4444';
        
        // Movement pattern
        this.movePattern = 'straight';
        this.angle = 0;
        this.amplitude = 50;
        this.frequency = 0.002;
        this.startX = x;
    }

    update(deltaTime) {
        this.move(deltaTime);
        this.angle += this.frequency * deltaTime;
    }

    move(deltaTime) {
        const moveDistance = this.speed * (deltaTime / 1000);
        
        switch (this.movePattern) {
            case 'straight':
                this.y += moveDistance;
                break;
            case 'sine':
                this.y += moveDistance;
                this.x = this.startX + Math.sin(this.angle) * this.amplitude;
                break;
            case 'zigzag':
                this.y += moveDistance;
                this.x += Math.sin(this.angle) * moveDistance * 0.5;
                break;
        }
    }

    render(ctx) {
        ctx.save();
        
        // Draw enemy ship
        this.drawShip(ctx);
        
        // Draw health bar if health > 1
        if (this.health > 1) {
            this.drawHealthBar(ctx);
        }
        
        ctx.restore();
    }

    drawShip(ctx) {
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        
        // Main body
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(centerX, this.y + this.height);
        ctx.lineTo(this.x, this.y);
        ctx.lineTo(this.x + this.width, this.y);
        ctx.closePath();
        ctx.fill();
        
        // Details
        ctx.fillStyle = '#ff6666';
        ctx.fillRect(centerX - 1, this.y + 2, 2, 8);
    }

    drawHealthBar(ctx) {
        const barWidth = this.width;
        const barHeight = 4;
        const barY = this.y - 8;
        
        // Background
        ctx.fillStyle = '#333';
        ctx.fillRect(this.x, barY, barWidth, barHeight);
        
        // Health
        ctx.fillStyle = '#ff0000';
        const healthPercent = this.health / this.maxHealth;
        ctx.fillRect(this.x, barY, barWidth * healthPercent, barHeight);
    }

    takeDamage(damage = 1) {
        this.health -= damage;
        return this.health <= 0;
    }
}

// Fast Enemy - extends Enemy
export class FastEnemy extends Enemy {
    constructor(x, y, level = 1) {
        super(x, y, level);
        this.speed = 150 + (level * 30);
        this.points = 15;
        this.color = '#ff8844';
        this.width = 25;
        this.height = 25;
        this.movePattern = 'zigzag';
    }

    drawShip(ctx) {
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        
        // Fast enemy design - diamond shape
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(centerX, this.y);
        ctx.lineTo(this.x + this.width, centerY);
        ctx.lineTo(centerX, this.y + this.height);
        ctx.lineTo(this.x, centerY);
        ctx.closePath();
        ctx.fill();
        
        // Speed trails
        ctx.fillStyle = '#ffaa66';
        ctx.fillRect(centerX - 1, this.y - 5, 2, 5);
    }
}

// Tank Enemy - heavy and slow
export class TankEnemy extends Enemy {
    constructor(x, y, level = 1) {
        super(x, y, level);
        this.speed = 50 + (level * 10);
        this.health = 3 + level;
        this.maxHealth = this.health;
        this.points = 25;
        this.color = '#8844ff';
        this.width = 40;
        this.height = 35;
        this.movePattern = 'straight';
    }

    drawShip(ctx) {
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        
        // Tank body - rectangular
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x + 5, this.y + 5, this.width - 10, this.height - 10);
        
        // Armor plates
        ctx.fillStyle = '#aa66ff';
        ctx.fillRect(this.x + 2, this.y + 2, this.width - 4, 6);
        ctx.fillRect(this.x + 2, this.y + this.height - 8, this.width - 4, 6);
        
        // Cannon
        ctx.fillStyle = '#6633cc';
        ctx.fillRect(centerX - 2, this.y + this.height - 5, 4, 10);
    }
}

// Boss Enemy - large and powerful
export class BossEnemy extends Enemy {
    constructor(x, y, level = 1) {
        super(x, y, level);
        this.speed = 30 + (level * 5);
        this.health = 10 + (level * 5);
        this.maxHealth = this.health;
        this.points = 50;
        this.color = '#ff0066';
        this.width = 80;
        this.height = 60;
        this.movePattern = 'sine';
        this.amplitude = 100;
        this.frequency = 0.001;
        
        // Boss-specific properties
        this.shootTimer = 0;
        this.shootCooldown = 1000; // shoots every second
        this.phase = 1;
    }

    update(deltaTime) {
        super.update(deltaTime);
        
        // Boss shooting pattern
        this.shootTimer += deltaTime;
        if (this.shootTimer >= this.shootCooldown) {
            this.shoot();
            this.shootTimer = 0;
        }
        
        // Phase changes based on health
        const healthPercent = this.health / this.maxHealth;
        if (healthPercent < 0.3) {
            this.phase = 3;
            this.shootCooldown = 300; // Fast shooting
        } else if (healthPercent < 0.6) {
            this.phase = 2;
            this.shootCooldown = 600; // Medium shooting
        }
    }

    shoot() {
        // Boss creates multiple bullets (would need event bus reference)
        // This is a placeholder for boss shooting logic
        // In a real implementation, this would emit events to create bullets
    }

    drawShip(ctx) {
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        
        // Main boss body
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x + 10, this.y + 10, this.width - 20, this.height - 20);
        
        // Wings
        ctx.fillStyle = '#ff3388';
        ctx.fillRect(this.x, this.y + 15, 15, this.height - 30);
        ctx.fillRect(this.x + this.width - 15, this.y + 15, 15, this.height - 30);
        
        // Core
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // Cannons
        ctx.fillStyle = '#cc0044';
        ctx.fillRect(this.x + 20, this.y + this.height - 5, 8, 10);
        ctx.fillRect(this.x + this.width - 28, this.y + this.height - 5, 8, 10);
        
        // Phase indicator
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`Phase ${this.phase}`, centerX, this.y - 10);
    }
}

// Enemy Factory - Factory Pattern
export class EnemyFactory {
    static createEnemy(type, x, y, level = 1) {
        switch (type) {
            case 'basic':
                return new Enemy(x, y, level);
            case 'fast':
                return new FastEnemy(x, y, level);
            case 'tank':
                return new TankEnemy(x, y, level);
            case 'boss':
                return new BossEnemy(x, y, level);
            default:
                return new Enemy(x, y, level);
        }
    }
    
    static getRandomEnemyType(level) {
        const types = ['basic', 'fast'];
        
        // Add tank enemies at level 3+
        if (level >= 3) {
            types.push('tank');
        }
        
        // Add chance for boss at level 5+
        if (level >= 5 && Math.random() < 0.05) { // 5% chance
            return 'boss';
        }
        
        return types[Math.floor(Math.random() * types.length)];
    }
}