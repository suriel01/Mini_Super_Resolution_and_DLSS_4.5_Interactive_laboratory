import React, { useState, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import * as THREE from 'three';

function VectorArrow({ start, end, visible }) {
  if (!visible) return null;
  const dir = new THREE.Vector3().subVectors(end, start).normalize();
  const length = start.distanceTo(end);
  const hex = 0xff0000;
  return <arrowHelper args={[dir, start, length, hex, 0.2, 0.1]} />;
}

function MovingCube({ showVectors, showSpecular }) {
  const meshRef = useRef();
  const shadowRef = useRef();
  const time = useRef(0);

  useFrame((state, delta) => {
    time.current += delta;
    const x = Math.sin(time.current * 2) * 3;
    const z = Math.cos(time.current * 2) * 3;
    
    if (meshRef.current) {
      meshRef.current.position.set(x, 1, z);
    }
    // Fake reflection/shadow moving
    if (shadowRef.current) {
      shadowRef.current.position.set(x, 0.01, z);
    }
  });

  return (
    <group>
      <mesh ref={meshRef} position={[0, 1, 0]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#00b4d8" />
        {showVectors && <VectorArrow start={new THREE.Vector3(0,1,0)} end={new THREE.Vector3(-1,1,-1)} visible={true}/>}
      </mesh>
      
      {/* Puddle reflection */}
      <mesh ref={shadowRef} rotation={[-Math.PI/2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[1.5, 1.5]} />
        <meshBasicMaterial color="#00b4d8" transparent opacity={0.3} />
        {(showVectors && showSpecular) && <VectorArrow start={new THREE.Vector3(0,0,0)} end={new THREE.Vector3(-1,0,-1)} visible={true}/>}
      </mesh>
    </group>
  );
}

export default function MotionVectorsModule() {
  const [showVectors, setShowVectors] = useState(false);
  const [showSpecular, setShowSpecular] = useState(false);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas camera={{ position: [0, 5, 8], fov: 45 }}>
        <color attach="background" args={['#050810']} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        <Grid infiniteGrid fadeDistance={20} sectionColor="#76b900" cellColor="#0a1128" />
        
        <MovingCube showVectors={showVectors} showSpecular={showSpecular} />
        
        <OrbitControls />
      </Canvas>

      <div className="floating-panel" style={{ bottom: '2rem', right: '2rem', width: '380px' }}>
        <h3 style={{ marginBottom: '10px' }}>Vectores de Movimiento</h3>
        <p className="desc" style={{ marginBottom: '15px' }}>
          La IA necesita saber hacia dónde se mueven los píxeles (Vectores Geométricos) para estabilizar la imagen. 
          Los Vectores Especulares rastrean reflejos en espejos o agua.
        </p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <label className="switch-wrapper">
            <input type="checkbox" checked={showVectors} onChange={(e) => setShowVectors(e.target.checked)} />
            <span className="slider"></span>
            <span className="label-text">Visualizar Capa de Vectores</span>
          </label>
          
          <label className="switch-wrapper" style={{ opacity: showVectors ? 1 : 0.5, pointerEvents: showVectors ? 'auto' : 'none' }}>
            <input type="checkbox" checked={showSpecular} onChange={(e) => setShowSpecular(e.target.checked)} />
            <span className="slider"></span>
            <span className="label-text">Incluir Vectores Especulares (Reflejos)</span>
          </label>
        </div>
      </div>
    </div>
  );
}
