# 📰 News Extractor - Extensión de Google Chrome

Una extensión de Chrome que extrae automáticamente el titular y la imagen destacada de cualquier noticia en internet, tanto de páginas web estáticas como de aquellas renderizadas con JavaScript.

## ✨ Características

- 🎯 **Extracción Inteligente**: Detecta automáticamente el título y la imagen destacada de noticias
- 🌐 **Compatible con JavaScript**: Funciona con páginas estáticas y dinámicas (SPA, React, Vue, etc.)
- 🔍 **Múltiples Estrategias**: Utiliza Open Graph, Twitter Cards, Schema.org y selectores DOM
- 💅 **Interfaz Moderna**: Diseño limpio y profesional con gradientes y animaciones
- ⚡ **Rápido y Ligero**: Mínimo impacto en el rendimiento del navegador
- 🎨 **Generador de News Cards** _(NUEVO)_: Crea imágenes profesionales con titular integrado para redes sociales
- 🤖 **Análisis con IA** _(NUEVO)_: Integración con Google Gemini para generar resúmenes y títulos alternativos
- � **Posicionamiento Flexible** _(NUEVO)_: Elige dónde colocar los datos (columna izquierda, base o columna derecha)
- �📱 **Columnas Incrustadas con Resumen** _(NUEVO)_: Layout especial con columnas transparentes cuando se incluye el resumen (sin aumentar dimensiones)

## 🚀 Instalación

### Opción 1: Instalación en Modo Desarrollador

1. **Descarga o clona este repositorio**
   ```bash
   git clone https://github.com/tu-usuario/news-extractor.git
   ```

2. **Abre Google Chrome**

3. **Accede a las extensiones**
   - Escribe en la barra de direcciones: `chrome://extensions/`
   - O ve a `Menú (⋮) > Más herramientas > Extensiones`

4. **Activa el Modo de desarrollador**
   - Busca el interruptor en la esquina superior derecha
   - Actívalo

5. **Carga la extensión**
   - Haz clic en "Cargar extensión sin empaquetar"
   - Selecciona la carpeta `news_extractor`
   - La extensión aparecerá en tu barra de herramientas

### Opción 2: Crear los Iconos (Opcional)

Si quieres personalizar los iconos, necesitarás crear tres imágenes PNG:
- `icons/icon16.png` (16x16 píxeles)
- `icons/icon48.png` (48x48 píxeles)
- `icons/icon128.png` (128x128 píxeles)

Puedes usar cualquier herramienta de diseño gráfico o generadores online de iconos.

**Sugerencia rápida**: Puedes usar emojis como iconos temporales creando archivos SVG y convirtiéndolos a PNG:

```html
<!-- Guarda esto como icon.svg y conviértelo a PNG -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <text y="75" font-size="80">📰</text>
</svg>
```

## 📖 Uso

1. **Navega a cualquier página de noticias**
   - Por ejemplo: CNN, BBC, El País, Medium, blogs de noticias, etc.

2. **Haz clic en el icono de la extensión**
   - Lo encontrarás en la barra de herramientas de Chrome
   - Si no lo ves, haz clic en el icono de puzzle (🧩) y fija la extensión

3. **Visualiza la información extraída**
   - El popup mostrará el título de la noticia
   - La imagen destacada (si está disponible)
   - La fuente y la URL del artículo

4. **Genera una News Card** _(NUEVO)_ 🎨
   - Haz clic en el botón "🎨 Generar News Card"
   - La extensión creará una imagen profesional con **tres opciones de posicionamiento**:
     
     **📍 Posición: Base de la imagen (por defecto sin resumen)**
     - La imagen de la noticia como fondo
     - El titular integrado en la parte inferior con degradado oscuro
     - Código QR en la esquina inferior derecha con la URL de la noticia
     - **Mantiene las dimensiones originales de la imagen**
     
     **📍 Posición: Columna Derecha (por defecto con resumen)**
     - La imagen de la noticia como fondo completo
     - **Columna negra semi-transparente incrustada en el lado derecho** con:
       - El titular en la parte superior
       - El resumen (si está incluido) en el medio
       - El código QR centrado en la parte inferior
     - **Mantiene las dimensiones originales de la imagen**
     
     **📍 Posición: Columna Izquierda**
     - La imagen de la noticia como fondo completo
     - **Columna negra semi-transparente incrustada en el lado izquierdo** con:
       - El titular en la parte superior
       - El resumen (si está incluido) en el medio
       - El código QR centrado en la parte inferior
     - **Mantiene las dimensiones originales de la imagen**
     
   - **Cambiar posición de los datos:**
     - Después de generar la card, verás tres botones con iconos debajo de la imagen
     - Haz clic en el botón de posición que prefieras (izquierda, base o derecha)
     - La card se regenerará automáticamente con la nueva posición
     - Tu preferencia se guardará para las próximas cards
     
   - **Para usar el resumen generado por IA:**
     1. Haz clic en "🤖 Analizar con IA" (requiere API key de Gemini)
     2. Selecciona "Incluir resumen en la news card" ✅
     3. Opcionalmente elige un título alternativo generado por IA
     4. Elige la posición que prefieras según el contenido de tu imagen
     5. Haz clic en "🎨 Generar News Card"
   
   - Descarga la imagen en formato PNG
   - ¡Lista para compartir en redes sociales!
   - Cualquiera puede escanear el QR para leer la noticia completa

