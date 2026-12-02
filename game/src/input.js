export function createInput(canvas) {
  const keys = new Set();
  const keysPressed = new Set();
  const input = {
    keys, keysPressed,
    mouse: { x: canvas.width / 2, y: canvas.height / 2, down: false },
    click: null,
  };

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (!keys.has(k)) keysPressed.add(k);
    keys.add(k);
    if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - rect.left) * (canvas.width / rect.width);
    input.mouse.y = (e.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - rect.left) * (canvas.width / rect.width);
    input.mouse.y = (e.clientY - rect.top) * (canvas.height / rect.height);
    input.mouse.down = true;
    input.click = { x: input.mouse.x, y: input.mouse.y };
  });
  canvas.addEventListener('mouseup', () => { input.mouse.down = false; });

  // clear pressed after frame in main
  input.clearPressed = () => keysPressed.clear();

  return input;
}