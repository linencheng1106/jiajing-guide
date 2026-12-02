const jiajiaFrames = ['neutral', 'blink', 'read', 'shy', 'yawn', 'wave', 'annoyed', 'scroll', 'pin', 'salute', 'heart'];
const jiajiaIdle = ['blink', 'read', 'bounce', 'tilt', 'yawn', 'wave', 'pin', 'salute', 'heart'] as const;
const jiajiaIdleInterval = 15000;
type JiajiaAction = typeof jiajiaIdle[number] | 'shy' | 'annoyed' | 'scroll';
type JiajiaMove = {duration: number, pose: [number, string][], frame?: [number, number][]};

const jiajiaNeutral = 'translateY(0) rotate(0) scale(1)';
const jiajiaMoves: Record<JiajiaAction, JiajiaMove> = {
  blink: {
    duration: 360,
    frame: [[0, 0], [.22, 0], [.32, 1], [.54, 1], [.66, 0], [1, 0]],
    pose: [[0, jiajiaNeutral], [1, jiajiaNeutral]],
  },
  read: {
    duration: 2050,
    frame: [[0, 0], [.17, 1], [.77, 1], [.94, 0], [1, 0]],
    pose: [[0, jiajiaNeutral], [.24, 'translateY(2px) rotate(2deg) scale(.99)'], [.75, 'translateY(2px) rotate(2deg) scale(.99)'], [1, jiajiaNeutral]],
  },
  bounce: {
    duration: 820,
    pose: [[0, jiajiaNeutral], [.16, 'translateY(1px) rotate(-2deg) scale(1.035,.96)'], [.4, 'translateY(-18px) rotate(2deg) scale(.99,1.02)'], [.66, 'translateY(1px) rotate(-1deg) scale(1.035,.965)'], [.83, 'translateY(-3px) rotate(0) scale(1)'], [1, jiajiaNeutral]],
  },
  tilt: {
    duration: 1700,
    pose: [[0, jiajiaNeutral], [.22, 'translateX(7px) rotate(-6deg)'], [.66, 'translateX(7px) rotate(-6deg)'], [1, jiajiaNeutral]],
  },
  yawn: {
    duration: 2100,
    frame: [[0, 0], [.16, 1], [.72, 1], [.88, 0], [1, 0]],
    pose: [[0, jiajiaNeutral], [.25, 'translateY(4px) rotate(2deg) scale(1,.975)'], [.70, 'translateY(4px) rotate(2deg) scale(1,.975)'], [1, jiajiaNeutral]],
  },
  wave: {
    duration: 1670,
    frame: [[0, 0], [.12, 1], [.8, 1], [.92, 0], [1, 0]],
    pose: [[0, jiajiaNeutral], [.18, 'rotate(-3deg)'], [.33, 'rotate(1deg)'], [.49, 'rotate(-3deg)'], [.64, 'rotate(1deg)'], [.78, 'rotate(-2deg)'], [1, jiajiaNeutral]],
  },
  pin: {
    duration: 1860,
    frame: [[0, 0], [.23, 1], [.72, 1], [.93, 0], [1, 0]],
    pose: [[0, jiajiaNeutral], [.24, 'rotate(-2deg)'], [.46, 'rotate(-3deg)'], [.65, 'rotate(-1deg)'], [1, jiajiaNeutral]],
  },
  salute: {
    duration: 1510,
    frame: [[0, 0], [.23, 1], [.59, 1], [.89, 0], [1, 0]],
    pose: [[0, jiajiaNeutral], [.34, 'translateY(3px) rotate(2deg) scale(1,.95)'], [.58, 'translateY(3px) rotate(2deg) scale(1,.95)'], [1, jiajiaNeutral]],
  },
  heart: {
    duration: 2070,
    frame: [[0, 0], [.16, 1], [.8, 1], [.94, 0], [1, 0]],
    pose: [[0, jiajiaNeutral], [.22, 'translateY(-4px) rotate(-2deg) scale(1.03)'], [.58, 'translateY(-1px) rotate(-1deg)'], [.8, jiajiaNeutral], [1, jiajiaNeutral]],
  },
  shy: {
    duration: 2400,
    frame: [[0, 0], [.08, 0], [.19, 1], [.75, 1], [.93, 0], [1, 0]],
    pose: [[0, jiajiaNeutral], [.08, 'translateY(3px) rotate(-2deg) scale(.985,.965)'], [.23, 'translateY(2px) rotate(3deg) scale(.99)'], [.74, 'translateY(2px) rotate(3deg) scale(.99)'], [1, jiajiaNeutral]],
  },
  annoyed: {
    duration: 2480,
    frame: [[0, 0], [.13, 1], [.81, 1], [.98, 0], [1, 0]],
    pose: [[0, jiajiaNeutral], [.14, 'translateX(-3px) rotate(-3deg) scale(.99)'], [.81, 'translateX(-3px) rotate(-3deg) scale(.99)'], [1, jiajiaNeutral]],
  },
  scroll: {
    duration: 2780,
    frame: [[0, 0], [.19, 1], [.76, 1], [.94, 0], [1, 0]],
    pose: [[0, jiajiaNeutral], [.21, 'translateY(-3px) rotate(-1deg) scale(1.03)'], [.76, jiajiaNeutral], [1, jiajiaNeutral]],
  },
};

