# Changelog

Todos los cambios notables en este proyecto serán documentados en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/lang/es/).

## [1.2.0] - 2025-10-04

### ✨ Añadido
- **Opciones de Posicionamiento de Datos**: Nueva funcionalidad para elegir dónde colocar el titular, resumen y código QR
  - Tres opciones de posicionamiento con iconos visuales:
    - 📍 **Columna Izquierda**: Columna semi-transparente incrustada en el lado izquierdo
    - 📍 **Base de la Imagen**: Texto superpuesto en la parte inferior (layout clásico)
    - 📍 **Columna Derecha**: Columna semi-transparente incrustada en el lado derecho
  - Controles visuales debajo de la news card generada
  - Botones con iconos SVG que ilustran cada posición
  - Regeneración automática al cambiar de posición
  - **Posicionamiento inteligente por defecto**:
    - Base de la imagen cuando NO hay resumen seleccionado
    - Columna derecha cuando SÍ hay resumen seleccionado
  - Almacenamiento de preferencias del usuario en chrome.storage
  - Indicador visual de posición activa (botón destacado con gradiente)

### 🔧 Cambiado
- Refactorización de funciones de generación de layout:
  - `generateTwoColumnLayout` renombrada a `generateRightColumnLayout`
  - `generateOverlayLayout` renombrada a `generateBottomLayout`
  - Nueva función `generateLeftColumnLayout` para columna izquierda
- `generateNewsCard()` ahora determina la posición automáticamente o usa la seleccionada por el usuario
- Layout "bottom" ahora soporta resumen opcional con texto más pequeño y gris claro
- Variable global `dataPosition` para gestionar la posición seleccionada ('auto', 'left', 'bottom', 'right')

### 🎨 Diseño
- Nueva sección `.positioning-options` con fondo gris claro
- Botones de posicionamiento con hover effects y animaciones
- Iconos SVG personalizados para cada opción de posición
- Estado activo con gradiente distintivo
- Transiciones suaves al cambiar de posición
- Layout optimizado entre canvas y botones de acción

### 📚 Documentación
- Actualizado README.md con información sobre opciones de posicionamiento
- Actualizado CHANGELOG.md con detalles de la nueva funcionalidad
- Documentación de defaults automáticos según estado del resumen

### 🐛 Corregido
- Layout "bottom" ahora maneja correctamente el resumen cuando está presente
- Cálculo mejorado de altura de texto para acomodar tanto título como resumen

## [1.1.0] - 2025-10-02

### ✨ Añadido
- **Generador de News Cards**: Nueva funcionalidad para crear imágenes profesionales con titular integrado
  - Botón "🎨 Generar News Card" en el popup
  - Degradado oscuro sutil en la parte inferior de la imagen (40% de altura)
  - Titular con contorno oscuro para mejor legibilidad
  - Texto adaptativo que ajusta tamaño según ancho de imagen
  - División automática en líneas (máximo 4 líneas)
  - Vista previa de la news card generada
  - Botón de descarga en formato PNG
  - Nombre de archivo limpio basado en el titular
  - Botón "← Volver" para regresar a la vista de extracción
  - **Código QR con URL de la noticia** _(Actualización)_
    - Código QR en esquina inferior derecha (80x80px)
    - Fondo blanco semi-transparente para mejor contraste
    - Generado via API gratuita de qrserver.com
    - Permite escanear para acceder directamente a la noticia original

### 🔧 Cambiado
- Layout del footer ahora soporta múltiples botones
- Agregado permiso `host_permissions` en manifest.json para cargar imágenes externas
- Variable `currentNewsData` para almacenar datos actuales de la noticia
- Botón "Generar News Card" solo aparece cuando hay imagen disponible
- **Tipografía mejorada**: Fuente Georgia estilo periodístico (tipo BBC)
- **Espaciado optimizado**: 
  - Tamaño de fuente reducido 15% para dar espacio al QR
  - Padding inferior aumentado a 120px
  - Mejor distribución de elementos en la composición

### 🎨 Diseño
- Nueva vista de News Card con canvas
- Estilos para botones secundarios (btn-secondary)
- Footer con diseño en columna para múltiples botones
- Canvas responsivo con bordes redondeados y sombra
- Animaciones para transiciones entre vistas

