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
  const positionLeftBtn = document.getElementById('positionLeft');
  const positionBottomBtn = document.getElementById('positionBottom');
  const positionRightBtn = document.getElementById('positionRight');
  
  // Variables globales
  let currentNewsData = null;
  let aiAnalysisData = null;
  let selectedTitleIndex = -1; // -1 significa usar el título original
  let dataPosition = 'auto'; // 'left', 'bottom', 'right', or 'auto'
  let currentImageBlobUrl = null; // Almacena el blob URL de la imagen actual
  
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
    
    // Limpiar el blob URL anterior si existe
    if (currentImageBlobUrl) {
      URL.revokeObjectURL(currentImageBlobUrl);
      currentImageBlobUrl = null;
    }
    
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
      return currentNewsData?.title || 'Sin título';
    }
    return aiAnalysisData.alternativeTitles?.[selectedTitleIndex] || currentNewsData?.title || 'Sin título';
  }

  /**
   * Obtiene el resumen si está seleccionado
   */
  function getSelectedSummary() {
    if (useSummaryCheckbox?.checked && aiAnalysisData?.summary) {
      return aiAnalysisData.summary;
    }
    return null;
  }

  /**
   * Genera la news card con la imagen y el titular integrados
   */
  async function generateNewsCard() {
    // Validaciones iniciales
    if (!currentNewsData || !currentNewsData.image) {
      console.error('❌ No hay datos suficientes para generar la news card');
      alert('No hay imagen disponible para generar la news card.');
      return;
    }
    
    const titleToUse = getSelectedTitle();
    const summaryToUse = getSelectedSummary();
    
    // Determinar posición automática si está en 'auto'
    let position = dataPosition;
    if (position === 'auto') {
      position = summaryToUse ? 'right' : 'bottom';
    }
    
    console.log('🎨 Generando news card...');
    console.log('Título:', titleToUse);
    console.log('Resumen:', !!summaryToUse);
    console.log('Posición:', position);
    
    try {
      // Cargar la imagen
      const img = await loadImageForCard();
      
      if (!img || img.width === 0 || img.height === 0) {
        throw new Error('La imagen no se cargó correctamente');
      }
      
      console.log('✅ Imagen cargada:', img.width, 'x', img.height);
      
      // Obtener canvas y contexto
      const canvas = newsCardCanvas;
      const ctx = canvas.getContext('2d');
      
      // Generar layout según la posición
      await renderCardLayout(canvas, ctx, img, titleToUse, summaryToUse, position);
      
      console.log('✅ News card generada exitosamente');
      
      // Actualizar UI
      updatePositionButtons(position);
      
      // Mostrar la vista de la news card
      mainContainer.classList.add('hidden');
      newsCardView.classList.remove('hidden');
      
    } catch (error) {
      console.error('❌ Error al generar la news card:', error);
      alert('Error al generar la news card: ' + error.message);
    }
  }

  /**
   * Carga la imagen para la news card
   */
  async function loadImageForCard() {
    // Si ya tenemos un blob URL válido, reutilizarlo
    if (currentImageBlobUrl) {
      console.log('♻️ Reutilizando blob URL existente');
      return await loadImage(currentImageBlobUrl);
    }
    
    // Cargar imagen por primera vez
    const imageUrl = currentNewsData.image;
    console.log('📥 Cargando imagen:', imageUrl);
    
    // Intentar cargar via fetch para evitar CORS
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      
      // Guardar para reutilizar
      currentImageBlobUrl = blobUrl;
      console.log('✅ Blob URL creado:', blobUrl);
      
      return await loadImage(blobUrl);
    } catch (fetchError) {
      console.warn('⚠️ Fetch falló, intentando carga directa:', fetchError.message);
      
      // Intentar carga directa como fallback
      return await loadImage(imageUrl);
    }
  }

  /**
   * Carga una imagen desde una URL
   */
  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = () => resolve(img);
      img.onerror = (error) => reject(new Error('No se pudo cargar la imagen'));
      
      img.src = url;
      
      // Timeout de 10 segundos
      setTimeout(() => {
        reject(new Error('Timeout al cargar la imagen'));
      }, 10000);
    });
  }

  /**
   * Renderiza el layout de la card según la posición
   */
  async function renderCardLayout(canvas, ctx, img, title, summary, position) {
    switch (position) {
      case 'left':
        await generateLeftColumnLayout(canvas, ctx, img, title, summary);
        break;
      case 'right':
        await generateRightColumnLayout(canvas, ctx, img, title, summary);
        break;
      case 'bottom':
      default:
        await generateBottomLayout(canvas, ctx, img, title, summary);
        break;
    }
  }

  /**
   * Normaliza las dimensiones de la imagen a un tamaño óptimo
   * Mantiene las proporciones, pero limita el ancho máximo
   */
  function normalizeImageDimensions(img) {
    const MAX_WIDTH = 1200;
    const originalWidth = img.width;
    const originalHeight = img.height;
    
    // Si la imagen es menor al máximo, usar dimensiones originales
    if (originalWidth <= MAX_WIDTH) {
      return { width: originalWidth, height: originalHeight };
    }
    
    // Calcular nuevas dimensiones manteniendo proporción
    const scale = MAX_WIDTH / originalWidth;
    const newWidth = MAX_WIDTH;
    const newHeight = Math.round(originalHeight * scale);
    
    console.log(`📏 Normalizando imagen: ${originalWidth}x${originalHeight} → ${newWidth}x${newHeight}`);
    
    return { width: newWidth, height: newHeight };
  }

  /**
   * Genera el layout con columna derecha incrustada (imagen + columna negra transparente a la derecha)
   */
  async function generateRightColumnLayout(canvas, ctx, img, title, summary) {
    // Normalizar dimensiones para tamaño óptimo
    const dimensions = normalizeImageDimensions(img);
    const imgWidth = dimensions.width;
    const imgHeight = dimensions.height;
    
    // El canvas mantiene las dimensiones originales de la imagen
    canvas.width = imgWidth;
    canvas.height = imgHeight;
    
    console.log('📐 Layout con columna incrustada:', canvas.width, 'x', canvas.height);
    
    // La columna ocupará el 30% del ancho de la imagen en el lado derecho
    const rightColumnWidth = Math.round(imgWidth * 0.30);
    const columnX = imgWidth - rightColumnWidth;
    
    console.log('  - Imagen completa:', imgWidth, 'x', imgHeight);
    console.log('  - Columna incrustada:', rightColumnWidth, 'px desde X=' + columnX);
    
    // Dibujar la imagen completa
    ctx.drawImage(img, 0, 0, imgWidth, imgHeight);
    
    // Dibujar columna con degradado horizontal (empieza antes para cubrir el texto)
    const gradientStart = columnX - Math.round(rightColumnWidth * 0.15);
    const gradient = ctx.createLinearGradient(gradientStart, 0, imgWidth, 0);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(0.2, 'rgba(0, 0, 0, 0.3)');
    gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.6)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.75)');
    ctx.fillStyle = gradient;
    ctx.fillRect(gradientStart, 0, rightColumnWidth + Math.round(rightColumnWidth * 0.15), imgHeight);
    
    // ==== CONTENIDO DE LA COLUMNA DERECHA ====
    const columnPadding = Math.max(20, Math.round(rightColumnWidth * 0.06));
    const contentWidth = rightColumnWidth - (columnPadding * 2);
    
    // Tamaños de fuente proporcionales
    // Si NO hay resumen, usar fuente más grande (similar al layout base)
    // Si SÍ hay resumen, usar fuente más pequeña para que quepa todo
    const titleFontSize = summary 
      ? Math.max(18, Math.min(32, Math.round(rightColumnWidth * 0.08)))
      : Math.max(24, Math.min(48, Math.round(rightColumnWidth * 0.12)));
    const summaryFontSize = Math.max(12, Math.min(18, Math.round(rightColumnWidth * 0.05)));
    const titleLineHeight = titleFontSize * 1.25;
    const summaryLineHeight = summaryFontSize * 1.4;
    
    console.log('📝 Tamaños de fuente:');
    console.log('  - Título:', titleFontSize, 'px');
    console.log('  - Resumen:', summaryFontSize, 'px');
    
    let currentY = columnPadding;
    
    // 1. TITULAR (arriba)
    ctx.font = `bold ${titleFontSize}px Georgia, 'Times New Roman', serif`;
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#FFFFFF';
    
    const titleLines = wrapText(ctx, title, contentWidth);
    //const maxTitleLines = 6; // Aumentado para mostrar título completo
    //const displayTitleLines = titleLines.slice(0, maxTitleLines);
    
    //if (titleLines.length > maxTitleLines) {
    //  const lastLine = displayTitleLines[maxTitleLines - 1];
    //  displayTitleLines[maxTitleLines - 1] = lastLine.substring(0, lastLine.length - 3) + '...';
    //}

    // USAR DIRECTAMENTE titleLines:
    const displayTitleLines = titleLines;
    
    displayTitleLines.forEach((line) => {
      ctx.fillText(line, columnX + columnPadding, currentY);
      currentY += titleLineHeight;
    });
    
    // 2. RESUMEN (en medio) - solo si existe
    if (summary) {
      currentY += columnPadding * 0.8; // Espacio entre título y resumen
      
      ctx.font = `${summaryFontSize}px Georgia, 'Times New Roman', serif`;
      ctx.fillStyle = '#CCCCCC';
      
      const summaryLines = wrapText(ctx, summary, contentWidth);
      
      // Calcular espacio disponible para el resumen
      const qrSize = Math.min(85, Math.max(60, Math.round(rightColumnWidth * 0.25)));
      const qrBottomMargin = columnPadding;
      const spaceForQR = qrSize + qrBottomMargin + columnPadding;
      const availableHeightForSummary = imgHeight - currentY - spaceForQR;
      
      const maxSummaryLines = Math.floor(availableHeightForSummary / summaryLineHeight);
      const displaySummaryLines = summaryLines.slice(0, maxSummaryLines);
      
      if (summaryLines.length > maxSummaryLines && displaySummaryLines.length > 0) {
        const lastLine = displaySummaryLines[maxSummaryLines - 1];
        if (lastLine && lastLine.length > 3) {
          displaySummaryLines[maxSummaryLines - 1] = lastLine.substring(0, lastLine.length - 3) + '...';
        }
      }
      
      displaySummaryLines.forEach((line) => {
        ctx.fillText(line, columnX + columnPadding, currentY);
        currentY += summaryLineHeight;
      });
    }
    
    // 3. CÓDIGO QR (abajo)
    if (currentNewsData.url) {
      const qrSize = Math.min(85, Math.max(60, Math.round(rightColumnWidth * 0.25)));
      const qrBottomMargin = columnPadding;
      const qrX = columnX + Math.round((rightColumnWidth - qrSize) / 2); // Centrado
      const qrY = imgHeight - qrSize - qrBottomMargin;
      
      const qrImg = new Image();
      qrImg.crossOrigin = 'anonymous';
      
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encodeURIComponent(currentNewsData.url)}&bgcolor=ffffff&color=000000&qzone=1&format=png`;
      
      await new Promise((resolve) => {
        qrImg.onload = () => {
          // Fondo blanco para el QR
          const qrBgPadding = Math.round(qrSize * 0.08);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(
            qrX - qrBgPadding,
            qrY - qrBgPadding,
            qrSize + (qrBgPadding * 2),
            qrSize + (qrBgPadding * 2)
          );
          
          // Dibujar QR
          ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
          console.log('✅ QR dibujado en columna derecha');
          resolve();
        };
        
        qrImg.onerror = () => {
          console.warn('⚠️ Error al cargar QR');
          resolve();
        };
        
        qrImg.src = qrUrl;
      });
    }
  }

  /**
   * Genera el layout con datos en la base (texto sobre la imagen en la parte inferior)
   */
  async function generateBottomLayout(canvas, ctx, img, title, summary) {
    // Normalizar dimensiones para tamaño óptimo
    const dimensions = normalizeImageDimensions(img);
    const W = dimensions.width;
    const H = dimensions.height;
    
    // Configurar canvas con dimensiones normalizadas
    canvas.width = W;
    canvas.height = H;
    
    // Dibujar la imagen escalada a las dimensiones normalizadas
    ctx.drawImage(img, 0, 0, W, H);
    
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
    
    // Tamaño de fuente para el resumen (más pequeño)
    const summaryFontSize = Math.round(fontSize * 0.65);
    const summaryLineHeight = summaryFontSize * 1.4;
    
    // Calcular altura necesaria para el texto ANTES de dibujar
    ctx.font = `bold ${fontSize}px Georgia, 'Times New Roman', Times, serif`;
    const titleLines = wrapText(ctx, title, textMaxWidth);
    
    // Limitar a máximo 3 líneas para títulos
    //const maxTitleLines = 3;
    //const finalTitleLines = titleLines.slice(0, maxTitleLines);
    //if (titleLines.length > maxTitleLines) {
    //  finalTitleLines[maxTitleLines - 1] = finalTitleLines[maxTitleLines - 1].substring(0, finalTitleLines[maxTitleLines - 1].length - 3) + '...';
    //}
    
    // USAR DIRECTAMENTE titleLines:
    const finalTitleLines = titleLines;

    // Calcular líneas del resumen si existe
    let finalSummaryLines = [];
    if (summary) {
      ctx.font = `${summaryFontSize}px Georgia, 'Times New Roman', Times, serif`;
      const summaryLines = wrapText(ctx, summary, textMaxWidth);
      const maxSummaryLines = 4;
      finalSummaryLines = summaryLines.slice(0, maxSummaryLines);
      if (summaryLines.length > maxSummaryLines) {
        finalSummaryLines[maxSummaryLines - 1] = finalSummaryLines[maxSummaryLines - 1].substring(0, finalSummaryLines[maxSummaryLines - 1].length - 3) + '...';
      }
    }
    
    // Calcular altura total del texto
    let totalTextHeight = finalTitleLines.length * lineHeight + (padding * 2);
    if (summary) {
      totalTextHeight += padding * 0.5 + finalSummaryLines.length * summaryLineHeight;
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
    
    ctx.font = `bold ${fontSize}px Georgia, 'Times New Roman', Times, serif`;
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
    
    // Dibujar resumen si existe
    if (summary && finalSummaryLines.length > 0) {
      currentY += padding * 0.5; // Espacio entre título y resumen
      
      ctx.font = `${summaryFontSize}px Georgia, 'Times New Roman', Times, serif`;
      const summaryStrokeWidth = Math.max(2, Math.round(summaryFontSize / 15));
      
      finalSummaryLines.forEach((line, index) => {
        // Contorno negro
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.lineWidth = summaryStrokeWidth;
        ctx.strokeText(line, padding, currentY);
        
        // Texto gris claro
        ctx.fillStyle = '#CCCCCC';
        ctx.fillText(line, padding, currentY);
        
        console.log(`  Resumen línea ${index + 1}: "${line}" at Y=${currentY}`);
        currentY += summaryLineHeight;
      });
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
  }

  /**
   * Genera el layout con columna izquierda incrustada (imagen + columna negra transparente a la izquierda)
   */
  async function generateLeftColumnLayout(canvas, ctx, img, title, summary) {
    // Normalizar dimensiones para tamaño óptimo
    const dimensions = normalizeImageDimensions(img);
    const imgWidth = dimensions.width;
    const imgHeight = dimensions.height;
    
    // El canvas mantiene las dimensiones originales de la imagen
    canvas.width = imgWidth;
    canvas.height = imgHeight;
    
    console.log('📐 Layout con columna izquierda incrustada:', canvas.width, 'x', canvas.height);
    
    // La columna ocupará el 30% del ancho de la imagen en el lado izquierdo
    const leftColumnWidth = Math.round(imgWidth * 0.30);
    
    console.log('  - Imagen completa:', imgWidth, 'x', imgHeight);
    console.log('  - Columna incrustada:', leftColumnWidth, 'px desde X=0');
    
    // Dibujar la imagen completa
    ctx.drawImage(img, 0, 0, imgWidth, imgHeight);
    
    // Dibujar columna con degradado horizontal (de opaco a transparente hacia la derecha)
    const gradientEnd = leftColumnWidth + Math.round(leftColumnWidth * 0.15);
    const gradient = ctx.createLinearGradient(0, 0, gradientEnd, 0);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0.75)');
    gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.6)');
    gradient.addColorStop(0.8, 'rgba(0, 0, 0, 0.3)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, gradientEnd, imgHeight);
    
    // ==== CONTENIDO DE LA COLUMNA IZQUIERDA ====
    const columnPadding = Math.max(20, Math.round(leftColumnWidth * 0.06));
    const contentWidth = leftColumnWidth - (columnPadding * 2);
    
    // Tamaños de fuente proporcionales
    // Si NO hay resumen, usar fuente más grande (similar al layout base)
    // Si SÍ hay resumen, usar fuente más pequeña para que quepa todo
    const titleFontSize = summary 
      ? Math.max(18, Math.min(32, Math.round(leftColumnWidth * 0.08)))
      : Math.max(24, Math.min(48, Math.round(leftColumnWidth * 0.12)));
    const summaryFontSize = Math.max(12, Math.min(18, Math.round(leftColumnWidth * 0.05)));
    const titleLineHeight = titleFontSize * 1.25;
    const summaryLineHeight = summaryFontSize * 1.4;
    
    console.log('📝 Tamaños de fuente:');
    console.log('  - Título:', titleFontSize, 'px');
    console.log('  - Resumen:', summaryFontSize, 'px');
    
    let currentY = columnPadding;
    
    // 1. TITULAR (arriba)
    ctx.font = `bold ${titleFontSize}px Georgia, 'Times New Roman', serif`;
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#FFFFFF';
    
    const titleLines = wrapText(ctx, title, contentWidth);
    //const maxTitleLines = 6; // Aumentado para mostrar título completo
    //const displayTitleLines = titleLines.slice(0, maxTitleLines);
    
    //if (titleLines.length > maxTitleLines) {
    //  const lastLine = displayTitleLines[maxTitleLines - 1];
    //  displayTitleLines[maxTitleLines - 1] = lastLine.substring(0, lastLine.length - 3) + '...';
    //}
    
    // USAR DIRECTAMENTE titleLines:
    const displayTitleLines = titleLines;

    displayTitleLines.forEach((line) => {
      ctx.fillText(line, columnPadding, currentY);
      currentY += titleLineHeight;
    });
    
    // 2. RESUMEN (en medio, si existe)
    if (summary) {
      currentY += columnPadding * 0.8; // Espacio entre título y resumen
      
      ctx.font = `${summaryFontSize}px Georgia, 'Times New Roman', serif`;
      ctx.fillStyle = '#CCCCCC';
      
      const summaryLines = wrapText(ctx, summary, contentWidth);
      
      // Calcular espacio disponible para el resumen
      const qrSize = Math.min(100, Math.max(70, Math.round(leftColumnWidth * 0.30)));
      const qrBottomMargin = columnPadding;
      const spaceForQR = qrSize + qrBottomMargin + columnPadding;
      const availableHeightForSummary = imgHeight - currentY - spaceForQR;
      
      const maxSummaryLines = Math.floor(availableHeightForSummary / summaryLineHeight);
      const displaySummaryLines = summaryLines.slice(0, maxSummaryLines);
      
      if (summaryLines.length > maxSummaryLines && displaySummaryLines.length > 0) {
        const lastLine = displaySummaryLines[maxSummaryLines - 1];
        if (lastLine && lastLine.length > 3) {
          displaySummaryLines[maxSummaryLines - 1] = lastLine.substring(0, lastLine.length - 3) + '...';
        }
      }
      
      displaySummaryLines.forEach((line) => {
        ctx.fillText(line, columnPadding, currentY);
        currentY += summaryLineHeight;
      });
    }
    
    // 3. CÓDIGO QR (abajo)
    if (currentNewsData.url) {
      const qrSize = Math.min(100, Math.max(70, Math.round(leftColumnWidth * 0.30)));
      const qrBottomMargin = columnPadding;
      const qrX = Math.round((leftColumnWidth - qrSize) / 2); // Centrado en la columna
      const qrY = imgHeight - qrSize - qrBottomMargin;
      
      const qrImg = new Image();
      qrImg.crossOrigin = 'anonymous';
      
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encodeURIComponent(currentNewsData.url)}&bgcolor=ffffff&color=000000&qzone=1&format=png`;
      
      await new Promise((resolve) => {
        qrImg.onload = () => {
          // Fondo blanco para el QR
          const qrBgPadding = Math.round(qrSize * 0.08);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(
            qrX - qrBgPadding,
            qrY - qrBgPadding,
            qrSize + (qrBgPadding * 2),
            qrSize + (qrBgPadding * 2)
          );
          
          // Dibujar QR
          ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
          console.log('✅ QR dibujado en columna izquierda');
          resolve();
        };
        
        qrImg.onerror = () => {
          console.warn('⚠️ Error al cargar QR');
          resolve();
        };
        
        qrImg.src = qrUrl;
      });
    }
  }

  /**
   * Divide texto en líneas que quepan en el ancho especificado
   */
  function wrapText(ctx, text, maxWidth) {
    // Validar que text sea una string válida
    if (!text || typeof text !== 'string') {
      console.warn('⚠️ wrapText recibió texto inválido:', text);
      return [''];
    }
    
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
    // Limpiar el blob URL almacenado
    if (currentImageBlobUrl) {
      URL.revokeObjectURL(currentImageBlobUrl);
      currentImageBlobUrl = null;
    }
    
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

  /**
   * Actualiza la selección visual de los botones de posicionamiento
   */
  function updatePositionButtons(position) {
    // Verificar que los botones existan
    if (!positionLeftBtn || !positionBottomBtn || !positionRightBtn) {
      console.warn('⚠️ Botones de posicionamiento no encontrados');
      return;
    }
    
    // Verificar que position sea válido
    if (!position) {
      console.warn('⚠️ Posición no válida:', position);
      return;
    }
    
    // Remover clase active de todos
    positionLeftBtn.classList.remove('active');
    positionBottomBtn.classList.remove('active');
    positionRightBtn.classList.remove('active');
    
    // Agregar clase active al seleccionado
    switch (position) {
      case 'left':
        positionLeftBtn.classList.add('active');
        break;
      case 'bottom':
        positionBottomBtn.classList.add('active');
        break;
      case 'right':
        positionRightBtn.classList.add('active');
        break;
    }
  }

  /**
   * Cambia la posición de los datos y regenera la card
   */
  async function changeDataPosition(newPosition) {
    dataPosition = newPosition;
    
    // Guardar preferencia
    try {
      await chrome.storage.local.set({ dataPosition: newPosition });
      console.log('💾 Posición guardada:', newPosition);
    } catch (error) {
      console.warn('⚠️ Error al guardar posición:', error);
    }
    
    // Regenerar la card
    await generateNewsCard();
  }

  /**
   * Carga la posición preferida del usuario
   */
  async function loadDataPosition() {
    try {
      const result = await chrome.storage.local.get('dataPosition');
      if (result.dataPosition) {
        dataPosition = result.dataPosition;
        console.log('📥 Posición cargada:', dataPosition);
      }
    } catch (error) {
      console.warn('⚠️ Error al cargar posición:', error);
    }
  }

  // Cargar posición preferida al inicio
  await loadDataPosition();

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
  
  // Event listeners para botones de posicionamiento
  positionLeftBtn.addEventListener('click', () => changeDataPosition('left'));
  positionBottomBtn.addEventListener('click', () => changeDataPosition('bottom'));
  positionRightBtn.addEventListener('click', () => changeDataPosition('right'));

  // Extraer información al abrir el popup
  extractNews();
});
