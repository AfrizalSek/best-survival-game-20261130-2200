// input.js — keyboard + mouse untuk Pulau Senja.
export function createInput(canvas) {
  const input = {
    left: false, right: false, up: false, down: false,
    mouseX: 640, mouseY: 360, clicked: false, keys: {},
  };
  const keymap = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down' };
  window.addEventListener('keydown', (e) => {
    if (keymap[e.code]) { input[keymap[e.code]] = true; e.preventDefault(); }
    input.keys[e.code] = true;
    if (['KeyE', 'KeyC', 'KeyP', 'KeyM', 'Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
      input.pressed = e.code;
    }
  });
  window.addEventListener('keyup', (e) => {
    if (keymap[e.code]) input[keymap[e.code]] = false;
    input.keys[e.code] = false;
  });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
    input.clicked = true;
  });
  return input;
}
export function consumePress(input) {
  const p = input.pressed || null;
  input.pressed = null;
  return p;
}
export function consumeClick(input) {
  const c = input.clicked;
  input.clicked = false;
  return c;
}
