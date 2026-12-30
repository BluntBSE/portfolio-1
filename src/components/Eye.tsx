import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Color, Group, MathUtils, Mesh, type PerspectiveCamera } from "three";

const LID_OPEN_ANGLE = Math.PI / 2 + 0.2; // parked behind the eye, where its back faces are culled, with margin for the eye's rotation
const FULL_SIZE_WIDTH = 1000; // canvas width (px) at and above which the eye is placed as on desktop
const SMALL_SIZE_WIDTH = 600; // canvas width (px) at and below which the eye uses the mobile_* placement (matches the CSS mobile breakpoint)
const IDLE_DELAY = 2.5; // seconds without touch input before the eye starts looking around on its own

export interface EyeSettings {
  radius: number;
  iris_color: string;
  iris_size: number; // angular size of the iris cap, in radians
  pupil_color: string;
  pupil_glow: number; // >1 so the Bloom pass glows it
  pupil_size: number; // angular size of the pupil cap, in radians
  pupil_inset: number; // pupil radius as a fraction of the eye's; <1 sits inside the sclera
  lid_color: string;
  lid_glow: number; // >1 so the Bloom pass glows it
  pupil_min: number; // pupil scale when the mouse is still
  pupil_max: number; // pupil scale when the mouse is moving fast
  max_yaw: number; // radians
  max_pitch: number; // radians
  look_speed: number; // higher = snappier tracking
  blink_depth: number; // 1 = lids fully close, 0.5 = halfway
  blink_duration: number; // seconds
  blink_min_gap: number; // seconds between blinks
  blink_max_gap: number;
  mobile_size: number; // narrow screens: eye diameter as a fraction of the screen width
  mobile_center_x: number; // narrow screens: eye centre, -1 (left edge) .. 1 (right edge)
  mobile_center_y: number; // narrow screens: eye centre, -1 (bottom edge) .. 1 (top edge)
}

export const defaultEyeSettings: EyeSettings = {
  radius: 2.8,
  iris_color: "#c4a4a4",
  iris_size: 0.55,
  pupil_color: "#ffc67e",
  pupil_glow: 1.5,
  pupil_size: 0.22,
  pupil_inset: 0.96,
  lid_color: "#584949",
  lid_glow: 1.5,
  pupil_min: 0.9,
  pupil_max: 1.6,
  max_yaw: 0.6,
  max_pitch: 0.45,
  look_speed: 6,
  blink_depth: 1.0,
  blink_duration: 0.25,
  blink_min_gap: 5,
  blink_max_gap: 12,
  mobile_size: 0.4,
  mobile_center_x: 0.58,
  mobile_center_y: 0.5,
};

interface LidProps {
  radius: number;
  color: Color;
  flip?: boolean;
  lidRef: RefObject<Group | null>;
}

// An eyelid is a quarter-sphere "lune" hinged on the X axis through the eye's corners.
// Rotating lidRef about X opens (angle PI/2) or closes (angle 0) it.
function Lid({ radius, color, flip = false, lidRef }: LidProps) {
  const args: [number, number, number, number, number, number, number] = [
    radius * 1.1,
    12,
    24,
    0,
    Math.PI / 2,
    0,
    Math.PI,
  ];

  return (
    <group rotation={[0, 0, flip ? Math.PI : 0]}>
      <group ref={lidRef} rotation={[-LID_OPEN_ANGLE, 0, 0]} visible={false}>
        {/* Point the sphere's Y pole along X so the phi wedge becomes a lune */}
        <group rotation={[0, 0, -Math.PI / 2]}>
          {/* renderOrder 2 draws the lids after the pupil, which ignores depth */}
          <mesh renderOrder={2}>
            <sphereGeometry args={args} />
            <meshBasicMaterial color={color} toneMapped={false} transparent />
          </mesh>
        </group>
      </group>
    </group>
  );
}

interface EyeProps {
  color: string;
  emissive_color: string;
  emissive_intensity: number;
  shininess: number;
  opacity: number;
  eye: EyeSettings;
  blinkTrigger: RefObject<number>; // incremented by the Leva "blink_now" button
}

