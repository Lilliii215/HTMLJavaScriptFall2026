
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const images = {};

['cat', 'fish', 'bird', 'bush', 'planter', 'backyard'].forEach(n => {
    images[n] = new Image();
    images[n].src = `images/${n}.png`;
});

const W = canvas.width;
const H = canvas.height;
const WORLD = 1900;
const FLOOR = 475;

let mode = 'menu';
let player, camera = 0, fish, collected = 0;
let birds, platforms, obstacles, frame = 0;

let loseReason = 'A bird got you!';

const exit = { x: 1790, y: 385, w: 65, h: 90 };

function reset() {
    player = new GameObject(65, 390, 48, 42);
    player.vy = 0;
    player.vx = 0;
    player.grounded = false;
    player.direction = 1;

    camera = 0;
    collected = 0;
    loseReason = 'A bird caught you!';

    fish = [
        { x: 395, y: 342, w: 24, h: 21 },
        { x: 715, y: 300, w: 24, h: 21 },
        { x: 1080, y: 348, w: 24, h: 21 },
        { x: 1420, y: 305, w: 24, h: 21 },
        { x: 1690, y: 325, w: 24, h: 21 }
    ].map(o => ({ ...o, taken: false }));

    platforms = [
        { x: 330, y: 405, w: 155, h: 18 },
        { x: 650, y: 365, w: 170, h: 18 },
        { x: 1010, y: 410, w: 180, h: 18 },
        { x: 1350, y: 370, w: 170, h: 18 },
        { x: 1630, y: 395, w: 125, h: 18 }
    ];

    obstacles = [
        { x: 430, y: 431, w: 60, h: 44 },
        { x: 910, y: 431, w: 58, h: 44 },
        { x: 1280, y: 431, w: 60, h: 44 }
    ];

    birds = [
        { x: 580, y: 255, w: 48, h: 35, base: 255, speed: 1.8, range: 100, origin: 580, direction: 1 },
        { x: 1100, y: 290, w: 48, h: 35, base: 290, speed: 2.1, range: 115, origin: 1100, direction: 1 },
        { x: 1580, y: 260, w: 48, h: 35, base: 260, speed: 1.9, range: 90, origin: 1580, direction: 1 }
    ];
}

function start() {
    reset();
    mode = 'playing';
}

function button(x, y, w, h, label) {

    ctx.fillStyle = '#ff6bc6';
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = '#9259a0';
    ctx.fillRect(x + 4, y + 4, w - 8, h - 8);

    ctx.fillStyle = '#fff4d6';
    ctx.font = 'bold 23px Trebuchet MS';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h / 2 + 8);

    return mouse.clicked &&
        mouse.x >= x && mouse.x <= x + w &&
        mouse.y >= y && mouse.y <= y + h;
}

//This displays an image on the title screen
function drawImageFit(image, x, y, w, h) {
    if (image && image.complete && image.naturalWidth) {
        ctx.drawImage(image, x, y, w, h);
    }
}

function background() {
    drawImageFit(images.backyard, 0, 0, W, H);

    ctx.fillStyle = 'rgba(255,255,255,.035)';
    ctx.fillRect(0, 0, W, H);
}

function drawMenu() {
    background();

    ctx.fillStyle = 'rgba(20,42,53,.78)';
    ctx.fillRect(120, 75, 660, 405);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#c483d8';
    ctx.font = 'bold 58px Trebuchet MS';
    ctx.fillText('PAWS & PLATFORMS', 450, 170);

    ctx.fillStyle = '#fff7e8';
    ctx.font = '22px Trebuchet MS';
    ctx.fillText('You are a stray hungry cat. Eat the fish and go home', 450, 215);

    drawImageFit(images.cat, 390, 245, 120, 105);



    if (button(345, 405, 210, 55, 'START GAME')) {
        start();
    }
}

function drawWorld() {
    ctx.save();
    ctx.translate(-camera, 0);

    for (let x = 0; x < WORLD; x += W) {
        drawImageFit(images.backyard, x, 0, W, H);
    }

    ctx.fillStyle = '#477c3d';
    ctx.fillRect(0, FLOOR, WORLD, H - FLOOR);

    for (let x = 0; x < WORLD; x += 48) {
        ctx.fillRect(x + 8, FLOOR + 28, 18, 5);
    }

    // Platforms and the platform color
    platforms.forEach(p => {
        ctx.fillStyle = '#8c5b43';
        ctx.fillRect(p.x, p.y, p.w, p.h);

    });

    // Obstacles (Planter)
    obstacles.forEach(o => {
        drawImageFit(images.planter, o.x, o.y, o.w, o.h);
    });

    // Bushes
    [120, 720, 1000, 1450, 1690].forEach(x => {
        drawImageFit(images.bush, x, FLOOR - 42, 58, 48);
    });


    // Fish
    fish.forEach(f => {
        if (!f.taken) {
            let bob = Math.sin(frame / 12 + f.x) * 3;
            drawImageFit(images.fish, f.x, f.y + bob, f.w, f.h);
        }
    });

    // Exit door
    ctx.fillStyle = '#315c3e';
    ctx.fillRect(exit.x, exit.y, exit.w, exit.h);

    ctx.fillStyle = '#9be18c';
    ctx.fillRect(exit.x + 9, exit.y + 12, exit.w - 18, exit.h - 12);

    ctx.fillStyle = '#315c3e';

    for (let x = exit.x + 18; x < exit.x + exit.w - 8; x += 15) {
        ctx.fillRect(x, exit.y + 12, 6, exit.h - 12);
    }

    ctx.fillStyle = '#ce80d8';
    ctx.fillRect(exit.x + exit.w - 17, exit.y + 52, 5, 6);

    // Birds face their flying direction
    birds.forEach(b => {
        ctx.save();

        if (b.speed < 0) {
            ctx.translate(b.x + b.w, b.y);
            ctx.scale(-1, 1);
            drawImageFit(images.bird, 0, 0, b.w, b.h);
        } else {
            drawImageFit(images.bird, b.x, b.y, b.w, b.h);
        }

        ctx.restore();
    });

    // Cat faces its movement direction
    ctx.save();

    if (player.direction === -1) {
        ctx.translate(player.x + player.w, player.y);
        ctx.scale(-1, 1);
        drawImageFit(images.cat, 0, 0, player.w, player.h);
    } else {
        drawImageFit(images.cat, player.x, player.y, player.w, player.h);
    }

    ctx.restore();
}

