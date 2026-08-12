import React, { useState, useRef, useEffect } from 'react';
import { Database, Zap, Info, X, BookOpen, Box as BoxIcon, Move, Palette, CheckCircle2, Cpu } from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float, Box, Sphere, Plane, Cylinder, PerspectiveCamera, Stars } from '@react-three/drei';

// --- GENERADOR DE SONIDOS (Web Audio API) ---
const playSound = (type) => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    if (type === 'grab') {
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.1);
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'drop') {
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(300, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.1);
      oscillator.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.2);
      gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.2);
    } else if (type === 'complete') {
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(220, audioCtx.currentTime);
      oscillator.frequency.setValueAtTime(440, audioCtx.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime + 0.2);
      gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.5);
    }
  } catch (e) {
    console.log("Audio no soportado");
  }
};

// --- ESCENA 3D (DRAG & DROP) ---
function GameLevelScene({ connections }) {
  const movingPlatform = useRef();
  const rotatingObstacle = useRef();

  useFrame((state, delta) => {
    if (connections.motion) {
      if (movingPlatform.current) {
        movingPlatform.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.5 + 0.5;
      }
      if (rotatingObstacle.current) {
        rotatingObstacle.current.rotation.x += delta * 1.5;
        rotatingObstacle.current.rotation.y += delta * 1.5;
      }
    }
  });

  const getMaterialProps = (baseColor) => {
    if (connections.color) {
      return { color: baseColor, roughness: 0.2, metalness: 0.1 };
    }
    return { color: '#ffffff', wireframe: true };
  };

  return (
    <group position={[0, -1.5, 0]}>
      {connections.geometry && (
        <>
          <Plane args={[12, 12]} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
            {connections.color ? <meshStandardMaterial {...getMaterialProps('#2d3436')} /> : <meshBasicMaterial {...getMaterialProps('#fff')} />}
          </Plane>
          <Box args={[1.5, 1.5, 1.5]} position={[-3, 0.25, -2]} castShadow>
            {connections.color ? <meshStandardMaterial {...getMaterialProps('#0984e3')} /> : <meshBasicMaterial {...getMaterialProps('#fff')} />}
          </Box>
          <Cylinder args={[0.8, 0.8, 3, 32]} position={[3, 1, -3]} castShadow>
            {connections.color ? <meshStandardMaterial {...getMaterialProps('#e17055')} /> : <meshBasicMaterial {...getMaterialProps('#fff')} />}
          </Cylinder>
          <Box ref={movingPlatform} args={[2.5, 0.2, 2.5]} position={[0, 0.5, 2]} castShadow>
            {connections.color ? <meshStandardMaterial {...getMaterialProps('#00b894')} /> : <meshBasicMaterial {...getMaterialProps('#fff')} />}
          </Box>
          <Sphere ref={rotatingObstacle} args={[0.6, 32, 32]} position={[0, 1.5, 2]} castShadow>
            {connections.color ? <meshStandardMaterial {...getMaterialProps('#fdcb6e')} /> : <meshBasicMaterial {...getMaterialProps('#fff')} />}
          </Sphere>
        </>
      )}

      {/* Textos flotantes instructivos dinámicos */}
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        {!connections.geometry && (
          <Text position={[0, 2, 0]} fontSize={0.6} color="#fff" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000">
            La escena está vacía. Arrastra aquí la Geometría 3D.
          </Text>
        )}
        {connections.geometry && !connections.motion && (
          <Text position={[0, 3, 0]} fontSize={0.6} color="#fff" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000">
            Malla cargada. Ahora arrastra los Vectores de Movimiento.
          </Text>
        )}
        {connections.geometry && connections.motion && !connections.color && (
          <Text position={[0, 3, 0]} fontSize={0.6} color="#fff" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000">
            Físicas listas. Arrastra el Color (Albedo).
          </Text>
        )}
        {connections.geometry && connections.motion && connections.color && (
          <Text position={[0, 3.5, 0]} fontSize={0.8} color="var(--nvidia-green)" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000">
            ¡Escena Completa Lista Para DLSS!
          </Text>
        )}
      </Float>
    </group>
  );
}

