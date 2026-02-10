const canvas = document.querySelector("canvas");
const context = canvas.getContext("2d");
const $p = document.querySelector("p");

const GAME_STATE = {
  READY: "ready",
  PLAYING: "playing",
  GAMEOVER: "gameover",
};

const BOX_STATE = {
  BOUNCING: "bouncing",
  FALLING: "falling",
  FIXED: "fixed",
};

const INITAL_BOX_WIDTH = 300;
const INTITAL_BOX_Y = 400;

const BOX_SPAWN_X = 0;
const BOX_SPAWN_Y = 50;

const BOX_HEIGHT = 50;
const Y_SPEED = 1;
const INITIAL_X_SPEED = 1;

let boxes = [];
let currentBoxIndex, gameState, xSpeed;
let leftovers = { x: 0, y: 0, width: 0 };

function initGame() {
  gameState = GAME_STATE.READY;

  leftovers = { x: 0, y: 0, width: 0 };

  boxes = [
    {
      x: canvas.width / 2 - INITAL_BOX_WIDTH / 2,
      y: INTITAL_BOX_Y,
      width: INITAL_BOX_WIDTH,
      color: "#daaf38",
      state: BOX_STATE.FIXED,
    },
  ];

  currentBoxIndex = 0;
  xSpeed = INITIAL_X_SPEED;
}

function start() {
  initGame();

  document.addEventListener("click", (event) => {
    switch (gameState) {
      case GAME_STATE.READY:
        createBox();
        gameState = GAME_STATE.PLAYING;
        $p.textContent = "GOOD LUCK!";
        break;

      case GAME_STATE.PLAYING:
        boxes[currentBoxIndex].state = BOX_STATE.FALLING;
        break;

      case GAME_STATE.GAMEOVER:
        gameState = GAME_STATE.READY;
        $p.textContent = "click to start";
        restart();
        break;
    }
  });

  draw();
}

function restart() {
  initGame();
  draw();
}

function draw() {
  if (gameState === GAME_STATE.GAMEOVER) {
    return;
  }

  if (gameState === GAME_STATE.PLAYING) {
    update();
  }

  drawBackground();
  drawBoxes();
  drawLeftovers();

  window.requestAnimationFrame(draw);
}

function drawBackground() {
  context.fillStyle = "rgba(0, 0, 0, 0.5";
  context.fillRect(0, 0, canvas.width, canvas.height);
}

function drawBoxes() {
  boxes.forEach((box) => {
    context.fillStyle = box.color;
    context.fillRect(box.x, box.y, box.width, BOX_HEIGHT);
  });
}

function createBox() {
  currentBoxIndex++;

  boxes[currentBoxIndex] = {
    x: BOX_SPAWN_X,
    y: BOX_SPAWN_Y,
    width: boxes[currentBoxIndex - 1].width,
    color: "white",
    state: BOX_STATE.BOUNCING,
  };
}

function update() {
  const currentBox = boxes[currentBoxIndex];

  leftovers.y += Y_SPEED;

  if (currentBox.state === BOX_STATE.BOUNCING) {
    bounce(currentBox);
  } else if (currentBox.state === BOX_STATE.FALLING) {
    fall(currentBox);
  }
}

function bounce(box) {
  box.x += xSpeed;

  const isMovingRight = xSpeed > 0;
  const isMovingLeft = xSpeed < 0;

  const hitRightBound = box.x + box.width > canvas.width;
  const hitLeftBound = box.x < 0;

  if ((isMovingRight && hitRightBound) || (isMovingLeft && hitLeftBound)) {
    xSpeed = -xSpeed;
  }
}

function fall(box) {
  box.y += Y_SPEED;

  const prevBoxPositionY = boxes[currentBoxIndex - 1].y - BOX_HEIGHT;

  if (box.y === prevBoxPositionY) {
    handleLanding(box);
  }
}

function handleLanding(box) {
  const prevBox = boxes[currentBoxIndex - 1];

  const diff = box.x - prevBox.x;

  if (Math.abs(diff) >= box.width) {
    gameOver();
    return;
  }

  resize(box, diff);

  box.state = BOX_STATE.FIXED;
  box.color = "#AAAAAA";

  scroll();
  createBox();
}

function resize(box, diff) {
  const prevBox = boxes[currentBoxIndex - 1];

  if (box.x > prevBox.x) {
    //leftovers on the right
    box.width -= diff;
    createLeftovers(box.x + box.width, box.y, diff);
  } else {
    //leftovers on the left
    box.x = prevBox.x;
    box.width += diff;
    createLeftovers(box.x, box.y, diff);
  }
}

function createLeftovers(x, y, width) {
  leftovers = {
    x: x,
    y: y,
    width: width,
  };
}

function drawLeftovers() {
  context.fillStyle = "red";
  context.fillRect(leftovers.x, leftovers.y, leftovers.width, BOX_HEIGHT);
}

function scroll() {
  boxes.forEach((box) => {
    box.y += BOX_HEIGHT;
  });
}

function gameOver() {
  gameState = GAME_STATE.GAMEOVER;

  context.fillStyle = "rgba(255, 0, 0, 0.9)";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.font = "bold 42px Arial";
  context.fillStyle = "white";
  context.textAlign = "center";
  context.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 100);
  context.fillText(
    `Stack height: ${currentBoxIndex}`,
    canvas.width / 2,
    canvas.height / 2 + 30,
  );

  $p.textContent = "click to restart";
}

start();
