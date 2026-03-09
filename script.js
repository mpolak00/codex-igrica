const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const livesElement = document.getElementById("lives");
const overlay = document.getElementById("overlay");
const finalScoreElement = document.getElementById("finalScore");
const restartButton = document.getElementById("restartButton");
const playAgainButton = document.getElementById("playAgainButton");

const game = {
  width: canvas.width,
  height: canvas.height,
  running: true,
  score: 0,
  lives: 3,
  speed: 1.4,
  spawnTick: 0,
  spawnEvery: 40,
  player: {
    width: 72,
    height: 18,
    x: canvas.width / 2 - 36,
    y: canvas.height - 44,
    speed: 6
  },
  items: [],
  keys: {
    left: false,
    right: false
  }
};

function resetGame() {
  game.running = true;
  game.score = 0;
  game.lives = 3;
  game.speed = 1.4;
  game.spawnTick = 0;
  game.spawnEvery = 40;
  game.items = [];
  game.player.x = canvas.width / 2 - game.player.width / 2;
  game.keys.left = false;
  game.keys.right = false;
  overlay.classList.add("hidden");
  syncHud();
}

function syncHud() {
  scoreElement.textContent = game.score;
  livesElement.textContent = game.lives;
}

function spawnItem() {
  const isBomb = Math.random() < 0.24;
  const radius = isBomb ? 13 : 11;

  game.items.push({
    x: radius + Math.random() * (game.width - radius * 2),
    y: -24,
    radius,
    speed: game.speed + Math.random() * 1.5,
    type: isBomb ? "bomb" : "star"
  });
}

function update() {
  if (!game.running) {
    return;
  }

  if (game.keys.left) {
    game.player.x -= game.player.speed;
  }

  if (game.keys.right) {
    game.player.x += game.player.speed;
  }

  game.player.x = Math.max(0, Math.min(game.width - game.player.width, game.player.x));

  game.spawnTick += 1;
  if (game.spawnTick >= game.spawnEvery) {
    spawnItem();
    game.spawnTick = 0;
  }

  game.items.forEach((item) => {
    item.y += item.speed;
  });

  game.items = game.items.filter((item) => {
    const caughtHorizontally =
      item.x + item.radius > game.player.x &&
      item.x - item.radius < game.player.x + game.player.width;
    const caughtVertically =
      item.y + item.radius > game.player.y &&
      item.y - item.radius < game.player.y + game.player.height;

    if (caughtHorizontally && caughtVertically) {
      if (item.type === "star") {
        game.score += 1;
        if (game.score % 5 === 0) {
          game.speed += 0.12;
          game.spawnEvery = Math.max(18, game.spawnEvery - 1);
        }
      } else {
        game.lives -= 1;
      }

      syncHud();
      return false;
    }

    if (item.y - item.radius > game.height) {
      if (item.type === "star") {
        game.lives -= 1;
        syncHud();
      }
      return false;
    }

    return true;
  });

  if (game.lives <= 0) {
    game.running = false;
    finalScoreElement.textContent = `Final score: ${game.score}`;
    overlay.classList.remove("hidden");
  }
}

function drawBackground() {
  ctx.clearRect(0, 0, game.width, game.height);

  for (let i = 0; i < 50; i += 1) {
    const x = (i * 83) % game.width;
    const y = (i * 47) % game.height;
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(x, y, 2, 2);
  }
}

function drawPlayer() {
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.roundRect(game.player.x, game.player.y, game.player.width, game.player.height, 10);
  ctx.fill();

  ctx.fillStyle = "#e0f2fe";
  ctx.fillRect(game.player.x + 14, game.player.y - 8, game.player.width - 28, 8);
}

function drawItems() {
  game.items.forEach((item) => {
    if (item.type === "star") {
      ctx.fillStyle = "#facc15";
      drawStar(item.x, item.y, item.radius);
    } else {
      ctx.fillStyle = "#f87171";
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#fecaca";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(item.x - 5, item.y - 5);
      ctx.lineTo(item.x + 5, item.y + 5);
      ctx.moveTo(item.x + 5, item.y - 5);
      ctx.lineTo(item.x - 5, item.y + 5);
      ctx.stroke();
    }
  });
}

function drawStar(x, y, radius) {
  const spikes = 5;
  const innerRadius = radius * 0.5;
  let rotation = Math.PI / 2 * 3;

  ctx.beginPath();
  ctx.moveTo(x, y - radius);

  for (let i = 0; i < spikes; i += 1) {
    ctx.lineTo(x + Math.cos(rotation) * radius, y + Math.sin(rotation) * radius);
    rotation += Math.PI / spikes;
    ctx.lineTo(x + Math.cos(rotation) * innerRadius, y + Math.sin(rotation) * innerRadius);
    rotation += Math.PI / spikes;
  }

  ctx.closePath();
  ctx.fill();
}

function draw() {
  drawBackground();
  drawPlayer();
  drawItems();
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
    game.keys.left = true;
  }

  if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
    game.keys.right = true;
  }
});

window.addEventListener("keyup", (event) => {
  if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
    game.keys.left = false;
  }

  if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
    game.keys.right = false;
  }
});

restartButton.addEventListener("click", resetGame);
playAgainButton.addEventListener("click", resetGame);

resetGame();
loop();
