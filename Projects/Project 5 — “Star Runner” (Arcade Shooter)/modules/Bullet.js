// Bullet.js - Bullet class for player and enemy projectiles
export class Bullet {
    constructor(x, y, speed, color = '#00ff00') {
        this.x = x;
        this.y = y;
        this.width = 4;
        this.height = 10;
        this.speed = speed; // Negative for upward, positive for downward
        this.color = color;
        this.damage = 1;
        
        // Trail effect
        this.trail = [];
        this.maxTrailLength = 5;
    }

    update(deltaTime) {
        // Add current position to trail
        this.trail.push({ x: this.x, y: this.y, alpha: 1.0 });
        
        // Limit trail length
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }
        
        // Update trail alpha
        this.trail.forEach((point, index) => {
            point.alpha = (index + 1) / this.trail.length;
        });
        
        // Move bullet
        const moveDistance = this.speed * (deltaTime / 1000);
        this.y += moveDistance;
    }

    render(ctx) {
        ctx.save();
        
        // Draw trail
        this.drawTrail(ctx);
        
        // Draw bullet
        this.drawBullet(ctx);
        
        ctx.restore();
    }

    drawTrail(ctx) {
        this.trail.forEach((point, index) => {
            ctx.globalAlpha = point.alpha * 0.5;
            ctx.fillStyle = this.color;
            const size = (index + 1) / this.trail.length * this.width;
            ctx.fillRect(
                point.x + this.width / 2 - size / 2,
                point.y + this.height / 2 - size / 2,
                size,
                size
            );
        });
        
        ctx.globalAlpha = 1.0;
    }

    drawBullet(ctx) {
        // Main bullet body
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Bullet glow effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.shadowBlur = 0;
        
        // Bullet tip
        ctx.fillStyle = '#ffffff';
        if (this.speed < 0) { // Upward bullet
            ctx.fillRect(this.x + 1, this.y, this.width - 2, 2);
        } else { // Downward bullet
            ctx.fillRect(this.x + 1, this.y + this.height - 2, this.width - 2, 2);
        }
    }

    // Check if bullet is off screen
    isOffScreen(canvasHeight) {
        return this.y < -this.height || this.y > canvasHeight + this.height;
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
}

// Laser Bullet - more powerful
export class LaserBullet extends Bullet {
    constructor(x, y, speed, color = '#ff00ff') {
        super(x, y, speed, color);
        this.width = 6;
        this.height = 15;
        this.damage = 2;
    }

    drawBullet(ctx) {
        // Laser core
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Laser glow
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.shadowBlur = 0;
        
        // Energy core
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(this.x + 2, this.y, this.width - 4, this.height);
    }
}

// Plasma Bullet - area damage
export class PlasmaBullet extends Bullet {
    constructor(x, y, speed, color = '#00ffff') {
        super(x, y, speed, color);
        this.width = 8;
        this.height = 8;
        this.damage = 3;
        this.splashRadius = 20;
    }

    drawBullet(ctx) {
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        
        // Plasma orb
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Plasma glow
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        // Energy core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.width / 4, 0, Math.PI * 2);
        ctx.fill();
    }
}