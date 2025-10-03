# ✅ CHECKLIST DE VERIFICACIÓN - Integración IA

## 📋 Antes de Probar la Extensión

### 1. Archivos Creados/Modificados
- [ ] ✅ `gemini.js` existe
- [ ] ✅ `popup.js` actualizado (vacío y rellenado)
- [ ] ✅ `content.js` actualizado con extractArticleText()
- [ ] ✅ `manifest.json` tiene permiso "storage"
- [ ] ✅ `popup.html` tiene nueva UI
- [ ] ✅ `popup.css` tiene nuevos estilos

### 2. Recargar Extensión
- [ ] Ir a `chrome://extensions/`
- [ ] Encontrar "News Extractor"
- [ ] Clic en botón 🔄 "Recargar"
- [ ] Verificar que no hay errores en rojo

### 3. Obtener API Key
- [ ] Ir a https://aistudio.google.com/app/apikey
- [ ] Iniciar sesión con cuenta de Google
- [ ] Crear/obtener API key
- [ ] Copiar la clave

### 4. Configurar en la Extensión
- [ ] Abrir cualquier página web
- [ ] Clic en ícono de extensión
- [ ] Clic en botón ⚙️ (esquina superior derecha)
- [ ] Pegar API key
- [ ] Clic en "💾 Guardar API Key"
- [ ] Verificar mensaje: ✅ "API key configurada"

---

## 🧪 PRUEBAS BÁSICAS

### Prueba 1: Extracción de Contenido
- [ ] Ir a: https://www.bbc.com/news
- [ ] Abrir cualquier artículo
- [ ] Clic en ícono de extensión
- [ ] Verificar que muestra:
  - [ ] Título
  - [ ] Imagen
  - [ ] Fuente
  - [ ] URL

### Prueba 2: Botón de IA Visible
- [ ] Con el artículo abierto
- [ ] Verificar que aparece botón "🤖 Analizar con IA"
- [ ] Si no aparece:
  - [ ] Verificar que API key esté configurada
  - [ ] Verificar que el artículo tenga suficiente texto

### Prueba 3: Análisis con IA
- [ ] Clic en "🤖 Analizar con IA"
- [ ] Esperar 5-10 segundos
- [ ] Verificar que aparece:
  - [ ] Spinner de carga
  - [ ] Resumen generado
  - [ ] 5 títulos alternativos
  - [ ] Título original marcado como "ORIGINAL"

### Prueba 4: Selección de Opciones
- [ ] Leer el resumen generado
- [ ] Marcar checkbox "Incluir resumen en la news card"
- [ ] Seleccionar un título alternativo (clic en cualquiera)
- [ ] Verificar que se marca visualmente

### Prueba 5: Generar News Card
- [ ] Clic en "🎨 Generar News Card"
- [ ] Esperar generación
- [ ] Verificar que aparece:
  - [ ] Imagen de fondo
  - [ ] Título seleccionado
  - [ ] Resumen (si se marcó)
  - [ ] Código QR (esquina inferior derecha)

### Prueba 6: Descargar Card
- [ ] Clic en "💾 Descargar"
- [ ] Verificar que se descarga archivo PNG
- [ ] Abrir archivo descargado
- [ ] Verificar que todo se ve bien

---

## 🔍 VERIFICACIÓN DE CONSOLA

### Abrir DevTools
- [ ] Clic derecho en el ícono de extensión
- [ ] Seleccionar "Inspeccionar popup"
- [ ] Ir a pestaña "Console"

### Logs Esperados al Extraer
```
📰 Popup: Iniciando extracción...
📄 Popup: Pestaña activa: [URL]
📤 Popup: Enviando mensaje al content script...
📰 News Extractor: Recibida solicitud de extracción
✅ News Extractor: Datos extraídos: {title, image, articleText, ...}
📥 Popup: Respuesta recibida: {success: true, data: {...}}
✅ Popup: Mostrando contenido
```

### Logs Esperados al Analizar con IA
```
🤖 Analizando noticia con IA...
🤖 Enviando solicitud a Gemini API...
✅ Respuesta de Gemini API recibida
✅ Análisis completado: {summary, alternativeTitles: [...]}
```

