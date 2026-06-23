import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Stars } from '@react-three/drei';

function WireframeScene({ jitterEnabled }) {
  const meshRef = useRef();

  useFrame((state) => {
    meshRef.current.rotation.x += 0.002;
    meshRef.current.rotation.y += 0.002;

    if (jitterEnabled) {
      // Simulate Halton sequence sub-pixel jitter
      const jitterX = (Math.random() - 0.5) * 4;
      const jitterY = (Math.random() - 0.5) * 4;
      state.camera.setViewOffset(
        state.size.width, state.size.height,
        jitterX, jitterY,
        state.size.width, state.size.height
      );
    } else {
      state.camera.clearViewOffset();
    }
  });

  return (
    <mesh ref={meshRef}>
      <torusKnotGeometry args={[2, 0.4, 60, 12]} />
      <meshBasicMaterial color="#76b900" wireframe={true} />
    </mesh>
  );
}

export default function JitterModule() {
  const [jitterEnabled, setJitterEnabled] = useState(false);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas 
        dpr={jitterEnabled ? window.devicePixelRatio : 0.3} 
        gl={{ antialias: false }}
      >
        <PerspectiveCamera makeDefault position={[0, 0, 7]} />
        <color attach="background" args={['#050810']} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} />
        <WireframeScene jitterEnabled={jitterEnabled} />
        <OrbitControls enableZoom={true} autoRotate={true} autoRotateSpeed={0.5} />
      </Canvas>

      <div className="floating-panel" style={{ bottom: '2rem', right: '2rem', width: '350px' }}>
        <h3 style={{ marginBottom: '10px' }}>Laboratorio de Fluctuación</h3>
        <p className="desc" style={{ marginBottom: '10px', fontSize: '0.85rem', color: '#8b9bb4' }}>
          La "Cámara Muerta" dibuja geometría estática y pixelada. Al activar el <strong>Jitter Temporal</strong>, 
          la cámara tiembla de forma sub-milimétrica. La IA absorbe ese temblor para promediarlo en una imagen nítida.
        </p>
        <label className="switch-wrapper">
          <input 
            type="checkbox" 
            checked={jitterEnabled} 
            onChange={(e) => setJitterEnabled(e.target.checked)} 
          />
          <span className="slider"></span>
          <span className="label-text">{jitterEnabled ? "Jitter Temporal (ON)" : "Cámara Muerta (Aliasing)"}</span>
        </label>
      </div>
    </div>
  );
}
