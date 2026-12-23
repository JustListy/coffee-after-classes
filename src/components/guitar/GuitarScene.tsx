import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent, RefObject } from 'react';
import { Box3, MathUtils, Vector3 } from 'three';
import type { Group } from 'three';
import { asset } from '../../data/assets';
import type { EffectQuality } from '../../hooks/useAdaptiveQuality';

function ImportedGuitar({ path }: { path: string }) {
  const { scene } = useGLTF(asset(path), false, false);
  const model = useMemo(() => {
    const object = scene.clone(true);
    const bounds = new Box3().setFromObject(object);
    const height = bounds.getSize(new Vector3()).y;
    if (!Number.isFinite(height) || height <= 0) throw new Error('Некорректная GLB-модель');
    const scale = 8.75 / height;
    object.position.sub(bounds.getCenter(new Vector3())).multiplyScalar(scale);
    object.scale.multiplyScalar(scale);
    return object;
  }, [scene]);
  return <primitive object={model} dispose={null} />;
}

function SceneEvents({ onFailure }: { onFailure: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    const handleLoss = (event: Event) => { event.preventDefault(); onFailure(); };
    canvas.addEventListener('webglcontextlost', handleLoss);
    return () => canvas.removeEventListener('webglcontextlost', handleLoss);
  }, [canvas, onFailure]);
  return null;
}

interface MotionInput {
  yaw: number;
  pitch: number;
  hoverX: number;
  hoverY: number;
  scroll: number;
  dragging: boolean;
  touchedAt: number;
}

