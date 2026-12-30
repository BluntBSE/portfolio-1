import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ShaderMaterial, Vector3 } from "three";

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSize;

  varying float vTwinkle;
  varying vec3 vColor;

  void main() {
    vColor = aColor;
    // 0.15 .. 1.0, each star on its own phase and speed
    vTwinkle = 0.575 + 0.425 * sin(uTime * aSpeed + aPhase);

    gl_PointSize = aSize * uSize * uPixelRatio * (0.75 + 0.25 * vTwinkle);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uBrightness;

  varying float vTwinkle;
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float falloff = pow(smoothstep(0.5, 0.0, d), 1.5);
    // Brightness above 1.0 lets the brightest, mid-twinkle stars catch the Bloom pass
    gl_FragColor = vec4(vColor * uBrightness * vTwinkle, falloff * vTwinkle);
  }
`;

interface StarfieldProps {
  count?: number;
  size?: number; // multiplier on star size
  twinkleSpeed?: number; // multiplier on twinkle speed
  brightness?: number; // >1 lets stars glow through Bloom
}

const STAR_COLORS: [number, number, number][] = [
  [0.8, 0.9, 1.0], // cool white-blue
  [0.8, 0.9, 1.0],
  [0.8, 0.9, 1.0],
  [1.0, 0.92, 0.78], // warm
  [1.0, 0.8, 0.9], // faint pink
];

function Starfield({
  count = 1000,
  size = 1,
  twinkleSpeed = 1,
  brightness = 1.5,
}: StarfieldProps) {
  const materialRef = useRef<ShaderMaterial>(null);

  const { positions, sizes, phases, speeds, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const dir = new Vector3();

    for (let i = 0; i < count; i++) {
      // Aim stars into the camera's view cone (camera looks down -Z), far behind the scene
      dir
        .set((Math.random() * 2 - 1) * 2.4, (Math.random() * 2 - 1) * 1.0, -1)
        .normalize()
        .multiplyScalar(40 + Math.random() * 40);
      positions.set([dir.x, dir.y, dir.z], i * 3);

      sizes[i] = 1.2 + Math.pow(Math.random(), 3) * 3.5; // mostly small, a few large
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.6 + Math.random() * 2.2;

      const c = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
      colors.set(c, i * 3);
    }

    return { positions, sizes, phases, speeds, colors };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uSize: { value: 1 },
      uBrightness: { value: 1.5 },
    }),
    []
  );

  useFrame((state, delta) => {
    // Accumulate time so changing the speed slider doesn't make stars jump
    uniforms.uTime.value += delta * twinkleSpeed;
    uniforms.uPixelRatio.value = state.viewport.dpr;
    uniforms.uSize.value = size;
    uniforms.uBrightness.value = brightness;
  });

  return (
    // Drawn first among transparent objects so clouds and the eye layer on top
    <points key={count} renderOrder={-1} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        <bufferAttribute attach="attributes-aSpeed" args={[speeds, 1]} />
        <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
      />
    </points>
  );
}

export default Starfield;
