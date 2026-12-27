# Vida en Kennedy · Juego Móvil 3D

Simulador móvil de vida cotidiana y domicilios en 3D ambientado en **Barrio Techo** y la **Localidad 8 · Kennedy (Bogotá D.C., Colombia)**, construido con **Three.js**, **Vite** y **Node.js**.

## Características principales

- **Barrio Techo en 3D:** Unidades 1 a 9, Parque de Techo, CAI de Techo, Gimnasio Militar FAC, Distrito Militar No. 3, Colegio Mandalay, FX Gym, Coratiendas, parqueadero de motos M1–M12 y paraderos del SITP con buses y tráfico animado.
- **Localidad de Kennedy (12 UPZ · 94 urbanizaciones):** Límites naturales (Río Bogotá, Río Fucha, Río Tunjuelo), avenidas principales y catálogo instanciado (`src/data/kennedyBarrios.json`) con **Mapa Completo interactivo**.
- **Interfaz diseñada para celular:**
  - Barra superior uniforme (`52px`) con saldo en COP, energía, día/hora, mapa y **Celular del Avatar** (`3×3` apps).
  - Joystick analógico multitáctil + grilla simétrica `2×2` de botones con formas propias e íconos SVG (`Cámara`, `Moto/Bajar`, `Correr/Turbo`, `Saltar/Pito`).
  - Selector de calidad móvil (**Alta / Ahorro**), batching automático de mallas estáticas y ventanas (`sceneOptimizer.js`) y sombras optimizadas que siguen al jugador.
- **Vida diaria y economía real 2026 (COP):** Trabajos (Profesor Colegio Mandalay, Picap, Uber, Bar), pago de recibos reales (Enel, EAAB, Vanti, Internet con corte de GPS, Telefonía, Parqueadero, Arriendo), mandados con 5 vecinos interactivos y 4 eventos bogotanos (Aguacero +30%, Trancón, Ciclovía, Sabana fresca).
- **Personalización y Tienda:** Compra y equipa chaquetas, cascos y mochilas/maletas térmicas sincronizados tanto a pie como en moto, además de **Club Kennedy** (demo local Free-to-Play ético).

## Cómo ejecutar en local

```bash
npm install
npm run build
npm start
```

Luego abre `http://localhost:8080` (se recomienda usar vista móvil en DevTools o abrirlo desde el celular en tu red local).
