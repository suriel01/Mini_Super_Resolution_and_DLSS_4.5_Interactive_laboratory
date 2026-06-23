import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Text, MeshDistortMaterial, Float } from '@react-three/drei';

function TechCore({ isLowFps }) {
  const meshRef = useRef();
  
  // Custom frame throttling to simulate "Frame Generation OFF" (e.g., 15 FPS base)
  const lastUpdate = useRef(0);
  const accumulatedTime = useRef(0);
  
  useFrame((state, delta) => {
    if (isLowFps) {
      accumulatedTime.current += delta;
      // Update only every ~66ms (15 FPS)
      if (accumulatedTime.current > 1 / 15) {
        meshRef.current.rotation.x += 1.5 * accumulatedTime.current;
        meshRef.current.rotation.y += 2.0 * accumulatedTime.current;
        accumulatedTime.current = 0;
      }
    } else {
      // Smooth 120+ FPS (Frame Gen ON)
      meshRef.current.rotation.x += 1.5 * delta;
      meshRef.current.rotation.y += 2.0 * delta;
    }
  });

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <mesh ref={meshRef}>
        <torusKnotGeometry args={[1.5, 0.4, 200, 32]} />
        <MeshDistortMaterial 
          color="#00b4d8" 
          emissive="#76b900"
          emissiveIntensity={0.5}
          wireframe={true}
          distort={0.3} 
          speed={isLowFps ? 0.5 : 2} 
        />
      </mesh>
    </Float>
  );
}

export default function SimulationEngine({ dlssEnabled, frameGenEnabled, autoRotate }) {
  // If DLSS Super Resolution is disabled, we render at 0.2x pixel ratio (very blurry/pixelated)
  // If enabled, we render at 1.0x (crisp native/AI reconstructed quality)
  const pixelRatio = dlssEnabled ? window.devicePixelRatio : 0.2;
  
  // If Frame Gen is disabled, we simulate a choppy 15 FPS base framerate
  const isLowFps = !frameGenEnabled;

  return (
    <div style={{ width: '100%', height: '100%', background: '#050810' }}>
      <Canvas 
        dpr={pixelRatio} 
        camera={{ position: [0, 0, 6], fov: 45 }}
        gl={{ antialias: dlssEnabled }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={2} color="#76b900" />
        <pointLight position={[-10, -10, -10]} intensity={1} color="#00b4d8" />
        
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={isLowFps ? 0.2 : 1} />
        
        <TechCore isLowFps={isLowFps} />
        
        <Text
          position={[0, 2.5, 0]}
          fontSize={0.4}
          color="white"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000"
        >
          {dlssEnabled ? "NVIDIA DLSS 4 AI RECONSTRUCTION" : "BASE RESOLUTION (BICUBIC)"}
        </Text>
        
        <OrbitControls enableZoom={false} autoRotate={autoRotate} autoRotateSpeed={2} />
      </Canvas>
    </div>
  );
}
