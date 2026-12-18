
// I put all the JavaScript in this one file so its easier to keep track of things for me

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// This keeps the pixel art from looking all blurry when it gets bigger
ctx.imageSmoothingEnabled = false;

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const WORLD_WIDTH = 1900;
const FLOOR_Y = 475;

// "mode" tells the game which screen should be showing
let mode = "menu";
let cameraX = 0;
let frame = 0;
let fishCollected = 0;
let loseMessage = "Aw man..A bird caught you!";
 

const images = {};
const imageFiles = {
  cat: "images/cat.png",
  fish: "images/fish.png",
  bird: "images/bird.webp",
  bush: "images/bush.webp",
  planter: "images/planter.webp",
  door: "images/exit-door.png",
};

// Load each picture
for (const name in imageFiles) {
  images[name] = new Image();
  images[name].src = imageFiles[name];
}


const jumpSound = new Audio("audio/jump-sound.mp3");
const dieSound = new Audio("audio/sfx_die.mp3");
const backgroundMusic = new Audio("audio/Background.mp3");

jumpSound.volume = 0.65;
dieSound.volume = 0.8;
backgroundMusic.volume = 0.25;
backgroundMusic.loop = true;


let player = {
  x: 65,
  y: 390,
  width: 48,
  height: 42,
  speedX: 0,
  speedY: 0,
  grounded: false,
  direction: 1
};

// Platform the cat can stand on
const platforms = [
  { x: 330, y: 405, width: 155, height: 18 },
  { x: 650, y: 365, width: 170, height: 18 },
  { x: 1010, y: 410, width: 180, height: 18 },
  { x: 1350, y: 370, width: 170, height: 18 },
  { x: 1630, y: 395, width: 125, height: 18 }
];

// Planters
const obstacles = [
  { x: 430, y: 431, width: 60, height: 44 },
  { x: 910, y: 431, width: 58, height: 44 },
  { x: 1280, y: 431, width: 60, height: 44 }
];


let fish = [];

// Birds fly back and forth
let birds = [];

//This is for the exit door. Why is there a door in the backyard? I don't know I just decided to put one there
const exitDoor = { x: 1790, y: 385, width: 65, height: 90 };

// Bush location through the level 
//Used example code from the flowers I had to code in Highschool
const bushLocations = [120, 720, 1000, 1450, 1690];



function resetGame() {
  // legit just restarts everything to the beginning
  player.y = 390;
  player.speedX = 0;
  player.speedY = 0;
  player.grounded = false;
  player.direction = 1;

  // Reset the camera and the f i s h 
  cameraX = 0;
  fishCollected = 0;
  frame = 0;
  loseMessage = "Aw man..A bird caught you!";

  fish = [
    { x: 395, y: 342, width: 24, height: 21, taken: false },
    { x: 715, y: 300, width: 24, height: 21, taken: false },
    { x: 1080, y: 348, width: 24, height: 21, taken: false },
    { x: 1420, y: 305, width: 24, height: 21, taken: false },
    { x: 1690, y: 325, width: 24, height: 21, taken: false }
  ];

  birds = [
    { x: 580, y: 255, width: 48, height: 35, startX: 580, speed: 1.8, range: 100 },
    { x: 1100, y: 290, width: 48, height: 35, startX: 1100, speed: 2.1, range: 115 },
    { x: 1580, y: 260, width: 48, height: 35, startX: 1580, speed: 1.9, range: 90 }
  ];
}

// Start is called by the start button and the play again button
function startGame() {
  resetGame();
  mode = "playing";

  // Reset the cat.
player.x = 65;
player.y = 390;

player.speedX = 0;
player.speedY = 0;

player.grounded = false;
player.direction = 1;

// Reset camera.
cameraX = 0;

// Reset fish counter.
fishCollected = 0;
  // Browsers only let music start after the player clicks start 
  backgroundMusic.play().catch(function () {
  });
}


function drawButton(x, y, width, height, label) {
  ctx.fillStyle = "#ff6bc6";
  ctx.fillRect(x, y, width, height);

  ctx.fillStyle = "#9259a0";
  ctx.fillRect(x + 4, y + 4, width - 8, height - 8);

  // Put the button words in
  ctx.fillStyle = "#fff4d6";
  ctx.font = "bold 23px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillText(label, x + width / 2, y + height / 2 + 8);

  // Return true only if the mouse click was inside button
  return mouse.clicked &&
    mouse.x >= x && mouse.x <= x + width &&
    mouse.y >= y && mouse.y <= y + height;
}


// Draw an image only after the browser has finished loading
function drawImage(image, x, y, width, height) {
  if (image && image.complete && image.naturalWidth > 0) {
    ctx.drawImage(image, x, y, width, height);
  }
}

function keepInRange(number, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, number));
}

// Check if two rectangles are touching each other
function touching(a, b) {
  return a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y;
}

function drawBackground(worldWidth = WIDTH) {
  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#8ed3e9");
  sky.addColorStop(1, "#d5f1e7");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, worldWidth, HEIGHT);


  // Ground
  ctx.fillStyle = "#477c3d";
  ctx.fillRect(0, FLOOR_Y, worldWidth, HEIGHT - FLOOR_Y);
}


