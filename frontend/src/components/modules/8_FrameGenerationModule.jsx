import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Text } from '@react-three/drei';

function AnimatedFigure({ multiplier }) {
  const groupRef = useRef();
  const time = useRef(0);
  const targetFps = multiplier === 1 ? 15 : 15 * multiplier; // Base is 15 FPS
  const frameTime = 1 / targetFps;
  const accumulatedTime = useRef(0);

  useFrame((state, delta) => {
    accumulatedTime.current += delta;
    
    // Simulate stuttery low FPS or smooth high FPS
    if (accumulatedTime.current >= frameTime) {
      time.current += accumulatedTime.current;
      
      const x = Math.sin(time.current * 3) * 3;
      const y = Math.abs(Math.cos(time.current * 3)) * 2;
      
      if (groupRef.current) {
        groupRef.current.position.set(x, y, 0);
        groupRef.current.rotation.x = time.current * 2;
        groupRef.current.rotation.y = time.current * 2;
      }
      
      accumulatedTime.current = 0;
    }
  });

  return (
    <group ref={groupRef}>
      <Box args={[1, 1, 1]}>
        <meshStandardMaterial color="#76b900" roughness={0.2} metalness={0.8} />
      </Box>
    </group>
  );
}

function HardwareFlipMetering({ multiplier }) {
  const meshRef = useRef();
  
  useFrame((state, delta) => {
    if (meshRef.current) {
      // Faster rotation means smoother pacing
      meshRef.current.rotation.z -= delta * multiplier;
    }
  });

  return (
    <group position={[-4, 3, 0]}>
      <mesh ref={meshRef}>
        <torusGeometry args={[0.5, 0.1, 16, 32]} />
        <meshStandardMaterial color="#00b4d8" wireframe />
      </mesh>
      <Text position={[0, -1, 0]} fontSize={0.3} color="white">
        Flip Metering
      </Text>
    </group>
  );
}

export default function FrameGenerationModule() {
  const [multiplier, setMultiplier] = useState(1);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas camera={{ position: [0, 2, 8], fov: 45 }}>
        <color attach="background" args={['#050810']} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={2} />
        
        <AnimatedFigure multiplier={multiplier} />
        <HardwareFlipMetering multiplier={multiplier} />
        
        {/* Floor */}
        <gridHelper args={[20, 20, '#333', '#111']} position={[0, -1, 0]} />
        
        <OrbitControls enableZoom={true} />
      </Canvas>

      <div className="floating-panel" style={{ bottom: '2rem', right: '2rem', width: '400px' }}>
        <h3 style={{ marginBottom: '10px' }}>Generación Múltiple de Fotogramas</h3>
        <p className="desc" style={{ marginBottom: '15px' }}>
          Observa cómo el objeto salta de forma tosca a bajos FPS. Al incrementar el multiplicador, 
          la IA inventa fotogramas intermedios (Dynamic MFG). El "Hardware Flip Metering" asegura que 
          los fotogramas se entreguen sincronizados para evitar micro-stuttering.
        </p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span>Multiplicador de Fotogramas: </span>
              <strong style={{ color: multiplier > 1 ? '#76b900' : '#fff' }}>{multiplier}X ({multiplier * 15} FPS)</strong>
            </div>
            <input 
              type="range" 
              min="1" 
              max="6" 
              value={multiplier} 
              onChange={(e) => setMultiplier(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: '#76b900' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#8b9bb4', marginTop: '4px' }}>
              <span>Nativo (15 FPS)</span>
              <span>DLSS 4.5 (90 FPS)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
