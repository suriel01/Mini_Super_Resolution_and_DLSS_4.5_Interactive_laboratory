import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Box, Plane, TorusKnot } from '@react-three/drei';
import * as THREE from 'three';

function CrosshairGame({ enableWarp }) {
  const { viewport, mouse } = useThree();
  const crosshairRef = useRef();
  const targetRef = useRef();
  const time = useRef(0);
  
  // Delayed mouse position to simulate CPU pipeline lag
  const delayedMouse = useRef(new THREE.Vector2());

  useFrame((state, delta) => {
    time.current += delta;
    
    // Move the target box automatically
    if (targetRef.current) {
      targetRef.current.position.x = Math.sin(time.current * 2) * 3;
      targetRef.current.position.y = Math.cos(time.current * 1.5) * 2;
    }

    // Simulate Input Lag
    // If Warp is off, we slowly lerp the crosshair to the mouse (high latency).
    // If Warp is on, the GPU intercepts the latest mouse state instantly (no lag).
    const lerpFactor = enableWarp ? 0.9 : 0.05;
    
    delayedMouse.current.lerp(mouse, lerpFactor);

    if (crosshairRef.current) {
      crosshairRef.current.position.x = (delayedMouse.current.x * viewport.width) / 2;
      crosshairRef.current.position.y = (delayedMouse.current.y * viewport.height) / 2;
      
      // Visual distortion (Warping) when Reflex Frame Warp is active
      if (enableWarp) {
        const distance = new THREE.Vector2(mouse.x, mouse.y).distanceTo(delayedMouse.current);
        crosshairRef.current.rotation.z = distance * 2;
        crosshairRef.current.scale.setScalar(1 + distance);
      } else {
        crosshairRef.current.rotation.z = 0;
        crosshairRef.current.scale.setScalar(1);
      }
    }
  });

  return (
    <group>
      {/* Target to aim at */}
      <TorusKnot ref={targetRef} args={[0.5, 0.15, 64, 16]}>
        <meshStandardMaterial color="#ff4757" roughness={0.2} metalness={0.8} />
      </TorusKnot>

      {/* Crosshair */}
      <group ref={crosshairRef}>
        <Box args={[0.8, 0.05, 0.05]}>
          <meshBasicMaterial color={enableWarp ? "#76b900" : "#fff"} />
        </Box>
        <Box args={[0.05, 0.8, 0.05]}>
          <meshBasicMaterial color={enableWarp ? "#76b900" : "#fff"} />
        </Box>
      </group>
    </group>
  );
}

export default function ReflexLatencyModule() {
  const [enableWarp, setEnableWarp] = useState(false);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
        <color attach="background" args={['#050810']} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        
        <CrosshairGame enableWarp={enableWarp} />
      </Canvas>

      <div className="floating-panel" style={{ bottom: '2rem', right: '2rem', width: '380px' }}>
        <h3 style={{ marginBottom: '10px' }}>Simulador de Latencia (Reflex)</h3>
        <p className="desc" style={{ marginBottom: '15px' }}>
          Mueve el ratón para apuntar al objetivo. 
          En la renderización tradicional, la alta carga gráfica genera una severa latencia (lag). 
          <strong>Reflex Frame Warp</strong> lee la posición de tu ratón en el último microsegundo antes de 
          dibujar la pantalla, deformando la imagen (Warp) para anular el lag casi por completo.
        </p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <label className="switch-wrapper">
            <input 
              type="checkbox" 
              checked={enableWarp} 
              onChange={(e) => setEnableWarp(e.target.checked)} 
            />
            <span className="slider"></span>
            <span className="label-text">
              {enableWarp ? "Reflex Frame Warp (Latencia Cero)" : "Renderizado Clásico (High Lag)"}
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