function FloatingGuitar({ modelPath, reduced, motion, onReady }: {
  modelPath: string;
  reduced: boolean;
  motion: RefObject<MotionInput>;
  onReady: () => void;
}) {
  const group = useRef<Group>(null);
  const rendered = useRef(false);

  useFrame(({ viewport, size, clock }, delta) => {
    const model = group.current;
    if (!model) return;
    const input = motion.current;
    const mobile = size.width < 760;
    const idle = reduced || input.dragging ? 0 : MathUtils.clamp((performance.now() - input.touchedAt - 3700) / 2200, 0, 1);
    const angle = -.25 + input.yaw + (Math.sin(clock.elapsedTime * .19) * .31) * idle;
    const drift = reduced ? 0 : input.hoverX * .09 + input.scroll * .14;
    const step = Math.min(delta, .1);
    const time = reduced ? 1 : 1 - Math.exp(-4.5 * step);
    const x = viewport.width * (mobile ? .06 : .18);
    const y = viewport.height * (mobile ? .075 : .025) + (reduced ? 0 : input.scroll * .38);
    const scale = Math.min(
      viewport.height / 8.75 * (mobile ? .90 : .98),
      viewport.width * (mobile ? .94 : .49) / (8.75 * .62),
    );
    model.position.set(x, MathUtils.lerp(model.position.y, y, time), 0);
    model.scale.setScalar(scale);
    model.rotation.x = MathUtils.lerp(model.rotation.x, input.pitch + (reduced ? 0 : input.hoverY * .07), time);
    model.rotation.y = MathUtils.lerp(model.rotation.y, angle + drift, time);
    model.rotation.z = MathUtils.lerp(model.rotation.z, (mobile ? .30 : .49) + (reduced ? 0 : input.scroll * .08), time);
    if (!rendered.current) {
      rendered.current = true;
      onReady();
    }
  });

  return (
    <group ref={group} rotation={[0, -.25, .49]}>
      <ImportedGuitar path={modelPath} />
    </group>
  );
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

const renderQuality = {
  high: { dpr: 1.3, activeFps: 60, idleFps: 30 },
  medium: { dpr: 1.0, activeFps: 40, idleFps: 24 },
  low: { dpr: .85, activeFps: 30, idleFps: 18 },
};

export default function GuitarScene({ visible, ready, quality, modelPath, onReady, onFailure }: {
  visible: boolean;
  ready: boolean;
  quality: EffectQuality;
  modelPath: string;
  onReady: () => void;
  onFailure: () => void;
}) {
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const interaction = useRef<HTMLDivElement>(null);
  const invalidateScene = useRef<() => void>(() => {});
  const motion = useRef<MotionInput>({ yaw: 0, pitch: 0, hoverX: 0, hoverY: 0, scroll: 0, dragging: false, touchedAt: -10000 });
  const pointer = useRef({ x: 0, y: 0 });
  const activeUntil = useRef(0);
  const interactionBounds = useRef<DOMRect | null>(null);
  const config = renderQuality[quality];
  const [deviceDpr, setDeviceDpr] = useState(window.devicePixelRatio || 1);
  const dpr = Math.min(deviceDpr, config.dpr);

  // В спокойном состоянии модель обновляется реже. При перетаскивании
  // или прокрутке возвращаем частоту, которую допускает профиль устройства.
  useEffect(() => {
    if (!visible) return;
    invalidateScene.current();
    if (reduced) return;
    let timer = 0;
    const tick = () => {
      if (document.hidden) return;
      invalidateScene.current();
      const active = motion.current.dragging || performance.now() < activeUntil.current;
      const fps = active ? config.activeFps : config.idleFps;
      timer = window.setTimeout(tick, 1000 / fps);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [visible, reduced, config]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const bounds = stage.current?.getBoundingClientRect();
      if (bounds && visible && !reduced) {
        motion.current.scroll = MathUtils.clamp((window.innerHeight / 2 - bounds.top - bounds.height / 2) / window.innerHeight, -1, 1);
      }
      interactionBounds.current = interaction.current?.getBoundingClientRect() ?? null;
    };
    const onScroll = () => {
      if (!visible || reduced) return;
      activeUntil.current = performance.now() + 250;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resize = () => {
      setDeviceDpr(window.devicePixelRatio || 1);
      update();
      if (visible) invalidateScene.current();
    };
    window.addEventListener('resize', resize);
    if (visible) {
      window.addEventListener('scroll', onScroll, { passive: true });
      update();
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
    };
  }, [visible, reduced]);

  const markInteraction = () => {
    activeUntil.current = performance.now() + 400;
    if (visible && reduced) invalidateScene.current();
  };

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointer.current = { x: event.clientX, y: event.clientY };
    motion.current.dragging = true;
    motion.current.touchedAt = performance.now();
    event.currentTarget.setPointerCapture(event.pointerId);
    markInteraction();
  };

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const input = motion.current;
    if (input.dragging) {
      input.yaw += (event.clientX - pointer.current.x) * .006;
      input.pitch = MathUtils.clamp(input.pitch + (event.clientY - pointer.current.y) * .004, -.55, .55);
      pointer.current = { x: event.clientX, y: event.clientY };
      input.touchedAt = performance.now();
      markInteraction();
    } else if (event.pointerType === 'mouse' && !reduced) {
      const bounds = interactionBounds.current ?? event.currentTarget.getBoundingClientRect();
      input.hoverX = (event.clientX - bounds.left) / bounds.width - .5;
      input.hoverY = (event.clientY - bounds.top) / bounds.height - .5;
      markInteraction();
    }
  };

  const endDrag = () => {
    motion.current.dragging = false;
    motion.current.touchedAt = performance.now();
    markInteraction();
  };

  return (
    <div className="gear-stage" ref={stage}>
      <div className="gear-canvas" aria-hidden="true">
        <Canvas camera={{ position: [0, 0, 15.5], fov: 36, near: .1, far: 55 }}
          dpr={dpr} frameloop={visible ? 'demand' : 'never'}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onCreated={(state) => { invalidateScene.current = state.invalidate; }}>
          <SceneEvents onFailure={onFailure} />
          <ambientLight intensity={.31} />
          <hemisphereLight args={['#d5d8e6', '#231a1b', .55]} />
          <directionalLight position={[-5, 6, 7]} color="#fff1e2" intensity={2.4} />
          <directionalLight position={[5, 1, -5]} color="#b51f2e" intensity={4.5} />
          <directionalLight position={[-3, -2, 3]} color="#cbd0dc" intensity={.48} />
          <Environment frames={1} resolution={128} environmentIntensity={.85}>
            <Lightformer position={[-5, 5, 6]} scale={[2.5, 8]} intensity={2.2} color="#fff0df" target={[0, 0, 0]} />
            <Lightformer position={[5, 1, -4]} scale={[1.4, 10]} intensity={4.2} color="#a31926" target={[0, 0, 0]} />
            <Lightformer position={[3, -2, 6]} scale={[1.8, 5]} intensity={.75} color="#ccd1e5" target={[0, 0, 0]} />
          </Environment>
          <Suspense fallback={null}>
            <FloatingGuitar modelPath={modelPath} reduced={reduced} motion={motion} onReady={onReady} />
          </Suspense>
          <ContactShadows position={[2.5, -5.8, 0]} scale={9} opacity={.38} blur={3.5} far={3} resolution={128} frames={1} />
        </Canvas>
      </div>
      {ready && <><div ref={interaction} className="gear-interaction" data-cursor="DRAG" tabIndex={0} role="group"
        aria-label="Повернуть 3D-гитару мышью, касанием или клавишами со стрелками. Home — сброс."
        onPointerDown={startDrag} onPointerMove={move} onPointerUp={endDrag}
        onPointerCancel={endDrag} onLostPointerCapture={endDrag}
        onPointerEnter={(event) => { interactionBounds.current = event.currentTarget.getBoundingClientRect(); }}
        onPointerLeave={() => { motion.current.hoverX = 0; motion.current.hoverY = 0; markInteraction(); }}
        onKeyDown={(event) => {
          const input = motion.current;
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            input.yaw += event.key === 'ArrowLeft' ? -.25 : .25;
          } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault();
            input.pitch = MathUtils.clamp(input.pitch + (event.key === 'ArrowUp' ? -.15 : .15), -.55, .55);
          } else if (event.key === 'Home') {
            event.preventDefault();
            input.yaw = input.pitch = 0;
          } else return;
          input.touchedAt = performance.now();
          markInteraction();
        }} />
      <span className="gear-drag-hint" aria-hidden="true">↔ Перетащи, чтобы повернуть</span></>}
    </div>
  );
}