### 🐛 Corregido
- Manejo de errores CORS al cargar imágenes externas
- Método alternativo usando fetch + blob para evitar problemas de CORS
- Cleanup de objetos URL blob después de generar la card

### 📚 Documentación
- Actualizado README.md con información sobre News Cards
- Actualizado GUIA_RAPIDA.md con instrucciones de uso
- Agregados casos de uso para Community Managers
- Nuevas secciones de solución de problemas

## [1.0.0] - 2025-10-02

### ✨ Añadido
- Extracción inteligente de títulos de noticias usando múltiples estrategias
- Extracción de imágenes destacadas con soporte para diferentes formatos
- Interfaz de popup moderna con diseño gradiente
- Soporte para páginas estáticas y renderizadas con JavaScript
- Content script que detecta metadatos Open Graph
- Soporte para Twitter Cards
- Detección de Schema.org JSON-LD
- Fallbacks inteligentes cuando no hay metadatos disponibles
- Botón de actualización para recargar información
- Display de fuente del artículo
- Manejo de errores con mensajes informativos
- Iconos personalizados con gradiente morado-azul
- Documentación completa en español

### 🎨 Diseño
- Popup responsive con ancho de 400px
- Gradiente morado-azul (#667eea → #764ba2)
- Animaciones suaves para carga y transiciones
- Spinner de carga animado
- Estilos para scrollbar personalizado
- Sombras y efectos hover en botones

### 🔧 Técnico
- Manifest V3 (última versión de Chrome Extensions)
- Vanilla JavaScript sin dependencias externas
- Content script con inyección automática
- Comunicación asíncrona popup ↔ content script
- Manejo de URLs absolutas y relativas
- Detección de imágenes por tamaño (>200px)
- Timeout para páginas con JavaScript

### 📚 Documentación
- README.md completo con instrucciones detalladas
- INSTALACION.md con guías paso a paso
- GUIA_RAPIDA.md para uso rápido
- test-page.html para pruebas
- Comentarios extensivos en el código

### 🛠️ Herramientas
- Script PowerShell para generar iconos PNG
- Script Python alternativo (cairosvg)
- Generador HTML de iconos interactivo
- Página de prueba con metadatos completos

### 🔒 Seguridad
- Permisos mínimos necesarios (activeTab, scripting)
- Sin recopilación de datos
- Sin comunicación con servidores externos
- Procesamiento 100% local
- Código abierto y auditable

## [Próximas Versiones]

### 🚀 Planeado para v2.2.0
- [ ] Personalización del estilo de las News Cards (fuentes, colores)
- [ ] Agregar logo o marca de agua a las News Cards
- [ ] Vista previa en tiempo real al cambiar opciones
- [ ] Modo oscuro

### 🎯 Planeado para v2.3.0
- [ ] Exportar información a JSON
- [ ] Exportar información a CSV
- [ ] Copiar al portapapeles
- [ ] Historial de noticias extraídas

### 🌟 Planeado para v2.4.0
- [ ] Extracción de autor
- [ ] Extracción de fecha de publicación
- [ ] Extracción de tiempo de lectura
- [ ] Extracción de categoría/tags
- [ ] Contador de palabras

### 🌐 Planeado para v3.0.0
- [ ] Integración con Pocket
- [ ] Integración con Instapaper
- [ ] Compartir en redes sociales
- [ ] Traducción automática de títulos
- [ ] Soporte multi-idioma
- [ ] Configuración de preferencias

---

## Tipos de Cambios

- `✨ Añadido` para funcionalidades nuevas
- `🔧 Cambiado` para cambios en funcionalidades existentes
- `❌ Obsoleto` para funcionalidades que pronto se eliminarán
- `🗑️ Eliminado` para funcionalidades eliminadas
- `🐛 Corregido` para corrección de errores
- `🔒 Seguridad` para vulnerabilidades

[2.1.0]: https://github.com/usuario/news-extractor/releases/tag/v2.1.0
[1.2.0]: https://github.com/usuario/news-extractor/releases/tag/v1.2.0
[1.1.0]: https://github.com/usuario/news-extractor/releases/tag/v1.1.0
[1.0.0]: https://github.com/usuario/news-extractor/releases/tag/v1.0.0