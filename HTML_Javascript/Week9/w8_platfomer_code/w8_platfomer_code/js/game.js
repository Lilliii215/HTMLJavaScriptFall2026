
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const images = {};

['cat','fish','bird','bush','planter','backyard'].forEach(n => {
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

let loseReason = 'A bird caught you!';

const exit = {x:1790, y:385, w:65, h:90};

function reset() {
    player = new GameObject(65,390,48,42);
    player.vy = 0;
    player.vx = 0;
    player.grounded = false;
    player.direction = 1;

    camera = 0;
    collected = 0;
    loseReason = 'A bird caught you!';

    fish = [
        {x:395,y:342,w:24,h:21},
        {x:715,y:300,w:24,h:21},
        {x:1080,y:348,w:24,h:21},
        {x:1420,y:305,w:24,h:21},
        {x:1690,y:325,w:24,h:21}
    ].map(o => ({...o,taken:false}));

    platforms = [
        {x:330,y:405,w:155,h:18},
        {x:650,y:365,w:170,h:18},
        {x:1010,y:410,w:180,h:18},
        {x:1350,y:370,w:170,h:18},
        {x:1630,y:395,w:125,h:18}
    ];

    obstacles = [
        {x:430,y:431,w:55,h:44},
        {x:910,y:431,w:58,h:44},
        {x:1280,y:431,w:60,h:44}
    ];

    birds = [
        {x:580,y:255,w:48,h:35,base:255,speed:1.8,range:100,origin:580,direction:1},
        {x:1100,y:290,w:48,h:35,base:290,speed:2.1,range:115,origin:1100,direction:1},
        {x:1580,y:260,w:48,h:35,base:260,speed:1.9,range:90,origin:1580,direction:1}
    ];
}

function start() {
    reset();
    mode = 'playing';
}

function button(x,y,w,h,label) {
    ctx.fillStyle = '#75402e';
    ctx.fillRect(x+4,y+6,w,h);

    ctx.fillStyle = '#ffd36b';
    ctx.fillRect(x,y,w,h);

    ctx.fillStyle = '#a9573f';
    ctx.fillRect(x+4,y+4,w-8,h-8);

    ctx.fillStyle = '#fff4d6';
    ctx.font = 'bold 23px Trebuchet MS';
    ctx.textAlign = 'center';
    ctx.fillText(label,x+w/2,y+h/2+8);

    return mouse.clicked &&
        mouse.x>=x && mouse.x<=x+w &&
        mouse.y>=y && mouse.y<=y+h;
}

function drawImageFit(image,x,y,w,h) {
    if(image && image.complete && image.naturalWidth) {
        ctx.drawImage(image,x,y,w,h);
    }
}

function background() {
    drawImageFit(images.backyard,0,0,W,H);

    ctx.fillStyle = 'rgba(255,255,255,.035)';
    ctx.fillRect(0,0,W,H);
}

function drawMenu() {
    background();

    ctx.fillStyle = 'rgba(20,42,53,.78)';
    ctx.fillRect(120,75,660,405);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe18a';
    ctx.font = 'bold 58px Trebuchet MS';
    ctx.fillText('CAT ON THE RUN',450,170);

    ctx.fillStyle = '#fff7e8';
    ctx.font = '22px Trebuchet MS';
    ctx.fillText('A backyard fish-collecting adventure!',450,215);

    drawImageFit(images.cat,390,245,120,105);

    ctx.font = '17px Trebuchet MS';
    ctx.fillText('Collect all 5 fish and find the exit gate.',450,375);

    if(button(345,405,210,55,'START GAME')) {
        start();
    }
}

function drawWorld() {
    ctx.save();
    ctx.translate(-camera,0);

    for(let x=0;x<WORLD;x+=W) {
        drawImageFit(images.backyard,x,0,W,H);
    }

    ctx.fillStyle = '#477c3d';
    ctx.fillRect(0,FLOOR,WORLD,H-FLOOR);

    ctx.fillStyle = '#8b6041';
    ctx.fillRect(0,FLOOR,WORLD,13);

    ctx.fillStyle = '#b7db70';

    for(let x=0;x<WORLD;x+=48) {
        ctx.fillRect(x+8,FLOOR+28,18,5);
    }

    // Platforms
    platforms.forEach(p => {
        ctx.fillStyle = '#8c5b43';
        ctx.fillRect(p.x,p.y,p.w,p.h);

        ctx.fillStyle = '#e8b978';
        ctx.fillRect(p.x,p.y,p.w,6);

        ctx.fillStyle = 'rgba(255,255,255,.18)';
        ctx.fillRect(p.x+8,p.y+8,p.w-16,3);
    });

    // Obstacles
    obstacles.forEach(o => {
        drawImageFit(images.planter,o.x,o.y,o.w,o.h);
    });

    // Bushes
    [120,720,1000,1450,1690].forEach(x => {
        drawImageFit(images.bush,x,FLOOR-42,58,48);
    });

    // Fish collectibles
    fish.forEach(f => {
        if(!f.taken) {
            let bob = Math.sin(frame/12+f.x)*3;
            drawImageFit(images.fish,f.x,f.y+bob,f.w,f.h);
        }
    });

    // Exit gate
    ctx.fillStyle = '#315c3e';
    ctx.fillRect(exit.x,exit.y,exit.w,exit.h);

    ctx.fillStyle = '#9be18c';
    ctx.fillRect(exit.x+9,exit.y+12,exit.w-18,exit.h-12);

    ctx.fillStyle = '#315c3e';

    for(let x=exit.x+18;x<exit.x+exit.w-8;x+=15) {
        ctx.fillRect(x,exit.y+12,6,exit.h-12);
    }

    ctx.fillStyle = '#ffe08b';
    ctx.fillRect(exit.x+exit.w-17,exit.y+52,5,6);

    // Birds face their flying direction
    birds.forEach(b => {
        ctx.save();

        if(b.speed < 0) {
            ctx.translate(b.x+b.w,b.y);
            ctx.scale(-1,1);
            drawImageFit(images.bird,0,0,b.w,b.h);
        } else {
            drawImageFit(images.bird,b.x,b.y,b.w,b.h);
        }

        ctx.restore();
    });

    // Cat faces its movement direction
    ctx.save();

    if(player.direction === -1) {
        ctx.translate(player.x+player.w,player.y);
        ctx.scale(-1,1);
        drawImageFit(images.cat,0,0,player.w,player.h);
    } else {
        drawImageFit(images.cat,player.x,player.y,player.w,player.h);
    }

    ctx.restore();

    ctx.restore();
}

function drawHud() {
    ctx.fillStyle = 'rgba(18,39,48,.82)';
    ctx.fillRect(18,16,260,55);

    ctx.fillStyle = '#fff4d8';
    ctx.font = 'bold 19px Trebuchet MS';
    ctx.textAlign = 'left';
    ctx.fillText(`FISH: ${collected}/5`,34,51);

    ctx.fillStyle = '#ffd36b';
    ctx.fillRect(172,32,90,13);

    ctx.fillStyle = '#65c9a1';
    ctx.fillRect(172,32,90*collected/5,13);
}

function update() {
    frame++;

    let left = keys['a'] || keys['arrowleft'];
    let right = keys['d'] || keys['arrowright'];
    let jump = keys[' '] || keys['w'] || keys['arrowup'];

    // Cat movement and direction
    if(left) {
        player.vx -= .7;
        player.direction = -1;
    }

    if(right) {
        player.vx += .7;
        player.direction = 1;
    }

    player.vx *= .82;
    player.vx = clamp(player.vx,-6,6);

    // Jumping
    if(jump && player.grounded) {
        player.vy = -14;
        player.grounded = false;
    }

    player.vy += .65;
    player.vy = clamp(player.vy,-20,13);

    let oldX = player.x;
    let oldY = player.y;

    player.x = clamp(player.x+player.vx,0,WORLD-player.w);
    player.y += player.vy;

    player.grounded = false;

    // Ground collision
    if(player.bottom >= FLOOR) {
        player.y = FLOOR-player.h;
        player.vy = 0;
        player.grounded = true;
    }

    // Platform collision
    platforms.forEach(p => {
        if(
            player.x+player.w>p.x &&
            player.x<p.x+p.w &&
            oldY+player.h<=p.y+8 &&
            player.bottom>=p.y &&
            player.vy>=0
        ) {
            player.y = p.y-player.h;
            player.vy = 0;
            player.grounded = true;
        }
    });

    // Obstacle collision
    obstacles.forEach(o => {
        if(hit(player,o)) {
            if(oldX+player.w<=o.x+8) {
                player.x = o.x-player.w;
                player.vx = 0;
            } else if(oldX>=o.x+o.w-8) {
                player.x = o.x+o.w;
                player.vx = 0;
            } else if(oldY+player.h<=o.y+12 && player.vy>=0) {
                player.y = o.y-player.h;
                player.vy = 0;
                player.grounded = true;
            }
        }
    });

    // Bird movement
    birds.forEach(b => {
        b.x += b.speed;

        if(Math.abs(b.x-b.origin)>b.range) {
            b.speed *= -1;
        }

        b.direction = b.speed > 0 ? 1 : -1;
    });

    // Collect fish
    fish.forEach(f => {
        if(!f.taken && hit(player,f)) {
            f.taken = true;
            collected++;
        }
    });

    // Bird collision causes Game Over
    for(const b of birds) {
        if(hit(player,{
            x:b.x+7,
            y:b.y+5,
            w:b.w-14,
            h:b.h-10
        })) {
            loseReason = 'A bird caught you!';
            mode = 'lose';
            break;
        }
    }

    // Falling off the map
    if(mode==='playing' && player.y>H+80) {
        loseReason = 'You fell off the backyard path!';
        mode = 'lose';
    }

    // Win condition
    if(mode==='playing' && hit(player,exit) && collected===5) {
        mode = 'win';
    }

    camera = clamp(player.x-W*.36,0,WORLD-W);
}

function drawEnd(win) {
    background();

    ctx.fillStyle = 'rgba(15,31,43,.86)';
    ctx.fillRect(105,65,690,430);

    ctx.strokeStyle = win ? '#ffd36b' : '#f28e78';
    ctx.lineWidth = 5;
    ctx.strokeRect(105,65,690,430);

    ctx.textAlign = 'center';
    ctx.fillStyle = win ? '#ffe18a' : '#ff9c8d';
    ctx.font = 'bold 56px Trebuchet MS';

    ctx.fillText(win ? 'YOU DID IT!' : 'GAME OVER',450,155);

    ctx.fillStyle = '#fff7e8';
    ctx.font = '23px Trebuchet MS';

    ctx.fillText(
        win ? 'The cat found the way home!' : loseReason,
        450,215
    );

    ctx.font = '19px Trebuchet MS';
    ctx.fillText(`Fish collected: ${collected}/5`,450,265);

    drawImageFit(images.cat,390,285,120,100);

    if(button(345,415,210,55,'PLAY AGAIN')) {
        start();
    }
}

function loop() {
    ctx.clearRect(0,0,W,H);

    if(mode==='menu') {
        drawMenu();
    } else if(mode==='playing') {
        update();

        if(mode==='playing') {
            drawWorld();
            drawHud();
        } else {
            drawEnd(false);
        }
    } else {
        drawEnd(mode==='win');
    }

    mouse.clicked = false;

    requestAnimationFrame(loop);
}

reset();
loop();
