# Mini Super Resolution & DLSS 4.5 Interactive Laboratory

> [!WARNING]
> **Work in Progress (WIP):** This project is currently under active development. Some features, simulations, and model weights are subject to change.

An interactive, educational laboratory designed to showcase and simulate the pipeline of an AI-driven image upscaling model inspired by NVIDIA's DLSS (Deep Learning Super Sampling) 4.5. This project bridges the gap between deep learning model training (in Python/PyTorch) and intuitive visual demonstrations (via a React frontend dashboard).

---

## 🌟 Project Overview

This laboratory aims to explain how neural networks enhance performance and visual quality in real-time rendering. By combining temporal data, motion vectors, and neural reconstruction, this application breaks down the complex stages of modern super-resolution technology.

### 🧪 Educational Modules & Concepts Simulated:
- **CPU/GPU Bottlenecks:** Understanding how rendering constraints at different resolutions impact framerate.
- **Jitter & Sub-pixel Offsets:** Showing how cameras shift slightly between frames to gather sub-pixel detail.
- **Motion Vectors:** Demonstrating how the engine tracks pixels moving over time to maintain temporal stability.
- **Path Tracing & Ray Reconstruction:** Visualizing how noise from ray tracing is cleaned up using deep learning.
- **DLAA (Deep Learning Anti-Aliasing):** Running high-quality anti-aliasing without downscaling.
- **Frame Generation & Reflex Latency:** Showing how AI inserts synthetic frames to boost smoothness, and how latency-reduction tools keep inputs responsive.

---

## 📁 Repository Structure

```text
├── model/                  # Python & PyTorch backend
│   └── temporal_sr.py      # Core Neural Network architecture for Temporal Super Resolution
├── frontend/               # Interactive React + Vite Dashboard
│   ├── src/                # Frontend application components
│   │   ├── components/     # Educational modules and simulation stages
│   │   └── App.jsx         # Main dashboard layout
│   └── package.json        # Frontend dependencies
├── outputs/                # Training loss curves and generated images/model weights (.pth)
├── data/                   # (Local) Datasets used for training the model
└── README.md               # Project documentation
```

---

## 🚀 Getting Started

### 💻 Running the Interactive Frontend
The frontend dashboard simulates the DLSS pipeline step-by-step.

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the displayed local URL (typically `http://localhost:5173`) in your web browser.

### 🐍 Working with the AI Model (Python)
The backend model is a Temporal Super Resolution implementation written in PyTorch.

1. Set up a Python environment (from the root directory):
   ```bash
   python -m venv .venv
   # On Windows:
   .venv\Scripts\activate
   # On macOS/Linux:
   source .venv/bin/activate
   ```
2. Install standard deep learning dependencies (PyTorch, NumPy, Matplotlib, OpenCV).
3. The main model logic is located in:
   [temporal_sr.py](file:///c:/Users/Suriel/Desktop/Mini_Super_Resolution/model/temporal_sr.py)

---

## 🔬 Core Inspired Technologies (NVIDIA DLSS 4.5)
- **Deep Learning Super Resolution (DLSS SR):** Reconstruction of high-resolution images from lower-resolution inputs using temporal accumulation.
- **Ray Reconstruction (DLSS RR):** Replaces hand-tuned denoisers with an AI network trained on offline path-traced samples.
- **Frame Generation (DLSS FG):** Auto-generates entirely new frames using Optical Flow accelerators and motion vectors.
