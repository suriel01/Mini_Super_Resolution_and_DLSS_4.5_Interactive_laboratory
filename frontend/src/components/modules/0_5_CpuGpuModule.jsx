import React, { useState, useRef, useMemo, Component, Suspense, useEffect } from 'react';
import { Cpu, Monitor, Zap, Sun, BrainCircuit, Info, ChevronDown, CheckCircle2, CircuitBoard, Database, HardDrive, Plug, Fan, ArrowDownRight } from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, Box, Cylinder, Environment, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

// --- BLENDER 3D MODEL CONFIGURATION & LOADER ---
const MODEL_PATHS = {
  motherboard: '/models/motherboard.glb',
  gpu: '/models/gpu.glb',
  cpu: '/models/cpu.glb',
  ram: '/models/ram.glb',
  storage: '/models/ssd.glb',
  psu: '/models/psu.glb',
  cooling: '/models/cooling.glb'
};

useGLTF.preload(MODEL_PATHS.motherboard);
useGLTF.preload(MODEL_PATHS.gpu);
useGLTF.preload(MODEL_PATHS.cpu);
useGLTF.preload(MODEL_PATHS.ram);
useGLTF.preload(MODEL_PATHS.storage);
useGLTF.preload(MODEL_PATHS.psu);
useGLTF.preload(MODEL_PATHS.cooling);

class ModelErrorBoundary extends Component {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error) {
    console.warn("GLTF Model load fallback triggered:", error);
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const GLTFModelMesh = ({ modelPath, active, hovered, color, onClick, onPointerOver, onPointerOut }) => {
  const { scene } = useGLTF(modelPath);

  // Deep clone scene AND clone each material so instances have independent materials
  const clonedScene = useMemo(() => {
    try {
      const c = scene.clone(true);
      c.traverse((child) => {
        if (child.isMesh && child.material) {
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          const clonedMaterials = materials.map((mat) => {
            if (!mat) return mat;
            try {
              const m = mat.clone();
              if (m.emissive && typeof m.emissive.clone === 'function') {
                m._origEmissive = m.emissive.clone();
                m._origEmissiveIntensity = m.emissiveIntensity !== undefined ? m.emissiveIntensity : 0;
              }
              return m;
            } catch (e) {
              return mat;
            }
          });
          child.material = Array.isArray(child.material) ? clonedMaterials : clonedMaterials[0];
        }
      });
      return c;
    } catch (e) {
      return scene;
    }
  }, [scene]);

  // Cache mesh materials array to prevent costly scene graph traversals every frame
  const meshMaterials = useMemo(() => {
    const mats = [];
    if (clonedScene) {
      clonedScene.traverse((child) => {
        if (child.isMesh && child.material) {
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          materials.forEach((mat) => {
            if (mat && mat.emissive && typeof mat.emissive.set === 'function') mats.push(mat);
          });
        }
      });
    }
    return mats;
  }, [clonedScene]);

  // Restore original material state when hover or active state ends
  useEffect(() => {
    if (!hovered && !active) {
      meshMaterials.forEach((mat) => {
        try {
          if (mat.emissive && mat._origEmissive && typeof mat.emissive.copy === 'function') {
            mat.emissive.copy(mat._origEmissive);
            mat.emissiveIntensity = mat._origEmissiveIntensity !== undefined ? mat._origEmissiveIntensity : 0;
          }
        } catch (e) {}
      });
    }
  }, [hovered, active, meshMaterials]);

  // High-efficiency frame loop: 0% CPU cost when idle
  useFrame(({ clock }) => {
    if (!hovered && !active) return;

    meshMaterials.forEach((mat) => {
      try {
        if (!mat || !mat.emissive || typeof mat.emissive.set !== 'function') return;
        if (hovered) {
          mat.emissive.set(color);
          mat.emissiveIntensity = 0.5 + Math.sin(clock.elapsedTime * 10) * 0.5;
        } else if (active) {
          mat.emissive.set(color);
          mat.emissiveIntensity = 0.8;
        }
      } catch (e) {}
    });
  });

  return (
    <primitive 
      object={clonedScene}
      onClick={onClick}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
    />
  );
};

const SmartComponent = ({ modelPath, ...props }) => {
  return (
    <ModelErrorBoundary fallback={<group />}>
      <Suspense fallback={null}>
        <GLTFModelMesh modelPath={modelPath} {...props} />
      </Suspense>
    </ModelErrorBoundary>
  );
};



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
          <Canvas camera={{ position: [0, 8, 8], fov: 45 }} dpr={[1, 1.5]}>
            <color attach="background" args={['#050508']} />
            <ambientLight intensity={1.5} />
            <directionalLight position={[10, 15, 10]} intensity={2.5} castShadow />
            <Environment preset="city" />
            <OrbitControls enableZoom={true} autoRotate={false} maxPolarAngle={Math.PI / 2.1} />

