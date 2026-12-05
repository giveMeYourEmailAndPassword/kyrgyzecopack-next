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

export function useBagDrag(move: (x: number, y: number, ms: number) => void, start?: () => void, end?: (coast: boolean) => void) {
  const finger = useRef<{ id: number; x: number; y: number; time: number }>(null);

  function release(event: PointerEvent<HTMLDivElement>, allowCoast: boolean) {
    if (finger.current?.id !== event.pointerId) return;
    const coast = allowCoast && event.timeStamp - finger.current.time < 90;
    finger.current = null;
    end?.(coast);
  }

  return {
    onPointerDown(event: PointerEvent<HTMLDivElement>) {
      if (event.button !== 0 || finger.current) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      finger.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp };
      start?.();
    },
    onPointerMove(event: PointerEvent<HTMLDivElement>) {
      const current = finger.current;
      if (current?.id !== event.pointerId) return;
      move(event.clientX - current.x, current.y - event.clientY, Math.max(8, event.timeStamp - current.time));
      current.x = event.clientX;
      current.y = event.clientY;
      current.time = event.timeStamp;
    },
    onLostPointerCapture(event: PointerEvent<HTMLDivElement>) {
      release(event, true);
    },
    onPointerCancel(event: PointerEvent<HTMLDivElement>) {
      release(event, false);
    },
  };
}

const clampPitch = (value: number) => Math.max(-88, Math.min(88, value));

function paintPose(element: HTMLElement, { pitch, yaw }: Pose) {
  element.style.setProperty('--bag-pitch', String(pitch));
  element.style.setProperty('--track-yaw', `${yaw}deg`);
}

export function useBagCamera() {
  const surface = useRef<HTMLDivElement>(null);
  const preference = useRef<MediaQueryList>(null);
  const [viewIndex, setViewIndex] = useState<number | null>(0);
  const camera = useRef<Camera>({ pitch: restPitch, yaw: bagViews[0].yaw, pitchSpeed: 0, yawSpeed: 0, resumeAt: 0, target: null, dragging: false });

  useEffect(() => {
    const element = surface.current!;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    preference.current = media;
    const state = camera.current;
    let visible = false;
    let frame = 0;
    let last = 0;

    function tick(now: number) {
      const elapsed = Math.min(now - last, 40);
      last = now;
      const { pitch, yaw, target } = state;
      if (target) {
        const weight = 1 - Math.exp(-elapsed / 125);
        state.pitch += (target.pitch - pitch) * weight;
        state.yaw += (target.yaw - yaw) * weight;
        if (Math.abs(target.pitch - state.pitch) + Math.abs(target.yaw - state.yaw) < .25) {
          state.pitch = target.pitch;
          state.yaw = target.yaw;
          state.target = null;
        }
      } else if (!state.dragging) {
        // Integrate exponential damping in wall-clock time, independent of refresh rate.
        const retain = Math.exp(-elapsed / 180);
        const travel = 180 * (1 - retain);
        if (state.yawSpeed) {
          state.yaw += state.yawSpeed * travel;
          state.yawSpeed = Math.abs(state.yawSpeed) > .002 ? state.yawSpeed * retain : 0;
        }
        if (state.pitchSpeed) {
          state.pitch = clampPitch(state.pitch + state.pitchSpeed * travel);
          state.pitchSpeed = Math.abs(state.pitchSpeed) > .002 ? state.pitchSpeed * retain : 0;
        }
        if (now >= state.resumeAt) state.yaw += elapsed * .018;
        if (now >= state.resumeAt + 3000) state.pitch += (restPitch - state.pitch) * (1 - Math.exp(-elapsed / 820));
      }
      if (pitch !== state.pitch || yaw !== state.yaw) paintPose(element, state);
      frame = requestAnimationFrame(tick);
    }

    function updateMotion() {
      if (!visible || media.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        state.pitchSpeed = state.yawSpeed = 0;
        if (media.matches && state.target) {
          ({ pitch: state.pitch, yaw: state.yaw } = state.target);
          state.target = null;
          paintPose(element, state);
        }
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; updateMotion(); });
    observer.observe(element);
    media.addEventListener('change', updateMotion);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', updateMotion);
      cancelAnimationFrame(frame);
    };
  }, []);

  function move(yaw: number, pitch: number, millis?: number) {
    const state = camera.current;
    state.target = null;
    state.resumeAt = performance.now() + 2500;
    state.yaw += yaw;
    state.pitch = clampPitch(state.pitch + pitch);
    const coast = millis && !preference.current?.matches;
    state.yawSpeed = coast ? Math.max(-.6, Math.min(.6, yaw / millis)) : 0;
    state.pitchSpeed = coast ? Math.max(-.45, Math.min(.45, pitch / millis)) : 0;
    paintPose(surface.current!, state);
    setViewIndex(null);
  }

  const drag = useBagDrag((x, y, ms) => move(x * .6, y * .5, ms), () => {
    const state = camera.current;
    state.dragging = true;
    state.target = null;
    state.pitchSpeed = state.yawSpeed = 0;
  }, (coast) => {
    const state = camera.current;
    state.dragging = false;
    state.resumeAt = performance.now() + 2500;
    if (!coast) state.pitchSpeed = state.yawSpeed = 0;
  });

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
    const x = event.key === 'ArrowLeft' ? -12 : event.key === 'ArrowRight' ? 12 : 0;
    const y = event.key === 'ArrowUp' ? -12 : event.key === 'ArrowDown' ? 12 : 0;
    if (!x && !y) return;
    event.preventDefault();
    move(x, y);
  }

  return { surface, controls: { ...drag, onKeyDown, tabIndex: 0 }, aim, viewIndex };
}