function drawMenu() {
  drawBackground();

  ctx.fillStyle = "rgba(20, 42, 53, 0.78)";
  ctx.fillRect(120, 75, 660, 405);

  ctx.textAlign = "center";
  ctx.fillStyle = "#c483d8";
  ctx.font = "bold 58px Trebuchet MS";
  ctx.fillText("PAWS & PLATFORMS", WIDTH / 2, 170);

  ctx.fillStyle = "#fff7e8";
  ctx.font = "22px Trebuchet MS";
  ctx.fillText("You are a stray hungry cat. Eat the fish and go home!", WIDTH / 2, 215);

  drawImage(images.cat, 390, 245, 120, 105);

  if (drawButton(345, 405, 210, 55, "START GAME")) {
    startGame();
  }
}


function drawGameWorld() {
  ctx.save();

  // Move the world left or right when the camera follows the cat
  ctx.translate(-cameraX, 0);

  drawBackground(WORLD_WIDTH);


  // Draw platforms
  for (const platform of platforms) {
    ctx.fillStyle = "#8c5b43";
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
  }


  for (const obstacle of obstacles) {
    drawImage(images.planter, obstacle.x, obstacle.y, obstacle.width, obstacle.height);
  }
 
  for (const x of bushLocations) {
    drawImage(images.bush, x, FLOOR_Y - 42, 58, 42);
  }

  // Fish bob up and down until collected
  for (const oneFish of fish) {
    if (!oneFish.taken) {
      const bob = Math.sin(frame / 12 + oneFish.x) * 3;
      drawImage(images.fish, oneFish.x, oneFish.y + bob, oneFish.width, oneFish.height);
    }
  }

  drawImage(images.door, exitDoor.x, exitDoor.y, exitDoor.width, exitDoor.height);

  
  for (const bird of birds) {
    ctx.save();
    if (bird.speed < 0) {
      ctx.translate(bird.x + bird.width, bird.y);
      ctx.scale(-1, 1);
      drawImage(images.bird, 0, 0, bird.width, bird.height);
    } else {
      drawImage(images.bird, bird.x, bird.y, bird.width, bird.height);
    }
    ctx.restore();
  }

  ctx.save();
  if (player.direction === -1) {
    ctx.translate(player.x + player.width, player.y);
    ctx.scale(-1, 1);
    drawImage(images.cat, 0, 0, player.width, player.height);
  } else {
    drawImage(images.cat, player.x, player.y, player.width, player.height);
  }
  ctx.restore();

  ctx.restore();
}

// Show how many fish have been collected
function drawHud() {
  ctx.fillStyle = "rgba(158, 53, 158, 0.82)";
  ctx.fillRect(18, 16, 260, 55);

  ctx.fillStyle = "#fff4d8";
  ctx.font = "bold 19px Trebuchet MS";
  ctx.textAlign = "left";
  ctx.fillText("FISH: " + fishCollected + "/5", 34, 51);

  // This bar fills up as fish are collected(Eaten) by the cat
  ctx.fillStyle = "#b98cbb";
  ctx.fillRect(172, 32, 90, 13);
  ctx.fillStyle = "#c54a92";
  ctx.fillRect(172, 32, 90 * fishCollected / 5, 13);
}


