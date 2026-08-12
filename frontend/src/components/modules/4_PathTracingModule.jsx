import React, { useState, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Sphere, ContactShadows, Environment, Text, Float } from '@react-three/drei';
import { Layers, Zap, Eye, MonitorPlay } from 'lucide-react';

// --- 3D SCENE ---
function RenderScene({ activeSection }) {
  const isRaster = activeSection === 'raster';
  const isRT = activeSection === 'rt';
  const isPT = activeSection === 'pt';

  const sphereRef = useRef();
  
  useFrame((state, delta) => {
    if (sphereRef.current) {
      sphereRef.current.rotation.y += delta * 0.5;
    }
  });

  return (
    <group position={[0, -1, 0]}>
      {/* 
        RASTERIZATION (90s - 2010s):
        - Fake ambient light
        - Hard directional light WITHOUT shadows (simulating basic vertex/pixel shading)
        - Phong materials
      */}
      {isRaster && (
        <>
          <ambientLight intensity={0.8} color="#fff" />
          <directionalLight position={[5, 5, 5]} intensity={1.5} color="#fff" />
          {/* No castShadow on lights, no ContactShadows */}
        </>
      )}

      {/* 
        RAY TRACING (2018 - 2022):
        - Directional light WITH hard shadows
        - HDRI Environment for sharp reflections
      */}
      {isRT && (
        <>
          <ambientLight intensity={0.2} color="#fff" />
          <directionalLight position={[5, 8, 5]} intensity={2} color="#fff" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0001} />
          <Environment preset="studio" />
          <ContactShadows position={[0, -0.01, 0]} opacity={0.8} scale={10} blur={0.5} far={10} resolution={512} />
        </>
      )}

      {/* 
        PATH TRACING (2023+ Cyberpunk Overdrive, Alan Wake 2):
        - Full global illumination simulation via multiple point lights (color bleeding)
        - Soft shadows
        - Real-time environment reflections
      */}
      {isPT && (
        <>
          <ambientLight intensity={0.05} color="#fff" />
          {/* Main soft light */}
          <directionalLight position={[5, 8, 5]} intensity={1.5} color="#fff" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0001} />
          {/* Simulated Color Bleeding from objects */}
          <pointLight position={[-2, 1, -2]} intensity={2} color="#00aaff" distance={5} />
          <pointLight position={[2, 1, -2]} intensity={2} color="#ff00aa" distance={5} />
          <pointLight position={[0, 3, -3]} intensity={1} color="#ffffff" distance={8} />
          
          <Environment preset="city" />
          {/* Soft, diffuse shadows */}
          <ContactShadows position={[0, -0.01, 0]} opacity={1} scale={15} blur={3} far={10} resolution={256} />
        </>
      )}

      {/* GEOMETRY */}
      
      {/* Floor */}
      <Box args={[12, 0.2, 12]} position={[0, -0.1, 0]} receiveShadow>
        {isRaster ? (
          <meshPhongMaterial color="#222" shininess={10} />
        ) : (
          <meshStandardMaterial color="#222" roughness={0.1} metalness={0.6} />
        )}
      </Box>

      {/* Central Mirror Sphere */}
      <Sphere ref={sphereRef} args={[1.2, 64, 64]} position={[0, 1.1, 0]} castShadow receiveShadow>
        {isRaster ? (
          <meshPhongMaterial color="#fff" shininess={100} specular="#fff" />
        ) : (
          <meshStandardMaterial color="#ffffff" roughness={0.0} metalness={1.0} />
        )}
      </Sphere>

      {/* Left Colored Box */}
      <Box args={[1.5, 2, 1.5]} position={[-3, 1, -2]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
        {isRaster ? (
          <meshPhongMaterial color="#00aaff" shininess={30} />
        ) : (
          <meshStandardMaterial color="#00aaff" roughness={0.7} metalness={0.1} />
        )}
      </Box>

      {/* Right Colored Box */}
      <Box args={[1.5, 1.5, 1.5]} position={[3, 0.75, -1]} rotation={[0, -Math.PI / 6, 0]} castShadow receiveShadow>
        {isRaster ? (
          <meshPhongMaterial color="#ff00aa" shininess={30} />
        ) : (
          <meshStandardMaterial color="#ff00aa" roughness={0.3} metalness={0.8} />
        )}
      </Box>
      
      {/* Floating Indicator */}
      <Float speed={2} rotationIntensity={0} floatIntensity={0.5}>
        <Text position={[0, 3.5, 0]} fontSize={0.5} color={isPT ? "var(--nvidia-green)" : "#fff"} anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000">
          {isRaster && "Rasterizado Clásico (Luces Falsas)"}
          {isRT && "Ray Tracing (Sombras y Reflejos Duros)"}
          {isPT && "Path Tracing (Iluminación Global)"}
        </Text>
      </Float>
    </group>
  );
}

