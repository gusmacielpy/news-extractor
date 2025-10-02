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
      };
    } else {
      imageContainer.classList.add('hidden');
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

  // Extraer información al abrir el popup
  extractNews();
});