5. **Actualiza si es necesario**
   - Si la página carga contenido dinámicamente, usa el botón "🔄 Actualizar"

## 🔧 Cómo Funciona

La extensión utiliza múltiples estrategias para extraer información:

### Extracción del Título
1. **Open Graph**: `og:title`
2. **Twitter Cards**: `twitter:title`
3. **Schema.org JSON-LD**: `headline` o `name`
4. **Selectores CSS**: Busca elementos `<h1>` con clases comunes
5. **Fallback**: Usa el `<title>` de la página

### Extracción de Imagen
1. **Open Graph**: `og:image`
2. **Twitter Cards**: `twitter:image`
3. **Schema.org JSON-LD**: `image`
4. **Link rel**: `<link rel="image_src">`
5. **Selectores CSS**: Busca imágenes destacadas en el artículo
6. **Heurística**: Encuentra la primera imagen grande (>200px ancho)

## 📁 Estructura del Proyecto

```
news_extractor/
├── manifest.json          # Configuración de la extensión (Manifest V3)
├── popup.html            # HTML del popup
├── popup.css             # Estilos del popup
├── popup.js              # Lógica del popup
├── content.js            # Script que se inyecta en las páginas web
├── icons/                # Iconos de la extensión
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # Este archivo
```

## 🛠️ Tecnologías Utilizadas

- **Manifest V3**: La última versión del sistema de extensiones de Chrome
- **Content Scripts**: Para acceder al DOM de las páginas web
- **Chrome Extension APIs**: Para la comunicación entre componentes
- **Vanilla JavaScript**: Sin dependencias externas
- **CSS3**: Gradientes, animaciones y diseño responsive

## 🔍 Compatibilidad

- ✅ Google Chrome (versión 88+)
- ✅ Microsoft Edge (versión 88+)
- ✅ Brave Browser
- ✅ Opera (con algunas modificaciones)

## 🐛 Solución de Problemas

### La extensión no extrae información

1. **Recarga la página**: Algunas páginas necesitan recargarse después de instalar la extensión
2. **Verifica los permisos**: La extensión necesita acceso a la pestaña activa
3. **Páginas del navegador**: No funciona en `chrome://` o páginas internas
4. **JavaScript bloqueado**: Asegúrate de que JavaScript esté habilitado

### La imagen no se muestra

- Algunas páginas usan lazy loading o cargan imágenes dinámicamente
- Usa el botón "Actualizar" después de que la página cargue completamente
- Algunas imágenes pueden estar bloqueadas por CORS

### Error de comunicación

- Recarga la página donde quieres extraer la noticia
- Verifica que la extensión esté habilitada en `chrome://extensions/`
- Revisa la consola de desarrollador para más detalles

## 🔐 Privacidad

- ✅ **No recopila datos personales**
- ✅ **No envía información a servidores externos**
- ✅ **Todo el procesamiento es local**
- ✅ **Solo accede a la pestaña activa cuando se usa**
- ✅ **Código fuente abierto y auditable**

## 🚧 Mejoras Futuras

- [ ] Exportar información a JSON/CSV
- [ ] Historial de noticias extraídas
- [ ] Soporte para más metadatos (autor, fecha de publicación)
- [ ] Integración con servicios de lectura posterior (Pocket, Instapaper)
- [ ] Modo oscuro
- [ ] Traducción automática de títulos
- [ ] Compartir en redes sociales directamente desde la extensión
- [x] **Generador de News Cards** ✅ _(Completado)_
- [ ] Personalización del estilo de las News Cards (fuentes, colores)
- [ ] Agregar logo o marca de agua a las News Cards

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Siéntete libre de usar, modificar y distribuir.

## 👨‍💻 Autor

Desarrollado con ❤️ para facilitar la lectura de noticias en internet.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Haz fork del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📧 Contacto

Si tienes preguntas, sugerencias o encuentras algún bug, no dudes en abrir un issue en el repositorio.

---

⭐ Si te gusta este proyecto, dale una estrella en GitHub