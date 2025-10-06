# 🚀 Guía Rápida - News Extractor

## Instalación en 3 Pasos

### 1️⃣ Preparar los Archivos
✅ Los iconos ya están generados en la carpeta `icons/`
✅ Todos los archivos necesarios están listos

### 2️⃣ Cargar en Chrome

1. Abre Chrome y ve a: `chrome://extensions/`
2. Activa el **Modo de desarrollador** (esquina superior derecha)
3. Haz clic en **"Cargar extensión sin empaquetar"**
4. Selecciona la carpeta `news_extractor`
5. ¡Listo! La extensión aparecerá en tu barra de herramientas

### 3️⃣ Probar la Extensión

**Opción A: Usar la página de prueba incluida**
1. Abre el archivo `test-page.html` en Chrome
2. Haz clic en el icono de la extensión
3. Verás el título y la imagen extraídos

**Opción B: Probar en sitios reales**
1. Ve a cualquiera de estos sitios:
   - https://www.cnn.com/
   - https://www.bbc.com/news
   - https://techcrunch.com/
   - https://medium.com/
2. Abre cualquier artículo
3. Haz clic en el icono de la extensión
4. ¡Magia! 🎉

## 📱 Cómo Usar la Extensión

### El Popup
Cuando haces clic en el icono, verás:

```
┌─────────────────────────────────┐
│     📰 News Extractor           │
├─────────────────────────────────┤
│                                 │
│  [Título de la Noticia]        │
│                                 │
│  [Imagen Destacada]            │
│                                 │
│  Fuente: [Nombre del Sitio]    │
│  URL: [enlace]                 │
│                                 │
│  [ 🔄 Actualizar ]             │
│  [ 🎨 Generar News Card ]      │
└─────────────────────────────────┘
```

### Nueva Funcionalidad: News Cards 🎨

**¿Qué es una News Card?**
Una imagen compuesta que combina la imagen de la noticia con el titular superpuesto y un código QR para acceder a la fuente, listo para compartir en redes sociales.

**Características:**
- 📍 **Posicionamiento flexible de datos** (columna izquierda, base o columna derecha)
- ✨ Titular integrado con tipografía profesional
- 🌓 Columnas semi-transparentes o degradado oscuro según posición
- 🖋️ Contorno oscuro en las letras para mayor contraste
- 🔲 Código QR con la URL de la noticia
- 📝 Tipografía profesional estilo periodístico (Georgia)
- 📥 Descarga directa en formato PNG
- 📱 Listo para compartir en cualquier red social
- 💾 Guarda tu preferencia de posición

**Opciones de Posicionamiento:**

1. **📍 Columna Izquierda**
   - Columna negra semi-transparente en el lado izquierdo (30% del ancho)
   - Ideal para imágenes con contenido importante a la derecha
   - Titular, resumen (opcional) y QR en la columna

2. **📍 Base de la Imagen** (por defecto sin resumen)
   - Degradado oscuro en la parte inferior
   - Titular superpuesto sobre la imagen
   - QR en esquina inferior derecha
   - Ideal para imágenes con horizonte o espacio inferior

3. **📍 Columna Derecha** (por defecto con resumen)
   - Columna negra semi-transparente en el lado derecho (30% del ancho)
   - Ideal para imágenes con contenido importante a la izquierda
   - Titular, resumen (opcional) y QR en la columna

**Cómo Generar una News Card:**
1. Haz clic en el icono de la extensión en una noticia
2. Espera a que se extraiga el título y la imagen
3. (Opcional) Haz clic en **"🤖 Analizar con IA"** para generar resumen y títulos alternativos
4. (Opcional) Selecciona "Incluir resumen" y/o elige un título alternativo
5. Haz clic en el botón **"🎨 Generar News Card"**
6. Verás la vista previa de la news card generada
7. **Elige la posición que prefieras:**
   - Haz clic en el botón de **Columna Izquierda** (📍)
   - Haz clic en el botón de **Base** (📍)
   - Haz clic en el botón de **Columna Derecha** (📍)
   - La card se regenerará automáticamente
8. Haz clic en **"💾 Descargar"** para guardar la imagen
9. Usa **"← Volver"** para regresar a la vista de extracción

**Posicionamiento Inteligente:**
- Sin resumen: por defecto usa **base de la imagen**
- Con resumen: por defecto usa **columna derecha**
- Tu última selección se guarda automáticamente

**Ejemplo de Uso:**
```
[Vista de Extracción] 
    ↓
[Click en "Analizar con IA"] (opcional)
    ↓
[Seleccionar resumen y/o título]
    ↓
[Click en "Generar News Card"]
    ↓
[Vista Previa con opciones de posición]
    ↓
[Elegir posición: izquierda/base/derecha]
    ↓
[Descargar] → news-card-titulo-de-la-noticia.png
```

### Funciones de los Botones

**🔄 Actualizar**
- Si la página carga contenido dinámicamente
- Si cambiaste de artículo sin cerrar el popup
- Si quieres forzar una nueva extracción

