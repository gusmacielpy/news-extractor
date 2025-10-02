// Content script para extraer información de noticias
// Funciona tanto con páginas estáticas como con páginas renderizadas con JavaScript

(function() {
  'use strict';

  /**
   * Extrae el contenido de una meta tag
   */
  function getMetaContent(property, attribute = 'property') {
    const meta = document.querySelector(`meta[${attribute}="${property}"]`);
    return meta ? meta.getAttribute('content') : null;
  }

  /**
   * Extrae el título de la noticia usando múltiples estrategias
   */
  function extractTitle() {
    // Estrategia 1: Open Graph
    let title = getMetaContent('og:title');
    if (title) return title;

    // Estrategia 2: Twitter Cards
    title = getMetaContent('twitter:title', 'name');
    if (title) return title;

    // Estrategia 3: Meta description title
    title = getMetaContent('title', 'name');
    if (title) return title;

    // Estrategia 4: Schema.org JSON-LD
    const jsonLdScripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (const script of jsonLdScripts) {
      try {
        const data = JSON.parse(script.textContent);
        if (data.headline) return data.headline;
        if (data['@type'] === 'NewsArticle' && data.name) return data.name;
      } catch (e) {
        // Ignorar errores de parsing
      }
    }

    // Estrategia 5: Selectores comunes de títulos
    const selectors = [
      'h1[class*="title"]',
      'h1[class*="headline"]',
      'h1[class*="article"]',
      '.article-title',
      '.post-title',
      '.entry-title',
      '[itemprop="headline"]',
      'article h1',
      'h1'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        return element.textContent.trim();
      }
    }

    // Estrategia 6: Title de la página
    return document.title || 'Sin título';
  }

  /**
   * Extrae la imagen destacada usando múltiples estrategias
   */
  function extractImage() {
    // Estrategia 1: Open Graph
    let image = getMetaContent('og:image');
    if (image) return makeAbsoluteUrl(image);

    // Estrategia 2: Twitter Cards
    image = getMetaContent('twitter:image', 'name');
    if (image) return makeAbsoluteUrl(image);

    // Estrategia 3: Schema.org JSON-LD
    const jsonLdScripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (const script of jsonLdScripts) {
      try {
        const data = JSON.parse(script.textContent);
        if (data.image) {
          if (typeof data.image === 'string') {
            return makeAbsoluteUrl(data.image);
          } else if (data.image.url) {
            return makeAbsoluteUrl(data.image.url);
          } else if (Array.isArray(data.image) && data.image.length > 0) {
            const img = typeof data.image[0] === 'string' ? data.image[0] : data.image[0].url;
            return makeAbsoluteUrl(img);
          }
        }
      } catch (e) {
        // Ignorar errores de parsing
      }
    }

    // Estrategia 4: Link rel="image_src"
    const linkImage = document.querySelector('link[rel="image_src"]');
    if (linkImage) {
      return makeAbsoluteUrl(linkImage.getAttribute('href'));
    }

    // Estrategia 5: Selectores comunes de imágenes
    const selectors = [
      'article img[class*="featured"]',
      'article img[class*="hero"]',
      'article img[class*="main"]',
      '.article-image img',
      '.featured-image img',
      '.post-image img',
      '[itemprop="image"]',
      'article img',
      '.content img'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && element.src) {
        // Verificar que la imagen tenga un tamaño razonable
        if (element.width > 200 && element.height > 100) {
          return makeAbsoluteUrl(element.src);
        }
      }
    }

    // Estrategia 6: Primera imagen grande en el artículo
    const images = document.querySelectorAll('article img, .content img, .post img');
    for (const img of images) {
      if (img.width > 200 && img.height > 100 && img.src) {
        return makeAbsoluteUrl(img.src);
      }
    }

    return null;
  }

  /**
   * Convierte una URL relativa en absoluta
   */
  function makeAbsoluteUrl(url) {
    if (!url) return null;
    
    try {
      // Si ya es absoluta, retornarla
      if (url.startsWith('http://') || url.startsWith('https://')) {
        return url;
      }
      
      // Si es protocol-relative (//example.com/image.jpg)
      if (url.startsWith('//')) {
        return window.location.protocol + url;
      }
      
      // Si es relativa
      return new URL(url, window.location.href).href;
    } catch (e) {
      console.error('Error converting URL:', e);
      return null;
    }
  }

  /**
   * Extrae el nombre del sitio
   */
  function extractSiteName() {
    // Open Graph site name
    let siteName = getMetaContent('og:site_name');
    if (siteName) return siteName;

    // Twitter site
    siteName = getMetaContent('twitter:site', 'name');
    if (siteName) return siteName;

    // Schema.org
    const jsonLdScripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (const script of jsonLdScripts) {
      try {
        const data = JSON.parse(script.textContent);
        if (data.publisher && data.publisher.name) {
          return data.publisher.name;
        }
      } catch (e) {
        // Ignorar errores
      }
    }

    // Usar el hostname como fallback
    return window.location.hostname.replace('www.', '');
  }

  /**
   * Función principal que extrae toda la información
   */
  function extractNewsData() {
    // Siempre retornar una Promesa para consistencia
    return new Promise((resolve) => {
      // Esperar a que el DOM esté completamente cargado
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          resolve(performExtraction());
        });
      } else {
        // Si ya está cargado, resolver inmediatamente
        resolve(performExtraction());
      }
    });
  }

  function performExtraction() {
    const data = {
      title: extractTitle(),
      image: extractImage(),
      url: window.location.href,
      siteName: extractSiteName(),
      timestamp: new Date().toISOString()
    };

    return data;
  }

  // Escuchar mensajes del popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'extractNews') {
      console.log('📰 News Extractor: Recibida solicitud de extracción');
      
      // Para páginas con JavaScript, esperar un poco más
      setTimeout(() => {
        extractNewsData()
          .then(data => {
            console.log('✅ News Extractor: Datos extraídos:', data);
            sendResponse({ success: true, data: data });
          })
          .catch(error => {
            console.error('❌ News Extractor: Error al extraer:', error);
            sendResponse({ success: false, error: error.message });
          });
      }, 500);
      
      return true; // Indica que la respuesta será asíncrona
    }
  });

  // Log de inicialización
  console.log('📰 News Extractor: Content script cargado');

})();