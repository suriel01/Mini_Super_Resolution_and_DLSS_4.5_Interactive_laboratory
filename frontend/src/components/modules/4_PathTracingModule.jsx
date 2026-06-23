import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Box, Sphere, ContactShadows } from '@react-three/drei';

export default function PathTracingModule() {
  const [bounces, setBounces] = useState(1);

  // bounces range from 1 to 10
  const noiseOpacity = (bounces - 1) / 10; // Max 0.9 noise
  const lightIntensity = bounces * 0.15; // Global illumination brightness

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {/* Noise Overlay (Simulating Ray Tracing Noise) */}
      <div 
        style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
          pointerEvents: 'none', zIndex: 10,
          opacity: noiseOpacity,
          mixBlendMode: 'screen',
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
        }}
      />

      <Canvas camera={{ position: [-2, 2, 5], fov: 45 }}>
        <color attach="background" args={['#020205']} />
        
        {/* Direct Light (Ray Tracing Hybrid) vs Bounced Light (Path Tracing) */}
        <ambientLight intensity={0.1 + lightIntensity} />
        <pointLight position={[2, 4, 2]} intensity={2} color="#ffaa00" />
        
        {/* Soft indirect light simulation */}
        <pointLight position={[-2, 1, -2]} intensity={lightIntensity * 1.5} color="#00aaff" />
        <pointLight position={[0, 3, -3]} intensity={lightIntensity} color="#ffffff" />

        <Box args={[10, 0.2, 10]} position={[0, -0.1, 0]}>
          <meshStandardMaterial color="#111" roughness={0.4} />
        </Box>

        <Sphere args={[1, 64, 64]} position={[0, 1, 0]}>
          <meshStandardMaterial color="#ffffff" roughness={0.1} metalness={0.8} />
        </Sphere>

        <Box args={[1, 2, 1]} position={[-2, 1, -1]} rotation={[0, Math.PI/4, 0]}>
          <meshStandardMaterial color="#333" roughness={0.8} />
        </Box>

        <ContactShadows position={[0, 0, 0]} opacity={1} scale={10} blur={2 + bounces * 0.5} far={10} />
        
        <OrbitControls enableZoom={true} />
      </Canvas>

      <div className="floating-panel" style={{ bottom: '2rem', right: '2rem', width: '420px', zIndex: 20 }}>
        <h3 style={{ marginBottom: '10px' }}>Etapa 4: Ray Tracing vs Path Tracing</h3>
        <p className="desc" style={{ marginBottom: '15px' }}>
          El Ray Tracing híbrido (1 rebote) genera sombras duras. El <strong>Path Tracing</strong> simula la luz de la vida real rebotando múltiples veces en el entorno. 
          Al incrementar los rebotes, la iluminación global mejora y la habitación se ilumina, pero a costa de masivo <strong>ruido estático</strong> porque los rayos se dispersan aleatoriamente.
        </p>
        
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span>Rebotes de Luz (Bounces): </span>
            <strong style={{ color: bounces > 5 ? '#ff4757' : '#76b900' }}>{bounces} Rayos</strong>
          </div>
          <input 
            type="range" 
            min="1" 
            max="10" 
            value={bounces} 
            onChange={(e) => setBounces(parseInt(e.target.value))}
            style={{ width: '100%', accentColor: bounces > 5 ? '#ff4757' : '#76b900' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            <span>Híbrido (1)</span>
            <span>Path Tracing Completo (10)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
