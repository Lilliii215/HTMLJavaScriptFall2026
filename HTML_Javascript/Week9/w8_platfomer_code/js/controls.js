const keys = {};

//Movement
window.addEventListener('keydown', e => {
    keys[e.key.toLowerCase()] = true;

    if ([' ', 'arrowup', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) {
        e.preventDefault();
    }
});

window.addEventListener('keyup', e => {
    keys[e.key.toLowerCase()] = false;
});


const mouse = {
    x: 0,
    y: 0,
    down: false,
    clicked: false
};


const gameCanvas = document.getElementById('game');

gameCanvas.addEventListener('pointermove', e => {
    const r = gameCanvas.getBoundingClientRect();

    mouse.x = (e.clientX - r.left) * gameCanvas.width / r.width;
    mouse.y = (e.clientY - r.top) * gameCanvas.height / r.height;
});

gameCanvas.addEventListener('pointerdown', e => {
    mouse.down = true;
    mouse.clicked = true;
});

window.addEventListener('pointerup', () => {
    mouse.down = false;
});

