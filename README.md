# 📰 News Extractor - Chrome Extension

> **Extracción inteligente de noticias con IA integrada**

Una extensión de Chrome que extrae automáticamente el titular y la imagen destacada de cualquier noticia en internet, y genera news cards profesionales con la ayuda de Google Gemini AI.

[![Version](https://img.shields.io/badge/version-2.1.0-blue.svg)](https://github.com/tu-usuario/news-extractor)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Chrome](https://img.shields.io/badge/Chrome-88+-green.svg)](https://www.google.com/chrome/)

## ✨ Características Principales

### 🎯 Extracción Inteligente
- Detecta automáticamente el título y la imagen destacada de noticias
- Funciona con páginas estáticas y dinámicas (SPA, React, Vue, etc.)
- Utiliza Open Graph, Twitter Cards, Schema.org y selectores DOM
- Extrae el texto completo del artículo para análisis con IA

### 🤖 Análisis con IA (Google Gemini)
- **Resúmenes automáticos**: Genera resúmenes concisos de hasta 250 palabras
- **Títulos alternativos**: Crea 5 opciones de títulos creativos (informativo, impactante, curioso, descriptivo, creativo)
- **Procesamiento local**: Tu API key se almacena de forma segura en tu navegador
- **Modelo**: Gemini 2.0 Flash Experimental

### 🎨 Generador de News Cards
Crea imágenes profesionales listas para redes sociales con:
- **Tres opciones de posicionamiento**:
  - 📍 **Base de la imagen**: Titular superpuesto con degradado (ideal sin resumen)
  - 📍 **Columna derecha**: Panel semi-transparente con titular, resumen y QR (ideal con resumen)
  - 📍 **Columna izquierda**: Panel semi-transparente alternativo
- **Código QR**: Enlace directo a la noticia original
- **Tipografía profesional**: Fuente Georgia estilo periodístico
- **Mantiene dimensiones originales**: No distorsiona las imágenes
- **Descarga directa en PNG**: Lista para compartir

### 💅 Interfaz Moderna
- Diseño limpio y profesional con gradientes
- Animaciones suaves
- Vista previa en tiempo real de las news cards
- Almacenamiento de preferencias del usuario


## 🚀 Instalación

### Requisitos Previos
- Google Chrome 88+ (o navegador compatible con Chromium)
- Cuenta de Google (para obtener API key de Gemini - opcional)

### Pasos de Instalación

1. **Clona o descarga este repositorio**
   ```bash
   git clone https://github.com/tu-usuario/news-extractor.git
   cd news-extractor
   ```

2. **Abre Chrome y accede a las extensiones**
   - Navega a `chrome://extensions/`
   - O ve a `Menú (⋮) > Más herramientas > Extensiones`

3. **Activa el Modo Desarrollador**
   - Busca el interruptor en la esquina superior derecha
   - Actívalo

4. **Carga la extensión**
   - Haz clic en "Cargar extensión sin empaquetar"
   - Selecciona la carpeta del proyecto
   - La extensión aparecerá en tu barra de herramientas

5. **Configura la API de Gemini (opcional pero recomendado)**
   - Ve a [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Inicia sesión y crea una API key
   - Abre la extensión y haz clic en el botón ⚙️
   - Pega tu API key y guarda

¡Listo! Ya puedes empezar a extraer noticias.

---

## 📖 Guía de Uso

### Extracción Básica

1. **Navega a cualquier página de noticias** (CNN, BBC, Medium, etc.)
2. **Haz clic en el icono de la extensión** (fíjala para acceso rápido)
3. **Visualiza la información extraída**:
   - Título de la noticia
   - Imagen destacada
   - Fuente y URL del artículo
4. **Usa el botón "🔄 Actualizar"** si la página carga contenido dinámicamente

### Análisis con IA 🤖

1. **Haz clic en "🤖 Analizar con IA"** (requiere API key configurada)
2. **Espera 3-10 segundos** mientras Gemini procesa el artículo
3. **Revisa los resultados**:
   - Resumen del artículo (máximo 250 palabras)
   - 5 títulos alternativos creativos
4. **Selecciona opciones**:
   - ✅ Marca "Incluir resumen en la news card" si lo deseas
   - Elige un título (original o alternativo de IA)

### Generar News Cards 🎨

1. **Haz clic en "🎨 Generar News Card"**
2. **Elige el posicionamiento** de los datos:
   
   | Posición | Mejor para | Incluye |
   |----------|------------|---------|
   | 📍 **Base** | Imágenes con espacio inferior | Titular + QR |
   | 📍 **Columna Derecha** | Cuando usas resumen (default) | Titular + Resumen + QR |
   | 📍 **Columna Izquierda** | Contenido importante a la derecha | Titular + Resumen + QR |

3. **Vista previa** y ajusta la posición si es necesario
4. **Descarga** con el botón "💾 Descargar"
5. **¡Comparte en redes sociales!** El código QR permite a otros acceder a la noticia original

### Gestión de Configuración ⚙️

- **Ver estado**: Botón ⚙️ en el header
- **Cambiar API key**: Ingresa nueva clave y guarda
- **Eliminar API key**: Botón 🗑️ con confirmación
- **Mostrar/Ocultar key**: Botón �️ para verificar

---

## 🔧 Cómo Funciona

### Estrategias de Extracción

**Para Títulos (en orden de prioridad):**
1. Open Graph: `og:title`
2. Twitter Cards: `twitter:title`
3. Schema.org JSON-LD: `headline` o `name`
4. Meta tags: `<meta name="title">`
5. Selectores CSS: Elementos `<h1>` con clases comunes
6. Fallback: `<title>` de la página

**Para Imágenes:**
1. Open Graph: `og:image`
2. Twitter Cards: `twitter:image`
3. Schema.org JSON-LD: `image`
4. Link rel: `<link rel="image_src">`
5. Selectores CSS: Imágenes destacadas en `<article>`
6. Heurística: Primera imagen grande (>200px ancho)

### Arquitectura Técnica

```
┌─────────────┐     Mensaje      ┌──────────────┐
│  popup.js   │ ←──────────────→ │  content.js  │
│  (UI/Logic) │                  │  (Extractor) │
└──────┬──────┘                  └──────────────┘
       │                                 │
       │ API Call                       │ DOM Access
       ↓                                ↓
┌──────────────┐                ┌──────────────┐
│  gemini.js   │                │  Página Web  │
│  (AI Module) │                │  (Article)   │
└──────────────┘                └──────────────┘
```

---

## 📁 Estructura del Proyecto

```
news_extractor/
├── manifest.json          # Configuración de la extensión (Manifest V3)
├── popup.html             # Interfaz del popup
├── popup.css              # Estilos del popup
├── popup.js               # Lógica del popup y UI
├── content.js             # Script de extracción (se inyecta en páginas)
├── gemini.js              # Módulo de integración con Google Gemini AI
├── icons/                 # Iconos de la extensión
│   ├── icon.svg           # Icono vectorial base
│   ├── icon16.png         # 16x16px (toolbar)
│   ├── icon48.png         # 48x48px (extensions page)
│   └── icon128.png        # 128x128px (webstore)
├── LICENSE                # Licencia MIT
└── README.md              # Este archivo
```

---

## 🛠️ Tecnologías y APIs

| Componente | Tecnología |
|------------|------------|
| **Manifest** | V3 (última versión de Chrome Extensions) |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **APIs de Chrome** | `activeTab`, `scripting`, `storage` |
| **IA** | Google Gemini 2.0 Flash Experimental |
| **Código QR** | QRServer API (https://api.qrserver.com) |
| **Gráficos** | HTML5 Canvas API |

---

## 🔍 Compatibilidad

| Navegador | Versión Mínima | Estado |
|-----------|----------------|--------|
| Google Chrome | 88+ | ✅ Completamente compatible |
| Microsoft Edge | 88+ | ✅ Completamente compatible |
| Brave Browser | Actual | ✅ Completamente compatible |
| Opera | Con modificaciones | ⚠️ Parcialmente compatible |

---

## 🐛 Solución de Problemas

### Extracción de Datos

**❌ "No se pudo extraer información"**
- **Causa**: La página no tiene metadatos de artículo
- **Solución**: No todas las páginas son artículos de noticias; prueba con sitios de noticias conocidos

**❌ La imagen no se muestra**
- **Causa**: Lazy loading, CORS, o imagen cargada dinámicamente
- **Solución**: 
  - Usa el botón "🔄 Actualizar" después de que cargue la página
  - Algunas imágenes están bloqueadas por políticas CORS

**❌ "No se puede comunicar con la página"**
- **Causa**: La extensión se instaló después de abrir la página
- **Solución**: Recarga la página (F5) después de instalar la extensión

### Funcionalidad de IA

**❌ "API key no configurada"**
- **Solución**: Ve a Configuración (⚙️) y agrega tu API key de Gemini

**❌ "Error al analizar con IA"**
- **Causas posibles**:
  - API key inválida o expirada
  - Sin conexión a internet
  - Límite de cuota de Gemini alcanzado (15 req/min, 1500 req/día gratis)
- **Solución**:
  - Verifica tu API key en Google AI Studio
  - Comprueba tu conexión
  - Revisa los logs en la consola (F12)
  - Espera unos minutos y reintenta

**⚠️ El botón "Analizar con IA" no aparece**
- **Causas**:
  - API key no configurada
  - El artículo es muy corto (<100 caracteres)
  - No se pudo extraer el texto del artículo
- **Solución**:
  - Configura tu API key primero
  - Intenta con artículos más largos

### News Cards

**❌ "Error al generar la news card"**
- **Causas**: Problema de CORS con la imagen o imagen no disponible
- **Solución**:
  - Intenta con otra noticia
  - Verifica que la imagen se cargue en el popup
  - Revisa los logs de la consola (F12)

**❌ El botón "Generar News Card" no aparece**
- **Causa**: No hay imagen disponible en la noticia
- **Solución**: Solo funciona cuando se detecta una imagen destacada

### Páginas Especiales

**❌ No funciona en `chrome://` o páginas internas**
- **Causa**: Limitación de seguridad de Chrome
- **Solución**: Las extensiones no pueden acceder a páginas internas del navegador (comportamiento normal)

---

## 🔐 Seguridad y Privacidad

### ✅ Compromisos de Privacidad

- **Sin recopilación de datos**: No almacenamos ni enviamos información personal
- **Procesamiento local**: Toda la extracción ocurre en tu navegador
- **API key segura**: Tu clave de Gemini se guarda solo en tu navegador local
- **Sin telemetría**: No rastreamos tu uso ni estadísticas
- **Código abierto**: Puedes auditar todo el código fuente
- **Permisos mínimos**: Solo `activeTab`, `scripting` y `storage`

### 🔒 Nota sobre Gemini AI

- El texto del artículo se envía a Google Gemini para análisis
- Esto ocurre solo cuando haces clic en "Analizar con IA"
- Se aplican los [Términos de Servicio de Google AI](https://ai.google.dev/terms)
- Tu API key y artículos no se almacenan en nuestros servidores (no tenemos servidores)

---

## 🎯 Casos de Uso

### 📚 Para Investigadores
- Recopila títulos e imágenes para bibliografías
- Genera cards visuales para presentaciones académicas
- Obtiene resúmenes rápidos de artículos largos

### 📰 Para Periodistas
- Verifica metadatos de artículos competencia
- Compara diferentes presentaciones de la misma noticia
- Genera contenido visual para stories y posts

### 📱 Para Community Managers
- Crea contenido visual rápido para redes sociales
- Comparte noticias con branding consistente
- Ahorra tiempo en diseño gráfico
- Incluye códigos QR para tráfico a fuentes

### 💼 Para Marketers
- Analiza cómo se presentan noticias de la industria
- Crea material visual para newsletters
- Genera resúmenes para reportes ejecutivos

### 👨‍💻 Para Desarrolladores
- Verifica implementación de Open Graph tags
- Prueba Schema.org markup
- Debug de metadatos sociales

---

## 🚧 Roadmap y Mejoras Futuras

### v2.2.0 - Personalización
- [ ] Temas de color para news cards
- [ ] Opciones de fuentes tipográficas
- [ ] Logo o marca de agua personalizable
- [ ] Vista previa en tiempo real

### v2.3.0 - Gestión de Datos
- [ ] Exportar a JSON/CSV
- [ ] Historial de noticias extraídas
- [ ] Copiar al portapapeles
- [ ] Base de datos local de artículos guardados

### v2.4.0 - Metadatos Extendidos
- [ ] Extracción de autor
- [ ] Fecha de publicación
- [ ] Tiempo estimado de lectura
- [ ] Categorías y tags
- [ ] Contador de palabras

### v3.0.0 - Integraciones
- [ ] Pocket / Instapaper integration
- [ ] Compartir directamente en redes sociales
- [ ] Traducción automática de títulos
- [ ] Soporte multi-idioma de interfaz
- [ ] Modo oscuro completo

---

## 📝 Changelog

### [2.1.0] - 2025-10-04

**✨ Nuevo**
- Integración completa con Google Gemini AI
- Resúmenes automáticos de artículos (máximo 250 palabras)
- Generación de 5 títulos alternativos creativos
- Módulo `gemini.js` para interacción con IA
- Gestión segura de API keys en `chrome.storage`

**🔧 Mejorado**
- Extracción del texto completo del artículo en `content.js`
- UI mejorada con sección de configuración
- Mejor manejo de errores en llamadas a API

### [1.2.0] - 2025-10-04

**✨ Nuevo**
- Tres opciones de posicionamiento para news cards
- Botones visuales para cambiar layout (izquierda/base/derecha)
- Posicionamiento inteligente por defecto según contenido
- Almacenamiento de preferencias de usuario

**🎨 Mejorado**
- Layout de columnas semi-transparentes
- Indicadores visuales de posición activa
- Transiciones suaves entre layouts

### [1.1.0] - 2025-10-02

**✨ Nuevo**
- Generador de News Cards profesionales
- Código QR con URL de la noticia
- Tipografía Georgia estilo periodístico
- Botón de descarga en formato PNG

### [1.0.0] - 2025-10-02

**🎉 Lanzamiento inicial**
- Extracción inteligente de títulos e imágenes
- Soporte para Open Graph, Twitter Cards, Schema.org
- Interfaz moderna con gradientes
- Manifest V3

Para el historial completo, consulta [CHANGELOG.md](./CHANGELOG.md) (archivo histórico)

---

## 📝 Licencia

Este proyecto está bajo la **Licencia MIT**. Eres libre de usar, modificar y distribuir este software.

```
MIT License - Copyright (c) 2025 News Extractor
```

Ver [LICENSE](./LICENSE) para más detalles.

---

## 👨‍💻 Contribuir

¡Las contribuciones son bienvenidas! Si quieres mejorar este proyecto:

### Proceso de Contribución

1. **Fork** el proyecto
2. **Crea una rama** para tu feature
   ```bash
   git checkout -b feature/AmazingFeature
   ```
3. **Commit** tus cambios
   ```bash
   git commit -m 'Add some AmazingFeature'
   ```
4. **Push** a la rama
   ```bash
   git push origin feature/AmazingFeature
   ```
5. **Abre un Pull Request**

### Guías de Estilo

- Usa JavaScript vanilla (sin frameworks)
- Comenta código complejo
- Sigue las convenciones de nombres existentes
- Prueba en múltiples sitios de noticias antes de enviar PR

### Reportar Bugs

Abre un issue con:
- Descripción clara del problema
- Pasos para reproducir
- Comportamiento esperado vs actual
- Screenshots si es relevante
- Versión de Chrome y sistema operativo

---

## 🙏 Agradecimientos

- **Google Gemini AI** - Por proporcionar la API de IA
- **QRServer** - Por el servicio gratuito de generación de QR
- **Open Graph Protocol** - Por el estándar de metadatos
- Comunidad de Chrome Extensions

---

## 📧 Contacto y Soporte

- **Issues**: [GitHub Issues](https://github.com/tu-usuario/news-extractor/issues)
- **Documentación**: Este README
- **Código fuente**: [GitHub Repository](https://github.com/tu-usuario/news-extractor)

---

## ⭐ ¿Te gusta el proyecto?

Si encuentras útil News Extractor:

- ⭐ Dale una estrella en GitHub
- 🐛 Reporta bugs para ayudar a mejorar
- 💡 Sugiere nuevas características
- 🔀 Contribuye con código
- 📢 Compártelo con otros

---

<div align="center">

**Desarrollado con ❤️ para facilitar la lectura y compartir noticias en internet**

[⬆ Volver arriba](#-news-extractor---chrome-extension)

</div>