function Eye({
  color,
  emissive_color,
  emissive_intensity,
  shininess,
  opacity,
  eye,
  blinkTrigger,
}: EyeProps) {
  const radius = eye.radius;

  // On narrow screens, fit the eye to a size and screen position (top right by default),
  // blending smoothly back to the desktop placement as the canvas widens.
  const canvasSize = useThree((state) => state.size);
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const wide = MathUtils.clamp(
    (canvasSize.width - SMALL_SIZE_WIDTH) / (FULL_SIZE_WIDTH - SMALL_SIZE_WIDTH),
    0,
    1
  );
  const dist = Math.abs(camera.position.z);
  const halfHeight = dist * Math.tan(MathUtils.degToRad(camera.fov / 2));
  const halfWidth = halfHeight * (canvasSize.width / canvasSize.height);
  // Half-extent (at the eye's distance) the eye's silhouette should span, then the sphere radius that produces it
  const apparent = halfWidth * eye.mobile_size;
  const mobileRadius = (apparent * dist) / Math.sqrt(dist * dist + apparent * apparent);
  const fitScale = MathUtils.lerp(mobileRadius / radius, 1, wide);
  const fitX = MathUtils.lerp(eye.mobile_center_x * halfWidth, 0, wide);
  const fitY = MathUtils.lerp(eye.mobile_center_y * halfHeight, 0, wide);
  const pivotRef = useRef<Group>(null);
  const pupilRef = useRef<Mesh>(null);
  const upperLidRef = useRef<Group>(null);
  const lowerLidRef = useRef<Group>(null);
  const mouse = useRef({ x: 0, y: 0 }); // normalized to [-1, 1]; a ref avoids re-rendering on every move
  const prevMouse = useRef({ x: 0, y: 0 });
  const lastInput = useRef(-Infinity); // seconds (performance.now), time of the last pointer/touch input
  const coarsePointer = useRef(false); // touch-first device: no hover cursor to follow
  const wander = useRef({ x: 0, y: 0, next: 0 }); // idle gaze target and when to pick another
  const pupilScale = useRef(eye.pupil_min);
  const blink = useRef({ timer: 4, elapsed: -1 }); // elapsed < 0 means eyes are open
  const seenTrigger = useRef(0);

  // The pupil has its own glowing colour; the lids have theirs
  const glowColor = useMemo(
    () => new Color(eye.pupil_color).multiplyScalar(eye.pupil_glow),
    [eye.pupil_color, eye.pupil_glow]
  );
  const lidColor = useMemo(
    () => new Color(eye.lid_color).multiplyScalar(eye.lid_glow),
    [eye.lid_color, eye.lid_glow]
  );

  useEffect(() => {
    coarsePointer.current = window.matchMedia("(pointer: coarse)").matches;

    const setGaze = (clientX: number, clientY: number) => {
      mouse.current.x = (clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -((clientY / window.innerHeight) * 2 - 1);
      lastInput.current = performance.now() / 1000;
    };
    const handlePointerMove = (event: PointerEvent) =>
      setGaze(event.clientX, event.clientY);
    // Touch events keep firing while the sheet is being scrolled, when pointer events get cancelled
    const handleTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) setGaze(touch.clientX, touch.clientY);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("touchstart", handleTouch, { passive: true });
    window.addEventListener("touchmove", handleTouch, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("touchstart", handleTouch);
      window.removeEventListener("touchmove", handleTouch);
    };
  }, []);

  useFrame((_, delta) => {
    const pivot = pivotRef.current;
    if (!pivot) return;

    // Pupil dilates when the mouse moves fast, then relaxes slowly
    const speed =
      Math.hypot(
        mouse.current.x - prevMouse.current.x,
        mouse.current.y - prevMouse.current.y
      ) / Math.max(delta, 1e-4);
    prevMouse.current.x = mouse.current.x;
    prevMouse.current.y = mouse.current.y;

    const targetPupil =
      eye.pupil_min + Math.min(speed / 6, 1) * (eye.pupil_max - eye.pupil_min);
    pupilScale.current = MathUtils.damp(
      pupilScale.current,
      targetPupil,
      targetPupil > pupilScale.current ? 12 : 2.5,
      delta
    );
    // Scale only across the cap (X/Z); Y is the cap's pole axis
    pupilRef.current?.scale.set(pupilScale.current, 1, pupilScale.current);

    // Blink at random intervals, occasionally twice in a row
    const b = blink.current;
    if (blinkTrigger.current !== seenTrigger.current) {
      seenTrigger.current = blinkTrigger.current;
      if (b.elapsed < 0) b.elapsed = 0; // start a blink now
    }
    let closure = 0;
    if (b.elapsed < 0) {
      b.timer -= delta;
      if (b.timer <= 0) b.elapsed = 0;
    }
    if (b.elapsed >= 0) {
      b.elapsed += delta;
      const p = b.elapsed / Math.max(eye.blink_duration, 0.01);
      if (p >= 1) {
        b.elapsed = -1;
        b.timer =
          Math.random() < 0.1
            ? 0.15
            : eye.blink_min_gap +
              Math.random() * Math.max(eye.blink_max_gap - eye.blink_min_gap, 0);
      } else {
        closure = Math.sin(p * Math.PI) * eye.blink_depth;
      }
    }
    const lidAngle = (1 - closure) * LID_OPEN_ANGLE;
    if (upperLidRef.current) {
      upperLidRef.current.rotation.x = -lidAngle;
      upperLidRef.current.visible = closure > 0; // lines/back faces can show when parked, so hide
    }
    if (lowerLidRef.current) {
      lowerLidRef.current.rotation.x = -lidAngle; // outer group flips this to the lower half
      lowerLidRef.current.visible = closure > 0;
    }

    // On touch devices, glance around on its own when nobody is touching the screen.
    // Uses a separate gaze target so these glances don't dilate the pupil.
    const now = performance.now() / 1000;
    let gazeX = mouse.current.x;
    let gazeY = mouse.current.y;
    if (coarsePointer.current && now - lastInput.current > IDLE_DELAY) {
      const w = wander.current;
      if (now >= w.next) {
        const lookCenter = Math.random() < 0.25;
        w.x = lookCenter ? 0 : (Math.random() * 2 - 1) * 0.9;
        w.y = lookCenter ? 0.1 : (Math.random() * 2 - 1) * 0.6;
        w.next = now + 1.2 + Math.random() * 2.5;
      }
      gazeX = w.x;
      gazeY = w.y;
    }

    // Positive rotation.y turns +Z toward +X; positive rotation.x turns +Z down, so pitch is negated
    pivot.rotation.y = MathUtils.damp(
      pivot.rotation.y,
      gazeX * eye.max_yaw,
      eye.look_speed,
      delta
    );
    pivot.rotation.x = MathUtils.damp(
      pivot.rotation.x,
      -gazeY * eye.max_pitch,
      eye.look_speed,
      delta
    );
  });

  return (
    <group ref={pivotRef} scale={fitScale} position={[fitX, fitY, 0]}>
      {/* Sclera */}
      <mesh>
        <sphereGeometry args={[radius, 24, 24]} />
        <meshPhongMaterial
          wireframe
          color={color}
          emissive={emissive_color}
          emissiveIntensity={emissive_intensity}
          shininess={shininess}
          transparent
          opacity={opacity}
        />
      </mesh>

      {/* Sphere caps have their pole on +Y; rotate so they face +Z */}
      <group rotation={[Math.PI / 2, 0, 0]}>
        {/* Iris */}
        <mesh>
          <sphereGeometry
            args={[radius * 1.02, 32, 6, 0, Math.PI * 2, 0, eye.iris_size]}
          />
          <meshBasicMaterial wireframe color={eye.iris_color} />
        </mesh>
        {/* Pupil: solid and glowing. It is drawn after the sclera/iris wireframes with depth
            testing off (renderOrder 1), so no wireframe lines show across it even when inset. */}
        <mesh ref={pupilRef} renderOrder={1}>
          <sphereGeometry
            args={[
              radius * eye.pupil_inset,
              24,
              2,
              0,
              Math.PI * 2,
              0,
              eye.pupil_size,
            ]}
          />
          <meshBasicMaterial
            color={glowColor}
            toneMapped={false}
            transparent
            depthTest={false}
          />
        </mesh>
      </group>

      {/* Eyelids are children of the pivot, so they turn with the eyeball */}
      <Lid radius={radius} color={lidColor} lidRef={upperLidRef} />
      <Lid radius={radius} color={lidColor} lidRef={lowerLidRef} flip />
    </group>
  );
}

export default Eye;