function mountJiajia() {
 const pet = document.createElement('aside');
 pet.className = 'jiajia-pet';
 pet.setAttribute('aria-label', '珈珈桌宠');
 pet.innerHTML = `
  <button type="button" class="jiajia-figure" aria-label="珈珈，点击互动" aria-describedby="jiajia-drag-help">
   <span class="jiajia-sprite">${jiajiaFrames.map(pose => `<img data-pose="${pose}" alt="" draggable="false" decoding="async" fetchpriority="low">`).join('')}</span>
  </button>
  <span id="jiajia-drag-help" class="jiajia-sr">拖动可以移动珈珈。也可用方向键移动，按 Home 恢复默认位置。</span>
  <div class="jiajia-controls">
   <a href="/assistant">问珈珈</a>
   <button type="button" class="jiajia-toggle" aria-label="珈珈设置" aria-controls="jiajia-settings" aria-expanded="false">${icon('menu')}</button>
  </div>
  <div class="jiajia-panel" id="jiajia-settings" hidden>
   <button type="button" class="jiajia-motion"></button>
   <button type="button" class="jiajia-reset">恢复默认位置</button>
   <button type="button" class="jiajia-hide">隐藏珈珈</button>
  </div>`;
 const restore = document.createElement('button');
 restore.className = 'jiajia-restore';
 restore.type = 'button';
 restore.textContent = '显示珈珈';
 const figure = pet.querySelector<HTMLButtonElement>('.jiajia-figure')!;
 const sprite = pet.querySelector<HTMLElement>('.jiajia-sprite')!;
 const toggle = pet.querySelector<HTMLButtonElement>('.jiajia-toggle')!;
 const panel = pet.querySelector<HTMLElement>('.jiajia-panel')!;
 const motion = pet.querySelector<HTMLButtonElement>('.jiajia-motion')!;
 const askLink = pet.querySelector<HTMLAnchorElement>('.jiajia-controls a')!;
 const reset = pet.querySelector<HTMLButtonElement>('.jiajia-reset')!;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const storageKey = 'jiajing.jiajia';
 const clamp = (n: number) => Math.max(0, Math.min(1, n));
 const defaultPosition = { x: 1, y: 1 };
 type Position = typeof defaultPosition;
 let settings = { hidden: false, idle: true, position: defaultPosition, assistantPosition: null as Position | null };
 let drag: { id: number, x: number, y: number, left: number, top: number, moved: boolean } | null = null;
 let suppressClick = false;
 let timer = 0;
 let nextIdleAt = 0;
 let nextIdle = 0;
 let playing: Animation[] = [];
 let active = '';
 let lastClick = -Infinity;
 let streak = 0;
 let assistantSignal = 'idle';
 const onAssistant = path() === '/assistant';
 function validPosition(value: any): Position | null {
  return Number.isFinite(value?.x) && Number.isFinite(value?.y) ? { x: clamp(value.x), y: clamp(value.y) } : null;
 }
 try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
  settings = {
   hidden: saved?.hidden === true,
   idle: saved?.idle !== false,
   position: validPosition(saved?.position) ?? defaultPosition,
   assistantPosition: validPosition(saved?.assistantPosition),
  };
 } catch { /* Fall back to defaults if storage is unavailable. */ }
 function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(settings)); } catch { /* This session can still use the pet. */ }
 }
 function bounds() {
  const viewport = window.visualViewport;
  const width = viewport?.width ?? document.documentElement.clientWidth;
  const height = viewport?.height ?? document.documentElement.clientHeight;
  return {
   left: (viewport?.offsetLeft ?? 0) + 12, top: (viewport?.offsetTop ?? 0) + 12,
   xRange: Math.max(0, width - pet.offsetWidth - 24),
   yRange: Math.max(0, height - pet.offsetHeight - 26),
  };
 }
 function place() {
  if (pet.hidden) return;
  const position = onAssistant ? settings.assistantPosition : settings.position;
  pet.classList.toggle('is-docked', !position);
  if (!position) {
   pet.style.removeProperty('left');
   pet.style.removeProperty('top');
   pet.style.removeProperty('right');
   pet.style.removeProperty('bottom');
   panel.style.removeProperty('top');
   panel.style.removeProperty('left');
   panel.style.removeProperty('max-height');
   return;
  }
  const {left, top, xRange, yRange} = bounds();
  pet.style.left = left + position.x * xRange + 'px';
  pet.style.top = top + position.y * yRange + 'px';
  pet.style.right = 'auto';
  pet.style.bottom = 'auto';
  if (!panel.hidden) {
   const rect = pet.getBoundingClientRect();
   const viewport = window.visualViewport;
   const viewportLeft = (viewport?.offsetLeft ?? 0) + 8;
   const viewportTop = (viewport?.offsetTop ?? 0) + 8;
   const viewportBottom = viewportTop + (viewport?.height ?? document.documentElement.clientHeight) - 16;
   panel.style.maxHeight = Math.max(0, viewportBottom - viewportTop) + 'px';
   const panelHeight = panel.offsetHeight;
   const desiredTop = rect.bottom + panelHeight + 6 <= viewportBottom ? rect.bottom + 6 : rect.top - panelHeight - 6;
   panel.style.top = Math.max(viewportTop, desiredTop) - rect.top + 'px';
   panel.style.left = Math.max(viewportLeft, rect.right - panel.offsetWidth) - rect.left + 'px';
  }
 }
 function moveTo(left: number, top: number) {
  pet.classList.remove('is-docked');
  const area = bounds();
  const previous = (onAssistant ? settings.assistantPosition : settings.position) ?? defaultPosition;
  const next = {
   x: area.xRange ? clamp((left - area.left) / area.xRange) : previous.x,
   y: area.yRange ? clamp((top - area.top) / area.yRange) : previous.y,
  };
  if (onAssistant) settings.assistantPosition = next;
  else settings.position = next;
  place();
 }
 function resetPosition() {
  if (onAssistant) settings.assistantPosition = null;
  else settings.position = defaultPosition;
  place();
  save();
 }
 function drawSettings() {
  const waitingForSlot = onAssistant && !pet.closest('#jiajia-inline-slot');
  pet.hidden = settings.hidden || waitingForSlot;
  restore.hidden = !settings.hidden || waitingForSlot;
  if (!settings.hidden) {
   sprite.querySelectorAll<HTMLImageElement>('img:not([src])').forEach(frame => {
    frame.src = '/assets/jiajia-' + frame.dataset.pose + '.webp';
   });
  }
  motion.textContent = settings.idle ? '暂停待机动作' : '开启待机动作';
  place();
 }
 function setPanel(open: boolean) {
  panel.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  if (open) {
   nextIdleAt = 0;
   stop();
   place();
  }
  else schedule();
 }
 function schedule() {
  clearTimeout(timer);
  if (pet.hidden || !settings.idle || reduced.matches || !panel.hidden || document.hidden || drag || assistantSignal==='reading') {
   nextIdleAt = 0;
   return;
  }
  if (active) return;
  const now = performance.now();
  if (!nextIdleAt) nextIdleAt = now + jiajiaIdleInterval;
  timer = window.setTimeout(() => {
   const focused = document.activeElement;
   if (focused?.matches('input, textarea, select, [contenteditable="true"]') || document.querySelector('dialog[open]')) {
    nextIdleAt = 0;
    schedule();
    return;
   }
   nextIdleAt = performance.now() + jiajiaIdleInterval;
   play(jiajiaIdle[nextIdle], true);
   nextIdle = (nextIdle + 1) % jiajiaIdle.length;
  }, Math.max(0, nextIdleAt - now));
 }
 function stop() {
  clearTimeout(timer);
  playing.forEach(animation => animation.cancel());
  playing = [];
  active = '';
 }
 function play(name: JiajiaAction, automatic = false) {
  const move: JiajiaMove = jiajiaMoves[name];
  const fromShy = name === 'annoyed' && active === 'shy';
  stop();
  if (!automatic) nextIdleAt = 0;
  active = name;
  const options = { duration: move.duration };
  playing.push(sprite.animate(move.pose.map(([offset, transform]) => ({
   offset, transform: reduced.matches ? jiajiaNeutral : transform, easing: 'ease-in-out',
  })), options));
  if (move.frame) {
   const frame = sprite.querySelector<HTMLElement>('[data-pose="' + name + '"]')!;
   const base = sprite.querySelector<HTMLElement>('[data-pose="neutral"]')!;
   playing.push(frame.animate(move.frame.map(([offset, opacity]) => ({ offset, opacity })), options));
   playing.push(base.animate(move.frame.map(([offset, opacity]) => ({
    offset, opacity: fromShy && offset === 0 ? 0 : 1 - opacity,
   })), options));
   if (fromShy) {
    const blush = sprite.querySelector<HTMLElement>('[data-pose="shy"]')!;
    playing.push(blush.animate([{offset: 0, opacity: 1}, {offset: .13, opacity: 0}, {offset: 1, opacity: 0}], options));
   }
  }
  playing[0].onfinish = () => {
   active = '';
   schedule();
  };
 }
 figure.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || drag) return;
  suppressClick = false;
  const rect = pet.getBoundingClientRect();
  drag = {id: event.pointerId, x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, moved: false};
  figure.setPointerCapture(event.pointerId);
  clearTimeout(timer);
 });
 figure.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 7) return;
  if (!drag.moved) {
   drag.moved = true;
   suppressClick = true;
   streak = 0;
   stop();
   setPanel(false);
   pet.classList.add('is-dragging');
  }
  moveTo(drag.left + dx, drag.top + dy);
 });
 function finishDrag(event: PointerEvent) {
  if (!drag || event.pointerId !== drag.id) return;
  if (drag.moved) save();
  drag = null;
  pet.classList.remove('is-dragging');
  schedule();
 }
 figure.addEventListener('pointerup', finishDrag);
 figure.addEventListener('pointercancel', finishDrag);
 figure.addEventListener('lostpointercapture', finishDrag);
 figure.addEventListener('click', event => {
  if (event.detail && suppressClick) return;
  setPanel(false);
  const now = performance.now();
  streak = now - lastClick <= 900 ? Math.min(streak + 1, 4) : 1;
  lastClick = now;
  if (streak < 4) {
   if (streak === 1 || active !== 'shy') play('shy');
  } else if (active !== 'annoyed') {
   play('annoyed');
  } else if (Number(playing[0].currentTime) > 410) {
   playing.forEach(animation => { animation.currentTime = 410; });
  }
 });
 figure.addEventListener('keydown', event => {
  const offsets: Record<string, [number, number]> = {ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20]};
  const offset = offsets[event.key];
  if (!offset && event.key !== 'Home') return;
  event.preventDefault();
  if (offset) {
   const rect = pet.getBoundingClientRect();
   moveTo(rect.left + offset[0], rect.top + offset[1]);
   save();
  } else resetPosition();
 });
 toggle.addEventListener('click', () => setPanel(panel.hidden));
 document.addEventListener('pointerdown', event => {
  if (!panel.hidden && !pet.contains(event.target as Node)) setPanel(false);
 });
 pet.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || panel.hidden) return;
  setPanel(false);
  toggle.focus();
 });
 motion.addEventListener('click', () => {
  settings.idle = !settings.idle;
  drawSettings();
  save();
  setPanel(false);
  toggle.focus();
 });
 reset.addEventListener('click', () => {
  resetPosition();
  setPanel(false);
  toggle.focus();
 });
 pet.querySelector('.jiajia-hide')!.addEventListener('click', () => {
  settings.hidden = true;
  setPanel(false);
  stop();
  drawSettings();
  save();
  restore.focus();
 });
 restore.addEventListener('click', () => {
  settings.hidden = false;
  drawSettings();
  save();
  figure.focus();
  schedule();
 });
 document.addEventListener('visibilitychange', schedule);
 window.addEventListener('resize', place);
 window.visualViewport?.addEventListener('resize', place);
 window.visualViewport?.addEventListener('scroll', place);
 motion.hidden = reduced.matches;
 reduced.addEventListener('change', () => {
  motion.hidden = reduced.matches;
  stop();
  place();
  schedule();
 });
 document.body.append(pet, restore);
 if (onAssistant) {
  askLink.hidden = true;
  reset.textContent = '回到开场位置';
  main.addEventListener('jiajing:render', () => {
   const slot = main.querySelector('#jiajia-inline-slot');
   if (!slot) return;
   slot.append(pet, restore);
   setPanel(false);
   drawSettings();
   schedule();
  });
  main.addEventListener('jiajia:assistant-state', event => {
   assistantSignal=(event as CustomEvent<string>).detail;
   const responseMove:Partial<Record<string,JiajiaAction>>={reading:'read',clarify:'tilt',found:'scroll',limited:'blink'};
   const next=responseMove[assistantSignal];
   if(!pet.hidden&&panel.hidden&&!drag&&next)play(next);
   else if(assistantSignal==='idle'){stop();schedule()}
  });
 }
 drawSettings();
 schedule();
}

mountJiajia();
