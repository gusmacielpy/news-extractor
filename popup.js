// Script del popup para mostrar la información extraída

document.addEventListener('DOMContentLoaded', function() {
  // Elementos del DOM
  const loadingDiv = document.getElementById('loading');
  const contentDiv = document.getElementById('content');
  const errorDiv = document.getElementById('error');
  const titleElement = document.getElementById('title');
  const imageElement = document.getElementById('image');
  const imageContainer = document.getElementById('image-container');
  const sourceElement = document.getElementById('source');
  const urlElement = document.getElementById('url');
  const refreshButton = document.getElementById('refresh');
  const generateCardButton = document.getElementById('generateCard');
  const newsCardView = document.getElementById('newsCardView');
  const newsCardCanvas = document.getElementById('newsCardCanvas');
  const downloadCardButton = document.getElementById('downloadCard');
  const backToNewsButton = document.getElementById('backToNews');
  
  // Variable para almacenar los datos actuales
  let currentNewsData = null;

  /**
   * Muestra el estado de carga
   */
  function showLoading() {
    loadingDiv.classList.remove('hidden');
    contentDiv.classList.add('hidden');
    errorDiv.classList.add('hidden');
  }

  /**
   * Muestra el contenido extraído
   */
  function showContent(data) {
    loadingDiv.classList.add('hidden');
    contentDiv.classList.remove('hidden');
    errorDiv.classList.add('hidden');
    
    // Guardar los datos actuales
    currentNewsData = data;

    // Actualizar título
    if (data.title) {
      titleElement.textContent = data.title;
    } else {
      titleElement.textContent = 'Sin título disponible';
    }

    // Actualizar imagen
    if (data.image) {
      imageElement.src = data.image;
      imageElement.alt = data.title || 'Imagen destacada';
      imageContainer.classList.remove('hidden');
      
      // Manejar error de carga de imagen
      imageElement.onerror = function() {
        imageContainer.classList.add('hidden');
        generateCardButton.classList.add('hidden');
      };
      
      // Mostrar botón de generar card si hay imagen
      imageElement.onload = function() {
        generateCardButton.classList.remove('hidden');
      };
    } else {
      imageContainer.classList.add('hidden');
      generateCardButton.classList.add('hidden');
    }

    // Actualizar fuente
    if (data.siteName) {
      sourceElement.textContent = data.siteName;
    } else {
      sourceElement.textContent = 'Desconocida';
    }

    // Actualizar URL
    if (data.url) {
      urlElement.href = data.url;
      urlElement.textContent = truncateUrl(data.url);
    }
  }

  /**
   * Muestra un mensaje de error
   */
  function showError(message) {
    loadingDiv.classList.add('hidden');
    contentDiv.classList.add('hidden');
    errorDiv.classList.remove('hidden');

    if (message) {
      const errorDetail = errorDiv.querySelector('.error-detail');
      errorDetail.textContent = message;
    }
  }

  /**
   * Trunca una URL para mostrarla de forma más limpia
   */
  function truncateUrl(url) {
    try {
      const urlObj = new URL(url);
      const path = urlObj.pathname + urlObj.search;
      if (path.length > 40) {
        return urlObj.hostname + path.substring(0, 40) + '...';
      }
      return urlObj.hostname + path;
    } catch (e) {
      return url.length > 50 ? url.substring(0, 50) + '...' : url;
    }
  }

  /**
   * Extrae la información de la página actual
   */
  function extractNews() {
    console.log('📰 Popup: Iniciando extracción...');
    showLoading();

    // Obtener la pestaña activa
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      if (tabs.length === 0) {
        console.error('❌ Popup: No se encontró pestaña activa');
        showError('No se pudo acceder a la pestaña actual.');
        return;
      }

      const activeTab = tabs[0];
      console.log('📄 Popup: Pestaña activa:', activeTab.url);

      // Verificar que no sea una página del navegador
      if (activeTab.url.startsWith('chrome://') || 
          activeTab.url.startsWith('edge://') ||
          activeTab.url.startsWith('about:')) {
        console.warn('⚠️ Popup: Página del navegador detectada');
        showError('No se puede extraer información de páginas del navegador.');
        return;
      }

      console.log('📤 Popup: Enviando mensaje al content script...');
      
      // Enviar mensaje al content script
      chrome.tabs.sendMessage(
        activeTab.id,
        { action: 'extractNews' },
        function(response) {
          // Verificar si hubo un error
          if (chrome.runtime.lastError) {
            console.error('❌ Popup: Error de comunicación:', chrome.runtime.lastError);
            showError('No se pudo comunicar con la página. Intenta recargar la página.');
            return;
          }

          console.log('📥 Popup: Respuesta recibida:', response);

          // Procesar la respuesta
          if (response && response.success) {
            if (response.data.title || response.data.image) {
              console.log('✅ Popup: Mostrando contenido');
              showContent(response.data);
            } else {
              console.warn('⚠️ Popup: No se encontró información');
              showError('No se encontró información de noticia en esta página.');
            }
          } else {
            console.error('❌ Popup: Error en la respuesta:', response);
            showError(response && response.error ? response.error : 'Error desconocido.');
          }
        }
      );
    });
  }

  /**
   * Maneja el click en el botón de actualizar
   */
  refreshButton.addEventListener('click', function() {
    extractNews();
  });
  
  /**
   * Genera la news card con la imagen y el titular integrados
   */
  async function generateNewsCard() {
    if (!currentNewsData || !currentNewsData.image || !currentNewsData.title) {
      console.error('❌ No hay datos suficientes para generar la news card');
      return;
    }
    
    try {
      console.log('🎨 Generando news card...');
      
      // Cargar la imagen usando fetch para evitar problemas de CORS
      let imgSrc = currentNewsData.image;
      
      try {
        const response = await fetch(imgSrc);
        const blob = await response.blob();
        imgSrc = URL.createObjectURL(blob);
      } catch (error) {
        console.warn('⚠️ No se pudo cargar la imagen via fetch, intentando método directo:', error);
        // Si falla, intentaremos con el método directo
      }
      
      // Crear una imagen temporal para cargar la imagen de la noticia
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      // Esperar a que la imagen se cargue
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = imgSrc;
      });
      
      console.log('✅ Imagen cargada:', img.width, 'x', img.height);
      
      // Configurar el canvas con las dimensiones de la imagen
      const canvas = newsCardCanvas;
      const ctx = canvas.getContext('2d');
      
      // Establecer dimensiones del canvas
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Dibujar la imagen
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // Crear el degradado oscuro en la parte inferior
      const gradientHeight = Math.min(canvas.height * 0.4, 200); // 40% de la altura o 200px máximo
      const gradient = ctx.createLinearGradient(0, canvas.height - gradientHeight, 0, canvas.height);
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
      gradient.addColorStop(0.3, 'rgba(0, 0, 0, 0.4)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.85)');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, canvas.height - gradientHeight, canvas.width, gradientHeight);
      
      // Configurar el texto
      const title = currentNewsData.title;
      const padding = 30;
      const paddingBottom = 120; // Padding inferior para dar espacio al código QR
      const qrSize = 80; // Tamaño del código QR en píxeles
      const qrPadding = 20; // Separación del QR respecto a los bordes
      const maxWidth = canvas.width - (padding * 2);
      
      // Calcular el tamaño de fuente dinámicamente (reducido 15% para dar espacio al QR)
      let fontSize = Math.max(18, Math.min(42, canvas.width / 17));
      // Usar fuente tipo BBC/periódico: Georgia o serif
      ctx.font = `bold ${fontSize}px Georgia, 'Times New Roman', Times, serif`;
      
      // Dividir el texto en líneas que quepan en el ancho
      const words = title.split(' ');
      const lines = [];
      let currentLine = '';
      
      for (let word of words) {
        const testLine = currentLine + (currentLine ? ' ' : '') + word;
        const metrics = ctx.measureText(testLine);
        
        if (metrics.width > maxWidth && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      }
      if (currentLine) {
        lines.push(currentLine);
      }
      
      // Limitar a máximo 4 líneas
      const maxLines = 4;
      if (lines.length > maxLines) {
        lines.length = maxLines;
        lines[maxLines - 1] = lines[maxLines - 1].slice(0, -3) + '...';
      }
      
      // Calcular la altura total del texto
      const lineHeight = fontSize * 1.3;
      const textHeight = lines.length * lineHeight;
      const startY = canvas.height - paddingBottom - textHeight + fontSize;
      
      // Dibujar el texto con contorno
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      
      lines.forEach((line, index) => {
        const y = startY + (index * lineHeight);
        
        // Contorno oscuro (más grueso)
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.lineWidth = 4;
        ctx.strokeText(line, padding, y);
        
        // Texto blanco
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(line, padding, y);
      });
      
      // Generar y dibujar el código QR con la URL de la noticia
      if (currentNewsData.url) {
        console.log('🔲 Generando código QR para:', currentNewsData.url);
        
        // Crear imagen del QR code usando la API de qrserver.com
        const qrImg = new Image();
        qrImg.crossOrigin = 'anonymous';
        
        // URL de la API con parámetros optimizados
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encodeURIComponent(currentNewsData.url)}&bgcolor=ffffff&color=000000&qzone=1&format=png`;
        
        // Esperar a que el QR se cargue y dibujarlo
        await new Promise((resolve, reject) => {
          qrImg.onload = () => {
            // Posición: esquina inferior derecha
            const qrX = canvas.width - qrSize - qrPadding;
            const qrY = canvas.height - qrSize - qrPadding;
            
            // Dibujar un fondo blanco con borde para el QR (mejor contraste)
            const qrBgPadding = 5;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
            ctx.fillRect(
              qrX - qrBgPadding, 
              qrY - qrBgPadding, 
              qrSize + (qrBgPadding * 2), 
              qrSize + (qrBgPadding * 2)
            );
            
            // Dibujar el código QR
            ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
            
            console.log('✅ Código QR agregado exitosamente');
            resolve();
          };
          
          qrImg.onerror = () => {
            console.warn('⚠️ No se pudo cargar el código QR, continuando sin él');
            resolve(); // No rechazamos, solo continuamos sin QR
          };
          
          qrImg.src = qrUrl;
        });
      }
      
      console.log('✅ News card generada exitosamente');
      
      // Liberar el objeto URL si lo creamos
      if (imgSrc.startsWith('blob:')) {
        URL.revokeObjectURL(imgSrc);
      }
      
      // Mostrar la vista de la news card
      document.querySelector('.container').classList.add('hidden');
      newsCardView.classList.remove('hidden');
      
    } catch (error) {
      console.error('❌ Error al generar la news card:', error);
      alert('Error al generar la news card. Verifica que la imagen se pueda cargar correctamente.');
    }
  }
  
  /**
   * Descarga la news card generada
   */
  function downloadNewsCard() {
    try {
      const canvas = newsCardCanvas;
      const link = document.createElement('a');
      
      // Crear un nombre de archivo limpio
      const fileName = currentNewsData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .substring(0, 50);
      
      link.download = `news-card-${fileName}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      
      console.log('✅ News card descargada');
    } catch (error) {
      console.error('❌ Error al descargar la news card:', error);
      alert('Error al descargar la imagen.');
    }
  }
  
  /**
   * Vuelve a la vista de noticias
   */
  function backToNews() {
    newsCardView.classList.add('hidden');
    document.querySelector('.container').classList.remove('hidden');
  }
  
  // Event listeners para los nuevos botones
  generateCardButton.addEventListener('click', generateNewsCard);
  downloadCardButton.addEventListener('click', downloadNewsCard);
  backToNewsButton.addEventListener('click', backToNews);

  // Extraer información al abrir el popup
  extractNews();
});