function updateGame() {
  frame++;

  // Read the movement keys
  const movingLeft = keys["a"] || keys["arrowleft"];
  const movingRight = keys["d"] || keys["arrowright"];
  const jumping = keys[" "] || keys["w"] || keys["arrowup"];

  // Move left or right
  if (movingLeft) {
    player.speedX -= 0.7;
    player.direction = -1;
  }
  if (movingRight) {
    player.speedX += 0.7;
    player.direction = 1;
  }


  player.speedX *= 0.94;
  player.speedX = keepInRange(player.speedX, -6, 6); 


  // jumpWasDown stops the sound from playing over and over while the key is being pressed continuously
  if (jumping && !jumpWasDown && player.grounded) {
    player.speedY = -14;
    player.grounded = false;
    jumpSound.currentTime = 0;
    jumpSound.play().catch(function () {});
  }
  jumpWasDown = jumping;

  // Defying Gravity 
  player.speedY += 0.65;
  player.speedY = keepInRange(player.speedY, -20, 13);
  const oldX = player.x;
  const oldY = player.y;

  player.x = keepInRange(player.x + player.speedX, 0, WORLD_WIDTH - player.width);
  player.y += player.speedY;
  player.grounded = false;

  if (player.y + player.height >= FLOOR_Y) {
    player.y = FLOOR_Y - player.height;
    player.speedY = 0;
    player.grounded = true;
  }

  // Let the cat land on platforms 
  for (const platform of platforms) {
    const overlapsSide = player.x + player.width > platform.x &&
      player.x < platform.x + platform.width;
    const wasAbove = oldY + player.height <= platform.y + 8;
    const reachedPlatform = player.y + player.height >= platform.y;

    if (overlapsSide && wasAbove && reachedPlatform && player.speedY >= 0) {
      player.y = platform.y - player.height;
      player.speedY = 0;
      player.grounded = true;
    }
  }

  // Planters stop the cat
  for (const obstacle of obstacles) {
    if (touching(player, obstacle)) {
      if (oldX + player.width <= obstacle.x + 8) {
        player.x = obstacle.x - player.width;
        player.speedX = 0;
      } else if (oldX >= obstacle.x + obstacle.width - 8) {
        player.x = obstacle.x + obstacle.width;
        player.speedX = 0;
      } else if (oldY + player.height <= obstacle.y + 12 && player.speedY >= 0) {
        player.y = obstacle.y - player.height;
        player.speedY = 0;
        player.grounded = true;
      }
    }
  }

  // Move each bird left and right
  for (const bird of birds) {
    bird.x += bird.speed;

    if (bird.x > bird.startX + bird.range || bird.x < bird.startX - bird.range) {
      bird.speed *= -1;
    }
  }

  // Collect fish when the cat touches them
  for (const oneFish of fish) {
    if (!oneFish.taken && touching(player, oneFish)) {
      oneFish.taken = true;
      fishCollected++;
    }
  }

  // Hitting a bird means the player loses
  for (const bird of birds) {
    const birdHitBox = {
      x: bird.x + 7,
      y: bird.y + 5,
      width: bird.width - 14,
      height: bird.height - 10
    };

    if (touching(player, birdHitBox)) {
      loseGame("A bird caught you!");
      return;
    }
  }

  // The cat only wins after collecting all the fish and reaching the door, 
  // if they try to go to the door without collecting all the fish they cant win
  if (fishCollected === 5 && touching(player, exitDoor)) {
    winGame();
    return;
  }

  // Move the camera so the cat stays around the middle of the screen like Mario does 
  cameraX = keepInRange(player.x - WIDTH / 2, 0, WORLD_WIDTH - WIDTH);
}


//lose condition
function loseGame(reason) {
  loseMessage = reason;
  mode = "lose";
  backgroundMusic.pause();
  dieSound.currentTime = 0;
  dieSound.play().catch(function () {});
}

// win condition
function winGame() {
  mode = "win";
  backgroundMusic.pause();
}

// 
function drawLoseScreen() {
  drawEndScreen("GAME OVER", loseMessage);
}


function drawWinScreen() {
  drawEndScreen("YOU WIN!", "You collected every fish and found your way home!");
}

function drawEndScreen(title, message) {
  drawBackground();

  ctx.fillStyle = "rgba(15, 31, 43, 0.86)";
  ctx.fillRect(105, 65, 690, 430);

  ctx.strokeStyle = "#c483d8";
  ctx.lineWidth = 5;
  ctx.strokeRect(105, 65, 690, 430);

  ctx.textAlign = "center";
  ctx.fillStyle = "#c483d8";
  ctx.font = "bold 56px Trebuchet MS";
  ctx.fillText(title, WIDTH / 2, 155);

  ctx.fillStyle = "#fff7e8";
  ctx.font = "23px Trebuchet MS";
  ctx.fillText(message, WIDTH / 2, 215);

  ctx.font = "19px Trebuchet MS";
  ctx.fillText("Fish collected: " + fishCollected + "/5", WIDTH / 2, 265);

  drawImage(images.cat, 390, 285, 120, 100);

  if (drawButton(345, 415, 210, 55, "PLAY AGAIN")) {
    startGame();
  }
}


const keys = {};
const mouse = { x: 0, y: 0, clicked: false };
let jumpWasDown = false;


window.addEventListener("keydown", function (event) {
  const key = event.key.toLowerCase();
  keys[key] = true;

  if ([" ", "arrowup", "arrowleft", "arrowright"].includes(key)) {
    event.preventDefault();
  }
});

window.addEventListener("keyup", function (event) {
  keys[event.key.toLowerCase()] = false;
});

// Find the mouse position on the canvas
canvas.addEventListener("pointermove", function (event) {
  const bounds = canvas.getBoundingClientRect();
  mouse.x = (event.clientX - bounds.left) * canvas.width / bounds.width;
  mouse.y = (event.clientY - bounds.top) * canvas.height / bounds.height;
});

// Remember when the player clicks the canvas.
canvas.addEventListener("pointerdown", function () {
  mouse.clicked = true;
});


//Gameloop  
function gameLoop() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  if (mode === "menu") {
    drawMenu();
  } else if (mode === "playing") {
    updateGame();
    if (mode === "playing") {
      drawGameWorld();
      drawHud();
    } else if (mode === "win") {
      drawWinScreen();
    } else if (mode === "lose") {
      drawLoseScreen();
    }
  } else if (mode === "win") {
    drawWinScreen();
  } else if (mode === "lose") {
    drawLoseScreen();
  }

  // Resets the click so one click does not press a button every frame
  mouse.clicked = false;

  // This runs gameLoop again
  requestAnimationFrame(gameLoop);
}


resetGame();
gameLoop();