### Logs Esperados al Generar Card
```
🎨 Generando news card...
Título seleccionado: [título]
Incluir resumen: true/false
✅ Imagen cargada: [width] x [height]
✅ Código QR agregado
✅ News card generada exitosamente
```

---

## ❌ ERRORES COMUNES Y SOLUCIONES

### Error: "API key no configurada"
**Causa:** No has guardado la API key  
**Solución:** 
- [ ] Ir a ⚙️ Configuración
- [ ] Pegar API key
- [ ] Guardar

### Error: "No se pudo comunicar con la página"
**Causa:** Content script no cargado  
**Solución:**
- [ ] Recargar la página web
- [ ] Recargar la extensión
- [ ] Intentar de nuevo

### Error: "Error de API: ..."
**Causa:** Problema con Gemini API  
**Solución:**
- [ ] Verificar API key válida
- [ ] Comprobar conexión a internet
- [ ] Esperar unos minutos (límite de rate)

### Botón "Analizar con IA" no aparece
**Causa:** API key no configurada o texto insuficiente  
**Solución:**
- [ ] Configurar API key primero
- [ ] Probar con artículos más largos
- [ ] Verificar en consola si hay errores

---

## 🎯 VERIFICACIÓN FINAL

### Funcionalidades Principales
- [ ] ✅ Extrae título de noticias
- [ ] ✅ Extrae imagen destacada
- [ ] ✅ Extrae texto completo del artículo
- [ ] ✅ Genera resumen con IA (max 250 palabras)
- [ ] ✅ Genera 5 títulos alternativos
- [ ] ✅ Permite seleccionar título
- [ ] ✅ Permite incluir resumen en card
- [ ] ✅ Genera news card personalizada
- [ ] ✅ Agrega código QR
- [ ] ✅ Descarga PNG de alta calidad

### Configuración
- [ ] ✅ Guarda API key en storage local
- [ ] ✅ Muestra estado de configuración
- [ ] ✅ Permite eliminar API key
- [ ] ✅ Validación de formato de API key

### UI/UX
- [ ] ✅ Botón de configuración visible (⚙️)
- [ ] ✅ Vista de configuración funcional
- [ ] ✅ Loading spinner al analizar
- [ ] ✅ Mensajes de error claros
- [ ] ✅ Selección visual de títulos
- [ ] ✅ Responsive y bien diseñado

---

## 📊 RESULTADOS ESPERADOS

### Extracción de Contenido
```javascript
{
  title: "Título de la noticia",
  image: "https://...",
  url: "https://...",
  siteName: "Nombre del sitio",
  articleText: "Texto completo del artículo...", // ✨ NUEVO
  timestamp: "2025-10-02T..."
}
```

### Análisis con IA
```javascript
{
  summary: "Resumen de 150-250 palabras...",
  alternativeTitles: [
    "Título alternativo 1",
    "Título alternativo 2",
    "Título alternativo 3",
    "Título alternativo 4",
    "Título alternativo 5"
  ]
}
```

---

## 🚀 SI TODO FUNCIONA

¡Felicidades! Tu extensión News Extractor con IA está lista para usar.

### Próximos Pasos:
1. **Probar** con diferentes sitios de noticias
2. **Experimentar** con los títulos generados
3. **Personalizar** el prompt (si lo deseas)
4. **Compartir** tus news cards

### Sitios Recomendados para Probar:
- ✅ BBC News: https://www.bbc.com/news
- ✅ CNN: https://www.cnn.com
- ✅ El País: https://elpais.com
- ✅ The Guardian: https://www.theguardian.com
- ✅ Reuters: https://www.reuters.com

---

## 📝 NOTAS ADICIONALES

### Límites de Gemini API (Plan Gratuito):
- 15 solicitudes/minuto
- 1,500 solicitudes/día
- 1 millón tokens/mes

### Performance:
- Extracción de contenido: < 1 segundo
- Análisis con IA: 3-10 segundos
- Generación de card: < 2 segundos

### Compatibilidad:
- ✅ Chrome
- ✅ Edge
- ✅ Brave
- ✅ Cualquier navegador basado en Chromium

---

**¿Todo listo?** ¡Empieza a crear news cards profesionales con IA! 🚀✨
