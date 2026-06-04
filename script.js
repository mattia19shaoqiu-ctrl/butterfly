const poster = document.querySelector('#poster');
const btn = document.querySelector('#enableMotion');

function applyMotion(x, y) {
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const mx = clamp(x, -1, 1) * 24;
  const my = clamp(y, -1, 1) * 24;
  const ry = clamp(x, -1, 1) * 7;
  const rx = clamp(-y, -1, 1) * 7;
  poster.style.setProperty('--mx', `${mx}px`);
  poster.style.setProperty('--my', `${my}px`);
  poster.style.setProperty('--ry', `${ry}deg`);
  poster.style.setProperty('--rx', `${rx}deg`);
  poster.style.setProperty('--shine-x', `${50 + x * 24}%`);
  poster.style.setProperty('--shine-y', `${45 + y * 18}%`);
}

function handlePointer(e) {
  const rect = poster.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
  const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  applyMotion(x, y);
}

poster.addEventListener('pointermove', handlePointer);
poster.addEventListener('pointerleave', () => applyMotion(0, 0));

function startDeviceMotion() {
  window.addEventListener('deviceorientation', (event) => {
    const gamma = event.gamma || 0; // left-right, roughly -45 to 45
    const beta = event.beta || 0;   // front-back, roughly -45 to 45
    const x = gamma / 28;
    const y = (beta - 45) / 36;
    applyMotion(x, y);
  }, true);
  btn.textContent = '陀螺仪效果已开启';
  btn.disabled = true;
}

btn.addEventListener('click', async () => {
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      const permission = await DeviceOrientationEvent.requestPermission();
      if (permission === 'granted') startDeviceMotion();
      else btn.textContent = '未获得权限，可用鼠标预览';
    } else {
      startDeviceMotion();
    }
  } catch (err) {
    btn.textContent = '无法开启，可用鼠标预览';
    console.warn(err);
  }
});

// Gentle idle motion for a living-poster feel before user interaction.
let t = 0;
let idle = true;
poster.addEventListener('pointerenter', () => { idle = false; });
poster.addEventListener('pointerleave', () => { idle = true; });
function idleLoop() {
  if (idle) {
    t += 0.012;
    applyMotion(Math.sin(t) * 0.18, Math.cos(t * 0.8) * 0.14);
  }
  requestAnimationFrame(idleLoop);
}
idleLoop();
