import { useState } from 'react';
import { Cpu, Zap, Eye, Clock, MonitorPlay, Target, Component, Search, Layers, ChevronLeft, ChevronRight, User, ChevronUp, ChevronDown } from 'lucide-react';
import './App.css';

import IntroModule from './components/modules/0_IntroModule';
import CpuGpuModule from './components/modules/0_5_CpuGpuModule';

import EngineSDKModule from './components/modules/1_EngineSDKModule';
import JitterModule from './components/modules/2_JitterModule';
import MotionVectorsModule from './components/modules/3_MotionVectorsModule';
import PathTracingModule from './components/modules/4_PathTracingModule';
import RayReconstructionModule from './components/modules/5_RayReconstructionModule';
import DlaaUpscalingModule from './components/modules/6_DlaaUpscalingModule';
import TransformerModule from './components/modules/7_TransformerModule';
import FrameGenerationModule from './components/modules/8_FrameGenerationModule';
import ReflexLatencyModule from './components/modules/9_ReflexLatencyModule';

const PIPELINE_STAGES = [
  { id: '0_intro', name: 'Presentación', icon: User, component: IntroModule },
  { id: '0_5_cpugpu', name: 'Hardware: CPU vs GPU', icon: Cpu, component: CpuGpuModule },
  { id: '1_sdk', name: 'Motor Gráfico y SDK', icon: Component, component: EngineSDKModule },
  { id: '2_jitter', name: 'Fluctuación Sub-Píxel', icon: Eye, component: JitterModule },
  { id: '3_vectors', name: 'Vectores de Movimiento', icon: Target, component: MotionVectorsModule },
  { id: '4_pathtracing', name: 'Path Tracing', icon: Layers, component: PathTracingModule },
  { id: '5_rr', name: 'Ray Reconstruction', icon: MonitorPlay, component: RayReconstructionModule },
  { id: '6_dlaa', name: 'DLAA vs Upscaling', icon: Search, component: DlaaUpscalingModule },
  { id: '7_transformer', name: 'Arquitectura Transformer', icon: Cpu, component: TransformerModule },
  { id: '8_mfg', name: 'Generación de Fotogramas', icon: Zap, component: FrameGenerationModule },
  { id: '9_reflex', name: 'Supresión de Latencia', icon: Clock, component: ReflexLatencyModule },
];

function App() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const goNext = () => setCurrentStep((prev) => Math.min(prev + 1, PIPELINE_STAGES.length - 1));
  const goPrev = () => setCurrentStep((prev) => Math.max(prev - 1, 0));

  const ActiveComponent = PIPELINE_STAGES[currentStep].component;

  return (
    <div className="app-container">
      {/* Top Timeline / Wizard Header */}
      <header className={`timeline-header glassmorphism ${isCollapsed ? 'collapsed' : ''}`}>
        <div className="timeline-branding">
          <Cpu className="icon nvidia-green" />
          <h1>PIPELINE DLSS 4.5</h1>
        </div>

        <div className="timeline-progress">
          {PIPELINE_STAGES.map((stage, index) => (
            <div
              key={stage.id}
              className={`timeline-node ${index === currentStep ? 'active' : ''} ${index < currentStep ? 'completed' : ''}`}
              onClick={() => setCurrentStep(index)}
              title={stage.name}
            >
              <div className="node-circle">
                <stage.icon size={16} />
              </div>
              <span className="node-label">{index + 1}. {stage.name}</span>
              {index < PIPELINE_STAGES.length - 1 && <div className="node-line"></div>}
            </div>
          ))}
        </div>

        {/* Toggle Collapse/Expand Button */}
        <button
          className="timeline-toggle-btn"
          onClick={() => setIsCollapsed(!isCollapsed)}
          title={isCollapsed ? "Desplegar Línea del Tiempo" : "Plegar Línea del Tiempo"}
        >
          {isCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
      </header>

      {/* Main Content Area */}
      <div className="main-content">
        <div className="module-container">
          <ActiveComponent />
        </div>

        {/* Navigation Controls */}
        <div className="wizard-controls">
          <button className="wizard-btn" onClick={goPrev} disabled={currentStep === 0}>
            <ChevronLeft /> Anterior
          </button>

          <div className="wizard-step-info glassmorphism">
            Paso {currentStep + 1} de {PIPELINE_STAGES.length}: <strong>{PIPELINE_STAGES[currentStep].name}</strong>
          </div>

          <button className="wizard-btn primary" onClick={goNext} disabled={currentStep === PIPELINE_STAGES.length - 1}>
            Siguiente <ChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
