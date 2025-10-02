# 🚀 Guía de Instalación Rápida

## Opción 1: Instalación Directa (SIN Iconos)

Si quieres probar la extensión rápidamente sin preocuparte por los iconos:

1. **Comenta las líneas de iconos en `manifest.json`**:

```json
{
  "manifest_version": 3,
  "name": "News Extractor",
  "version": "1.0.0",
  "description": "Extrae el titular y la imagen destacada de cualquier noticia en internet",
  "permissions": [
    "activeTab",
    "scripting"
  ],
  "action": {
    "default_popup": "popup.html"
    // Comenta estas líneas temporalmente:
    // "default_icon": {
    //   "16": "icons/icon16.png",
    //   "48": "icons/icon48.png",
    //   "128": "icons/icon128.png"
    // }
  },
  // Comenta estas líneas también:
  // "icons": {
  //   "16": "icons/icon16.png",
  //   "48": "icons/icon48.png",
  //   "128": "icons/icon128.png"
  // },
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["content.js"],
      "run_at": "document_idle"
    }
  ]
}
```

2. **Carga la extensión en Chrome**:
   - Abre `chrome://extensions/`
   - Activa "Modo de desarrollador"
   - Haz clic en "Cargar extensión sin empaquetar"
   - Selecciona la carpeta del proyecto
   - ¡Listo! La extensión funcionará con el icono predeterminado de Chrome

## Opción 2: Con Iconos PNG (Recomendado)

### Método A: Usando Python (Automático)

1. **Instala las dependencias de Python**:
```bash
pip install Pillow cairosvg
```

2. **Ejecuta el script**:
```bash
python create_icons.py
```

3. **Carga la extensión** en Chrome como se indica arriba

### Método B: Crear Iconos Manualmente

1. **Usa un generador online**:
   - Ve a: https://www.favicon-generator.org/
   - Sube una imagen o emoji
   - Descarga los PNG en diferentes tamaños
   - Renómbralos a `icon16.png`, `icon48.png`, `icon128.png`
   - Colócalos en la carpeta `icons/`

2. **O usa cualquier editor de imágenes**:
   - GIMP, Photoshop, Paint.NET, etc.
   - Crea 3 imágenes cuadradas: 16x16, 48x48, 128x128 píxeles
   - Guárdalas en la carpeta `icons/`

### Método C: Usar Iconos de Emoji Simple

1. **Ve a un sitio de emoji a PNG**:
   - https://emoji-css.afeld.me/emoji.html
   - https://www.emojiall.com/

2. **Descarga el emoji 📰 en diferentes tamaños**

3. **Renombra y coloca en `icons/`**

## Opción 3: Descargar Iconos Pre-hechos

Si prefieres, puedes descargar iconos gratuitos:

- **Flaticon**: https://www.flaticon.com/search?word=newspaper
- **Icons8**: https://icons8.com/icons/set/newspaper
- **Iconfinder**: https://www.iconfinder.com/search?q=news

Descarga iconos en formato PNG en los tamaños 16x16, 48x48 y 128x128.

## ✅ Verificar la Instalación

1. Abre Chrome y ve a una página de noticias (ej: CNN, BBC, Medium)
2. Haz clic en el icono de la extensión en la barra de herramientas
3. Deberías ver el popup con el título y la imagen de la noticia

## 🐛 Problemas Comunes

### "Error al cargar la extensión"
- Verifica que todos los archivos estén en la carpeta correcta
- Si faltan los iconos, usa la Opción 1 (sin iconos)

### "No se puede comunicar con la página"
- Recarga la página web
- Asegúrate de que el `content.js` esté en la raíz del proyecto

### El popup no se muestra
- Verifica que `popup.html`, `popup.js` y `popup.css` existan
- Revisa la consola de desarrollador del popup (click derecho > Inspeccionar)

## 📝 Después de la Instalación

Una vez instalada, la extensión funcionará automáticamente en cualquier página web. Simplemente:

1. Navega a cualquier artículo de noticias
2. Haz clic en el icono de la extensión
3. ¡Disfruta de la información extraída!

## 🎯 Sitios de Prueba Recomendados

- https://www.cnn.com/
- https://www.bbc.com/news
- https://medium.com/
- https://techcrunch.com/
- https://www.theverge.com/
- Blogs de WordPress
- Sitios de noticias locales

---

💡 **Tip**: Si modificas algún archivo de la extensión, recuerda hacer clic en el botón de "Actualizar" (🔄) en `chrome://extensions/` para recargar los cambios.