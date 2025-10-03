# Instrucciones de Actualización - Integración con IA

## ✅ Archivos Completados

1. **content.js** - ✅ Actualizado con extracción de texto del artículo
2. **manifest.json** - ✅ Permiso `storage` agregado
3. **gemini.js** - ✅ Creado con integración completa a Gemini API
4. **popup.html** - ✅ Actualizado con UI de configuración y resultados de IA
5. **popup.css** - ✅ Actualizado con estilos para nueva UI

## ⚠️ Archivo Pendiente

### popup.js - Requiere Actualización Manual

Debido al tamaño del archivo, necesitas actualizar `popup.js` manualmente. Sigue estos pasos:

### Opción 1: Reemplazo Completo (Recomendado)

1. Abre el archivo `popup.js` en tu editor
2. **ELIMINA** todo el contenido actual
3. Copia y pega el código del archivo `popup-NEW.js` (que está en esta carpeta)
4. Guarda el archivo

### Opción 2: Usando Git/Terminal

```powershell
cd "c:\Users\Gus\Desktop\Coding\news_extractor"
Remove-Item popup.js
Rename-Item popup-NEW.js popup.js
```

## 🔑 Cómo Obtener la API Key de Gemini

1. Ve a [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Inicia sesión con tu cuenta de Google
3. Haz clic en "Create API Key" o "Get API Key"
4. Copia la clave generada

## 🚀 Cómo Usar la Extensión

### Primera Vez:

1. Carga/recarga la extensión en Chrome
2. Abre una noticia en cualquier sitio web
3. Haz clic en el ícono de la extensión
4. Clic en el botón ⚙️ (Configuración) en la esquina superior derecha
5. Pega tu API key de Gemini
6. Clic en "💾 Guardar API Key"

### Uso Normal:

1. Abre cualquier artículo de noticia
2. Haz clic en el ícono de la extensión
3. La extensión extraerá automáticamente:
   - Título
   - Imagen destacada
   - Texto completo del artículo
4. Clic en "🤖 Analizar con IA"
5. Espera unos segundos mientras la IA procesa
6. Se mostrarán:
   - **Resumen** (máximo 250 palabras)
   - **5 Títulos Alternativos** creativos
7. Selecciona las opciones que desees:
   - Marca el checkbox para incluir el resumen en la card
   - Selecciona uno de los títulos (o mantén el original)
8. Clic en "🎨 Generar News Card"
9. Descarga tu news card personalizada

## ✨ Nuevas Funcionalidades

### Análisis con IA
- Resumen automático de máximo 250 palabras
- 5 títulos alternativos creativos
- Procesamiento mediante Gemini 2.0 Flash

### Gestión de API Key
- Almacenamiento seguro en chrome.storage
- Configuración desde la interfaz
- Validación de formato

### Interfaz Mejorada
- Vista de configuración integrada
- Selección de títulos con radio buttons
- Checkbox para incluir resumen
- Indicadores de estado

### News Cards Personalizadas
- Usa el título seleccionado (original o alternativo)
- Opción de incluir resumen debajo del título
- Código QR con enlace a la noticia original
- Diseño profesional con degradado

## 🐛 Solución de Problemas

### "API key no configurada"
- Ve a Configuración (⚙️) y agrega tu API key

### "No se encontró información de noticia"
- La página puede no ser un artículo de noticias
- Intenta con sitios como CNN, BBC, El País, etc.

### "Error al analizar con IA"
- Verifica que tu API key sea válida
- Asegúrate de tener conexión a internet
- Revisa la consola del navegador para más detalles

### Botón "Analizar con IA" no aparece
- Verifica que hayas configurado tu API key
- La página debe tener suficiente contenido de texto

## 📝 Notas Técnicas

- La API de Gemini puede tardar 3-10 segundos en responder
- El texto extraído se limpia automáticamente (sin ads, sidebars, etc.)
- La API key se almacena localmente en el navegador
- El resumen y títulos se generan en español automáticamente

## 🎯 Próximos Pasos Recomendados

1. Probar con diferentes sitios de noticias
2. Ajustar el prompt de Gemini si es necesario (en `gemini.js`)
3. Personalizar los estilos en `popup.css` según preferencias
4. Agregar más idiomas si se requiere

---

**¿Preguntas o problemas?** Revisa los logs de la consola del navegador (F12) para más información técnica.
