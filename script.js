/**
 * NEXASECURE PRO V2 - Core Logic
 * 1. Responsive Navigation
 * 2. Three.js Hero Scene (Optimized)
 * 3. ZType Style Typing Game
 * 4. Interactions (Reveal/Tilt)
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. MOBILE NAVIGATION ---
    const mobileMenu = document.getElementById('mobile-menu');
    const navLinks = document.getElementById('nav-links');

    if (mobileMenu) {
        mobileMenu.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            // Animate hamburger
            mobileMenu.classList.toggle('active');
        });
    }

    // Scroll reveal
    const reveals = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1 });
    reveals.forEach(r => revealObserver.observe(r));


    // --- 2. THREE.JS HERO SCENE ---
    const canvas3d = document.getElementById('three-canvas');
    if (canvas3d && typeof THREE !== 'undefined') {
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, canvas3d.clientWidth / canvas3d.clientHeight, 0.1, 1000);
        const renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, alpha: true });
        
        const setCanvasSize = () => {
            const width = canvas3d.parentElement.clientWidth;
            const height = canvas3d.parentElement.clientHeight;
            renderer.setSize(width, height);
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
        };
        setCanvasSize();

        // Mesh: Tech Core
        const geom = new THREE.IcosahedronGeometry(2, 1);
        const mat = new THREE.MeshPhongMaterial({ 
            color: 0x00f0ff, 
            wireframe: true,
            transparent: true,
            opacity: 0.6
        });
        const core = new THREE.Mesh(geom, mat);
        scene.add(core);

        // Lights
        const pLight = new THREE.PointLight(0xffffff, 1, 100);
        pLight.position.set(5, 5, 5);
        scene.add(pLight);
        scene.add(new THREE.AmbientLight(0x202020));

        camera.position.z = 5;

        let mouseX = 0, mouseY = 0;
        window.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX / window.innerWidth) - 0.5;
            mouseY = (e.clientY / window.innerHeight) - 0.5;
        });

        const animate3d = () => {
            requestAnimationFrame(animate3d);
            core.rotation.y += 0.005;
            core.rotation.x += 0.002;
            core.position.x += (mouseX * 2 - core.position.x) * 0.05;
            core.position.y += (-mouseY * 2 - core.position.y) * 0.05;
            renderer.render(scene, camera);
        };
        animate3d();

        window.addEventListener('resize', setCanvasSize);
    }


    // --- 3. ZTYPE STYLE TYPING GAME ---
    const gameCanvas = document.getElementById('game-canvas');
    if (gameCanvas) {
        const gctx = gameCanvas.getContext('2d');
        const input = document.getElementById('game-input');
        const startBtn = document.getElementById('start-game-btn');
        const overlay = document.getElementById('game-overlay');
        const scoreEl = document.getElementById('game-score');
        const levelEl = document.getElementById('game-level');

        const wordsList = ["malware", "trojan", "exploit", "ransomware", "phishing", "backdoor", "spyware", "rootkit", "firewall", "encryption", "payload", "vulnerability", "denial", "spoofing", "injection"];
        
        let score = 0;
        let level = 1;
        let gameActive = false;
        let fallingWords = [];
        let particles = [];
        let spawnTimer = 0;
        let spawnRate = 2000; // ms

        class Word {
            constructor(text) {
                this.text = text;
                this.x = Math.random() * (gameCanvas.width - 150) + 50;
                this.y = -20;
                this.speed = (0.5 + Math.random() * 0.5) * (1 + level * 0.1);
                this.color = '#00f0ff';
            }
            draw() {
                gctx.font = 'bold 20px Outfit';
                gctx.fillStyle = this.color;
                gctx.shadowBlur = 10;
                gctx.shadowColor = this.color;
                gctx.fillText(this.text, this.x, this.y);
                gctx.shadowBlur = 0;
            }
            update() {
                this.y += this.speed;
            }
        }

        class Particle {
            constructor(x, y, color) {
                this.x = x; this.y = y;
                this.v = { x: (Math.random()-0.5)*10, y: (Math.random()-0.5)*10 };
                this.radius = Math.random() * 3;
                this.life = 1.0;
                this.color = color;
            }
            draw() {
                gctx.globalAlpha = this.life;
                gctx.beginPath();
                gctx.arc(this.x, this.y, this.radius, 0, Math.PI*2);
                gctx.fillStyle = this.color;
                gctx.fill();
                gctx.globalAlpha = 1.0;
            }
            update() {
                this.x += this.v.x;
                this.y += this.v.y;
                this.life -= 0.02;
            }
        }

        function createExplosion(x, y, color) {
            for(let i=0; i<15; i++) {
                particles.push(new Particle(x, y, color));
            }
        }

        function spawnWord() {
            const text = wordsList[Math.floor(Math.random() * wordsList.length)];
            fallingWords.push(new Word(text));
        }

        function resetGame() {
            score = 0;
            level = 1;
            fallingWords = [];
            particles = [];
            spawnTimer = 0;
            spawnRate = 2000;
            gameActive = true;
            scoreEl.textContent = '0';
            levelEl.textContent = '1';
            overlay.style.display = 'none';
            input.value = '';
            input.focus();
        }

        function updateGame() {
            if (!gameActive) return;

            // Spawning
            spawnTimer += 16; // approx 60fps
            if (spawnTimer > spawnRate) {
                spawnWord();
                spawnTimer = 0;
                // Faster spawning as level increases
                spawnRate = Math.max(800, 2000 - level * 100);
            }

            fallingWords.forEach((w, index) => {
                w.update();
                if (w.y > gameCanvas.height) {
                    gameOver();
                }
            });

            particles.forEach((p, index) => {
                p.update();
                if (p.life <= 0) particles.splice(index, 1);
            });
        }

        function drawGame() {
            gctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
            
            fallingWords.forEach(w => w.draw());
            particles.forEach(p => p.draw());

            requestAnimationFrame(drawGame);
            updateGame();
        }

        function gameOver() {
            gameActive = false;
            overlay.style.display = 'flex';
            overlay.innerHTML = `
                <h1 style="color: #ff0055;">SYSTEM COMPROMISED</h1>
                <p style="margin-bottom: 2rem;">Final Score: ${score} | Level: ${level}</p>
                <button class="btn btn-primary" id="retry-btn">REBOOT SYSTEM</button>
            `;
            document.getElementById('retry-btn').addEventListener('click', resetGame);
        }

        // Input Logic
        input.addEventListener('input', (e) => {
            const val = input.value.toLowerCase().trim();
            const matchIndex = fallingWords.findIndex(w => w.text === val);
            
            if (matchIndex !== -1) {
                const w = fallingWords[matchIndex];
                createExplosion(w.x, w.y, w.color);
                fallingWords.splice(matchIndex, 1);
                input.value = '';
                score += 10;
                scoreEl.textContent = score;

                // Level up every 100 points
                if (score % 100 === 0) {
                    level++;
                    levelEl.textContent = level;
                }
            }
        });

        // Resize Canvas
        function resizeGame() {
            gameCanvas.width = gameCanvas.parentElement.clientWidth;
            gameCanvas.height = gameCanvas.parentElement.clientHeight;
        }
        window.addEventListener('resize', resizeGame);
        resizeGame();

        startBtn.addEventListener('click', resetGame);
        drawGame();
    }


    // --- 4. 3D TILT EFFECT ---
    const cards = document.querySelectorAll('.feature-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotX = (y - centerY) / 8;
            const rotY = (centerX - x) / 8;
            card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.05)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = `rotateX(0) rotateY(0) scale(1)`;
        });
    });

});
