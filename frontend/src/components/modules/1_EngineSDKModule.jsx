import React, { useState, useRef, useEffect } from 'react';
import { Database, Zap, Info, X, BookOpen, Box as BoxIcon, Move, Palette, CheckCircle2 } from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float, Box, Sphere, Plane, Cylinder } from '@react-three/drei';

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

// --- ESCENA 3D ---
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
            ¡Escena Completa Lista Para Streamline!
          </Text>
        )}
      </Float>
    </group>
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
  const [showInfo, setShowInfo] = useState(false);
  const [justDropped, setJustDropped] = useState(null);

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
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>

      {/* 3D Scene Area (Drop Zone a pantalla completa) */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0,
          background: isHoveringDrop ? 'rgba(255,255,255,0.05)' : 'transparent',
          boxShadow: isHoveringDrop ? 'inset 0 0 50px rgba(118,185,0,0.5)' : 'none',
          transition: 'all 0.3s'
        }}
      >
        <Canvas camera={{ position: [0, 4, 10], fov: 50 }} shadows>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 15, 10]} intensity={1.5} castShadow />
          <pointLight position={[-10, -10, -5]} intensity={1} color="#00ffcc" />
          <GameLevelScene connections={connections} />
          <OrbitControls
            enableZoom={true}
            autoRotate={connections.motion && allConnected}
            autoRotateSpeed={1.5}
            maxPolarAngle={Math.PI / 2}
          />
        </Canvas>
      </div>

      {/* Navbar Superior con Botones Draggable */}
      <div style={{
        position: 'absolute', top: '20px', left: '50%', transform: 'translateX(-50%)',
        zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px'
      }}>
        <div className="glassmorphism" style={{
          padding: '1rem', borderRadius: '16px', display: 'flex', gap: '20px', alignItems: 'center',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
        }}>
          <h3 style={{ margin: 0, color: '#fff', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px', borderRight: '1px solid rgba(255,255,255,0.2)', paddingRight: '20px' }}>
            <Database size={24} color="var(--nvidia-green)" /> Motor Gráfico
          </h3>

          <div style={{ display: 'flex', gap: '15px' }}>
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
                    padding: '10px 20px',
                    background: isConnected ? 'rgba(255,255,255,0.02)' : `linear-gradient(135deg, ${colors[id]}40 0%, rgba(255,255,255,0.1) 100%)`,
                    border: `1px solid ${isConnected ? 'rgba(255,255,255,0.1)' : colors[id]}`,
                    borderRadius: '8px',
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
                  <Icon size={18} color={isConnected ? 'var(--text-muted)' : colors[id]} />
                  {label}
                  {isConnected && <CheckCircle2 color="var(--nvidia-green)" size={18} />}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Textos descriptivos de componentes procesados (Abajo) */}
      <div style={{ position: 'absolute', bottom: '120px', left: '50%', transform: 'translateX(-50%)', zIndex: 10, display: 'flex', gap: '15px', flexWrap: 'wrap', justifyContent: 'center', width: '80%' }}>
        {items.map(({ id }) => {
          if (!connections[id]) return null;
          return (
            <div key={id} className="glassmorphism" style={{ padding: '12px 20px', borderRadius: '12px', borderBottom: `3px solid ${colors[id]}`, animation: 'fadeInUp 0.5s ease-out', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)', maxWidth: '300px' }}>
              <p style={{ margin: 0, fontSize: '0.9rem', color: '#d1d8e0', lineHeight: 1.4 }}>
                <strong style={{ color: colors[id] }}>{explanations[id].split(':')[0]}:</strong> {explanations[id].split(':')[1]}
              </p>
            </div>
          );
        })}
      </div>

      {/* Botón de Información Súper Visible */}
      <div style={{ position: 'absolute', top: '25px', left: '25px', zIndex: 20 }}>
        <button
          onClick={() => setShowInfo(true)}
          style={{
            background: 'linear-gradient(135deg, var(--nvidia-green) 0%, #008f11 100%)',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 24px',
            color: '#fff',
            fontWeight: 'bold',
            fontSize: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(118, 185, 0, 0.4)',
            transition: 'transform 0.2s',
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <BookOpen size={20} /> Diccionario Técnico
        </button>
      </div>

      {/* Modal de Información Enriquecido */}
      {showInfo && (
        <div style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.85)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)'
        }}>
          <div className="glassmorphism" style={{ width: '800px', maxHeight: '80%', overflowY: 'auto', padding: '3rem', borderRadius: '16px', position: 'relative' }}>
            <button onClick={() => setShowInfo(false)} style={{ position: 'absolute', top: '20px', right: '20px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', cursor: 'pointer', transition: '0.2s' }} onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'} onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}>
              <X size={24} />
            </button>
            <h2 style={{ color: 'var(--nvidia-green)', fontSize: '2rem', marginTop: 0, display: 'flex', alignItems: 'center', gap: '15px' }}>
              <Database size={32} /> Diccionario Técnico
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', color: '#e0e0e0', fontSize: '1.1rem', lineHeight: 1.6 }}>
              <div>
                <h3 style={{ color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>¿Qué es un Motor Gráfico?</h3>
                <p>Es el "cerebro" o la fundación de un videojuego. Programas gigantescos como <strong>Unreal Engine</strong>, <strong>Unity 3D</strong> o <strong>Godot</strong> se encargan de calcular la gravedad, las colisiones, cargar los modelos 3D y procesar las luces. Son los que construyen la escena que ves en pantalla antes de mandarla al monitor.</p>
              </div>

              <div>
                <h3 style={{ color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>¿Qué es una API?</h3>
                <p>Significa <em>Application Programming Interface</em>. Imagínala como un <strong>"mesero"</strong> en un restaurante. Tú (el juego) le pides la comida (una función gráfica) al mesero (la API), y el mesero va a la cocina (la tarjeta de video) para traértela. Es el traductor que permite que dos programas diferentes hablen entre sí.</p>
              </div>

              <div>
                <h3 style={{ color: '#fff', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>¿Qué es un SDK?</h3>
                <p>Significa <em>Software Development Kit</em>. Es como una <strong>caja de herramientas completa</strong> (que incluye APIs, código de ejemplo, guías y herramientas) que una empresa le da a los programadores para que puedan crear cosas específicas. NVIDIA le da su SDK a los creadores de juegos para que puedan integrar DLSS fácilmente.</p>
              </div>

              <div>
                <h3 style={{ color: 'var(--nvidia-green)', borderBottom: '1px solid rgba(118, 185, 0, 0.3)', paddingBottom: '8px' }}>NVIDIA Streamline</h3>
                <p>Antes, integrar todas las tecnologías de IA en los juegos era un dolor de cabeza. Streamline es el puente (API) definitivo creado por NVIDIA. El Motor Gráfico simplemente inyecta aquí 3 cosas clave (Geometría, Movimiento y Color), y Streamline se encarga de enviárselos a los Tensor Cores de la tarjeta gráfica para ejecutar DLSS.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