// --- MAIN MODULE ---
export default function PathTracingModule() {
  const [activeSection, setActiveSection] = useState('raster');
  
  const sectionRefs = {
    raster: useRef(null),
    rt: useRef(null),
    pt: useRef(null),
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: 0.1 }
    );

    Object.values(sectionRefs).forEach((ref) => {
      if (ref.current) observer.observe(ref.current);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', overflowY: 'auto', padding: '40px 60px', gap: '40px', position: 'relative' }}>
      
      {/* LEFT COLUMN: SCROLLING TEXT */}
      <div style={{ flex: '1', display: 'flex', flexDirection: 'column', gap: '150px', paddingBottom: '300px' }}>
        
        {/* Header */}
        <div style={{ marginBottom: '-80px' }}>
          <h2 style={{ fontSize: '3rem', color: '#fff', margin: 0, textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>La Evolución de la Luz</h2>
          <h3 style={{ color: 'var(--nvidia-green)', fontSize: '1.5rem', margin: '10px 0 20px 0' }}>El Desafío Gráfico Más Grande</h3>
          <p style={{ color: '#d1d8e0', fontSize: '1.2rem', lineHeight: 1.6 }}>
            El Motor Gráfico entrega la geometría desnuda. Ahora la GPU debe iluminarla. Descubre cómo hemos pasado de "engañar al ojo" a simular físicamente la luz, y por qué esto hace que DLSS sea vital hoy en día.
          </p>
        </div>

        {/* SECTION 1: RASTERIZATION */}
        <div id="raster" ref={sectionRefs.raster} className="glassmorphism" style={{ padding: '40px', borderRadius: '16px', borderLeft: activeSection === 'raster' ? '4px solid #0984e3' : '4px solid transparent', transition: '0.3s', opacity: activeSection === 'raster' ? 1 : 0.4 }}>
          <h3 style={{ fontSize: '2.2rem', color: '#0984e3', margin: '0 0 15px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Layers size={32} /> 1. Rasterizado
          </h3>
          <div style={{ color: '#d1d8e0', fontSize: '1.1rem', lineHeight: 1.7 }}>
            <p><strong>El Estándar:</strong> 1990s - 2018 (Y aún muy utilizado)</p>
            <p>
              El Rasterizado es el método clásico de los videojuegos. Es un <strong>truco de magia</strong> súper rápido. La GPU toma los modelos 3D y los "aplasta" (proyecta) en una pantalla 2D. 
            </p>
            <p>
              <strong>¿El problema?</strong> La luz no existe realmente. Los reflejos son solo mapas de texturas o "Screen Space Reflections" que desaparecen si el objeto no está en cámara. Las sombras se "pintan" burdamente bajo los objetos.
            </p>
            <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(9, 132, 227, 0.1)', border: '1px solid #0984e3', borderRadius: '8px' }}>
              <strong>Mira a la derecha:</strong> Nota cómo la esfera de metal no refleja las cajas de colores, y no hay sombras reales debajo de los objetos. Todo se ve plástico y plano.
            </div>
          </div>
        </div>

        {/* SECTION 2: RAY TRACING */}
        <div id="rt" ref={sectionRefs.rt} className="glassmorphism" style={{ padding: '40px', borderRadius: '16px', borderLeft: activeSection === 'rt' ? '4px solid #fdcb6e' : '4px solid transparent', transition: '0.3s', opacity: activeSection === 'rt' ? 1 : 0.4 }}>
          <h3 style={{ fontSize: '2.2rem', color: '#fdcb6e', margin: '0 0 15px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Zap size={32} /> 2. Ray Tracing (Híbrido)
          </h3>
          <div style={{ color: '#d1d8e0', fontSize: '1.1rem', lineHeight: 1.7 }}>
            <p><strong>La Revolución:</strong> 2018 (Lanzamiento de las RTX Serie 20)</p>
            <p>
              El Ray Tracing (Trazado de Rayos) introdujo <strong>física real</strong> en los juegos. En lugar de pintar sombras, la GPU dispara rayos láser desde la cámara hacia los píxeles. Si el rayo choca con una luz, se ilumina; si choca con un objeto, crea una sombra.
            </p>
            <p>
              Sin embargo, los primeros juegos con Ray Tracing eran "Híbridos". Solo calculaban <strong>1 solo rebote</strong> de luz. Era tan costoso computacionalmente que los núcleos RT (RT Cores) nacieron exclusivamente para esto.
            </p>
            <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(253, 203, 110, 0.1)', border: '1px solid #fdcb6e', borderRadius: '8px' }}>
              <strong>Mira a la derecha:</strong> Ahora hay sombras duras y precisas. La esfera refleja el mundo perfectamente como un espejo. Pero la iluminación general sigue siendo un poco plana.
            </div>
          </div>
        </div>

        {/* SECTION 3: PATH TRACING */}
        <div id="pt" ref={sectionRefs.pt} className="glassmorphism" style={{ padding: '40px', borderRadius: '16px', borderLeft: activeSection === 'pt' ? '4px solid var(--nvidia-green)' : '4px solid transparent', transition: '0.3s', opacity: activeSection === 'pt' ? 1 : 0.4 }}>
          <h3 style={{ fontSize: '2.2rem', color: 'var(--nvidia-green)', margin: '0 0 15px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <MonitorPlay size={32} /> 3. Path Tracing
          </h3>
          <div style={{ color: '#d1d8e0', fontSize: '1.1rem', lineHeight: 1.7 }}>
            <p><strong>El Fotorrealismo Absoluto:</strong> 2023+ (Cyberpunk 2077 Overdrive, Alan Wake 2)</p>
            <p>
              El Path Tracing es la forma definitiva de Ray Tracing. En lugar de un solo rebote, los rayos rebotan múltiples veces en la escena (Global Illumination), recogiendo el color de los objetos cercanos ("Color Bleeding"). Es como procesar la luz de la vida real.
            </p>
            <p>
              <strong>El Precio a Pagar:</strong> Es tan inmensamente pesado, que la GPU solo puede disparar unos pocos rayos por píxel. ¿El resultado original? La imagen se ve cubierta de un <strong>ruido estático espantoso</strong>.
            </p>
            <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(118, 185, 0, 0.1)', border: '1px solid var(--nvidia-green)', borderRadius: '8px' }}>
              <strong>Mira a la derecha:</strong> Las sombras ahora son suaves (Contact Shadows reales). El color azul y rosa de las cajas "mancha" e ilumina suavemente el suelo y la esfera. Pero fíjate en el <strong>ruido visual (granulado)</strong> que cubre la pantalla.
            </div>
          </div>
        </div>

        {/* Cierre */}
        <div style={{ textAlign: 'center', color: '#8b9bb4', padding: '0 40px' }}>
          <p style={{ fontSize: '1.2rem', lineHeight: 1.6 }}>
            Este "ruido" masivo del Path Tracing es imposible de limpiar con filtros convencionales sin dejar borrones fantasmas.<br/><br/>
            Aquí es exactamente donde <strong>entra el verdadero poder de la Inteligencia Artificial (DLSS Ray Reconstruction)</strong>, que veremos en el siguiente módulo.
          </p>
        </div>

      </div>

      {/* RIGHT COLUMN: STICKY 3D CANVAS */}
      <div style={{ flex: '1', position: 'relative' }}>
        <div style={{ position: 'sticky', top: '120px', height: '70vh', width: '100%', borderRadius: '20px', overflow: 'hidden', border: '1px solid var(--panel-border)', background: '#050508', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
          
          {/* SIMULATED NOISE OVERLAY FOR PATH TRACING */}
          <div 
            style={{
              position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
              pointerEvents: 'none', zIndex: 10,
              opacity: activeSection === 'pt' ? 0.35 : 0,
              mixBlendMode: 'screen',
              transition: 'opacity 0.5s ease',
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
            }}
          />

          <Canvas shadows camera={{ position: [0, 2, 6], fov: 45 }} gl={{ antialias: true }}>
            <color attach="background" args={['#020205']} />
            <RenderScene activeSection={activeSection} />
            <OrbitControls enableZoom={false} autoRotate={true} autoRotateSpeed={0.5} maxPolarAngle={Math.PI / 2.1} />
          </Canvas>
          
          <div style={{ position: 'absolute', bottom: '15px', right: '15px', background: 'rgba(0,0,0,0.6)', padding: '5px 12px', borderRadius: '20px', color: '#fff', fontSize: '0.8rem', backdropFilter: 'blur(5px)', border: '1px solid rgba(255,255,255,0.1)' }}>
            Arrastra para rotar
          </div>
        </div>
      </div>

    </div>
  );
}
