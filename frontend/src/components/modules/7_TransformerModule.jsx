import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Line } from '@react-three/drei';
import * as THREE from 'three';

function NetworkNodes({ isTransformer }) {
  const groupRef = useRef();
  
  // Generate random node positions
  const nodes = useRef([...Array(20)].map(() => new THREE.Vector3(
    (Math.random() - 0.5) * 6,
    (Math.random() - 0.5) * 6,
    (Math.random() - 0.5) * 6
  ))).current;

  // Generate lines for Transformer (connecting all nodes to simulate global self-attention)
  const transformerLines = useRef([]);
  if (transformerLines.current.length === 0) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (Math.random() > 0.7) { // Connect 30% of nodes
          transformerLines.current.push([nodes[i], nodes[j]]);
        }
      }
    }
  }

  // Generate lines for CNN (only connecting close neighbors - local receptive field)
  const cnnLines = useRef([]);
  if (cnnLines.current.length === 0) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 2.5) { // Only connect local neighbors
          cnnLines.current.push([nodes[i], nodes[j]]);
        }
      }
    }
  }

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.002;
    }
  });

  const activeLines = isTransformer ? transformerLines.current : cnnLines.current;
  const color = isTransformer ? "#76b900" : "#ff4757";

  return (
    <group ref={groupRef}>
      {nodes.map((pos, idx) => (
        <Sphere key={idx} args={[0.1]} position={pos}>
          <meshBasicMaterial color={color} />
        </Sphere>
      ))}

      {activeLines.map((pts, idx) => (
        <Line 
          key={idx} 
          points={pts} 
          color={color} 
          lineWidth={isTransformer ? 1.5 : 3} 
          transparent 
          opacity={isTransformer ? 0.4 : 0.8} 
        />
      ))}
    </group>
  );
}

export default function TransformerModule() {
  const [isTransformer, setIsTransformer] = useState(false);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
        <color attach="background" args={['#050810']} />
        <ambientLight intensity={1} />
        
        <NetworkNodes isTransformer={isTransformer} />
        
        <OrbitControls enableZoom={true} autoRotate={true} autoRotateSpeed={0.5} />
      </Canvas>

      <div className="floating-panel" style={{ bottom: '2rem', right: '2rem', width: '420px' }}>
        <h3 style={{ marginBottom: '10px' }}>Arquitectura Transformer</h3>
        <p className="desc" style={{ marginBottom: '15px' }}>
          Las redes <strong>CNN (Clásicas)</strong> operan localmente, analizando la imagen en pequeñas cuadrículas aisladas. 
          Al activar <strong>Vision Transformer (DLSS 4.5)</strong>, se despliega el mecanismo de <em>auto-atención</em>, 
          permitiendo a la IA conectar y evaluar el contexto de toda la imagen globalmente para reconstruir píxeles perfectos.
        </p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <label className="switch-wrapper">
            <input 
              type="checkbox" 
              checked={isTransformer} 
              onChange={(e) => setIsTransformer(e.target.checked)} 
            />
            <span className="slider"></span>
            <span className="label-text">
              {isTransformer ? "Vision Transformer (Conexión Global)" : "CNN Clásica (Filtros Locales)"}
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