            <group position={[0, -0.5, 0]}>
              <SmartComponent
                modelPath={MODEL_PATHS.motherboard}
                active={activePC === 'motherboard'} hovered={hoveredPC === 'motherboard'} color="#a29bfe"
                onClick={(e) => handleClick(e, 'motherboard')} onPointerOver={(e) => { e.stopPropagation(); handlePointerOver('motherboard'); }} onPointerOut={handlePointerOut}
              />
              <SmartComponent
                modelPath={MODEL_PATHS.gpu}
                active={activePC === 'gpu'} hovered={hoveredPC === 'gpu'} color="#76b900"
                onClick={(e) => handleClick(e, 'gpu')} onPointerOver={(e) => { e.stopPropagation(); handlePointerOver('gpu'); }} onPointerOut={handlePointerOut}
              />
              <SmartComponent
                modelPath={MODEL_PATHS.cpu}
                active={activePC === 'cpu'} hovered={hoveredPC === 'cpu'} color="#0984e3"
                onClick={(e) => handleClick(e, 'cpu')} onPointerOver={(e) => { e.stopPropagation(); handlePointerOver('cpu'); }} onPointerOut={handlePointerOut}
              />
              <SmartComponent
                modelPath={MODEL_PATHS.ram}
                active={activePC === 'ram'} hovered={hoveredPC === 'ram'} color="#fd79a8"
                onClick={(e) => handleClick(e, 'ram')} onPointerOver={(e) => { e.stopPropagation(); handlePointerOver('ram'); }} onPointerOut={handlePointerOut}
              />
              <SmartComponent
                modelPath={MODEL_PATHS.storage}
                active={activePC === 'storage'} hovered={hoveredPC === 'storage'} color="#00cec9"
                onClick={(e) => handleClick(e, 'storage')} onPointerOver={(e) => { e.stopPropagation(); handlePointerOver('storage'); }} onPointerOut={handlePointerOut}
              />
              <SmartComponent
                modelPath={MODEL_PATHS.psu}
                active={activePC === 'psu'} hovered={hoveredPC === 'psu'} color="#ffeaa7"
                onClick={(e) => handleClick(e, 'psu')} onPointerOver={(e) => { e.stopPropagation(); handlePointerOver('psu'); }} onPointerOut={handlePointerOut}
              />
              <SmartComponent
                modelPath={MODEL_PATHS.cooling}
                active={activePC === 'cooling'} hovered={hoveredPC === 'cooling'} color="#81ecec"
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
                  <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.5, color: '#d1d8e0' }}>
                    {pcComponents[activePC].desc}
                  </p>
                </div>
              </Html>
            )}
          </Canvas>

          {/* Camera Controls Instructions Overlay */}
          <div style={{
            position: 'absolute',
            bottom: '15px',
            right: '15px',
            background: 'rgba(10, 10, 15, 0.8)',
            color: '#d1d8e0',
            padding: '8px 16px',
            borderRadius: '20px',
            border: '1px solid var(--panel-border)',
            backdropFilter: 'blur(10px)',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            pointerEvents: 'none',
            boxShadow: '0 4px 15px rgba(0,0,0,0.5)',
            zIndex: 10
          }}>
            <Info size={16} color="var(--nvidia-green)" /> Usa el mouse para rotar la cámara y la rueda para acercar/alejar la PC.
          </div>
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
