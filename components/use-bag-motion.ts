'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

type Pose = { pitch: number; yaw: number };
type Camera = Pose & { pitchSpeed: number; yawSpeed: number; resumeAt: number; target: Pose | null; dragging: boolean };
const restPitch = -13;

export const bagViews = [
  { label: 'Спереди', pitch: restPitch, yaw: -25 },
  { label: 'Сбоку', pitch: -10, yaw: -90 },
  { label: 'Сверху', pitch: -80, yaw: -20 },
  { label: 'Дно снизу', pitch: 78, yaw: -20 },
] as const;

export function useBagDrag(move: (x: number, y: number) => void, start?: () => void, end?: () => void) {
  const finger = useRef<{ id: number; x: number; y: number }>(null);
  function release(event: PointerEvent<HTMLDivElement>) {
    if (finger.current?.id !== event.pointerId) return;
    finger.current = null;
    end?.();
  }

  return {
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      if (event.button !== 0 || finger.current || (event.target as Element).closest('button')) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      finger.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      start?.();
    },
    onPointerMove(event: PointerEvent<HTMLDivElement>) {
      const current = finger.current;
      if (current?.id !== event.pointerId) return;
      move(event.clientX - current.x, current.y - event.clientY);
      current.x = event.clientX;
      current.y = event.clientY;
    },
    onLostPointerCapture: release,
    onPointerCancel: release,
  };
}

const clampPitch = (value: number) => Math.max(-88, Math.min(88, value));

function paintPose(element: HTMLElement, { pitch, yaw }: Pose) {
  element.style.setProperty('--rx', `${pitch}deg`);
  element.style.setProperty('--ry', `${yaw}deg`);
  element.style.setProperty('--shadow-opacity', pitch > 5 ? '0' : '1');
}

export function animateStage(element: HTMLElement, draw: (now: number, dt: number) => void, rest: () => void) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, frame = 0, last = 0;
  function tick(now: number) {
    draw(now, Math.min(50, now - last));
    last = now;
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (reduce.matches) rest();
    else if (visible) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  observer.observe(element);
  reduce.addEventListener('change', sync);
  return () => { observer.disconnect(); reduce.removeEventListener('change', sync); cancelAnimationFrame(frame); };
}

export function useBagCamera() {
  const surface = useRef<HTMLDivElement>(null);
  const preference = useRef<MediaQueryList>(null);
  const [viewIndex, setViewIndex] = useState<number | null>(0);
  const camera = useRef<Camera>({ pitch: restPitch, yaw: -30, pitchSpeed: 0, yawSpeed: 8, resumeAt: 0, target: null, dragging: false });

  useEffect(() => {
    const element = surface.current!;
    preference.current = matchMedia('(prefers-reduced-motion: reduce)');
    const state = camera.current;
    return animateStage(element, (now, dt) => {
      const { target } = state;
      if (target) {
        state.pitch += (target.pitch - state.pitch) * .12;
        state.yaw += (target.yaw - state.yaw) * .12;
        if (Math.abs(target.pitch - state.pitch) < .2 && Math.abs(target.yaw - state.yaw) < .2) {
          state.pitch = target.pitch;
          state.yaw = target.yaw;
          state.target = null;
        }
      } else if (!state.dragging) {
        state.yawSpeed *= .92;
        state.pitchSpeed *= .9;
        state.yaw += state.yawSpeed + (now < state.resumeAt ? 0 : dt * .018);
        state.pitch = clampPitch(state.pitch + state.pitchSpeed);
        if (now > state.resumeAt + 3000) state.pitch += (restPitch - state.pitch) * .02;
      }
      paintPose(element, state);
    }, () => {
      state.pitchSpeed = state.yawSpeed = 0;
      if (state.target) {
        state.pitch = state.target.pitch;
        state.yaw = state.target.yaw;
        state.target = null;
      }
      paintPose(element, state);
    });
  }, []);

  function move(yaw: number, pitch: number, coast = false) {
    const state = camera.current;
    state.target = null;
    state.resumeAt = performance.now() + 2500;
    state.yaw += yaw;
    state.pitch = clampPitch(state.pitch + pitch);
    state.yawSpeed = coast ? yaw : 0;
    state.pitchSpeed = coast ? pitch : 0;
    paintPose(surface.current!, state);
    setViewIndex(null);
  }

  const drag = useBagDrag((x, y) => move(x * .6, y * .5, !preference.current?.matches), () => {
    const state = camera.current;
    state.dragging = true;
    state.target = null;
    state.pitchSpeed = state.yawSpeed = 0;
  }, () => { camera.current.dragging = false; });

  function aim(index: number) {
    const state = camera.current;
    const { pitch, yaw } = bagViews[index];
    const nearest = yaw + 360 * Math.round((state.yaw - yaw) / 360);
    state.resumeAt = performance.now() + 4000;
    state.pitchSpeed = state.yawSpeed = 0;
    if (preference.current?.matches) {
      state.pitch = pitch;
      state.yaw = nearest;
      state.target = null;
      paintPose(surface.current!, state);
    } else {
      state.target = { pitch, yaw: nearest };
    }
    setViewIndex(index);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    const x = event.key === 'ArrowLeft' ? -12 : event.key === 'ArrowRight' ? 12 : 0;
    const y = event.key === 'ArrowUp' ? -12 : event.key === 'ArrowDown' ? 12 : 0;
    if (!x && !y) return;
    event.preventDefault();
    move(x, y);
  }

  function changeSize() { if (!preference.current?.matches) camera.current.yawSpeed += 8; }
  return { surface, controls: { ...drag, onKeyDown, tabIndex: 0 }, aim, viewIndex, changeSize };
}
