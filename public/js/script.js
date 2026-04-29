// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Initial Page Load Animation
gsap.from(".hero-content", {
    duration: 1.5,
    y: 50,
    opacity: 0,
    ease: "power3.out",
    delay: 0.2
});

// Scroll Animations
const sections = document.querySelectorAll(".gsap-fade-up");
sections.forEach(section => {
    gsap.from(section, {
        scrollTrigger: {
            trigger: section,
            start: "top 85%",
            toggleActions: "play none none reverse"
        },
        y: 50,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out"
    });
});

const titles = document.querySelectorAll(".gsap-title");
titles.forEach(title => {
    gsap.from(title, {
        scrollTrigger: {
            trigger: title,
            start: "top 85%",
            toggleActions: "play none none reverse"
        },
        x: -30,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out"
    });
});

// ----------------------------------------------------
// Circuit Board / IoT Background Animation
// ----------------------------------------------------
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');

let width, height;
let circuits = [];
const CIRCUIT_COUNT = 15; // Number of "chips" or path origins
const SIGNAL_SPEED = 2;

class CircuitNode {
    constructor() {
        this.x = Math.floor(Math.random() * width);
        this.y = Math.floor(Math.random() * height);
        // Snap to a grid for that "circuit" look (e.g., every 20px)
        this.x = Math.round(this.x / 20) * 20;
        this.y = Math.round(this.y / 20) * 20;

        this.pathLength = Math.random() * 200 + 100;
        this.path = [];
        this.generatePath();

        this.signalProgress = 0;
        this.signalActive = Math.random() > 0.5;
    }

    generatePath() {
        let currX = this.x;
        let currY = this.y;
        this.path.push({ x: currX, y: currY });

        let remaining = this.pathLength;
        let direction = Math.floor(Math.random() * 4); // 0: up, 1: right, 2: down, 3: left

        while (remaining > 0) {
            const segment = Math.random() * 40 + 20; // Length of straight line
            const actualLen = Math.min(segment, remaining);

            if (direction === 0) currY -= actualLen;
            else if (direction === 1) currX += actualLen;
            else if (direction === 2) currY += actualLen;
            else if (direction === 3) currX -= actualLen;

            this.path.push({ x: currX, y: currY });
            remaining -= actualLen;

            // Change direction (90 degrees turn)
            if (Math.random() > 0.5) direction = (direction + 1) % 4;
            else direction = (direction + 3) % 4;
        }
    }

    draw() {
        // Draw the trace line
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(20, 30, 40, 0.5)'; // Dark trace
        ctx.lineWidth = 2;
        ctx.moveTo(this.path[0].x, this.path[0].y);
        for (let i = 1; i < this.path.length; i++) {
            ctx.lineTo(this.path[i].x, this.path[i].y);
        }
        ctx.stroke();

        // Draw IC / Node at start
        ctx.fillStyle = 'rgba(0, 243, 255, 0.1)';
        ctx.fillRect(this.path[0].x - 4, this.path[0].y - 4, 8, 8);
        ctx.strokeStyle = 'rgba(0, 243, 255, 0.3)';
        ctx.strokeRect(this.path[0].x - 4, this.path[0].y - 4, 8, 8);

        // Draw End Node
        const end = this.path[this.path.length - 1];
        ctx.fillStyle = 'rgba(112, 0, 255, 0.1)';
        ctx.beginPath();
        ctx.arc(end.x, end.y, 3, 0, Math.PI * 2);
        ctx.fill();

        // Draw Moving Signal
        if (this.signalActive) {
            this.drawSignal();
            this.signalProgress += SIGNAL_SPEED;
            if (this.signalProgress > this.pathLength) {
                this.signalProgress = 0;
                // Randomly pause signals
                if (Math.random() > 0.8) this.signalActive = false;
            }
        } else {
            if (Math.random() > 0.99) this.signalActive = true;
        }
    }

    drawSignal() {
        let dist = 0;
        let currentDist = this.signalProgress;

        ctx.beginPath();
        // Cyan glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#00f3ff';
        ctx.fillStyle = '#00f3ff';

        for (let i = 0; i < this.path.length - 1; i++) {
            const p1 = this.path[i];
            const p2 = this.path[i + 1];

            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const segLen = Math.sqrt(dx * dx + dy * dy);

            if (dist + segLen > currentDist) {
                // Signal is on this segment
                const remain = currentDist - dist;
                const ratio = remain / segLen;
                const sigX = p1.x + dx * ratio;
                const sigY = p1.y + dy * ratio;

                ctx.arc(sigX, sigY, 2, 0, Math.PI * 2);
                ctx.fill();
                break;
            }
            dist += segLen;
        }
        ctx.shadowBlur = 0; // Reset
    }
}

function initCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    circuits = [];
    for (let i = 0; i < CIRCUIT_COUNT; i++) {
        circuits.push(new CircuitNode());
    }
}

function animate() {
    ctx.clearRect(0, 0, width, height);

    // Draw subtle grid
    /*
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    ctx.lineWidth = 1;
    for(let x=0; x<width; x+=40) { ctx.moveTo(x,0); ctx.lineTo(x,height); }
    for(let y=0; y<height; y+=40) { ctx.moveTo(0,y); ctx.lineTo(width,y); }
    ctx.stroke();
    */

    circuits.forEach(c => c.draw());
    requestAnimationFrame(animate);
}

window.addEventListener('resize', initCanvas);
// initCanvas();
// animate();