function drawHud() {
    ctx.fillStyle = 'rgba(158, 53, 158, 0.82)';
    ctx.fillRect(18, 16, 260, 55);

    ctx.fillStyle = '#fff4d8';
    ctx.font = 'bold 19px Trebuchet MS';
    ctx.textAlign = 'left';
    ctx.fillText(`FISH: ${collected}/5`, 34, 51);

    ctx.fillStyle = '#b98cbb';
    ctx.fillRect(172, 32, 90, 13);

    ctx.fillStyle = '#c54a92';
    ctx.fillRect(172, 32, 90 * collected / 5, 13);

    frame++;

    let left = keys['a'] || keys['arrowleft'];
    let right = keys['d'] || keys['arrowright'];
    let jump = keys[' '] || keys['w'] || keys['arrowup'];

    // Cat movement and direction
    if (left) {
        player.vx -= .7;
        player.direction = -1;
    }

    if (right) {
        player.vx += .7;
        player.direction = 1;
    }

    player.vx *= .82;
    player.vx = clamp(player.vx, -6, 6);

    // Jumping
    if (jump && player.grounded) {
        player.vy = -14;
        player.grounded = false;
    }

    player.vy += .65;
    player.vy = clamp(player.vy, -20, 13);

    let oldX = player.x;
    let oldY = player.y;

    player.x = clamp(player.x + player.vx, 0, WORLD - player.w);
    player.y += player.vy;

    player.grounded = false;

    // Ground collision
    if (player.bottom >= FLOOR) {
        player.y = FLOOR - player.h;
        player.vy = 0;
        player.grounded = true;
    }

    // Platform collision
    platforms.forEach(p => {
        if (
            player.x + player.w > p.x &&
            player.x < p.x + p.w &&
            oldY + player.h <= p.y + 8 &&
            player.bottom >= p.y &&
            player.vy >= 0
        ) {
            player.y = p.y - player.h;
            player.vy = 0;
            player.grounded = true;
        }
    });

    // Obstacle collision
    obstacles.forEach(o => {
        if (hit(player, o)) {
            if (oldX + player.w <= o.x + 8) {
                player.x = o.x - player.w;
                player.vx = 0;
            } else if (oldX >= o.x + o.w - 8) {
                player.x = o.x + o.w;
                player.vx = 0;
            } else if (oldY + player.h <= o.y + 12 && player.vy >= 0) {
                player.y = o.y - player.h;
                player.vy = 0;
                player.grounded = true;
            }
        }
    });

    // Bird movement
    birds.forEach(b => {
        b.x += b.speed;

        if (Math.abs(b.x - b.origin) > b.range) {
            b.speed *= -1;
        }

        b.direction = b.speed > 0 ? 1 : -1;
    });

    // Collect fish
    fish.forEach(f => {
        if (!f.taken && hit(player, f)) {
            f.taken = true;
            collected++;
        }
    });

    // Bird collision causes Game Over
    for (const b of birds) {
        if (hit(player, {
            x: b.x + 7,
            y: b.y + 5,
            w: b.w - 14,
            h: b.h - 10
        })) {
            loseReason = 'A bird caught you!';
            mode = 'lose';
            break;
        }
    }

}



//win display screen
//Not sure if I like color pallete: changed it from orange to a pinkish purple
function drawEnd(win) {
    background();

    ctx.fillStyle = 'rgba(15,31,43,.86)';
    ctx.fillRect(105, 65, 690, 430);

    ctx.strokeStyle = win ? '#c483d8' : '#50135c';
    ctx.lineWidth = 5;
    ctx.strokeRect(105, 65, 690, 430);

    ctx.textAlign = 'center';
    ctx.fillStyle = win ? '#c483d8' : '#c483d8';
    ctx.font = 'bold 56px Trebuchet MS';

    //Thank the lord I kept that code from Montvile's class example
    //Makes it a lot easier 
    ctx.fillText(win ? 'YOU WIN!' : 'GAME OVER', 450, 155);

    ctx.fillStyle = '#fff7e8';
    ctx.font = '23px Trebuchet MS';

    ctx.fillText(
        win ? 'You win! You are full and found your way home!' : loseReason,
        450, 215
    );

    ctx.font = '19px Trebuchet MS';
    ctx.fillText(`Fish collected: ${collected}/5`, 450, 265);

    drawImageFit(images.cat, 390, 285, 120, 100);

    if (button(345, 415, 210, 55, 'PLAY AGAIN')) {
        start();
    }
}

function loop() {
    ctx.clearRect(0, 0, W, H);

    if (mode === 'menu') {
        drawMenu();
    } else if (mode === 'playing') {
        update();

        if (mode === 'playing') {
            drawWorld();
            drawHud();
        } else {
            drawEnd(false);
        }
    } else {
        drawEnd(mode === 'win');
    }

    mouse.clicked = false;

    // Used same code for this loop as I did for Bug game
    // Birds move back and forth and fish hover up and down
    requestAnimationFrame(loop);
}

reset();
loop();
