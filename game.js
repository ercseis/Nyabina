// Canvas és játék inicializálás
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Játék állapot
let gameState = 'playing'; // 'playing', 'gameOver', 'won'
let score = 0;
let lives = 3;

// Játék objektumok
const player = {
    x: 50,
    y: canvas.height - 80,
    width: 40,
    height: 60,
    speed: 5,
    color: '#FF69B4'
};

const bed = {
    x: canvas.width - 80,
    y: canvas.height - 70,
    width: 60,
    height: 50,
    color: '#8B4513'
};

let rabbits = [];
let rabbitSpawnTimer = 0;

// Input kezelés
const keys = {};

document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Játékos rajzolása
function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Egyszerű "lány" figura
    // Fej
    ctx.fillStyle = '#FFDBAC';
    ctx.beginPath();
    ctx.arc(player.x + player.width/2, player.y + 15, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Haj
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.arc(player.x + player.width/2, player.y + 10, 15, Math.PI, 2 * Math.PI);
    ctx.fill();
    
    // Test
    ctx.fillStyle = '#FF69B4';
    ctx.fillRect(player.x + 10, player.y + 25, 20, 30);
    
    // Lábak
    ctx.fillStyle = '#000080';
    ctx.fillRect(player.x + 12, player.y + 55, 6, 10);
    ctx.fillRect(player.x + 22, player.y + 55, 6, 10);
}

// Ágy rajzolása
function drawBed() {
    // Ágy keret
    ctx.fillStyle = bed.color;
    ctx.fillRect(bed.x, bed.y, bed.width, bed.height);
    
    // Párna
    ctx.fillStyle = '#FFF';
    ctx.fillRect(bed.x + 5, bed.y - 10, bed.width - 10, 15);
    
    // Takaró
    ctx.fillStyle = '#FF6B6B';
    ctx.fillRect(bed.x + 5, bed.y + 10, bed.width - 10, bed.height - 20);
    
    // "BED" felirat
    ctx.fillStyle = '#000';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🛏️', bed.x + bed.width/2, bed.y + bed.height/2 + 5);
}

// Nyuszi rajzolása
function drawRabbit(rabbit) {
    ctx.fillStyle = rabbit.color;
    
    // Test
    ctx.beginPath();
    ctx.ellipse(rabbit.x + rabbit.width/2, rabbit.y + rabbit.height - 10, 
               rabbit.width/3, rabbit.height/3, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Fej
    ctx.beginPath();
    ctx.arc(rabbit.x + rabbit.width/2, rabbit.y + 15, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Fülek
    ctx.beginPath();
    ctx.ellipse(rabbit.x + rabbit.width/2 - 8, rabbit.y + 5, 3, 10, -0.3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.ellipse(rabbit.x + rabbit.width/2 + 8, rabbit.y + 5, 3, 10, 0.3, 0, Math.PI * 2);
    ctx.fill();
    
    // Szemek
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(rabbit.x + rabbit.width/2 - 4, rabbit.y + 12, 2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(rabbit.x + rabbit.width/2 + 4, rabbit.y + 12, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Orr
    ctx.fillStyle = '#FF69B4';
    ctx.beginPath();
    ctx.arc(rabbit.x + rabbit.width/2, rabbit.y + 16, 1, 0, Math.PI * 2);
    ctx.fill();
}

// Nyuszi létrehozása
function spawnRabbit() {
    const colors = ['#FFF', '#F0F0F0', '#E0E0E0', '#D3D3D3'];
    rabbits.push({
        x: Math.random() * (canvas.width - 30),
        y: -30,
        width: 25,
        height: 30,
        speed: 2 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)]
    });
}

// Ütközésérzékelés
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Játékos mozgása
function updatePlayer() {
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] || keys['d'] || keys['D']) {
        player.x += player.speed;
    }
    
    // Játékos határok
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }
}

// Nyuszik frissítése
function updateRabbits() {
    for (let i = rabbits.length - 1; i >= 0; i--) {
        const rabbit = rabbits[i];
        rabbit.y += rabbit.speed;
        
        // Nyuszi eltávolítása ha kilép a képernyőből
        if (rabbit.y > canvas.height) {
            rabbits.splice(i, 1);
            score += 10; // Pont a túlélt nyusziért
            continue;
        }
        
        // Ütközés ellenőrzése a játékossal
        if (checkCollision(player, rabbit)) {
            rabbits.splice(i, 1);
            lives--;
            
            if (lives <= 0) {
                gameState = 'gameOver';
                showGameOver();
            }
        }
    }
}

// Győzelem ellenőrzése
function checkWin() {
    if (checkCollision(player, bed)) {
        gameState = 'won';
        score += 100; // Bonus pont a győzelemért
        showWin();
    }
}

// UI frissítése
function updateUI() {
    document.getElementById('score').textContent = score;
    document.getElementById('lives').textContent = lives;
}

// Játék vége képernyő
function showGameOver() {
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOverScreen').classList.remove('hidden');
}

// Győzelem képernyő
function showWin() {
    document.getElementById('winScore').textContent = score;
    document.getElementById('winScreen').classList.remove('hidden');
}

// Játék újraindítása
function resetGame() {
    gameState = 'playing';
    score = 0;
    lives = 3;
    player.x = 50;
    player.y = canvas.height - 80;
    rabbits = [];
    rabbitSpawnTimer = 0;
    
    document.getElementById('gameOverScreen').classList.add('hidden');
    document.getElementById('winScreen').classList.add('hidden');
}

// Háttér rajzolása
function drawBackground() {
    // Ég
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.6);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#B0E0E6');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.6);
    
    // Fű
    ctx.fillStyle = '#90EE90';
    ctx.fillRect(0, canvas.height * 0.6, canvas.width, canvas.height * 0.4);
    
    // Felhők
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(100, 50, 20, 0, Math.PI * 2);
    ctx.arc(120, 50, 25, 0, Math.PI * 2);
    ctx.arc(140, 50, 20, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(600, 80, 15, 0, Math.PI * 2);
    ctx.arc(615, 80, 20, 0, Math.PI * 2);
    ctx.arc(630, 80, 15, 0, Math.PI * 2);
    ctx.fill();
}

// Főciklus
function gameLoop() {
    // Képernyő törlése
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (gameState === 'playing') {
        // Háttér rajzolása
        drawBackground();
        
        // Játékos frissítése
        updatePlayer();
        
        // Nyuszik spawn-olása
        rabbitSpawnTimer++;
        if (rabbitSpawnTimer > 120 - Math.min(score / 10, 60)) { // Gyorsabb spawn magasabb pontnál
            spawnRabbit();
            rabbitSpawnTimer = 0;
        }
        
        // Nyuszik frissítése
        updateRabbits();
        
        // Győzelem ellenőrzése
        checkWin();
        
        // Objektumok rajzolása
        drawBed();
        drawPlayer();
        
        // Nyuszik rajzolása
        rabbits.forEach(drawRabbit);
        
        // UI frissítése
        updateUI();
    }
    
    requestAnimationFrame(gameLoop);
}

// Event listenerek a gombokhoz
document.getElementById('restartBtn').addEventListener('click', resetGame);
document.getElementById('playAgainBtn').addEventListener('click', resetGame);

// Játék indítása
gameLoop();
