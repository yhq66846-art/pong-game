// Game Constants
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 400;
const PADDLE_WIDTH = 10;
const PADDLE_HEIGHT = 80;
const BALL_SIZE = 8;
const PADDLE_SPEED = 6;
const BALL_SPEED_BASE = 5;
const WIN_SCORE = 5;

// Get canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game Objects
const paddleLeft = {
    x: 10,
    y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    dy: 0,
    speed: PADDLE_SPEED
};

const paddleRight = {
    x: CANVAS_WIDTH - PADDLE_WIDTH - 10,
    y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    dy: 0,
    speed: PADDLE_SPEED
};

const ball = {
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2,
    radius: BALL_SIZE,
    dx: BALL_SPEED_BASE,
    dy: BALL_SPEED_BASE,
    speed: BALL_SPEED_BASE
};

let playerScore = 0;
let computerScore = 0;
let gameActive = true;
let mouseY = CANVAS_HEIGHT / 2;

// Input handling
const keys = {};

window.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
});

window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseY = e.clientY - rect.top;
});

// Update player paddle with mouse or arrow keys
function updatePlayerPaddle() {
    // Use arrow keys for movement
    if (keys['arrowup'] && paddleLeft.y > 0) {
        paddleLeft.y -= paddleLeft.speed;
    }
    if (keys['arrowdown'] && paddleLeft.y < CANVAS_HEIGHT - paddleLeft.height) {
        paddleLeft.y += paddleLeft.speed;
    }
    
    // Alternative: use mouse Y position
    if (mouseY > 0 && mouseY < CANVAS_HEIGHT) {
        const targetY = mouseY - paddleLeft.height / 2;
        if (targetY < 0) {
            paddleLeft.y = 0;
        } else if (targetY > CANVAS_HEIGHT - paddleLeft.height) {
            paddleLeft.y = CANVAS_HEIGHT - paddleLeft.height;
        } else if (Math.abs(paddleLeft.y - targetY) > 2) {
            // Smooth movement towards mouse position
            paddleLeft.y += (targetY - paddleLeft.y) * 0.1;
        }
    }
}

// AI for computer paddle
function updateComputerPaddle() {
    const paddleCenter = paddleRight.y + paddleRight.height / 2;
    const distance = ball.y - paddleCenter;
    const threshold = 35;
    
    if (distance > threshold && paddleRight.y < CANVAS_HEIGHT - paddleRight.height) {
        paddleRight.y += paddleRight.speed * 0.9;
    } else if (distance < -threshold && paddleRight.y > 0) {
        paddleRight.y -= paddleRight.speed * 0.9;
    }
}

// Update ball position and check collisions
function updateBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;
    
    // Top and bottom collision
    if (ball.y - ball.radius < 0) {
        ball.y = ball.radius;
        ball.dy = -ball.dy;
    }
    if (ball.y + ball.radius > CANVAS_HEIGHT) {
        ball.y = CANVAS_HEIGHT - ball.radius;
        ball.dy = -ball.dy;
    }
    
    // Left paddle collision
    if (
        ball.x - ball.radius < paddleLeft.x + paddleLeft.width &&
        ball.y > paddleLeft.y &&
        ball.y < paddleLeft.y + paddleLeft.height
    ) {
        ball.x = paddleLeft.x + paddleLeft.width + ball.radius;
        ball.dx = -ball.dx;
        // Add spin based on where ball hits paddle
        const hitPos = (ball.y - paddleLeft.y) / paddleLeft.height - 0.5;
        ball.dy += hitPos * 5;
    }
    
    // Right paddle collision
    if (
        ball.x + ball.radius > paddleRight.x &&
        ball.y > paddleRight.y &&
        ball.y < paddleRight.y + paddleRight.height
    ) {
        ball.x = paddleRight.x - ball.radius;
        ball.dx = -ball.dx;
        // Add spin based on where ball hits paddle
        const hitPos = (ball.y - paddleRight.y) / paddleRight.height - 0.5;
        ball.dy += hitPos * 5;
    }
    
    // Scoring - ball goes out of bounds
    if (ball.x - ball.radius < 0) {
        computerScore++;
        resetBall();
        updateScore();
        checkWin();
    }
    if (ball.x + ball.radius > CANVAS_WIDTH) {
        playerScore++;
        resetBall();
        updateScore();
        checkWin();
    }
}

// Reset ball to center
function resetBall() {
    ball.x = CANVAS_WIDTH / 2;
    ball.y = CANVAS_HEIGHT / 2;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * BALL_SPEED_BASE;
    ball.dy = (Math.random() - 0.5) * BALL_SPEED_BASE;
}

// Update score display
function updateScore() {
    document.getElementById('playerScore').textContent = playerScore;
    document.getElementById('computerScore').textContent = computerScore;
}

// Check if someone won
function checkWin() {
    if (playerScore >= WIN_SCORE) {
        alert(`🎉 You Win! Final Score: ${playerScore} - ${computerScore}`);
        resetGame();
    } else if (computerScore >= WIN_SCORE) {
        alert(`💻 Computer Wins! Final Score: ${computerScore} - ${playerScore}`);
        resetGame();
    }
}

// Reset game
function resetGame() {
    playerScore = 0;
    computerScore = 0;
    updateScore();
    resetBall();
    paddleLeft.y = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
    paddleRight.y = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
}

// Draw functions
function drawPaddle(paddle) {
    ctx.fillStyle = '#00ff88';
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    ctx.shadowColor = 'rgba(0, 255, 136, 0.5)';
    ctx.shadowBlur = 10;
}

function drawBall() {
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'rgba(255, 255, 0, 0.7)';
    ctx.shadowBlur = 15;
}

function drawCenterLine() {
    ctx.strokeStyle = 'rgba(0, 255, 136, 0.3)';
    ctx.setLineDash([10, 10]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH / 2, 0);
    ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);
}

function draw() {
    // Clear canvas with fade effect
    ctx.fillStyle = 'rgba(20, 30, 50, 0.1)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Reset shadow
    ctx.shadowColor = 'transparent';
    
    // Draw center line
    drawCenterLine();
    
    // Draw paddles and ball
    drawPaddle(paddleLeft);
    drawPaddle(paddleRight);
    drawBall();
}

// Main game loop
function gameLoop() {
    updatePlayerPaddle();
    updateComputerPaddle();
    updateBall();
    draw();
    requestAnimationFrame(gameLoop);
}

// Start the game
updateScore();
gameLoop();