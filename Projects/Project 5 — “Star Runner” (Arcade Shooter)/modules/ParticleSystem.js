// ParticleSystem.js - Handles visual effects and particles
export class ParticleSystem {
    constructor() {
        this.particles = [];
        this.maxParticles = 200;
    }

    createExplosion(x, y, color = '#ff6b6b', particleCount = 12) {
        for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 2;
            const speed = 100 + Math.random() * 100;
            const particle = new ExplosionParticle(x, y, angle, speed, color);
            this.addParticle(particle);
        }
    }

    createStarTrail(x, y, color = '#ffd700') {
        const particle = new StarParticle(x, y, color);
        this.addParticle(particle);
    }

    createPowerUpEffect(x, y, color = '#00ff00') {
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const particle = new SparkleParticle(x, y, angle, color);
            this.addParticle(particle);
        }
    }

    addParticle(particle) {
        if (this.particles.length >= this.maxParticles) {
            this.particles.shift(); // Remove oldest particle
        }
        this.particles.push(particle);
    }

    update(deltaTime) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.update(deltaTime);

            if (particle.isDead()) {
                this.particles.splice(i, 1);
            }
        }
    }

    render(ctx) {
        this.particles.forEach(particle => {
            particle.render(ctx);
        });
    }

    clear() {
        this.particles = [];
    }
}

// Base Particle class
class Particle {
    constructor(x, y, velocityX = 0, velocityY = 0, color = '#ffffff') {
        this.x = x;
        this.y = y;
        this.velocityX = velocityX;
        this.velocityY = velocityY;
        this.color = color;
        this.life = 1.0;
        this.maxLife = 1.0;
        this.size = 2;
        this.gravity = 0;
        this.friction = 0.98;
    }

    update(deltaTime) {
        const dt = deltaTime / 1000;
        
        // Apply velocity
        this.x += this.velocityX * dt;
        this.y += this.velocityY * dt;
        
        // Apply gravity
        this.velocityY += this.gravity * dt;
        
        // Apply friction
        this.velocityX *= this.friction;
        this.velocityY *= this.friction;
        
        // Decrease life
        this.life -= dt;
    }

    render(ctx) {
        ctx.save();
        
        // Apply alpha based on life
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
        
        // Draw particle
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }

    isDead() {
        return this.life <= 0;
    }
}

// Explosion Particle
class ExplosionParticle extends Particle {
    constructor(x, y, angle, speed, color) {
        const velocityX = Math.cos(angle) * speed;
        const velocityY = Math.sin(angle) * speed;
        super(x, y, velocityX, velocityY, color);
        
        this.life = 0.5 + Math.random() * 0.5; // 0.5 to 1 second
        this.maxLife = this.life;
        this.size = 2 + Math.random() * 3;
        this.gravity = 50;
        this.friction = 0.95;
    }

    render(ctx) {
        ctx.save();
        
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
        
        // Glowing effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 8;
        
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}

// Star Particle for background effects
class StarParticle extends Particle {
    constructor(x, y, color) {
        super(x, y, 0, 30 + Math.random() * 20, color);
        
        this.life = 2 + Math.random() * 2;
        this.maxLife = this.life;
        this.size = 1 + Math.random() * 2;
        this.twinkle = Math.random() * Math.PI * 2;
        this.twinkleSpeed = 5;
    }

    update(deltaTime) {
        super.update(deltaTime);
        this.twinkle += this.twinkleSpeed * (deltaTime / 1000);
    }

    render(ctx) {
        ctx.save();
        
        const alpha = (this.life / this.maxLife) * (0.5 + Math.sin(this.twinkle) * 0.5);
        ctx.globalAlpha = alpha;
        
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}

// Sparkle Particle for power-up effects
class SparkleParticle extends Particle {
    constructor(x, y, angle, color) {
        const speed = 80 + Math.random() * 40;
        const velocityX = Math.cos(angle) * speed;
        const velocityY = Math.sin(angle) * speed;
        super(x, y, velocityX, velocityY, color);
        
        this.life = 0.8 + Math.random() * 0.4;
        this.maxLife = this.life;
        this.size = 3;
        this.friction = 0.92;
        this.sparkle = 0;
        this.sparkleSpeed = 10;
    }

    update(deltaTime) {
        super.update(deltaTime);
        this.sparkle += this.sparkleSpeed * (deltaTime / 1000);
    }

    render(ctx) {
        ctx.save();
        
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
        
        // Sparkle effect
        const brightness = 0.5 + Math.sin(this.sparkle) * 0.5;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10 * brightness;
        
        ctx.fillStyle = this.color;
        
        // Draw as a small cross/plus shape
        const size = this.size * brightness;
        ctx.fillRect(this.x - size, this.y - size/3, size * 2, size * 2/3);
        ctx.fillRect(this.x - size/3, this.y - size, size * 2/3, size * 2);
        
        ctx.restore();
    }
}