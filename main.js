const canvas = document.getElementById("pong");
const ctx = canvas.getContext("2d");
const playerScoreEl = document.getElementById("player-score");
const aiScoreEl = document.getElementById("ai-score");
const toggleBtn = document.getElementById("toggle");
const resetBtn = document.getElementById("reset");
const soundToggle = document.getElementById("sound-toggle");

const state = {
  running: false,
  lastTime: 0,
  keys: new Set(),
  playerScore: 0,
  aiScore: 0,
  winningScore: 11,
  cooldown: 0,
};

const paddle = {
  width: 14,
  height: 100,
  speed: 540,
};

const ball = {
  size: 14,
  speed: 420,
  x: canvas.width / 2,
  y: canvas.height / 2,
  vx: 0,
  vy: 0,
};

const player = { x: 28, y: canvas.height / 2 - paddle.height / 2 };
const ai = { x: canvas.width - paddle.width - 28, y: player.y };

let audioCtx;
function playBeep(frequency = 680) {
  if (!soundToggle.checked) return;
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const duration = 0.08;
  const oscillator = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  oscillator.type = "square";
  oscillator.frequency.value = frequency;
  gain.gain.value = 0.15;
  oscillator.connect(gain).connect(audioCtx.destination);
  oscillator.start();
  oscillator.stop(audioCtx.currentTime + duration);
}

function serve(direction = 1) {
  ball.x = canvas.width / 2;
  ball.y = canvas.height / 2 + (Math.random() * 60 - 30);
  const angle = (Math.random() * 0.6 - 0.3) * Math.PI; // -~17 to +17 deg
  ball.vx = Math.cos(angle) * ball.speed * direction;
  ball.vy = Math.sin(angle) * ball.speed;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function updateScores() {
  playerScoreEl.textContent = state.playerScore;
  aiScoreEl.textContent = state.aiScore;
}

function handleInput(dt) {
  if (state.keys.has("KeyW")) player.y -= paddle.speed * dt;
  if (state.keys.has("KeyS")) player.y += paddle.speed * dt;
  player.y = clamp(player.y, 10, canvas.height - paddle.height - 10);
}

function updateAI(dt) {
  const targetY = ball.y - paddle.height / 2;
  const trackingSpeed = 360;
  const smoothing = ball.x > canvas.width * 0.35 ? 1 : 0.55;
  const direction = targetY > ai.y ? 1 : -1;
  ai.y += direction * trackingSpeed * dt * smoothing;
  ai.y = clamp(ai.y, 10, canvas.height - paddle.height - 10);
}

function checkCollisions() {
  // top / bottom walls
  if (ball.y <= ball.size / 2 && ball.vy < 0) {
    ball.vy *= -1;
    ball.y = ball.size / 2;
    playBeep(760);
  }
  if (ball.y >= canvas.height - ball.size / 2 && ball.vy > 0) {
    ball.vy *= -1;
    ball.y = canvas.height - ball.size / 2;
    playBeep(760);
  }

  // paddles
  if (
    ball.x - ball.size / 2 <= player.x + paddle.width &&
    ball.y >= player.y &&
    ball.y <= player.y + paddle.height &&
    ball.vx < 0
  ) {
    const offset = (ball.y - (player.y + paddle.height / 2)) / (paddle.height / 2);
    ball.vx *= -1;
    ball.vy = offset * ball.speed;
    ball.x = player.x + paddle.width + ball.size / 2;
    accelerateBall();
    playBeep();
  }

  if (
    ball.x + ball.size / 2 >= ai.x &&
    ball.y >= ai.y &&
    ball.y <= ai.y + paddle.height &&
    ball.vx > 0
  ) {
    const offset = (ball.y - (ai.y + paddle.height / 2)) / (paddle.height / 2);
    ball.vx *= -1;
    ball.vy = offset * ball.speed;
    ball.x = ai.x - ball.size / 2;
    accelerateBall();
    playBeep(520);
  }
}

function accelerateBall() {
  const boost = 1.04;
  ball.vx *= boost;
  ball.vy *= boost;
  ball.speed *= boost;
}

function awardPoint(scoredByPlayer) {
  if (scoredByPlayer) {
    state.playerScore += 1;
  } else {
    state.aiScore += 1;
  }
  updateScores();

  if (state.playerScore >= state.winningScore || state.aiScore >= state.winningScore) {
    state.running = false;
    toggleBtn.textContent = "Start";
  }

  serve(scoredByPlayer ? 1 : -1);
}

function update(dt) {
  if (!state.running) return;
  if (state.cooldown > 0) {
    state.cooldown -= dt;
    return;
  }

  handleInput(dt);
  updateAI(dt);

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  checkCollisions();

  if (ball.x < -ball.size) {
    awardPoint(false);
    state.cooldown = 0.6;
  } else if (ball.x > canvas.width + ball.size) {
    awardPoint(true);
    state.cooldown = 0.6;
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // middle dashed line
  ctx.strokeStyle = "rgba(255,255,255,0.15)";
  ctx.setLineDash([12, 16]);
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 20);
  ctx.lineTo(canvas.width / 2, canvas.height - 20);
  ctx.stroke();
  ctx.setLineDash([]);

  // paddles
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(player.x, player.y, paddle.width, paddle.height);
  ctx.fillRect(ai.x, ai.y, paddle.width, paddle.height);

  // ball
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.size / 2, 0, Math.PI * 2);
  ctx.fill();

  if (!state.running) {
    ctx.fillStyle = "rgba(15,23,42,0.65)";
    ctx.fillRect(canvas.width / 2 - 170, canvas.height / 2 - 60, 340, 120);
    ctx.fillStyle = "#cbd5f5";
    ctx.font = "700 28px 'Space Grotesk', 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Press Start to play", canvas.width / 2, canvas.height / 2);
    ctx.font = "16px 'Space Grotesk', 'Inter', sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("Controls: W = up · S = down", canvas.width / 2, canvas.height / 2 + 32);
  }
}

function loop(timestamp = 0) {
  const dt = (timestamp - state.lastTime) / 1000;
  state.lastTime = timestamp;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

function resetGame() {
  state.playerScore = 0;
  state.aiScore = 0;
  updateScores();
  state.running = false;
  state.cooldown = 0;
  toggleBtn.textContent = "Start";
  ball.speed = 420;
  serve(Math.random() > 0.5 ? 1 : -1);
}

function toggleGame() {
  state.running = !state.running;
  toggleBtn.textContent = state.running ? "Pause" : "Start";
  if (state.running) {
    state.cooldown = Math.min(state.cooldown, 0.2);
  }
}

serve(Math.random() > 0.5 ? 1 : -1);
updateScores();
requestAnimationFrame(loop);

toggleBtn.addEventListener("click", toggleGame);
resetBtn.addEventListener("click", resetGame);

document.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    toggleGame();
  }
  state.keys.add(event.code);
});

document.addEventListener("keyup", (event) => {
  state.keys.delete(event.code);
});
