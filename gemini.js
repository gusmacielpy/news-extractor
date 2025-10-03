// Módulo para integración con Google Gemini API

/**
 * Clase para manejar la integración con Gemini API
 */
class GeminiService {
  constructor() {
    this.apiKey = null;
    this.model = 'gemini-2.0-flash-exp';
    this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
  }

  /**
   * Inicializa el servicio cargando la API key del storage
   */
  async initialize() {
    try {
      const result = await chrome.storage.local.get(['geminiApiKey']);
      this.apiKey = result.geminiApiKey || null;
      return !!this.apiKey;
    } catch (error) {
      console.error('❌ Error al cargar API key:', error);
      return false;
    }
  }

  /**
   * Guarda la API key en el storage
   */
  async saveApiKey(apiKey) {
    try {
      await chrome.storage.local.set({ geminiApiKey: apiKey });
      this.apiKey = apiKey;
      return true;
    } catch (error) {
      console.error('❌ Error al guardar API key:', error);
      return false;
    }
  }

  /**
   * Verifica si hay una API key configurada
   */
  hasApiKey() {
    return !!this.apiKey;
  }

  /**
   * Obtiene la API key actual
   */
  getApiKey() {
    return this.apiKey;
  }

  /**
   * Elimina la API key del storage
   */
  async clearApiKey() {
    try {
      await chrome.storage.local.remove(['geminiApiKey']);
      this.apiKey = null;
      return true;
    } catch (error) {
      console.error('❌ Error al eliminar API key:', error);
      return false;
    }
  }

  /**
   * Genera un resumen y títulos alternativos para una noticia
   * @param {Object} newsData - Datos de la noticia (title, articleText, url)
   * @returns {Promise<Object>} - Objeto con summary y alternativeTitles
   */
  async analyzeNews(newsData) {
    if (!this.apiKey) {
      throw new Error('API key no configurada. Por favor, configura tu API key de Gemini primero.');
    }

    if (!newsData.title || !newsData.articleText) {
      throw new Error('Se requiere título y texto del artículo para analizar.');
    }

    const prompt = this.buildPrompt(newsData);
    
    try {
      console.log('🤖 Enviando solicitud a Gemini API...');
      
      const url = `${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`;
      
      const requestBody = {
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
          responseMimeType: "application/json"
        }
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ Error de Gemini API:', errorData);
        throw new Error(`Error de API: ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ Respuesta de Gemini API recibida');

      // Extraer el contenido de la respuesta
      if (data.candidates && data.candidates.length > 0) {
        const content = data.candidates[0].content;
        if (content.parts && content.parts.length > 0) {
          const textResponse = content.parts[0].text;
          
          // Parsear la respuesta JSON
          try {
            const result = JSON.parse(textResponse);
            
            // Validar estructura
            if (!result.summary || !result.alternativeTitles || !Array.isArray(result.alternativeTitles)) {
              throw new Error('Formato de respuesta inválido');
            }

            // Asegurar que tenemos exactamente 5 títulos
            if (result.alternativeTitles.length > 5) {
              result.alternativeTitles = result.alternativeTitles.slice(0, 5);
            }

            console.log('✅ Análisis completado:', result);
            return result;
          } catch (parseError) {
            console.error('❌ Error al parsear respuesta JSON:', parseError);
            console.log('Respuesta recibida:', textResponse);
            throw new Error('La IA no devolvió un formato JSON válido');
          }
        }
      }

      throw new Error('Respuesta vacía de la API');
    } catch (error) {
      console.error('❌ Error al analizar noticia con Gemini:', error);
      throw error;
    }
  }

  /**
   * Construye el prompt para enviar a Gemini
   */
  buildPrompt(newsData) {
    return `Eres un asistente especializado en análisis y reescritura de noticias periodísticas.

Analiza la siguiente noticia y genera:
1. Un resumen conciso de MÁXIMO 250 palabras que capture los puntos más importantes
2. Exactamente 5 títulos alternativos creativos y atractivos para la misma noticia

**TÍTULO ORIGINAL:**
${newsData.title}

**CONTENIDO DE LA NOTICIA:**
${newsData.articleText}

**IMPORTANTE:** Debes responder ÚNICAMENTE con un objeto JSON válido con la siguiente estructura exacta, sin ningún texto adicional antes o después:

{
  "summary": "Tu resumen aquí (máximo 250 palabras)",
  "alternativeTitles": [
    "Título alternativo 1",
    "Título alternativo 2",
    "Título alternativo 3",
    "Título alternativo 4",
    "Título alternativo 5"
  ]
}

Criterios para el resumen:
- Máximo 250 palabras
- Lenguaje claro y directo
- Captura los puntos clave de la noticia
- Mantén la objetividad periodística

Criterios para los títulos alternativos:
- Sean atractivos y llamativos
- Mantengan la precisión de la información
- Varíen en estilo (informativo, impactante, curioso, etc.)
- Sean concisos (idealmente menos de 80 caracteres)
- No uses clickbait engañoso`;
  }

  /**
   * Valida que la API key tenga un formato correcto
   */
  validateApiKey(apiKey) {
    // Las API keys de Google suelen tener un formato específico
    if (!apiKey || typeof apiKey !== 'string') {
      return false;
    }
    
    // Eliminar espacios
    apiKey = apiKey.trim();
    
    // Verificar longitud mínima
    if (apiKey.length < 20) {
      return false;
    }
    
    return true;
  }
}

// Exportar una instancia única (singleton)
const geminiService = new GeminiService();
