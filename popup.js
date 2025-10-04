// Script del popup para mostrar la información extraída y analizar con IA

document.addEventListener('DOMContentLoaded', async function() {
  // Elementos del DOM - Vista principal
  const mainContainer = document.querySelector('.container');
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
  const analyzeWithAIButton = document.getElementById('analyzeWithAI');
  
  // Elementos de configuración
  const configBtn = document.getElementById('configBtn');
  const configView = document.getElementById('configView');
  const backFromConfigBtn = document.getElementById('backFromConfigBtn');
  const apiKeyInput = document.getElementById('apiKeyInput');
  const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
  const clearApiKeyBtn = document.getElementById('clearApiKeyBtn');
  const toggleApiKeyVisibility = document.getElementById('toggleApiKeyVisibility');
  const statusIndicator = document.getElementById('statusIndicator');
  const statusText = document.getElementById('statusText');
  
  // Elementos de IA
  const aiSection = document.getElementById('aiSection');
  const aiLoading = document.getElementById('aiLoading');
  const aiResults = document.getElementById('aiResults');
  const aiError = document.getElementById('aiError');
  const aiErrorDetail = document.getElementById('aiErrorDetail');
  const summaryText = document.getElementById('summaryText');
  const useSummaryCheckbox = document.getElementById('useSummaryCheckbox');
  const titleOptions = document.getElementById('titleOptions');
  
  // Elementos de News Card
  const newsCardView = document.getElementById('newsCardView');
  const newsCardCanvas = document.getElementById('newsCardCanvas');
  const downloadCardButton = document.getElementById('downloadCard');
  const backToNewsButton = document.getElementById('backToNews');
  
  // Variables globales
  let currentNewsData = null;
  let aiAnalysisData = null;
  let selectedTitleIndex = -1; // -1 significa usar el título original
  
  // Inicializar el servicio de Gemini
  await geminiService.initialize();
  await updateApiKeyStatus();

  /**
   * Actualiza el estado visual de la API key
   */
  async function updateApiKeyStatus() {
    const hasKey = geminiService.hasApiKey();
    
    if (hasKey) {
      statusIndicator.textContent = '✅';
      statusText.textContent = 'API key configurada';
      clearApiKeyBtn.classList.remove('hidden');
      apiKeyInput.value = '';
    } else {
      statusIndicator.textContent = '❌';
      statusText.textContent = 'API key no configurada';
      clearApiKeyBtn.classList.add('hidden');
    }
  }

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
    aiAnalysisData = null; // Reset análisis IA
    selectedTitleIndex = -1;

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
      
      imageElement.onerror = function() {
        imageContainer.classList.add('hidden');
        generateCardButton.classList.add('hidden');
      };
      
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
    
    // Mostrar/ocultar botón de analizar con IA
    const hasApiKey = geminiService.hasApiKey();
    const hasArticleText = data.articleText && data.articleText.length > 100;
    
    if (hasApiKey && hasArticleText) {
      analyzeWithAIButton.classList.remove('hidden');
      aiSection.classList.remove('hidden');
      hideAIResults();
      hideAIError();
    } else {
      analyzeWithAIButton.classList.add('hidden');
      aiSection.classList.add('hidden');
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

    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      if (tabs.length === 0) {
        console.error('❌ Popup: No se encontró pestaña activa');
        showError('No se pudo acceder a la pestaña actual.');
        return;
      }

      const activeTab = tabs[0];
      console.log('📄 Popup: Pestaña activa:', activeTab.url);

      if (activeTab.url.startsWith('chrome://') || 
          activeTab.url.startsWith('edge://') ||
          activeTab.url.startsWith('about:')) {
        console.warn('⚠️ Popup: Página del navegador detectada');
        showError('No se puede extraer información de páginas del navegador.');
        return;
      }

      console.log('📤 Popup: Enviando mensaje al content script...');
      
      chrome.tabs.sendMessage(
        activeTab.id,
        { action: 'extractNews' },
        function(response) {
          if (chrome.runtime.lastError) {
            console.error('❌ Popup: Error de comunicación:', chrome.runtime.lastError);
            showError('No se pudo comunicar con la página. Intenta recargar la página.');
            return;
          }

          console.log('📥 Popup: Respuesta recibida:', response);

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
   * Analiza la noticia con IA
   */
  async function analyzeWithAI() {
    if (!currentNewsData) {
      console.error('❌ No hay datos de noticia para analizar');
      return;
    }

    if (!geminiService.hasApiKey()) {
      alert('⚠️ Primero configura tu API key de Gemini en la configuración.');
      showConfigView();
      return;
    }

    console.log('🤖 Analizando noticia con IA...');
    
    showAILoading();
    hideAIError();
    hideAIResults();
    
    try {
      const analysis = await geminiService.analyzeNews(currentNewsData);
      console.log('✅ Análisis completado:', analysis);
      
      aiAnalysisData = analysis;
      displayAIResults(analysis);
      
    } catch (error) {
      console.error('❌ Error al analizar con IA:', error);
      showAIError(error.message);
    } finally {
      hideAILoading();
    }
  }

  /**
   * Muestra el loading de IA
   */
  function showAILoading() {
    aiLoading.classList.remove('hidden');
  }

  /**
   * Oculta el loading de IA
   */
  function hideAILoading() {
    aiLoading.classList.add('hidden');
  }

  /**
   * Muestra los resultados del análisis de IA
   */
  function displayAIResults(analysis) {
    // Mostrar resumen con contador de palabras
    summaryText.textContent = analysis.summary;
    useSummaryCheckbox.checked = false;
    
    // Calcular y mostrar el conteo de palabras
    const wordCount = countWords(analysis.summary);
    const wordCountElement = document.getElementById('summaryWordCount');
    if (wordCountElement) {
      wordCountElement.textContent = `${wordCount} palabras`;
      
      // Cambiar color según límite
      if (wordCount <= 250) {
        wordCountElement.style.color = '#28a745'; // Verde
      } else {
        wordCountElement.style.color = '#dc3545'; // Rojo
      }
    }
    
    // Mostrar títulos alternativos
    titleOptions.innerHTML = '';
    
    // Agregar opción del título original
    const originalOption = createTitleOption(-1, currentNewsData.title, true);
    titleOptions.appendChild(originalOption);
    
    // Agregar títulos alternativos
    analysis.alternativeTitles.forEach((title, index) => {
      const option = createTitleOption(index, title, false);
      titleOptions.appendChild(option);
    });
    
    aiResults.classList.remove('hidden');
  }

  /**
   * Cuenta las palabras en un texto
   */
  function countWords(text) {
    if (!text || typeof text !== 'string') {
      return 0;
    }
    
    const cleanText = text.trim().replace(/\s+/g, ' ');
    const words = cleanText.split(' ').filter(word => word.length > 0);
    return words.length;
  }

  /**
   * Crea un elemento de opción de título
   */
  function createTitleOption(index, title, isOriginal) {
    const div = document.createElement('div');
    div.className = 'title-option';
    if (index === selectedTitleIndex) {
      div.classList.add('selected');
    }
    
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'titleOption';
    radio.value = index;
    radio.id = `title-${index}`;
    radio.checked = index === selectedTitleIndex;
    
    const label = document.createElement('label');
    label.htmlFor = `title-${index}`;
    label.textContent = title;
    
    if (isOriginal) {
      const badge = document.createElement('span');
      badge.className = 'title-badge';
      badge.textContent = 'ORIGINAL';
      label.appendChild(badge);
    }
    
    div.appendChild(radio);
    div.appendChild(label);
    
    // Event listeners
    div.addEventListener('click', function() {
      selectedTitleIndex = parseInt(index);
      
      // Actualizar selección visual
      document.querySelectorAll('.title-option').forEach(opt => {
        opt.classList.remove('selected');
      });
      div.classList.add('selected');
      
      // Marcar radio button
      radio.checked = true;
    });
    
    radio.addEventListener('change', function() {
      if (this.checked) {
        selectedTitleIndex = parseInt(index);
      }
    });
    
    return div;
  }

  /**
   * Oculta los resultados de IA
   */
  function hideAIResults() {
    aiResults.classList.add('hidden');
  }

  /**
   * Muestra un error de IA
   */
  function showAIError(message) {
    aiErrorDetail.textContent = message;
    aiError.classList.remove('hidden');
  }

  /**
   * Oculta el error de IA
   */
  function hideAIError() {
    aiError.classList.add('hidden');
  }

  /**
   * Obtiene el título seleccionado por el usuario
   */
  function getSelectedTitle() {
    if (selectedTitleIndex === -1 || !aiAnalysisData) {
      return currentNewsData.title;
    }
    return aiAnalysisData.alternativeTitles[selectedTitleIndex];
  }

  /**
   * Obtiene el resumen si está seleccionado
   */
  function getSelectedSummary() {
    if (useSummaryCheckbox.checked && aiAnalysisData) {
      return aiAnalysisData.summary;
    }
    return null;
  }

  /**
   * Genera la news card con la imagen y el titular integrados
   */
  async function generateNewsCard() {
    if (!currentNewsData || !currentNewsData.image) {
      console.error('❌ No hay datos suficientes para generar la news card');
      return;
    }
    
    const titleToUse = getSelectedTitle();
    const summaryToUse = getSelectedSummary();
    
    try {
      console.log('🎨 Generando news card...');
      console.log('Título seleccionado:', titleToUse);
      console.log('Incluir resumen:', !!summaryToUse);
      
      // Cargar la imagen
      let imgSrc = currentNewsData.image;
      
      try {
        const response = await fetch(imgSrc);
        const blob = await response.blob();
        imgSrc = URL.createObjectURL(blob);
      } catch (error) {
        console.warn('⚠️ No se pudo cargar la imagen via fetch, intentando método directo:', error);
      }
      
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = imgSrc;
      });
      
      console.log('✅ Imagen cargada:', img.width, 'x', img.height);
      
      const canvas = newsCardCanvas;
      const ctx = canvas.getContext('2d');
      
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Dibujar la imagen
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // ==== SISTEMA DE LAYOUT ADAPTATIVO ====
      // Dimensiones base
      const W = canvas.width;
      const H = canvas.height;
      
      console.log('📐 Dimensiones de imagen:', W, 'x', H);
      
      // Padding y márgenes (2.5% del ancho, mínimo 15px)
      const padding = Math.max(15, Math.round(W * 0.025));
      
      // Tamaño del QR (10% del ancho, mínimo 70px, máximo 140px)
      const qrSize = Math.round(Math.min(140, Math.max(70, W * 0.10)));
      const qrMargin = padding;
      
      // QR se posiciona en esquina inferior derecha
      const qrX = W - qrSize - qrMargin;
      const qrY = H - qrSize - qrMargin;
      
      // Área de texto: ocupa todo el ancho MENOS el área del QR
      const textMarginRight = qrSize + (qrMargin * 2); // Espacio reservado para QR
      const textMaxWidth = W - (padding * 2) - textMarginRight;
      
      // Tamaño de fuente: 3.5% del ancho (mínimo 18px, máximo 65px)
      const baseFontSize = Math.round(W * 0.035);
      const fontSize = Math.min(65, Math.max(18, baseFontSize));
      const lineHeight = fontSize * 1.3;
      
      // Calcular altura necesaria para el texto ANTES de dibujar
      ctx.font = `bold ${fontSize}px Georgia, 'Times New Roman', Times, serif`;
      const titleLines = wrapText(ctx, titleToUse, textMaxWidth);
      
      // Limitar a máximo 3 líneas para títulos
      const maxLines = summaryToUse ? 2 : 3;
      const finalTitleLines = titleLines.slice(0, maxLines);
      if (titleLines.length > maxLines) {
        finalTitleLines[maxLines - 1] = finalTitleLines[maxLines - 1].substring(0, finalTitleLines[maxLines - 1].length - 3) + '...';
      }
      
      // Calcular altura total del texto
      let totalTextHeight = finalTitleLines.length * lineHeight + (padding * 2);
      
      if (summaryToUse) {
        const summaryFontSize = Math.round(fontSize * 0.5);
        const summaryLineHeight = summaryFontSize * 1.3;
        totalTextHeight += (2 * summaryLineHeight) + (padding * 0.8); // 2 líneas de resumen
      }
      
      // El degradado debe cubrir al menos el área del texto + margen
      const gradientHeight = Math.max(totalTextHeight, Math.round(H * 0.35));
      
      console.log('📊 Valores calculados:');
      console.log('  - Padding:', padding, 'px');
      console.log('  - QR Size:', qrSize, 'px');
      console.log('  - Text Width:', textMaxWidth, 'px');
      console.log('  - Font Size:', fontSize, 'px');
      console.log('  - Gradient Height:', gradientHeight, 'px');
      console.log('  - Text Height:', totalTextHeight, 'px');
      
      // Dibujar degradado DESPUÉS de calcular altura necesaria
      const gradient = ctx.createLinearGradient(0, H - gradientHeight, 0, H);
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
      gradient.addColorStop(0.3, 'rgba(0, 0, 0, 0.5)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.95)');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, H - gradientHeight, W, gradientHeight);
      
      // Posición de inicio del texto (desde el fondo hacia arriba)
      const textStartY = H - totalTextHeight + padding;
      
      // Configurar fuente y dibujar título
      ctx.textBaseline = 'top';
      
      // Dibujar título
      let currentY = textStartY;
      const strokeWidth = Math.max(3, Math.round(fontSize / 15));
      
      finalTitleLines.forEach((line, index) => {
        // Contorno negro
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
        ctx.lineWidth = strokeWidth;
        ctx.strokeText(line, padding, currentY);
        
        // Texto blanco
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(line, padding, currentY);
        
        console.log(`  Línea ${index + 1}: "${line}" at Y=${currentY}`);
        currentY += lineHeight;
      });
      
      // Dibujar resumen si está seleccionado
      if (summaryToUse) {
        currentY += Math.round(padding * 0.8);
        
        const summaryFontSize = Math.round(fontSize * 0.5);
        const summaryLineHeight = summaryFontSize * 1.3;
        ctx.font = `${summaryFontSize}px Georgia, 'Times New Roman', Times, serif`;
        
        const summaryLines = wrapText(ctx, summaryToUse, textMaxWidth);
        const maxSummaryLines = 2;
        
        for (let i = 0; i < Math.min(summaryLines.length, maxSummaryLines); i++) {
          let line = summaryLines[i];
          if (i === maxSummaryLines - 1 && summaryLines.length > maxSummaryLines) {
            line = line.substring(0, line.length - 3) + '...';
          }
          
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
          ctx.lineWidth = Math.round(summaryFontSize / 15);
          ctx.strokeText(line, padding, currentY);
          
          ctx.fillStyle = '#E8E8E8';
          ctx.fillText(line, padding, currentY);
          
          currentY += summaryLineHeight;
        }
      }
      
      // Dibujar código QR
      if (currentNewsData.url) {
        const qrImg = new Image();
        qrImg.crossOrigin = 'anonymous';
        
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encodeURIComponent(currentNewsData.url)}&bgcolor=ffffff&color=000000&qzone=1&format=png`;
        
        await new Promise((resolve) => {
          qrImg.onload = () => {
            // Fondo blanco para el QR
            const qrBgPadding = Math.round(qrSize * 0.06);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
            ctx.fillRect(
              qrX - qrBgPadding,
              qrY - qrBgPadding,
              qrSize + (qrBgPadding * 2),
              qrSize + (qrBgPadding * 2)
            );
            
            // Dibujar QR
            ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
            console.log('✅ QR dibujado en posición:', qrX, qrY, 'tamaño:', qrSize);
            resolve();
          };
          
          qrImg.onerror = () => {
            console.warn('⚠️ Error al cargar QR');
            resolve();
          };
          
          qrImg.src = qrUrl;
        });
      }
      
      console.log('✅ News card generada exitosamente');
      
      if (imgSrc.startsWith('blob:')) {
        URL.revokeObjectURL(imgSrc);
      }
      
      // Mostrar la vista de la news card
      mainContainer.classList.add('hidden');
      newsCardView.classList.remove('hidden');
      
    } catch (error) {
      console.error('❌ Error al generar la news card:', error);
      alert('Error al generar la news card. Verifica que la imagen se pueda cargar correctamente.');
    }
  }

  /**
   * Divide texto en líneas que quepan en el ancho especificado
   */
  function wrapText(ctx, text, maxWidth) {
    const words = text.split(' ');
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
    
    return lines;
  }

  /**
   * Descarga la news card generada
   */
  function downloadNewsCard() {
    try {
      const canvas = newsCardCanvas;
      const link = document.createElement('a');
      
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
    mainContainer.classList.remove('hidden');
  }

  /**
   * Muestra la vista de configuración
   */
  function showConfigView() {
    mainContainer.classList.add('hidden');
    configView.classList.remove('hidden');
  }

  /**
   * Oculta la vista de configuración
   */
  function hideConfigView() {
    configView.classList.add('hidden');
    mainContainer.classList.remove('hidden');
  }

  /**
   * Guarda la API key
   */
  async function saveApiKey() {
    const apiKey = apiKeyInput.value.trim();
    
    if (!apiKey) {
      alert('⚠️ Por favor, ingresa una API key válida.');
      return;
    }

    if (!geminiService.validateApiKey(apiKey)) {
      alert('⚠️ La API key ingresada no parece tener un formato válido. Verifica que sea correcta.');
      return;
    }

    const saved = await geminiService.saveApiKey(apiKey);
    
    if (saved) {
      await updateApiKeyStatus();
      alert('✅ API key guardada exitosamente.');
      apiKeyInput.value = '';
      hideConfigView();
      
      // Refrescar la vista si hay datos cargados
      if (currentNewsData) {
        showContent(currentNewsData);
      }
    } else {
      alert('❌ Error al guardar la API key. Intenta nuevamente.');
    }
  }

  /**
   * Elimina la API key
   */
  async function clearApiKey() {
    if (!confirm('¿Estás seguro de que deseas eliminar la API key?')) {
      return;
    }

    const cleared = await geminiService.clearApiKey();
    
    if (cleared) {
      await updateApiKeyStatus();
      alert('✅ API key eliminada.');
      
      // Ocultar botón de analizar IA si está visible
      analyzeWithAIButton.classList.add('hidden');
      aiSection.classList.add('hidden');
    } else {
      alert('❌ Error al eliminar la API key.');
    }
  }

  /**
   * Alterna la visibilidad de la API key
   */
  function toggleApiKeyVisibilityFunc() {
    if (apiKeyInput.type === 'password') {
      apiKeyInput.type = 'text';
      toggleApiKeyVisibility.textContent = '🙈 Ocultar';
    } else {
      apiKeyInput.type = 'password';
      toggleApiKeyVisibility.textContent = '👁️ Mostrar';
    }
  }

  // Event listeners
  refreshButton.addEventListener('click', extractNews);
  generateCardButton.addEventListener('click', generateNewsCard);
  analyzeWithAIButton.addEventListener('click', analyzeWithAI);
  downloadCardButton.addEventListener('click', downloadNewsCard);
  backToNewsButton.addEventListener('click', backToNews);
  configBtn.addEventListener('click', showConfigView);
  backFromConfigBtn.addEventListener('click', hideConfigView);
  saveApiKeyBtn.addEventListener('click', saveApiKey);
  clearApiKeyBtn.addEventListener('click', clearApiKey);
  toggleApiKeyVisibility.addEventListener('click', toggleApiKeyVisibilityFunc);

  // Extraer información al abrir el popup
  extractNews();
});
