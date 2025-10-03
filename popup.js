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
      
      // Crear el degradado oscuro
      const gradientHeight = Math.min(canvas.height * 0.5, 300);
      const gradient = ctx.createLinearGradient(0, canvas.height - gradientHeight, 0, canvas.height);
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
      gradient.addColorStop(0.3, 'rgba(0, 0, 0, 0.4)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.9)');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, canvas.height - gradientHeight, canvas.width, gradientHeight);
      
      // ==== SISTEMA DE LAYOUT PROPORCIONAL ====
      // Todo se calcula basado en las dimensiones de la imagen
      const padding = Math.max(20, canvas.width * 0.03); // 3% del ancho
      const qrSize = Math.min(120, Math.max(60, canvas.width * 0.08)); // 8% del ancho
      const qrPadding = padding;
      const qrTotalWidth = qrSize + qrPadding;
      
      // Área disponible para texto (lado izquierdo, sin invadir QR)
      const textAreaWidth = canvas.width - (padding * 2) - qrTotalWidth;
      
      // Altura disponible en la parte inferior (20% de la imagen)
      const bottomAreaHeight = canvas.height * 0.20;
      const textStartY = canvas.height - bottomAreaHeight + padding;
      
      // Tamaño de fuente proporcional (entre 2.5% y 5.5% del ancho)
      const fontSize = Math.max(canvas.width * 0.025, Math.min(canvas.width * 0.055, 72));
      const lineHeight = fontSize * 1.25;
      
      ctx.font = `bold ${fontSize}px Georgia, 'Times New Roman', Times, serif`;
      ctx.textBaseline = 'top';
      
      // Calcular líneas del título
      const titleLines = wrapText(ctx, titleToUse, textAreaWidth);
      
      // Calcular cuántas líneas caben en el área disponible
      const availableHeightForText = bottomAreaHeight - (padding * 2);
      let maxTitleLines = Math.floor(availableHeightForText / lineHeight);
      
      // Si hay resumen, reservar espacio para él
      if (summaryToUse) {
        const summaryFontSize = fontSize * 0.55;
        const summaryLineHeight = summaryFontSize * 1.3;
        const summaryLinesNeeded = 2;
        const summaryHeight = summaryLinesNeeded * summaryLineHeight + padding;
        const remainingHeightForTitle = availableHeightForText - summaryHeight;
        maxTitleLines = Math.floor(remainingHeightForTitle / lineHeight);
      }
      
      maxTitleLines = Math.max(2, Math.min(maxTitleLines, 4)); // Entre 2 y 4 líneas
      
      // Truncar título si es necesario
      if (titleLines.length > maxTitleLines) {
        titleLines.length = maxTitleLines;
        titleLines[maxTitleLines - 1] = titleLines[maxTitleLines - 1].slice(0, -3) + '...';
      }
      
      // Dibujar título
      let currentY = textStartY;
      const strokeWidth = Math.max(3, fontSize / 15);
      
      titleLines.forEach((line) => {
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.lineWidth = strokeWidth;
        ctx.strokeText(line, padding, currentY);
        
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(line, padding, currentY);
        
        currentY += lineHeight;
      });
      
      // Dibujar resumen si está seleccionado
      if (summaryToUse) {
        currentY += padding * 0.5; // Espacio entre título y resumen
        
        const summaryFontSize = fontSize * 0.55;
        const summaryLineHeight = summaryFontSize * 1.3;
        ctx.font = `${summaryFontSize}px Georgia, 'Times New Roman', Times, serif`;
        
        const summaryLines = wrapText(ctx, summaryToUse, textAreaWidth);
        const maxSummaryLines = 2;
        
        for (let i = 0; i < Math.min(summaryLines.length, maxSummaryLines); i++) {
          let line = summaryLines[i];
          if (i === maxSummaryLines - 1 && summaryLines.length > maxSummaryLines) {
            line = line.slice(0, -3) + '...';
          }
          
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
          ctx.lineWidth = Math.max(2, summaryFontSize / 18);
          ctx.strokeText(line, padding, currentY);
          
          ctx.fillStyle = '#E0E0E0';
          ctx.fillText(line, padding, currentY);
          
          currentY += summaryLineHeight;
        }
      }
      
      // Generar y dibujar el código QR (lado derecho, centrado verticalmente en el área de texto)
      if (currentNewsData.url) {
        const qrImg = new Image();
        qrImg.crossOrigin = 'anonymous';
        
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${Math.round(qrSize)}x${Math.round(qrSize)}&data=${encodeURIComponent(currentNewsData.url)}&bgcolor=ffffff&color=000000&qzone=1&format=png`;
        
        await new Promise((resolve) => {
          qrImg.onload = () => {
            // Posicionar QR en esquina inferior derecha
            const qrX = canvas.width - qrSize - qrPadding;
            const qrY = canvas.height - qrSize - qrPadding;
            
            // Fondo blanco para el QR (proporcional)
            const qrBgPadding = Math.max(3, qrSize * 0.05);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
            ctx.fillRect(
              qrX - qrBgPadding, 
              qrY - qrBgPadding, 
              qrSize + (qrBgPadding * 2), 
              qrSize + (qrBgPadding * 2)
            );
            
            ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
            console.log('✅ Código QR agregado');
            resolve();
          };
          
          qrImg.onerror = () => {
            console.warn('⚠️ No se pudo cargar el código QR');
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
