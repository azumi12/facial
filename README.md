# 🎥 Detección de Rostro con IA

Aplicación web de detección facial en tiempo real utilizando face-api.js para analizar emociones, edad y género.

## ✨ Características

- 🎯 **Detección de rostros** en tiempo real a través de la cámara web
- 😊 **Análisis de emociones** (feliz, triste, enojado, sorprendido, etc.)
- 👤 **Estimación de edad y género** con porcentajes de confianza
- 📊 **Visualización de datos** con barras de progreso para cada emoción
- 🎨 **Interfaz moderna** y responsiva en español

## 🚀 Cómo usar

1. Abre la aplicación en tu navegador
2. Haz clic en "Iniciar Cámara"
3. Permite el acceso a la cámara cuando te lo solicite
4. La aplicación detectará automáticamente los rostros y mostrará:
   - Cantidad de rostros detectados
   - Edad estimada y género
   - Emoción principal
   - Desglose completo de todas las emociones

## 🛠️ Tecnologías

- **face-api.js** - Biblioteca de detección facial
- **HTML5 Canvas** - Para dibujar las detecciones
- **JavaScript ES6+** - Lógica de la aplicación
- **CSS3** - Diseño y animaciones

## 📁 Estructura del proyecto

```
face-api-web/
├── index.html          # Página principal
├── script.js           # Lógica de la aplicación
├── face-api.min.js     # Biblioteca face-api.js
├── models/             # Modelos de IA pre-entrenados
└── README.md           # Este archivo
```

## 🌐 Despliegue

Esta aplicación está desplegada en GitHub Pages y puede accederse a través de:
[URL del sitio] (se actualizará después del despliegue)

## 🔧 Requisitos

- Navegador web moderno con soporte para:
  - WebRTC (acceso a cámara)
  - JavaScript ES6+
  - Canvas API

## 📝 Notas

- La aplicación requiere acceso a la cámara para funcionar
- Los modelos de IA se cargan automáticamente al iniciar
- El procesamiento se realiza completamente en el navegador (no se envían datos a servidores)

## 🤝 Contribuir

Siéntete libre de hacer fork y mejorar esta aplicación.

## 📄 Licencia

MIT License
