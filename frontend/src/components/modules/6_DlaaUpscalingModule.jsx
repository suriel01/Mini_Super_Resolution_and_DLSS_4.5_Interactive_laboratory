import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, TorusKnot, Environment } from '@react-three/drei';

export default function DlaaUpscalingModule() {
  const [resolutionScale, setResolutionScale] = useState(100);

  // DLAA is exactly 100%. Anything less is Super Resolution.
  const isDlaa = resolutionScale === 100;
  
  // Calculate simulated FPS (exponential performance gain when resolution drops)
  // At 100%: 40 FPS. At 50%: 113 FPS. At 20%: 447 FPS
  const simulatedFps = Math.floor(40 * Math.pow((100 / resolutionScale), 1.5));

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas 
        camera={{ position: [0, 0, 4], fov: 45 }} 
        // We dynamically change the device pixel ratio to simulate lowering the internal render resolution.
        dpr={Math.max(0.1, (resolutionScale / 100) * window.devicePixelRatio)}
      >
        <color attach="background" args={['#050810']} />
        <ambientLight intensity={0.5} />
        <Environment preset="city" />
        
        <TorusKnot args={[1, 0.3, 256, 64]}>
          <meshStandardMaterial 
            color="#00b4d8" 
            metalness={0.9} 
            roughness={0.1}
          />
        </TorusKnot>
        
        <OrbitControls enableZoom={true} autoRotate autoRotateSpeed={2} />
      </Canvas>

      {/* FPS Counter */}
      <div style={{ position: 'absolute', top: '2rem', left: '2rem', background: 'var(--panel-bg)', backdropFilter: 'blur(10px)', padding: '15px 25px', borderRadius: '12px', border: `2px solid ${isDlaa ? '#00b4d8' : '#76b900'}`, color: isDlaa ? '#00b4d8' : '#76b900', fontFamily: 'monospace', fontSize: '2rem', fontWeight: 'bold', boxShadow: `0 0 20px ${isDlaa ? 'rgba(0, 180, 216, 0.4)' : 'rgba(118, 185, 0, 0.4)'}` }}>
        {simulatedFps} FPS
      </div>

      <div className="floating-panel" style={{ bottom: '2rem', right: '2rem', width: '420px', zIndex: 20 }}>
        <h3 style={{ marginBottom: '10px' }}>Etapa 6: DLAA vs Super Resolución</h3>
        <p className="desc" style={{ marginBottom: '15px' }}>
          <strong>DLAA (100%):</strong> Inteligencia artificial aplicada a resolución nativa para antialiasing perfecto, pero exige máxima carga gráfica. <br/><br/>
          <strong>Super Resolución DLSS (&lt;100%):</strong> Reduce la cuadrícula de renderizado interna y usa IA para reconstruir los píxeles faltantes. Sacrifica leve micro-nitidez, pero el rendimiento (FPS) se dispara. <em>Usa la rueda del ratón para hacer zoom al modelo y comprobar la diferencia sub-píxel.</em>
        </p>
        
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span>Resolución Interna: </span>
            <strong style={{ color: isDlaa ? '#00b4d8' : '#76b900' }}>{resolutionScale}% {isDlaa ? '(DLAA)' : '(DLSS SR)'}</strong>
          </div>
          <input 
            type="range" 
            min="20" 
            max="100" 
            step="10"
            value={resolutionScale} 
            onChange={(e) => setResolutionScale(parseInt(e.target.value))}
            style={{ width: '100%', accentColor: isDlaa ? '#00b4d8' : '#76b900' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            <span>Ultra Rendimiento (20%)</span>
            <span>DLAA Calidad Nativa (100%)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
