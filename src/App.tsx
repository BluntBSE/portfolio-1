import { useState, useRef, useEffect, Suspense } from "react";
import { Canvas, useLoader } from "@react-three/fiber";
import { TextureLoader } from "three";
import {
  EffectComposer,
  Bloom,
  DepthOfField,
} from "@react-three/postprocessing";
import {
  OrbitControls,
  Stats,
  axesHelper,
  shaderMaterial,
} from "@react-three/drei";
import { Leva, button, useControls } from "leva";
import "./App.css";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import SmokeEffect from "./components/SmokeEffect";
import { useIsMobile } from "./hooks/useIsMobile";
import Starfield from "./components/Starfield";
import Eye, { defaultEyeSettings, type EyeSettings } from "./components/Eye";
import About from "./components/About";
import Navigation from "./components/Navigation";
import CV from "./components/Cv"; // Create this component
import Games from "./components/Games";

import { motion, AnimatePresence } from "framer-motion";

const defaultStarSettings = {
  star_count: 1000,
  star_size: 1,
  twinkle_speed: 1,
  star_brightness: 1.5,
};

const loadSaved = (key: string) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
};

function App() {
  const defaultSettings = {
    x: -1.7,
    y: -1.1,
    z: 3.9,
    color: "#ffffff",
    color_fog: "#1f212a",
    color_emission: "#ffffff",
    emission_intensity: 0.0,
    color_light: "#c4a4a4",
    color_light_intensity: 38,
    color_wireframe: "#c4a4a4",
    shininess: 91,
    opacity: 0.7,
    font_color: "#c4a4a4",
    panel_color: "#000000",
  };

  const savedSettings = JSON.parse(localStorage.getItem("settings") || "{}");
  const initialSettings = { ...defaultSettings, ...savedSettings };

  const {
    x,
    y,
    z,
    color,
    color_fog,
    color_emission,
    emission_intensity,
    ambient_color,
    ambient_intensity,
    color_light,
    color_light_intensity,
    color_wireframe,
    shininess,
    opacity,
    font_color,
    panel_color,
  } = useControls({
    x: { value: initialSettings.x, min: -10, max: 10, step: 0.1 },
    y: { value: initialSettings.y, min: -10, max: 10, step: 0.1 },
    z: { value: initialSettings.z, min: -10, max: 10, step: 0.1 },
    color: { value: initialSettings.color },
    color_fog: { value: initialSettings.color_fog },
    color_emission: { value: initialSettings.color_emission },
    emission_intensity: {
      value: initialSettings.emission_intensity,
      min: 0,
      max: 20,
      step: 0.1,
    },
    ambient_color: { value: "#c4a4a4" },
    ambient_intensity: { value: 0.5, min: 0, max: 20, step: 0.1 },
    color_light: { value: initialSettings.color_light },
    color_light_intensity: {
      value: initialSettings.color_light_intensity,
      min: 0,
      max: 100,
      step: 1,
    },
    color_wireframe: { value: initialSettings.color_wireframe },
    shininess: { value: initialSettings.shininess, min: 0, max: 100, step: 1 },
    opacity: { value: initialSettings.opacity, min: 0, max: 1, step: 0.1 },
    font_color: { value: initialSettings.font_color }, // Add font color control
    panel_color: { value: initialSettings.panel_color }, // Add panel color control
  });

  useEffect(() => {
    const settings = {
      x,
      y,
      z,
      color,
      color_fog,
      color_emission,
      emission_intensity,
      ambient_color,
      ambient_intensity,
      color_light,
      color_light_intensity,
      color_wireframe,
      shininess,
      opacity,
      font_color,
      panel_color,
    };
    localStorage.setItem("settings", JSON.stringify(settings));
  }, [
    x,
    y,
    z,
    color,
    color_fog,
    color_emission,
    emission_intensity,
    ambient_color,
    ambient_intensity,
    color_light,
    color_light_intensity,
    color_wireframe,
    shininess,
    opacity,
    font_color,
    panel_color,
  ]);

  // Eye and star settings live in their own Leva folders and localStorage keys
  const initialEye: EyeSettings = {
    ...defaultEyeSettings,
    ...loadSaved("settings_eye"),
  };
  const initialStars: typeof defaultStarSettings = {
    ...defaultStarSettings,
    ...loadSaved("settings_stars"),
  };

  const blinkTrigger = useRef(0);

  const eye = useControls(
    "Eye",
    {
      blink_now: button(() => {
        blinkTrigger.current += 1;
      }),
      radius: { value: initialEye.radius, min: 1, max: 5, step: 0.1 },
      iris_color: { value: initialEye.iris_color },
      iris_size: { value: initialEye.iris_size, min: 0.1, max: 1.2, step: 0.01 },
      pupil_color: { value: initialEye.pupil_color },
      pupil_glow: { value: initialEye.pupil_glow, min: 0, max: 5, step: 0.1 },
      pupil_size: { value: initialEye.pupil_size, min: 0.05, max: 0.6, step: 0.01 },
      pupil_inset: { value: initialEye.pupil_inset, min: 0.8, max: 1.05, step: 0.005 },
      lid_color: { value: initialEye.lid_color },
      lid_glow: { value: initialEye.lid_glow, min: 0, max: 5, step: 0.1 },
      pupil_min: { value: initialEye.pupil_min, min: 0.3, max: 2, step: 0.05 },
      pupil_max: { value: initialEye.pupil_max, min: 0.3, max: 3, step: 0.05 },
      max_yaw: { value: initialEye.max_yaw, min: 0, max: 1.2, step: 0.01 },
      max_pitch: { value: initialEye.max_pitch, min: 0, max: 1.2, step: 0.01 },
      look_speed: { value: initialEye.look_speed, min: 1, max: 20, step: 0.5 },
      blink_depth: { value: initialEye.blink_depth, min: 0, max: 1, step: 0.05 },
      blink_duration: { value: initialEye.blink_duration, min: 0.05, max: 1, step: 0.01 },
      blink_min_gap: { value: initialEye.blink_min_gap, min: 0.5, max: 30, step: 0.5 },
      blink_max_gap: { value: initialEye.blink_max_gap, min: 0.5, max: 30, step: 0.5 },
      mobile_size: { value: initialEye.mobile_size, min: 0.2, max: 1, step: 0.05 },
      mobile_center_x: { value: initialEye.mobile_center_x, min: -1, max: 1, step: 0.05 },
      mobile_center_y: { value: initialEye.mobile_center_y, min: -1, max: 1, step: 0.05 },
    },
    { collapsed: true }
  );

  const { star_count, star_size, twinkle_speed, star_brightness } = useControls(
    "Stars",
    {
      star_count: { value: initialStars.star_count, min: 100, max: 3000, step: 50 },
      star_size: { value: initialStars.star_size, min: 0.3, max: 3, step: 0.1 },
      twinkle_speed: { value: initialStars.twinkle_speed, min: 0, max: 4, step: 0.1 },
      star_brightness: { value: initialStars.star_brightness, min: 0, max: 4, step: 0.1 },
    },
    { collapsed: true }
  );

  const eyeJson = JSON.stringify(eye);
  useEffect(() => {
    localStorage.setItem("settings_eye", eyeJson);
  }, [eyeJson]);

  const starsJson = JSON.stringify({
    star_count,
    star_size,
    twinkle_speed,
    star_brightness,
  });
  useEffect(() => {
    localStorage.setItem("settings_stars", starsJson);
  }, [starsJson]);

  useEffect(() => {
    const canvas = document.getElementById("canvas");
    if (canvas) {
      canvas.style.backgroundColor = color_fog;
    }
  }, [color_fog]);

  const [currentPanel, setCurrentPanel] = useState("about"); // Track the current panel
  const isMobile = useIsMobile();

  const handleNavigation = (panel: string) => {
    console.log("Hello from handle");
    setCurrentPanel(panel);
  };

  // On mobile the panel fades out in place instead of sliding off the top of the screen
  const panelVariants = {
    initial: { y: 0, opacity: 1 },
    bounceUp: { y: -50, transition: { type: "spring", stiffness: 300 } },
    slideOut: {
      y: isMobile ? 24 : "-100%",
      opacity: 0,
      transition: { duration: 0.5 },
    },
    slideIn: { y: "100%", opacity: 0, transition: { duration: 0 }, zIndex: 1 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5 } },
  };

  return (
    <>
      {/* Leva is hidden on phones; add ?leva to the URL to bring it back */}
      <Leva
        hidden={true}
        collapsed={isMobile}
      />
      <div className="mobile-bg"></div>
      <Router>
        <Navigation
          font_color="#ffffff"
          panel_color="#ffffff00"
          navcallback={handleNavigation}
        />
        <AnimatePresence mode="wait">
          {currentPanel === "about" && (
            <motion.div
              key="about"
              className="content-overlay panel"
              style={{ color: "#ffffff", backgroundColor: "#000000" }}
              variants={panelVariants}
              initial="slideIn"
              animate="visible"
              exit="slideOut"
            >
              <About />
            </motion.div>
          )}
          {currentPanel === "games" && (
            <motion.div
              key="games"
              className="content-overlay panel"
              style={{ color: "#ffffff", backgroundColor: "#000000" }}
              variants={panelVariants}
              initial="slideIn"
              animate="visible"
              exit="slideOut"
            >
              <Games />
            </motion.div>
          )}
          {currentPanel === "cv" && (
            <motion.div
              key="cv"
              className="content-overlay panel"
              style={{ color: "#ffffff", backgroundColor: "#000000" }}
              variants={panelVariants}
              initial="slideIn"
              animate="visible"
              exit="slideOut"
            >
              <CV />
            </motion.div>
          )}
        </AnimatePresence>{" "}
      </Router>
      <div
        className="content-overlay"
        style={{ color: font_color, backgroundColor: panel_color }} // Dynamically set font color
      ></div>
      <Canvas id="canvas">
        <Starfield
          count={star_count}
          size={star_size}
          twinkleSpeed={twinkle_speed}
          brightness={star_brightness}
        />
        <Suspense fallback={null}>
          <SmokeEffect />
        </Suspense>
        <fog attach="fog" args={[color_fog, 2, 9.0]} />
        <ambientLight color={ambient_color} intensity={ambient_intensity} />
        <pointLight
          position={[x, y, z]}
          color={color_light}
          intensity={color_light_intensity}
        />
        <pointLight
          position={[-x, -y, z]}
          color={color_light}
          intensity={color_light_intensity}
        />

        <Eye
          color={color}
          emissive_color={color_emission}
          emissive_intensity={emission_intensity}
          shininess={shininess}
          opacity={0.9}
          eye={eye}
          blinkTrigger={blinkTrigger}
        />
        <EffectComposer>
          <Bloom
            luminanceThreshold={0.4}
            luminanceSmoothing={0.9}
            height={400}
          />
        </EffectComposer>
      </Canvas>
    </>
  );
}

export default App;