**🎨 Generar News Card** (Nuevo)
- Crea una imagen combinada con titular y foto
- Solo aparece cuando hay imagen disponible
- Genera una imagen lista para compartir

## 🎯 Casos de Uso

### Para Investigadores
- Guarda rápidamente títulos e imágenes de artículos
- Recopila fuentes para bibliografías
- **Nuevo:** Genera news cards para presentaciones

### Para Periodistas
- Verifica metadatos de artículos
- Compara cómo diferentes sitios presentan la misma noticia
- **Nuevo:** Crea cards visuales para compartir en redes

### Para Redes Sociales
- Obtén títulos e imágenes optimizados para compartir
- Verifica qué información se mostrará al compartir
- **Nuevo:** Genera imágenes profesionales con titular integrado

### Para Community Managers
- **Nuevo:** Crea contenido visual rápido para redes sociales
- **Nuevo:** Comparte noticias con branding consistente
- **Nuevo:** Ahorra tiempo en diseño gráfico

### Para Desarrolladores
- Verifica Open Graph tags
- Prueba Schema.org markup
- Debug meta tags de artículos

## ⚙️ Tecnologías que Detecta

La extensión intenta extraer información en este orden:

### Para Títulos:
1. ✅ `og:title` (Open Graph)
2. ✅ `twitter:title` (Twitter Cards)
3. ✅ `<meta name="title">`
4. ✅ Schema.org JSON-LD (`headline`)
5. ✅ Selectores CSS (`h1.article-title`, etc.)
6. ✅ `<title>` de la página

### Para Imágenes:
1. ✅ `og:image` (Open Graph)
2. ✅ `twitter:image` (Twitter Cards)
3. ✅ Schema.org JSON-LD (`image`)
4. ✅ `<link rel="image_src">`
5. ✅ Imágenes destacadas en `<article>`
6. ✅ Primera imagen grande (>200px ancho)

## 🔧 Solución Rápida de Problemas

### "No se pudo extraer información"
- **Causa:** La página no tiene metadatos de artículo
- **Solución:** No todas las páginas son artículos de noticias

### La imagen no aparece
- **Causa:** Lazy loading o CORS
- **Solución:** Usa el botón "Actualizar" después de que la página cargue

### "No se puede comunicar con la página"
- **Causa:** La extensión se instaló después de abrir la página
- **Solución:** Recarga la página (F5)

### No funciona en páginas chrome://
- **Causa:** Las extensiones no pueden acceder a páginas internas de Chrome
- **Solución:** Es una limitación de seguridad (normal)

### El botón "Generar News Card" no aparece
- **Causa:** No hay imagen disponible en la noticia
- **Solución:** Solo funciona cuando hay imagen destacada

### Error al generar la News Card
- **Causa:** Problemas de CORS con la imagen externa
- **Solución:** La extensión intenta múltiples métodos, algunos sitios bloquean esto por seguridad

## 🎨 Personalización

### Cambiar los Iconos
1. Edita `generate_icons.ps1`
2. Cambia la letra "N" por otra cosa
3. Modifica los colores del gradiente
4. Ejecuta el script de nuevo

### Cambiar el Estilo del Popup
- Edita `popup.css`
- Cambia colores en los gradientes
- Ajusta tamaños de fuente
- Modifica el ancho del popup (línea 12)

### Añadir Más Información
Puedes modificar `content.js` para extraer:
- Fecha de publicación
- Autor
- Categoría
- Tiempo de lectura
- etc.

## 📊 Estadísticas del Proyecto

- **Archivos:** 8 principales
- **Líneas de código:** ~800
- **Tecnologías:** HTML, CSS, JavaScript (Vanilla)
- **Manifest:** V3 (última versión)
- **Permisos:** Solo `activeTab` y `scripting`

## 🔒 Seguridad y Privacidad

✅ **No recopila datos**
✅ **No envía información a internet**
✅ **Todo el procesamiento es local**
✅ **Código abierto y auditable**
✅ **Permisos mínimos necesarios**

## 🌟 Próximos Pasos

Ahora que tienes la extensión funcionando, puedes:

1. **Probarla en diferentes sitios web**
2. **Modificar el diseño a tu gusto**
3. **Añadir nuevas funcionalidades**
4. **Compartirla con amigos**
5. **Contribuir al proyecto en GitHub**

## 💡 Tips Adicionales

### Acceso Rápido
Fija la extensión para acceso rápido:
1. Haz clic en el icono de puzzle (🧩) en la barra de herramientas
2. Busca "News Extractor"
3. Haz clic en el icono de pin 📌

### Atajos de Teclado (Opcional)
Puedes configurar un atajo en:
`chrome://extensions/shortcuts`

### Debugging
Para ver logs de la extensión:
1. Click derecho en el icono → Inspeccionar popup
2. Ve a la consola para ver mensajes de debug

---

## 📞 ¿Necesitas Ayuda?

Si tienes problemas:
1. Lee el `README.md` completo
2. Revisa `INSTALACION.md`
3. Abre un issue en GitHub
4. Revisa la consola de desarrollador

---

**¡Disfruta extrayendo noticias! 📰✨**