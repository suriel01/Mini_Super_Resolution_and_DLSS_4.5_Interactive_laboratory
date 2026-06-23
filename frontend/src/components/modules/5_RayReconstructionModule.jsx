import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Sphere, Torus, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

function Scene({ isRayReconstruction }) {
  const groupRef = useRef();

  useFrame((state) => {
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.5;
  });

  // Manual Denoiser (Flat) vs Ray Reconstruction (Sharp, Vibrant)
  const roughness = isRayReconstruction ? 0.05 : 0.8;
  const metalness = isRayReconstruction ? 0.9 : 0.2;
  const color1 = isRayReconstruction ? "#ff0055" : "#cc6688";
  const color2 = isRayReconstruction ? "#00ffff" : "#66cccc";

  return (
    <group ref={groupRef} position={[0, -1, 0]}>
      {/* Reflective Floor */}
      <Box args={[10, 0.2, 10]} position={[0, -0.1, 0]}>
        <meshStandardMaterial 
          color="#111" 
          roughness={isRayReconstruction ? 0.1 : 0.9} 
          metalness={0.8} 
        />
      </Box>

      {/* Center Object */}
      <Torus args={[1.5, 0.4, 32, 64]} position={[0, 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial 
          color={color1}
          roughness={roughness}
          metalness={metalness}
        />
      </Torus>

      <Sphere args={[1, 64, 64]} position={[0, 2, 0]}>
        <meshStandardMaterial 
          color={color2}
          roughness={roughness}
          metalness={metalness}
        />
      </Sphere>
      
      {/* Fake Neon Lights */}
      <pointLight position={[2, 3, 2]} color={color1} intensity={isRayReconstruction ? 5 : 1} />
      <pointLight position={[-2, 3, -2]} color={color2} intensity={isRayReconstruction ? 5 : 1} />

      <ContactShadows position={[0, 0.01, 0]} opacity={0.8} scale={10} blur={isRayReconstruction ? 1 : 3} far={10} />
    </group>
  );
}

export default function RayReconstructionModule() {
  const [isRayReconstruction, setIsRayReconstruction] = useState(false);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas camera={{ position: [0, 2, 8], fov: 45 }}>
        <color attach="background" args={['#050810']} />
        <ambientLight intensity={isRayReconstruction ? 0.2 : 0.6} />
        <Environment preset="city" />
        
        <Scene isRayReconstruction={isRayReconstruction} />
        
        <OrbitControls enableZoom={true} />
      </Canvas>

      <div className="floating-panel" style={{ bottom: '2rem', right: '2rem', width: '400px' }}>
        <h3 style={{ marginBottom: '10px' }}>Ray Reconstruction (RR)</h3>
        <p className="desc" style={{ marginBottom: '15px' }}>
          Los denoisers manuales (izquierda) aplanan la luz y lavan los reflejos para quitar el ruido. 
          Al activar el modelo Transformer de RR (derecha), la IA comprende los materiales y preserva 
          reflejos de alta fidelidad y colores vivos.
        </p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <label className="switch-wrapper">
            <input 
              type="checkbox" 
              checked={isRayReconstruction} 
              onChange={(e) => setIsRayReconstruction(e.target.checked)} 
            />
            <span className="slider"></span>
            <span className="label-text">
              {isRayReconstruction ? "Modelo Transformer Unificado (DLSS 4.5)" : "Múltiples Denoisers Manuales (Clásico)"}
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
