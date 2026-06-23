import React, { useState, useRef } from 'react';
import { Cpu, Monitor, Zap, Sun, BrainCircuit, Info, ChevronDown, CheckCircle2, CircuitBoard, Database, HardDrive, Plug, Fan, ArrowDownRight } from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, Box, Cylinder, Environment } from '@react-three/drei';

// --- DIE MAP COMPONENTS (INTERACTIVE CHIP DIAGRAMS) ---

const CPUDieMap = () => {
  const [activePart, setActivePart] = useState('none');
  const parts = {
    core: { title: 'Núcleos P-Core & E-Core', desc: 'Unidades de alto rendimiento. Son inmensamente complejos y están diseñados para ejecutar lógicas secuenciales masivas (físicas, gravedad, IA enemiga). Ellos calculan los Vectores de Movimiento que requiere DLSS.', color: '#0984e3', icon: Cpu },
    l3: { title: 'Caché L3 Compartida', desc: 'Memoria ultrarrápida soldada en el mismo silicio, compartida entre todos los núcleos. Almacena instrucciones vitales del juego para que los núcleos no tengan que esperar a la memoria RAM.', color: '#00cec9', icon: Database },
    memCtrl: { title: 'Controlador de Memoria DDR', desc: 'Gestiona la entrada y salida de datos masivos entre el chip interno del CPU y los módulos externos de Memoria RAM instalados en tu placa base.', color: '#a29bfe', icon: CircuitBoard },
    pcie: { title: 'Controlador PCIe', desc: 'Las vías de acceso directo de altísima velocidad. Es la autopista por donde el CPU envía toda la geometría 3D hacia la Tarjeta Gráfica.', color: '#fdcb6e', icon: Zap }
  };

  return (
    <div style={{ marginTop: '40px', display: 'flex', gap: '30px', alignItems: 'stretch', flexWrap: 'wrap' }}>
      {/* Die Visualizer */}
      <div style={{ flex: '1 1 400px', background: '#0a0a0f', padding: '20px', borderRadius: '16px', display: 'flex', flexDirection: 'column', border: '1px solid #333', boxShadow: 'inset 0 0 30px rgba(0,0,0,0.8)' }}>
        <h4 style={{ color: '#0984e3', margin: '0 0 20px 0', textAlign: 'center', fontSize: '1.2rem', textTransform: 'uppercase', letterSpacing: '2px' }}>CPU Die Architecture</h4>

        <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr 40px', gap: '10px', flex: 1 }}>
          {/* PCIe Left */}
          <div
            onMouseEnter={() => setActivePart('pcie')} onMouseLeave={() => setActivePart('none')}
            style={{ background: activePart === 'pcie' ? '#fdcb6e' : '#fdcb6e15', border: '1px solid #fdcb6e', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: '0.3s' }}
          >
            <span style={{ writingMode: 'vertical-rl', color: activePart === 'pcie' ? '#000' : '#fdcb6e', transform: 'rotate(180deg)', fontWeight: 'bold' }}>PCIe Gen5</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Memory Ctrl Top */}
            <div
              onMouseEnter={() => setActivePart('memCtrl')} onMouseLeave={() => setActivePart('none')}
              style={{ background: activePart === 'memCtrl' ? '#a29bfe' : '#a29bfe15', border: '1px solid #a29bfe', borderRadius: '6px', padding: '10px', textAlign: 'center', color: activePart === 'memCtrl' ? '#000' : '#a29bfe', cursor: 'pointer', transition: '0.3s', fontWeight: 'bold' }}
            >
              DDR Memory Controller
            </div>

            {/* Cores and L3 */}
            <div style={{ display: 'flex', flex: 1, gap: '10px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', flex: 1 }}>
                {[1, 2, 3, 4].map(i => (
                  <div
                    key={i} onMouseEnter={() => setActivePart('core')} onMouseLeave={() => setActivePart('none')}
                    style={{ background: activePart === 'core' ? '#0984e3' : '#0984e315', border: '1px solid #0984e3', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: activePart === 'core' ? '#fff' : '#0984e3', cursor: 'pointer', transition: '0.3s', fontWeight: 'bold' }}
                  >
                    Core {i}
                  </div>
                ))}
              </div>
              <div
                onMouseEnter={() => setActivePart('l3')} onMouseLeave={() => setActivePart('none')}
                style={{ background: activePart === 'l3' ? '#00cec9' : '#00cec915', border: '1px solid #00cec9', width: '50px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: '0.3s' }}
              >
                <span style={{ writingMode: 'vertical-rl', color: activePart === 'l3' ? '#000' : '#00cec9', fontWeight: 'bold' }}>L3 Cache</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', flex: 1 }}>
                {[5, 6, 7, 8].map(i => (
                  <div
                    key={i} onMouseEnter={() => setActivePart('core')} onMouseLeave={() => setActivePart('none')}
                    style={{ background: activePart === 'core' ? '#0984e3' : '#0984e315', border: '1px solid #0984e3', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: activePart === 'core' ? '#fff' : '#0984e3', cursor: 'pointer', transition: '0.3s', fontWeight: 'bold' }}
                  >
                    Core {i}
                  </div>
                ))}
              </div>
            </div>

            {/* Memory Ctrl Bottom */}
            <div
              onMouseEnter={() => setActivePart('memCtrl')} onMouseLeave={() => setActivePart('none')}
              style={{ background: activePart === 'memCtrl' ? '#a29bfe' : '#a29bfe15', border: '1px solid #a29bfe', borderRadius: '6px', padding: '10px', textAlign: 'center', color: activePart === 'memCtrl' ? '#000' : '#a29bfe', cursor: 'pointer', transition: '0.3s', fontWeight: 'bold' }}
            >
              DDR Memory Controller
            </div>
          </div>

          {/* I/O Right */}
          <div
            onMouseEnter={() => setActivePart('pcie')} onMouseLeave={() => setActivePart('none')}
            style={{ background: activePart === 'pcie' ? '#fdcb6e' : '#fdcb6e15', border: '1px solid #fdcb6e', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: '0.3s' }}
          >
            <span style={{ writingMode: 'vertical-rl', color: activePart === 'pcie' ? '#000' : '#fdcb6e', fontWeight: 'bold' }}>I/O Die</span>
          </div>
        </div>
      </div>

      {/* Info Panel */}
      <div style={{ flex: '1 1 300px', background: 'rgba(0,0,0,0.4)', borderRadius: '16px', padding: '30px', border: '1px solid var(--panel-border)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {activePart === 'none' ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            <Info size={40} style={{ marginBottom: '15px' }} />
            <p style={{ fontSize: '1.2rem', margin: 0 }}>Pasa el cursor sobre el mapa del procesador (Die Map) para desglosar sus componentes físicos.</p>
          </div>
        ) : (
          <div style={{ animation: 'fadeIn 0.2s ease-out' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
              {React.createElement(parts[activePart].icon, { size: 36, color: parts[activePart].color })}
              <h4 style={{ color: parts[activePart].color, fontSize: '1.6rem', margin: 0 }}>{parts[activePart].title}</h4>
            </div>
            <p style={{ color: '#d1d8e0', fontSize: '1.1rem', lineHeight: 1.7, margin: 0 }}>{parts[activePart].desc}</p>
          </div>
        )}
      </div>
    </div>
  )
}

const GPUDieMap = () => {
  const [activePart, setActivePart] = useState('none');
  const parts = {
    cuda: { title: 'Núcleos CUDA (Rasterización)', desc: 'Fuerza bruta matemática paralela. Ejecutan miles de operaciones simultáneas para calcular el color básico, las luces simples y aplicar los materiales en los millones de píxeles de la pantalla.', color: '#00b4d8', icon: Zap },
    tensor: { title: 'Tensor Cores (IA)', desc: 'Hardware masivo de Inteligencia Artificial. Multiplican matrices neuronales en milisegundos. Son el corazón de DLSS 4.5: toman la imagen en baja resolución y generan mágicamente los píxeles e incluso fotogramas faltantes.', color: '#76b900', icon: BrainCircuit },
    rt: { title: 'RT Cores (Ray Tracing)', desc: 'Hardware físicamente dedicado a disparar y rebotar rayos de luz contra los polígonos. Aceleran masivamente el cálculo de iluminación global, oclusión ambiental y reflejos fotorrealistas.', color: '#fdcb6e', icon: Sun },
    l2: { title: 'Caché L2 Masiva', desc: 'Las arquitecturas modernas (como Ada o Blackwell) incluyen una cantidad absurda de memoria caché L2 en el centro del chip. Guarda datos críticos extremadamente cerca de los núcleos para no saturar el controlador externo.', color: '#fd79a8', icon: Database },
    vramCtrl: { title: 'Interfaz HBM3E / GDDR6X', desc: 'Los controladores que bordean el chip comunicándose con la VRAM externa. Permiten transferir gigabytes de texturas hiperrealistas hacia el chip en fracciones de segundo con un ancho de banda descomunal.', color: '#a29bfe', icon: CircuitBoard }
  };

  return (
    <div style={{ display: 'flex', gap: '30px', alignItems: 'stretch', flexWrap: 'wrap' }}>
      {/* Die Visualizer */}
      <div style={{ flex: '1.5 1 500px', background: '#0a0a0f', padding: '25px', borderRadius: '16px', display: 'flex', flexDirection: 'column', border: '1px solid #333', boxShadow: 'inset 0 0 40px rgba(0,0,0,0.9)' }}>
        <h4 style={{ color: '#76b900', margin: '0 0 5px 0', textAlign: 'center', fontSize: '1.4rem', textTransform: 'uppercase', letterSpacing: '2px' }}>NVIDIA Architecture Die Map</h4>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px', marginTop: 0 }}>Distribución de los Streaming Multiprocessors (SM)</p>

        <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr 40px', gap: '15px', flex: 1 }}>

          {/* VRAM Ctrl Left */}
          <div
            onMouseEnter={() => setActivePart('vramCtrl')} onMouseLeave={() => setActivePart('none')}
            style={{ background: activePart === 'vramCtrl' ? '#a29bfe' : '#a29bfe15', border: '1px solid #a29bfe', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: '0.3s' }}
          >
            <span style={{ writingMode: 'vertical-rl', color: activePart === 'vramCtrl' ? '#000' : '#a29bfe', transform: 'rotate(180deg)', fontWeight: 'bold', fontSize: '0.9rem' }}>VRAM Interface</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {/* L2 Cache Top */}
            <div
              onMouseEnter={() => setActivePart('l2')} onMouseLeave={() => setActivePart('none')}
              style={{ background: activePart === 'l2' ? '#fd79a8' : '#fd79a815', border: '1px solid #fd79a8', borderRadius: '8px', padding: '10px', textAlign: 'center', color: activePart === 'l2' ? '#000' : '#fd79a8', cursor: 'pointer', transition: '0.3s', fontWeight: 'bold' }}
            >
              Massive L2 Cache
            </div>

            {/* GPCs Zoomed In */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '15px', flex: 1 }}>
              {/* 2 Massive GPC Blocks for better visibility */}
              {[1, 2].map(gpc => (
                <div key={gpc} style={{ background: '#111', border: '1px solid #333', borderRadius: '8px', padding: '12px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {/* 2 Massive SMs inside each GPC */}
                  {[1, 2].map(sm => (
                    <div key={sm} style={{ background: '#000', borderRadius: '6px', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid #222' }}>
                      {/* CUDA Cores Row */}
                      <div style={{ display: 'flex', flex: 1, minHeight: '40px' }}>
                        <div
                          onMouseEnter={() => setActivePart('cuda')} onMouseLeave={() => setActivePart('none')}
                          style={{ flex: 1, background: activePart === 'cuda' ? '#00b4d8' : '#00b4d820', borderRight: '1px solid #00b4d850', borderBottom: '1px solid #00b4d850', cursor: 'pointer', transition: '0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          <span style={{ color: activePart === 'cuda' ? '#fff' : '#00b4d8', fontSize: '0.85rem', fontWeight: 'bold', letterSpacing: '1px' }}>CUDA</span>
                        </div>
                        <div
                          onMouseEnter={() => setActivePart('cuda')} onMouseLeave={() => setActivePart('none')}
                          style={{ flex: 1, background: activePart === 'cuda' ? '#00b4d8' : '#00b4d820', borderBottom: '1px solid #00b4d850', cursor: 'pointer', transition: '0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          <span style={{ color: activePart === 'cuda' ? '#fff' : '#00b4d8', fontSize: '0.85rem', fontWeight: 'bold', letterSpacing: '1px' }}>CUDA</span>
                        </div>
                      </div>
                      {/* Tensor and RT Row */}
                      <div style={{ display: 'flex', minHeight: '35px' }}>
                        <div
                          onMouseEnter={() => setActivePart('tensor')} onMouseLeave={() => setActivePart('none')}
                          style={{ flex: 2, background: activePart === 'tensor' ? '#76b900' : '#76b90030', borderRight: '1px solid #76b90050', cursor: 'pointer', transition: '0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          <span style={{ color: activePart === 'tensor' ? '#fff' : '#76b900', fontSize: '0.8rem', fontWeight: 'bold', letterSpacing: '1px' }}>TENSOR AI</span>
                        </div>
                        <div
                          onMouseEnter={() => setActivePart('rt')} onMouseLeave={() => setActivePart('none')}
                          style={{ flex: 1, background: activePart === 'rt' ? '#fdcb6e' : '#fdcb6e20', cursor: 'pointer', transition: '0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                          <span style={{ color: activePart === 'rt' ? '#fff' : '#fdcb6e', fontSize: '0.8rem', fontWeight: 'bold', letterSpacing: '1px' }}>RT</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* L2 Cache Bottom */}
            <div
              onMouseEnter={() => setActivePart('l2')} onMouseLeave={() => setActivePart('none')}
              style={{ background: activePart === 'l2' ? '#fd79a8' : '#fd79a815', border: '1px solid #fd79a8', borderRadius: '8px', padding: '10px', textAlign: 'center', color: activePart === 'l2' ? '#000' : '#fd79a8', cursor: 'pointer', transition: '0.3s', fontWeight: 'bold' }}
            >
              Massive L2 Cache
            </div>
          </div>

          {/* VRAM Ctrl Right */}
          <div
            onMouseEnter={() => setActivePart('vramCtrl')} onMouseLeave={() => setActivePart('none')}
            style={{ background: activePart === 'vramCtrl' ? '#a29bfe' : '#a29bfe15', border: '1px solid #a29bfe', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: '0.3s' }}
          >
            <span style={{ writingMode: 'vertical-rl', color: activePart === 'vramCtrl' ? '#000' : '#a29bfe', fontWeight: 'bold', fontSize: '0.9rem' }}>VRAM Interface</span>
          </div>

        </div>
      </div>

      {/* Info Panel */}
      <div style={{ flex: '1 1 300px', background: 'rgba(0,0,0,0.4)', borderRadius: '16px', padding: '30px', border: '1px solid var(--panel-border)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {activePart === 'none' ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            <Info size={40} style={{ marginBottom: '15px' }} />
            <p style={{ fontSize: '1.2rem', margin: 0 }}>Interactúa con los inmensos arreglos de clústeres del chip. Descubre dónde habita la Inteligencia Artificial (Tensor Cores).</p>

            <div style={{ marginTop: '30px', display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
              <div style={{ fontSize: '0.8rem', padding: '5px 10px', border: '1px solid #00b4d8', color: '#00b4d8', borderRadius: '4px' }}>■ CUDA</div>
              <div style={{ fontSize: '0.8rem', padding: '5px 10px', border: '1px solid #76b900', color: '#76b900', borderRadius: '4px' }}>■ Tensor AI</div>
              <div style={{ fontSize: '0.8rem', padding: '5px 10px', border: '1px solid #fdcb6e', color: '#fdcb6e', borderRadius: '4px' }}>■ Ray Tracing</div>
            </div>
          </div>
        ) : (
          <div style={{ animation: 'fadeIn 0.2s ease-out' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
              {React.createElement(parts[activePart].icon, { size: 36, color: parts[activePart].color })}
              <h4 style={{ color: parts[activePart].color, fontSize: '1.6rem', margin: 0 }}>{parts[activePart].title}</h4>
            </div>
            <p style={{ color: '#d1d8e0', fontSize: '1.1rem', lineHeight: 1.7, margin: 0 }}>{parts[activePart].desc}</p>
          </div>
        )}
      </div>
    </div>
  )
}

// --- 3D COMPONENTS ---

const GPUComponent = ({ active, hovered, onClick, onPointerOver, onPointerOut }) => {
  const color = '#76b900'; // NVIDIA Green
  const isHighlighted = active || hovered;
  const matRef = useRef();

  useFrame(({ clock }) => {
    if (matRef.current) {
      if (hovered) matRef.current.emissiveIntensity = 0.5 + Math.sin(clock.elapsedTime * 10) * 0.5;
      else matRef.current.emissiveIntensity = active ? 0.8 : 0;
    }
  });

  return (
    <group position={[0, 0.7, 1.5]} onClick={onClick} onPointerOver={onPointerOver} onPointerOut={onPointerOut}>
      <Box args={[4.6, 0.1, 1.3]} position={[0, 0.4, 0]}>
        <meshStandardMaterial color={isHighlighted ? color : '#222'} metalness={0.8} roughness={0.2} ref={matRef} emissive={isHighlighted ? color : '#000'} />
      </Box>
      <Box args={[4.5, 0.6, 1.2]} position={[0, 0.05, 0]}>
        <meshStandardMaterial color="#2d3436" metalness={0.9} roughness={0.4} />
      </Box>
      {[...Array(22)].map((_, i) => (
        <Box key={i} args={[0.05, 0.65, 1.25]} position={[-2.1 + i * 0.2, 0.05, 0]}>
          <meshStandardMaterial color="#555" metalness={1} roughness={0.3} />
        </Box>
      ))}
      <Box args={[4.5, 0.05, 1.1]} position={[0, -0.25, 0]}>
        <meshStandardMaterial color="#111" />
      </Box>
      {[-1.3, 0, 1.3].map((x, i) => (
        <FanBlade key={i} position={[x, -0.3, 0]} isHighlighted={isHighlighted} color={color} />
      ))}
    </group>
  )
}

const FanBlade = ({ position, isHighlighted, color }) => {
  const ref = useRef();
  useFrame(() => {
    if (ref.current) ref.current.rotation.y += 0.3;
  });
  return (
    <group position={position} rotation={[Math.PI / 2, 0, 0]}>
      <Cylinder args={[0.5, 0.5, 0.1, 32]}>
        <meshStandardMaterial color="#111" metalness={0.8} />
      </Cylinder>
      <group ref={ref}>
        <Box args={[0.9, 0.05, 0.15]}>
          <meshStandardMaterial color={isHighlighted ? color : '#333'} emissive={isHighlighted ? color : '#000'} emissiveIntensity={0.5} />
        </Box>
        <Box args={[0.15, 0.05, 0.9]}>
          <meshStandardMaterial color={isHighlighted ? color : '#333'} emissive={isHighlighted ? color : '#000'} emissiveIntensity={0.5} />
        </Box>
      </group>
    </group>
  )
}

const RAMComponent = ({ active, hovered, onClick, onPointerOver, onPointerOut }) => {
  const isHighlighted = active || hovered;
  const color = '#fd79a8';
  const matRef = useRef();

  useFrame(({ clock }) => {
    if (matRef.current) {
      if (hovered) matRef.current.emissiveIntensity = 0.5 + Math.sin(clock.elapsedTime * 12) * 0.5;
      else matRef.current.emissiveIntensity = active ? 0.8 : 0;
    }
  });

  return (
    <group position={[1.2, 0.1, -1]} onClick={onClick} onPointerOver={onPointerOver} onPointerOut={onPointerOut}>
      <Box args={[1.5, 0.1, 2.2]} position={[0.2, 0, 0]}>
        <meshStandardMaterial color="#111" />
      </Box>
      {[-0.2, 0.2, 0.6].map((offset, i) => (
        <group key={i} position={[offset, 0.4, 0]}>
          <Box args={[0.1, 0.8, 1.8]}>
            <meshStandardMaterial color={isHighlighted ? color : '#2d3436'} metalness={0.5} ref={i === 0 ? matRef : null} emissive={isHighlighted ? color : '#000'} />
          </Box>
          <Box args={[0.12, 0.1, 1.82]} position={[0, 0.4, 0]}>
            <meshStandardMaterial color={isHighlighted ? color : '#555'} emissive={isHighlighted ? color : '#000'} emissiveIntensity={isHighlighted ? 1 : 0} />
          </Box>
        </group>
      ))}
    </group>
  );
}

const MotherboardComponent = ({ active, hovered, onClick, onPointerOver, onPointerOut }) => {
  const isHighlighted = active || hovered;
  const color = '#a29bfe';
  const matRef = useRef();

  useFrame(({ clock }) => {
    if (matRef.current) {
      if (hovered) matRef.current.emissiveIntensity = 0.5 + Math.sin(clock.elapsedTime * 8) * 0.5;
      else matRef.current.emissiveIntensity = active ? 0.6 : 0;
    }
  });

  return (
    <group onClick={onClick} onPointerOver={onPointerOver} onPointerOut={onPointerOut}>
      <Box args={[6.5, 0.1, 6]}>
        <meshStandardMaterial color={isHighlighted ? color : '#1e272e'} metalness={0.8} roughness={0.3} ref={matRef} emissive={isHighlighted ? color : '#000'} />
      </Box>
      <Box args={[2, 0.12, 2]} position={[-1, 0, -1]}>
        <meshStandardMaterial color="#2f3640" />
      </Box>
      {[...Array(6)].map((_, i) => (
        <Cylinder key={`cap-${i}`} args={[0.1, 0.1, 0.2, 16]} position={[-2.3, 0.1, -1.5 + i * 0.3]}>
          <meshStandardMaterial color="#7f8fa6" metalness={0.8} />
        </Cylinder>
      ))}
      {[...Array(6)].map((_, i) => (
        <Box key={`vrm-${i}`} args={[0.2, 0.2, 0.2]} position={[-1 + i * 0.3, 0.15, -2.3]}>
          <meshStandardMaterial color="#111" />
        </Box>
      ))}
      <Box args={[1.2, 0.2, 1.2]} position={[2, 0.1, 1.5]}>
        <meshStandardMaterial color="#2f3640" metalness={0.8} />
      </Box>
      <Box args={[4, 0.2, 0.2]} position={[0, 0.1, 1.5]}>
        <meshStandardMaterial color="#353b48" />
      </Box>
      <Box args={[4, 0.2, 0.2]} position={[0, 0.1, 2.2]}>
        <meshStandardMaterial color="#353b48" />
      </Box>
    </group>
  );
}

const CPUComponent = ({ active, hovered, onClick, onPointerOver, onPointerOut }) => {
  const isHighlighted = active || hovered;
  const color = '#0984e3';
  const matRef = useRef();

  useFrame(({ clock }) => {
    if (matRef.current) {
      if (hovered) matRef.current.emissiveIntensity = 0.5 + Math.sin(clock.elapsedTime * 15) * 0.5;
      else matRef.current.emissiveIntensity = active ? 0.8 : 0;
    }
  });

  return (
    <group position={[-1, 0.2, -1]} onClick={onClick} onPointerOver={onPointerOver} onPointerOut={onPointerOut}>
      <Box args={[1.2, 0.05, 1.2]}>
        <meshStandardMaterial color={isHighlighted ? color : '#dcdde1'} metalness={0.9} roughness={0.1} ref={matRef} emissive={isHighlighted ? color : '#000'} />
      </Box>
      <Box args={[1.0, 0.1, 1.0]} position={[0, 0.05, 0]}>
        <meshStandardMaterial color={isHighlighted ? color : '#f5f6fa'} metalness={1} roughness={0.2} />
      </Box>
    </group>
  );
}

const CoolingComponent = ({ active, hovered, onClick, onPointerOver, onPointerOut }) => {
  const isHighlighted = active || hovered;
  const color = '#81ecec';
  const matRef = useRef();
  const fanRef = useRef();

  useFrame(({ clock }) => {
    if (fanRef.current) fanRef.current.rotation.y -= 0.4;
    if (matRef.current) {
      if (hovered) matRef.current.emissiveIntensity = 0.5 + Math.sin(clock.elapsedTime * 10) * 0.5;
      else matRef.current.emissiveIntensity = active ? 0.8 : 0;
    }
  });

  return (
    <group position={[-1, 0.6, -1]} onClick={onClick} onPointerOver={onPointerOver} onPointerOut={onPointerOut}>
      <Box args={[1.4, 0.6, 1.4]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#2d3436" metalness={0.6} roughness={0.4} />
      </Box>
      <Cylinder args={[0.7, 0.7, 0.65, 32]}>
        <meshStandardMaterial color={isHighlighted ? color : '#111'} ref={matRef} emissive={isHighlighted ? color : '#000'} transparent opacity={0.9} />
      </Cylinder>
      <group ref={fanRef} position={[0, 0.35, 0]}>
        <Cylinder args={[0.2, 0.2, 0.1, 16]}>
          <meshStandardMaterial color="#111" />
        </Cylinder>
        <Box args={[1.3, 0.05, 0.15]}><meshStandardMaterial color="#555" /></Box>
        <Box args={[0.15, 0.05, 1.3]}><meshStandardMaterial color="#555" /></Box>
      </group>
    </group>
  );
}

const StorageComponent = ({ active, hovered, onClick, onPointerOver, onPointerOut }) => {
  const isHighlighted = active || hovered;
  const color = '#00cec9';
  const matRef = useRef();

  useFrame(({ clock }) => {
    if (matRef.current) {
      if (hovered) matRef.current.emissiveIntensity = 0.5 + Math.sin(clock.elapsedTime * 10) * 0.5;
      else matRef.current.emissiveIntensity = active ? 0.8 : 0;
    }
  });

  return (
    <group position={[-1.5, 0.15, 0.8]} onClick={onClick} onPointerOver={onPointerOver} onPointerOut={onPointerOut}>
      <Box args={[0.6, 0.05, 1.6]}>
        <meshStandardMaterial color={isHighlighted ? color : '#111'} ref={matRef} emissive={isHighlighted ? color : '#000'} />
      </Box>
      <Box args={[0.4, 0.08, 0.4]} position={[0, 0.05, -0.4]}>
        <meshStandardMaterial color="#2f3640" />
      </Box>
      <Box args={[0.4, 0.08, 0.4]} position={[0, 0.05, 0.1]}>
        <meshStandardMaterial color="#2f3640" />
      </Box>
      <Box args={[0.4, 0.08, 0.3]} position={[0, 0.05, 0.6]} metalness={0.8}>
        <meshStandardMaterial color="#7f8fa6" />
      </Box>
    </group>
  );
}

const PSUComponent = ({ active, hovered, onClick, onPointerOver, onPointerOut }) => {
  const isHighlighted = active || hovered;
  const color = '#ffeaa7';
  const matRef = useRef();
  const fanRef = useRef();

  useFrame(({ clock }) => {
    if (fanRef.current) fanRef.current.rotation.y += 0.15;
    if (matRef.current) {
      if (hovered) matRef.current.emissiveIntensity = 0.5 + Math.sin(clock.elapsedTime * 10) * 0.5;
      else matRef.current.emissiveIntensity = active ? 0.8 : 0;
    }
  });

  return (
    <group position={[-2.5, 0.8, 2.2]} onClick={onClick} onPointerOver={onPointerOver} onPointerOut={onPointerOut}>
      <Box args={[1.8, 1.5, 1.8]}>
        <meshStandardMaterial color={isHighlighted ? color : '#111'} ref={matRef} emissive={isHighlighted ? color : '#000'} metalness={0.8} />
      </Box>
      <Cylinder args={[0.7, 0.7, 1.51, 32]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#2d3436" wireframe />
      </Cylinder>
      <group rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.7]} ref={fanRef}>
        <Cylinder args={[0.15, 0.15, 0.1, 16]}><meshStandardMaterial color="#111" /></Cylinder>
        <Box args={[1.2, 0.05, 0.15]}><meshStandardMaterial color="#555" /></Box>
        <Box args={[0.15, 0.05, 1.2]}><meshStandardMaterial color="#555" /></Box>
      </group>
      <Cylinder args={[0.15, 0.15, 1.0, 16]} rotation={[0, 0, Math.PI / 2]} position={[1.4, -0.6, 0]}>
        <meshStandardMaterial color="#222" />
      </Cylinder>
      <Cylinder args={[0.1, 0.1, 1.5, 16]} rotation={[0, 0, Math.PI / 3]} position={[1.4, -0.6, -1]}>
        <meshStandardMaterial color="#222" />
      </Cylinder>
    </group>
  );
}

// --- MAIN MODULE ---

export default function CpuGpuModule() {
  const [activePC, setActivePC] = useState('none');
  const [hoveredPC, setHoveredPC] = useState('none');

  const pcComponents = {
    motherboard: { title: 'Placa Base (Motherboard)', color: '#a29bfe', desc: 'La autopista principal (Bus PCIe). Conecta el CPU, la RAM y la GPU, permitiendo que la información de los vértices y texturas fluya entre ellos a velocidades de gigabytes por segundo.' },
    cpu: { title: 'CPU (Procesador)', color: '#0984e3', desc: 'El Director de Orquesta. Calcula lógicas y físicas, y prepara los Vectores de Movimiento.' },
    gpu: { title: 'GPU (Tarjeta Gráfica)', color: '#76b900', desc: 'El Músculo Paralelo. Renderiza los gráficos y ejecuta los Tensor Cores de IA para DLSS.' },
    ram: { title: 'Memoria RAM', color: '#fd79a8', desc: 'El escritorio de trabajo del CPU. Almacena temporalmente los datos dinámicos del juego (físicas, código, posiciones) para que el CPU pueda leerlos sin latencia.' },
    storage: { title: 'Almacenamiento (SSD NVMe)', color: '#00cec9', desc: 'El archivo permanente. Guarda todo el juego. Los SSDs modernos envían los modelos 3D masivos y las texturas directamente a la VRAM a velocidades extremas.' },
    psu: { title: 'Fuente de Poder (PSU)', color: '#ffeaa7', desc: 'El corazón eléctrico. Una tarjeta gráfica moderna que ejecuta Path Tracing e IA requiere un flujo eléctrico impecable, consumiendo hasta 450W por sí sola.' },
    cooling: { title: 'Refrigeración (Cooling)', color: '#81ecec', desc: 'Control termodinámico. Al ejecutar millones de cálculos de IA y Ray Tracing, los chips se calientan. Si se sobrecalientan, frenan su velocidad para no quemarse (Thermal Throttling).' }
  };

  const handlePointerOver = (id) => {
    setHoveredPC(id);
    document.body.style.cursor = 'pointer';
  };
  const handlePointerOut = () => {
    setHoveredPC('none');
    document.body.style.cursor = 'auto';
  };
  const handleClick = (e, id) => {
    e.stopPropagation();
    setActivePC(id);
  };

  return (
    <div style={{ width: '100%', height: '100%', padding: '40px 60px', overflowY: 'auto', position: 'relative' }}>

      {/* HEADER SECTION */}
      <div style={{ textAlign: 'center', marginBottom: '50px' }}>
        <h2 style={{ fontSize: '3rem', color: '#fff', margin: 0, textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>Arquitectura del Hardware</h2>
        <h3 style={{ color: 'var(--nvidia-green)', fontSize: '1.5rem', margin: '10px 0 20px 0' }}>El Ecosistema detrás de DLSS 4.5</h3>
        <p style={{ color: '#d1d8e0', fontSize: '1.2rem', maxWidth: '800px', margin: '0 auto', lineHeight: 1.6 }}>
          Para entender la magia de la Inteligencia Artificial en los gráficos fotorrealistas, primero debemos comprender a fondo cómo se divide el trabajo físico en el silicio de tu computadora.
        </p>
        <div style={{ marginTop: '30px', animation: 'bounce 2s infinite', display: 'flex', justifyContent: 'center' }}>
          <ChevronDown size={32} color="var(--text-muted)" />
        </div>
      </div>

      {/* 3D PC COMPONENTS DIAGRAM SECTION */}
      <div className="glassmorphism" style={{ padding: '40px', borderRadius: '20px', borderLeft: '6px solid #a29bfe', marginBottom: '50px' }}>
        <h3 style={{ fontSize: '2.2rem', color: '#fff', margin: '0 0 10px 0', textAlign: 'center' }}>El Ecosistema Completo de la PC Moderna</h3>
        <p style={{ color: '#d1d8e0', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: '20px', textAlign: 'center' }}>
          Explora la PC: Gira la cámara y pasa el cursor por los componentes para verlos latir. Haz clic en ellos para ver su detalle técnico.
        </p>

        {/* COMPONENT NAVIGATION BUTTONS */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', marginBottom: '20px' }}>
          {Object.entries(pcComponents).map(([id, comp]) => (
            <button
              key={id}
              onClick={(e) => { e.stopPropagation(); setActivePC(activePC === id ? 'none' : id); }}
              onMouseEnter={() => setHoveredPC(id)}
              onMouseLeave={() => setHoveredPC('none')}
              style={{
                background: activePC === id ? `${comp.color}30` : hoveredPC === id ? `${comp.color}15` : 'rgba(255,255,255,0.05)',
                color: activePC === id || hoveredPC === id ? '#fff' : comp.color,
                border: `1px solid ${activePC === id || hoveredPC === id ? comp.color : 'rgba(255,255,255,0.1)'}`,
                padding: '8px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                transition: 'all 0.2s ease',
                boxShadow: activePC === id ? `0 0 15px ${comp.color}60` : hoveredPC === id ? `0 0 10px ${comp.color}40` : 'none',
                outline: 'none'
              }}
            >
              {comp.title}
            </button>
          ))}
        </div>

        <div style={{ height: '550px', width: '100%', borderRadius: '16px', overflow: 'hidden', background: '#050508', border: '1px solid var(--panel-border)', position: 'relative', boxShadow: 'inset 0 0 50px rgba(0,0,0,0.8)' }}>
          <Canvas camera={{ position: [0, 8, 8], fov: 45 }}>
            <color attach="background" args={['#050508']} />
            <ambientLight intensity={1.5} />
            <directionalLight position={[10, 15, 10]} intensity={2.5} castShadow />
            <Environment preset="city" />
            <OrbitControls enableZoom={false} autoRotate={activePC === 'none' && hoveredPC === 'none'} autoRotateSpeed={0.8} maxPolarAngle={Math.PI / 2.1} />

            <group position={[0, -0.5, 0]}>
              <MotherboardComponent
                active={activePC === 'motherboard'} hovered={hoveredPC === 'motherboard'}
                onClick={(e) => handleClick(e, 'motherboard')} onPointerOver={(e) => { e.stopPropagation(); handlePointerOver('motherboard'); }} onPointerOut={handlePointerOut}
              />
              <GPUComponent
                active={activePC === 'gpu'} hovered={hoveredPC === 'gpu'}
                onClick={(e) => handleClick(e, 'gpu')} onPointerOver={(e) => { e.stopPropagation(); handlePointerOver('gpu'); }} onPointerOut={handlePointerOut}
              />
              <CPUComponent
                active={activePC === 'cpu'} hovered={hoveredPC === 'cpu'}
                onClick={(e) => handleClick(e, 'cpu')} onPointerOver={(e) => { e.stopPropagation(); handlePointerOver('cpu'); }} onPointerOut={handlePointerOut}
              />
              <RAMComponent
                active={activePC === 'ram'} hovered={hoveredPC === 'ram'}
                onClick={(e) => handleClick(e, 'ram')} onPointerOver={(e) => { e.stopPropagation(); handlePointerOver('ram'); }} onPointerOut={handlePointerOut}
              />
              <StorageComponent
                active={activePC === 'storage'} hovered={hoveredPC === 'storage'}
                onClick={(e) => handleClick(e, 'storage')} onPointerOver={(e) => { e.stopPropagation(); handlePointerOver('storage'); }} onPointerOut={handlePointerOut}
              />
              <PSUComponent
                active={activePC === 'psu'} hovered={hoveredPC === 'psu'}
                onClick={(e) => handleClick(e, 'psu')} onPointerOver={(e) => { e.stopPropagation(); handlePointerOver('psu'); }} onPointerOut={handlePointerOut}
              />
              <CoolingComponent
                active={activePC === 'cooling'} hovered={hoveredPC === 'cooling'}
                onClick={(e) => handleClick(e, 'cooling')} onPointerOver={(e) => { e.stopPropagation(); handlePointerOver('cooling'); }} onPointerOut={handlePointerOut}
              />
            </group>

            {/* Floating UI popup */}
            {activePC !== 'none' && (
              <Html position={[0, 3, 0]} center zIndexRange={[100, 0]}>
                <div style={{
                  background: 'rgba(10, 10, 15, 0.85)',
                  padding: '20px',
                  borderRadius: '12px',
                  color: 'white',
                  width: '320px',
                  border: `2px solid ${pcComponents[activePC].color}`,
                  backdropFilter: 'blur(10px)',
                  boxShadow: `0 10px 30px rgba(0,0,0,0.5), 0 0 20px ${pcComponents[activePC].color}40`,
                  animation: 'fadeIn 0.2s ease-out',
                  pointerEvents: 'auto'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <h4 style={{ margin: 0, color: pcComponents[activePC].color, fontSize: '1.2rem' }}>{pcComponents[activePC].title}</h4>
                    <button
                      onClick={(e) => { e.stopPropagation(); setActivePC('none'); }}
                      style={{ background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: '1.2rem', padding: 0, lineHeight: 1 }}
                    >
                      ×
                    </button>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.5, color: '#d1d8e0' }}>{pcComponents[activePC].desc}</p>
                </div>
              </Html>
            )}
          </Canvas>
        </div>
      </div>

      {/* CPU SECTION */}
      <div className="glassmorphism" style={{ padding: '40px', borderRadius: '20px', borderLeft: '6px solid #0984e3', marginBottom: '50px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '30px' }}>
          <div style={{ background: 'rgba(9, 132, 227, 0.1)', padding: '20px', borderRadius: '50%' }}>
            <Cpu size={80} color="#0984e3" style={{ filter: 'drop-shadow(0 0 15px rgba(9, 132, 227, 0.4))' }} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '2.2rem', color: '#fff', margin: '0 0 10px 0' }}>CPU (Unidad Central de Procesamiento)</h3>
            <p style={{ color: '#0984e3', fontSize: '1.2rem', margin: '0 0 20px 0', fontWeight: 'bold' }}>El Director de Orquesta Secuencial</p>

            <p style={{ color: '#d1d8e0', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: '20px' }}>
              El procesador principal de tu PC no está diseñado para dibujar gráficos, sino para pensar lógicamente. Tiene muy <strong>pocos núcleos</strong>, pero cada núcleo es un genio absoluto capaz de ejecutar instrucciones gigantescas a frecuencias muy altas (hasta 6 GHz). Su limitación estructural es exactamente la razón por la que DLSS 4.5 inventó el "Frame Generation".
            </p>

            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '12px' }}>
              <h4 style={{ color: '#fff', marginBottom: '15px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={18} color="#0984e3" /> Cuello de Botella y Vectores de Movimiento:
              </h4>
              <ul style={{ color: '#a0aabf', fontSize: '1.05rem', lineHeight: 1.6, paddingLeft: '20px', margin: 0 }}>
                <li style={{ marginBottom: '8px' }}>Calcula la física del mundo, la gravedad, las colisiones y la Inteligencia Artificial de los NPCs.</li>
                <li style={{ marginBottom: '8px' }}>Prepara e inyecta la geometría y los invaluables <strong>Vectores de Movimiento</strong> para decirle a la gráfica hacia dónde se mueven los objetos en el siguiente cuadro.</li>
                <li>Si el juego es muy denso (como multitudes en Cyberpunk 2077), el CPU se satura y no le da órdenes a tiempo a la GPU. DLSS soluciona esto generando fotogramas enteros de IA que "saltan" al CPU por completo.</li>
              </ul>
            </div>

            {/* INTERACTIVE CPU DIE MAP */}
            <CPUDieMap />
          </div>
        </div>
      </div>

      {/* GPU SECTION */}
      <div className="glassmorphism" style={{ padding: '40px', borderRadius: '20px', borderLeft: '6px solid #76b900', marginBottom: '50px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '30px', marginBottom: '40px' }}>
          <div style={{ background: 'rgba(118, 185, 0, 0.1)', padding: '20px', borderRadius: '50%' }}>
            <Monitor size={80} color="#76b900" style={{ filter: 'drop-shadow(0 0 15px rgba(118,185,0,0.5))' }} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '2.2rem', color: '#fff', margin: '0 0 10px 0' }}>GPU (Unidad de Procesamiento Gráfico)</h3>
            <p style={{ color: '#76b900', fontSize: '1.2rem', margin: '0 0 20px 0', fontWeight: 'bold' }}>El Ejército Masivo de Procesamiento Paralelo</p>

            <p style={{ color: '#d1d8e0', fontSize: '1.1rem', lineHeight: 1.7 }}>
              A diferencia de la brillantez secuencial del CPU, la GPU no es un genio solitario, sino un ejército implacable de miles de trabajadores manuales. Tarjetas gráficas modernas de gama alta contienen <strong>hasta más de 16,000 núcleos</strong>. Son núcleos matemáticamente simples, pero están interconectados de tal forma que pueden aplicar la misma orden a millones de datos al mismo tiempo. Es la arquitectura nativamente perfecta para calcular los más de 8 millones de píxeles que conforman un monitor 4K 144 veces por segundo.
            </p>

            {/* VRAM SECTION */}
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '12px', marginTop: '20px', borderLeft: '4px solid #fd79a8' }}>
              <h4 style={{ color: '#fd79a8', marginBottom: '10px', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Database size={20} /> La Necesidad Crítica de la VRAM
              </h4>
              <ul style={{ color: '#a0aabf', fontSize: '1.05rem', lineHeight: 1.6, paddingLeft: '20px', margin: 0 }}>
                <li style={{ marginBottom: '8px' }}><strong>Ancho de Banda Masivo:</strong> La RAM de tu PC prioriza <em>baja latencia</em>, mientras que la VRAM prioriza <em>ancho de banda extremo</em> (transferir hasta 1 Terabyte por segundo).</li>
                <li><strong>El Peso de la IA:</strong> El gigantesco modelo neuronal de Inteligencia Artificial de DLSS 4.5 se carga y vive permanentemente en la VRAM. Esto asegura que los <em>Tensor Cores</em> tengan acceso instantáneo a él.</li>
              </ul>
            </div>

            {/* INTERACTIVE GPU DIE MAP */}
            <div style={{ marginTop: '50px' }}>
              <GPUDieMap />
            </div>

          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
        
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: rgba(0,0,0,0.2); 
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.15); 
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: var(--nvidia-green); 
          box-shadow: 0 0 10px rgba(118,185,0,0.5);
        }
      `}</style>
    </div>
  );
}
