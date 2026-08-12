# Modelos 3D de Blender para el Módulo de Hardware

Puedes reemplazar los componentes procedimentales simples por tus propios modelos 3D detallados creados en Blender.

## ¿Cómo añadir tus modelos?

Simplemente exporta cada componente desde Blender en formato **`.glb`** o **`.gltf`** (se recomienda `.glb`) y guárdalos en esta carpeta (`frontend/public/models/`) con los siguientes nombres:

| Componente | Nombre del archivo requerido |
| :--- | :--- |
| **Placa Base / Motherboard** | `motherboard.glb` |
| **GPU / Tarjeta Gráfica** | `gpu.glb` |
| **CPU / Procesador** | `cpu.glb` |
| **Memoria RAM** | `ram.glb` |
| **Almacenamiento SSD NVMe** | `ssd.glb` |
| **Fuente de Poder / PSU** | `psu.glb` |
| **Sistema de Refrigeración** | `cooling.glb` |

## Exportar desde Blender
1. Selecciona tu objeto en Blender.
2. Ve a **File > Export > glTF 2.0 (.glb/.gltf)**.
3. Asegúrate de seleccionar el formato **glTF Binary (.glb)**.
4. Guarda el archivo directamente en esta carpeta.
5. El sistema detectará el archivo automáticamente y reemplazará la figura procedural en tiempo real con animación de iluminación/parpadeo al pasar el cursor.
