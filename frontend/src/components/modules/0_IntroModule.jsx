import React from 'react';
import { Cpu, Gamepad2, Award } from 'lucide-react';

export default function IntroModule() {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      padding: '0 8%',
      overflow: 'hidden'
    }}>

      {/* Background Image Container */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundImage: 'url(/profile.webp)',
        backgroundSize: 'cover',
        backgroundPosition: 'center 50%', // Ajusta este porcentaje para subir/bajar la imagen: 0% (arriba del todo), 50% (centro), 100% (abajo del todo)
        filter: 'grayscale(100%) contrast(1.1) brightness(0.5)',
        zIndex: 0
      }}></div>

      {/* Gradient overlay to ensure text readability */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'linear-gradient(to right, rgba(5, 8, 16, 0.95) 0%, rgba(5, 8, 16, 0.6) 50%, transparent 100%)',
        zIndex: 1
      }}></div>

      {/* Content Container (No frames, pure typography) */}
      <div style={{
        position: 'relative',
        zIndex: 2,
        maxWidth: '850px',
        display: 'flex',
        flexDirection: 'column',
        gap: '35px'
      }}>

        <div>
          <h1 style={{
            fontSize: '4.5rem',
            margin: 0,
            fontWeight: 800,
            lineHeight: 1.1,
            color: '#ffffff',
            textShadow: '0 4px 20px rgba(0,0,0,0.8)'
          }}>
            Suriel <span style={{ color: 'var(--nvidia-green)' }}>Alcántara López</span>
          </h1>
          <h3 style={{
            color: '#a0aabf',
            margin: '12px 0 0 0',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '1.4rem',
            fontWeight: 400,
            textShadow: '0 2px 10px rgba(0,0,0,0.8)'
          }}>
            <Award size={24} color="var(--nvidia-green)" /> Ingeniero de Software | Experto en HPC e Inteligencia Artificial
          </h3>
        </div>

        <div style={{
          width: '500px',
          height: '4px',
          background: 'var(--nvidia-green)',
          boxShadow: '0 0 15px var(--nvidia-green)',
          borderRadius: '2px'
        }}></div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px', fontSize: '1.6rem', color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
              <Cpu color="var(--nvidia-green)" size={28} /> El Proyecto Mini Super Resolution
            </h2>
            <p style={{ color: '#d1d8e0', lineHeight: 1.6, fontSize: '1.15rem', textShadow: '0 2px 10px rgba(0,0,0,0.8)', maxWidth: '650px' }}>
              Este laboratorio interactivo revela los secretos de la monumental arquitectura de Inteligencia Artificial detrás de <strong>DLSS 4.5</strong>. (Deep Learning Super Sampling). Una tecnología revolucionaria desarrollada por <strong>NVIDIA</strong> que utiliza inteligencia artificial para mejorar la calidad visual de los videojuegos. Permite renderizar imágenes a una resolución menor y luego escalarlas a una resolución mayor entre otras cosas mas, utilizando una red neuronal entrenada por IA.
              Viajaremos a través de todo el pipeline neuronal, simulando exactamente qué ocurre dentro de la arquitectura Blackwell en la tarjeta gráfica en fracciones de milisegundo.
              Descubre las impresionantes tecnologías matemáticas que impulsan los gráficos fotorrealistas de superproducciones como <em>Cyberpunk 2077</em>, <em>Doom: The Dark Ages</em>  o <em>Black Myth: Wukong</em> a velocidades superiores a los 100 cuadros por segundo.

            </p>
          </div>
        </div>

        <div style={{ marginTop: '20px' }}>
          <p style={{
            color: 'var(--nvidia-green)',
            fontSize: '1.1rem',
            fontWeight: 600,
            margin: 0,
            textShadow: '0 2px 15px rgba(0,0,0,1)'
          }}>
            Utiliza el botón Siguiente para iniciar la simulación ➔
          </p>
        </div>

      </div>
    </div>
  );
}