// --- ESCENA 3D (JITTER) ---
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

// --- COMPONENTE PRINCIPAL ---
export default function EngineSDKModule() {
  const [connections, setConnections] = useState({
    geometry: false,
    motion: false,
    color: false
  });

  const [draggedItem, setDraggedItem] = useState(null);
  const [isHoveringDrop, setIsHoveringDrop] = useState(false);
  const [justDropped, setJustDropped] = useState(null);
  
  const [jitterEnabled, setJitterEnabled] = useState(false);

  const allConnected = connections.geometry && connections.motion && connections.color;

  useEffect(() => {
    if (allConnected) {
      playSound('complete');
    }
  }, [allConnected]);

  const handleDragStart = (e, type) => {
    e.dataTransfer.setData('type', type);
    setDraggedItem(type);
    playSound('grab');
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setIsHoveringDrop(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsHoveringDrop(false);
    const type = e.dataTransfer.getData('type');

    if (type && !connections[type]) {
      setConnections(prev => ({ ...prev, [type]: true }));
      playSound('drop');
      setJustDropped(type);
      setTimeout(() => setJustDropped(null), 500);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsHoveringDrop(true);
  };

  const handleDragLeave = () => {
    setIsHoveringDrop(false);
  };

  const colors = {
    geometry: '#0984e3', // Azul
    motion: '#fdcb6e',   // Amarillo
    color: '#e84393'     // Magenta
  };

  const explanations = {
    geometry: "Geometría 3D: La estructura física y siluetas. Permite saber dónde están los objetos en la matriz espacial.",
    motion: "Vectores de Movimiento: Indican hacia dónde se movió cada píxel entre fotogramas. Vital para predecir animaciones.",
    color: "Color (Albedo): Aporta las texturas y los colores planos sin iluminar de cada material."
  };

  const items = [
    { id: 'geometry', label: 'Geometría 3D', icon: BoxIcon },
    { id: 'motion', label: 'Vectores de Movimiento', icon: Move },
    { id: 'color', label: 'Color (Albedo)', icon: Palette }
  ];

  return (
    <div style={{ width: '100%', height: '100%', overflowY: 'auto', padding: '40px 60px' }}>
      
      {/* HEADER SECTION */}
      <div style={{ textAlign: 'center', marginBottom: '50px' }}>
        <h2 style={{ fontSize: '3rem', color: '#fff', margin: 0, textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>El Motor Gráfico y sus Datos</h2>
        <h3 style={{ color: 'var(--nvidia-green)', fontSize: '1.5rem', margin: '10px 0 20px 0' }}>El Punto de Partida para la IA</h3>
        <p style={{ color: '#d1d8e0', fontSize: '1.2rem', maxWidth: '900px', margin: '0 auto', lineHeight: 1.6 }}>
          El motor gráfico (como Unreal Engine o Unity) es el encargado de construir el mundo virtual. Sin embargo, para que DLSS pueda reconstruir una imagen fotorrealista a partir de baja resolución, necesita recibir "pistas" de lo que está sucediendo en la escena. Estos datos actúan como un "prompt" para la red neuronal.
        </p>
      </div>

      {/* DICCIONARIO TÉCNICO EXPLICADO */}
      <div className="glassmorphism" style={{ padding: '30px', borderRadius: '16px', marginBottom: '40px' }}>
        <h3 style={{ color: '#fff', display: 'flex', alignItems: 'center', gap: '10px', marginTop: 0 }}>
          <Database size={24} color="var(--nvidia-green)" /> ¿Qué son estos datos y cómo llegan a DLSS?
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginTop: '20px' }}>
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '12px' }}>
            <h4 style={{ color: '#fff', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}><BoxIcon size={18} color="#0984e3" /> Motor Gráfico</h4>
            <p style={{ color: '#a0aabf', fontSize: '1rem', lineHeight: 1.5, margin: 0 }}>
              Es el "cerebro" o la fundación de un videojuego. Programas gigantescos como Unreal Engine se encargan de calcular la gravedad, las colisiones y cargar los modelos 3D. Construyen la escena y extraen información clave en cada milisegundo.
            </p>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '12px' }}>
            <h4 style={{ color: '#fff', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}><Zap size={18} color="#fdcb6e" /> API y SDK (NVIDIA Streamline)</h4>
            <p style={{ color: '#a0aabf', fontSize: '1rem', lineHeight: 1.5, margin: 0 }}>
              NVIDIA creó un puente llamado Streamline. El Motor Gráfico simplemente inyecta aquí 4 cosas clave: <strong>Geometría, Movimiento, Color y Jitter Sub-píxel</strong>, y Streamline se encarga de enviárselos a los Tensor Cores (la IA) de la tarjeta gráfica.
            </p>
          </div>
        </div>
      </div>

      {/* SIMULACIÓN 1: DRAG AND DROP */}
      <div style={{ marginBottom: '60px' }}>
        <h3 style={{ fontSize: '2rem', color: '#fff', margin: '0 0 20px 0' }}>1. Construcción de la Escena (Geometría, Movimiento, Color)</h3>
        <p style={{ color: '#d1d8e0', fontSize: '1.1rem', lineHeight: 1.6, marginBottom: '20px' }}>
          Arrastra los tres primeros componentes al motor gráfico para ver cómo se forma la base de la escena que DLSS usará para comprender la imagen.
        </p>
        
        {/* Navbar Superior con Botones Draggable */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginBottom: '20px' }}>
          {items.map(({ id, label, icon: Icon }) => {
            const isConnected = connections[id];
            const isDragging = draggedItem === id;

            return (
              <div
                key={id}
                draggable={!isConnected}
                onDragStart={(e) => handleDragStart(e, id)}
                onDragEnd={handleDragEnd}
                style={{
                  padding: '12px 24px',
                  background: isConnected ? 'rgba(255,255,255,0.05)' : `linear-gradient(135deg, ${colors[id]}40 0%, rgba(255,255,255,0.1) 100%)`,
                  border: `1px solid ${isConnected ? 'rgba(255,255,255,0.1)' : colors[id]}`,
                  borderRadius: '12px',
                  color: isConnected ? 'var(--text-muted)' : '#fff',
                  cursor: isConnected ? 'default' : 'grab',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  transition: 'all 0.2s',
                  opacity: isDragging ? 0.4 : 1,
                  transform: isDragging ? 'scale(0.95)' : 'scale(1)',
                  boxShadow: (!isConnected && !isDragging) ? `0 4px 15px ${colors[id]}40` : 'none',
                  fontWeight: isConnected ? 'normal' : 'bold'
                }}
              >
                <Icon size={20} color={isConnected ? 'var(--text-muted)' : colors[id]} />
                {label}
                {isConnected && <CheckCircle2 color="var(--nvidia-green)" size={20} />}
              </div>
            );
          })}
        </div>

        {/* 3D Scene Area */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          style={{
            height: '500px', width: '100%', borderRadius: '16px', overflow: 'hidden', background: '#050508', 
            border: `2px solid ${isHoveringDrop ? 'var(--nvidia-green)' : 'var(--panel-border)'}`, 
            position: 'relative', boxShadow: isHoveringDrop ? 'inset 0 0 50px rgba(118,185,0,0.3)' : 'inset 0 0 50px rgba(0,0,0,0.8)',
            transition: 'all 0.3s'
          }}
        >
          <Canvas camera={{ position: [0, 4, 10], fov: 50 }} shadows>
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 15, 10]} intensity={1.5} castShadow />
            <pointLight position={[-10, -10, -5]} intensity={1} color="#00ffcc" />
            <GameLevelScene connections={connections} />
            <OrbitControls enableZoom={true} autoRotate={connections.motion && allConnected} autoRotateSpeed={1.5} maxPolarAngle={Math.PI / 2} />
          </Canvas>

          {/* Textos descriptivos flotantes */}
          <div style={{ position: 'absolute', bottom: '20px', left: '0', width: '100%', display: 'flex', gap: '15px', justifyContent: 'center', pointerEvents: 'none' }}>
            {items.map(({ id }) => {
              if (!connections[id]) return null;
              return (
                <div key={id} className="glassmorphism" style={{ padding: '12px 20px', borderRadius: '12px', borderBottom: `3px solid ${colors[id]}`, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)', maxWidth: '300px', animation: 'fadeInUp 0.5s ease-out' }}>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#d1d8e0', lineHeight: 1.4 }}>
                    <strong style={{ color: colors[id] }}>{explanations[id].split(':')[0]}:</strong> {explanations[id].split(':')[1]}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* SIMULACIÓN 2: JITTER */}
      <div>
        <h3 style={{ fontSize: '2rem', color: '#fff', margin: '0 0 20px 0' }}>2. El Ingrediente Mágico: Jitter Sub-píxel</h3>
        <p style={{ color: '#d1d8e0', fontSize: '1.1rem', lineHeight: 1.6, marginBottom: '20px' }}>
          Además de la geometría, el motor gráfico hace algo crucial: la <strong>fluctuación (jitter)</strong>. Mueve la cámara fotograma a fotograma de forma microscópica. Esto le da a DLSS "diferentes perspectivas" de un mismo píxel en el tiempo, permitiéndole recolectar información temporal para generar detalles que ni siquiera existen en un solo fotograma de baja resolución.
        </p>

        <div style={{ height: '500px', width: '100%', borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--panel-border)', position: 'relative', boxShadow: 'inset 0 0 50px rgba(0,0,0,0.8)' }}>
          <Canvas dpr={jitterEnabled ? window.devicePixelRatio : 0.3} gl={{ antialias: false }}>
            <PerspectiveCamera makeDefault position={[0, 0, 7]} />
            <color attach="background" args={['#050810']} />
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} />
            <WireframeScene jitterEnabled={jitterEnabled} />
            <OrbitControls enableZoom={true} autoRotate={true} autoRotateSpeed={0.5} />
          </Canvas>

          <div className="glassmorphism" style={{ position: 'absolute', bottom: '2rem', right: '2rem', width: '350px', padding: '25px', borderRadius: '16px' }}>
            <h3 style={{ margin: '0 0 15px 0', color: '#fff', fontSize: '1.3rem' }}>Laboratorio de Fluctuación</h3>
            <p style={{ marginBottom: '20px', fontSize: '1rem', color: '#a0aabf', lineHeight: 1.5 }}>
              La "Cámara Muerta" dibuja geometría estática y fuertemente pixelada (aliasing). Al activar el <strong>Jitter Temporal</strong>, 
              la cámara tiembla de forma sub-milimétrica. La red neuronal absorbe ese temblor para promediarlo en una imagen nítida de alta resolución.
            </p>
            <label style={{ display: 'flex', alignItems: 'center', gap: '15px', cursor: 'pointer', color: '#fff', fontWeight: 'bold' }}>
              <input type="checkbox" checked={jitterEnabled} onChange={(e) => setJitterEnabled(e.target.checked)} style={{ transform: 'scale(1.5)' }} />
              <span style={{ color: jitterEnabled ? 'var(--nvidia-green)' : '#ff7675' }}>
                {jitterEnabled ? "Jitter Temporal ACTIVADO" : "Cámara Muerta (Aliasing)"}
              </span>
            </label>
          </div>
        </div>
      </div>

    </div>
  );
}
