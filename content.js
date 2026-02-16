/**
 * Idealista Comments Extension - Content Script
 * 
 * Este script se ejecuta en todas las páginas de inmuebles de Idealista.
 * Extrae el ID de la URL y la referencia del anuncio para generar un ID único,
 * carga los comentarios asociados y permite añadir nuevos comentarios.
 */

// ============================================================================
// CONSTANTES Y CONFIGURACIÓN
// ============================================================================

const CONFIG = {
  // API Backend
  API_BASE_URL: 'https://ista-comments.sede2.es/api',
  
  // Selectores validados con el HTML real de Idealista
  STATS_BLOCK: '#stats',
  REFERENCE_SELECTOR: '.ad-reference-container .txt-ref',
  
  // Selectores de fallback si no se encuentra #stats
  FALLBACK_SELECTORS: [
    '#stats',
    '.ide-box-detail',
    '#mapWrapper',
    '.mortgages-content',
    'main.detail-container'
  ],
  
  // Clases para el bloque de comentarios (reutilizando clases de Idealista)
  BLOCK_CLASSES: 'idealista-comments-block ide-box-detail overlay-box mb-jumbo',
  
  // Clase para prevenir duplicados
  BLOCK_IDENTIFIER: 'idealista-comments-block',
  
  // Fallback para referencia
  NO_REFERENCE_PLACEHOLDER: 'NOREF'
};

// ============================================================================
// FUNCIONES DE EXTRACCIÓN
// ============================================================================

/**
 * Extrae el ID del inmueble de la URL
 * @returns {string|null} ID del inmueble o null si no se encuentra
 * 
 * Ejemplo: https://www.idealista.com/inmueble/106927548/ → "106927548"
 */
function extractUrlId() {
  const pathname = window.location.pathname;
  const match = pathname.match(/\/inmueble\/(\d+)\/?/);
  
  if (match && match[1]) {
    const urlId = match[1].trim();
    console.log('[Idealista Comments] URL ID extraído:', urlId);
    return urlId;
  }
  
  console.warn('[Idealista Comments] No se pudo extraer el ID de la URL:', pathname);
  return null;
}

/**
 * Extrae la referencia del anuncio del DOM
 * Usa múltiples estrategias para encontrar la referencia
 * @returns {string} Referencia del anuncio o placeholder "NOREF"
 * 
 * Ejemplo: Extrae "W-02UEQM" de .ad-reference-container .txt-ref
 */
function extractReference() {
  // Estrategia 1: Buscar en el selector específico .ad-reference-container .txt-ref
  const refElement = document.querySelector(CONFIG.REFERENCE_SELECTOR);
  if (refElement && refElement.textContent) {
    const ref = refElement.textContent.trim();
    if (ref) {
      console.log('[Idealista Comments] Referencia encontrada (selector):', ref);
      return sanitizeString(ref);
    }
  }
  
  // Estrategia 2: Buscar texto "Referencia del anuncio" en toda la página
  try {
    const bodyText = document.body.innerText;
    const match = bodyText.match(/Referencia\s+del\s+anuncio\s*[\n\r\s]*([A-Z0-9-_]+)/i);
    if (match && match[1]) {
      const ref = match[1].trim();
      console.log('[Idealista Comments] Referencia encontrada (regex):', ref);
      return sanitizeString(ref);
    }
  } catch (error) {
    console.warn('[Idealista Comments] Error al buscar referencia con regex:', error);
  }
  
  // Fallback: No se encontró referencia
  console.warn('[Idealista Comments] No se encontró referencia, usando placeholder');
  return CONFIG.NO_REFERENCE_PLACEHOLDER;
}

// ============================================================================
// FUNCIONES DE SANITIZACIÓN
// ============================================================================

/**
 * Sanitiza un string eliminando caracteres problemáticos
 * @param {string} str - String a sanitizar
 * @returns {string} String sanitizado
 * 
 * - Elimina espacios al inicio/fin
 * - Convierte espacios internos a guiones
 * - Elimina caracteres no alfanuméricos (excepto - y _)
 * - Elimina guiones duplicados
 */
function sanitizeString(str) {
  if (!str) return '';
  
  return str
    .trim()                          // Eliminar espacios al inicio/fin
    .replace(/\s+/g, '-')            // Espacios → guiones
    .replace(/[^\w-]/g, '')          // Solo alfanuméricos, guiones y guiones bajos
    .replace(/-+/g, '-')             // Múltiples guiones → uno solo
    .replace(/^-|-$/g, '');          // Eliminar guiones al inicio/fin
}

// ============================================================================
// GENERACIÓN DE ID
// ============================================================================

/**
 * Genera el ID único del inmueble combinando URL ID y referencia
 * @param {string} urlId - ID extraído de la URL
 * @param {string} reference - Referencia del anuncio
 * @returns {string|null} ID generado en formato "urlId-referencia" o null
 * 
 * Ejemplo: generatePropertyId("106927548", "W-02UEQM") → "106927548-W-02UEQM"
 */
function generatePropertyId(urlId, reference) {
  const cleanUrlId = sanitizeString(urlId);
  const cleanReference = sanitizeString(reference);
  
  if (!cleanUrlId) {
    console.error('[Idealista Comments] URL ID inválido después de sanitizar');
    return null;
  }
  
  const propertyId = `${cleanUrlId}-${cleanReference}`;
  console.log('[Idealista Comments] ID generado:', propertyId);
  
  return propertyId;
}

// ============================================================================
// FUNCIONES DE DOM
// ============================================================================

/**
 * Busca el punto de inserción para el bloque de comentarios
 * Intenta primero #stats, luego usa fallbacks
 * @returns {HTMLElement|null} Elemento DOM donde insertar o null
 */
function findInsertionPoint() {
  // Prioridad 1: Bloque de estadísticas
  const statsBlock = document.querySelector(CONFIG.STATS_BLOCK);
  if (statsBlock) {
    console.log('[Idealista Comments] Punto de inserción encontrado: #stats');
    return statsBlock;
  }
  
  // Fallback: Intentar otros selectores
  console.warn('[Idealista Comments] #stats no encontrado, intentando fallbacks...');
  
  for (const selector of CONFIG.FALLBACK_SELECTORS) {
    const element = document.querySelector(selector);
    if (element) {
      console.log('[Idealista Comments] Punto de inserción encontrado (fallback):', selector);
      return element;
    }
  }
  
  console.error('[Idealista Comments] No se encontró ningún punto de inserción válido');
  return null;
}

/**
 * Crea el elemento HTML del bloque de comentarios
 * @param {string} propertyId - ID del inmueble
 * @returns {HTMLElement} Elemento div con el bloque de comentarios
 */
function createCommentsBlock(propertyId) {
  const block = document.createElement('div');
  block.className = CONFIG.BLOCK_CLASSES;
  
  // Crear el contenido del bloque
  block.innerHTML = `
    <div class="comments-header">
      <h3 class="comments-title">Comentarios</h3>
      <span class="comments-property-id">${propertyId}</span>
    </div>
    <div class="comments-list" id="comments-list">
      <div class="comments-loading">Cargando comentarios...</div>
    </div>
    <div class="comments-form">
      <textarea 
        id="comment-textarea" 
        class="comment-textarea" 
        placeholder="Escribe un comentario..."
        rows="3"
      ></textarea>
      <button id="comment-submit-btn" class="comment-submit-btn">
        Añadir comentario
      </button>
      <div class="comment-error" id="comment-error" style="display: none;"></div>
    </div>
  `;
  
  return block;
}

/**
 * Inserta el bloque de comentarios en el DOM
 * @param {HTMLElement} insertionPoint - Elemento después del cual insertar
 * @param {HTMLElement} block - Bloque de comentarios a insertar
 */
function insertCommentsBlock(insertionPoint, block) {
  insertionPoint.insertAdjacentElement('afterend', block);
  console.log('[Idealista Comments] Bloque insertado correctamente en el DOM');
}

// ============================================================================
// FUNCIONES DE API
// ============================================================================

/**
 * Obtiene los comentarios de la API
 * @param {string} externalId - ID externo del inmueble
 * @returns {Promise<Array>} Array de comentarios
 */
async function fetchComments(externalId) {
  try {
    console.log('[Idealista Comments] Obteniendo comentarios para:', externalId);
    
    const response = await fetch(`${CONFIG.API_BASE_URL}/comment/${encodeURIComponent(externalId)}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const comments = await response.json();
    console.log('[Idealista Comments] Comentarios obtenidos:', comments.length);
    
    return comments;
  } catch (error) {
    console.error('[Idealista Comments] Error al obtener comentarios:', error);
    return [];
  }
}

/**
 * Crea un nuevo comentario en la API
 * @param {string} externalId - ID externo del inmueble
 * @param {string} comment - Texto del comentario
 * @returns {Promise<Object|null>} Comentario creado o null si error
 */
async function createComment(externalId, comment) {
  try {
    console.log('[Idealista Comments] Creando comentario para:', externalId);
    
    const response = await fetch(`${CONFIG.API_BASE_URL}/comment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        external_id: externalId,
        comment: comment
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    const createdComment = await response.json();
    console.log('[Idealista Comments] Comentario creado:', createdComment);
    
    return createdComment;
  } catch (error) {
    console.error('[Idealista Comments] Error al crear comentario:', error);
    throw error;
  }
}

// ============================================================================
// FUNCIONES DE RENDERIZADO
// ============================================================================

/**
 * Formatea una fecha ISO para mostrarla en español
 * @param {string} isoDate - Fecha en formato ISO
 * @returns {string} Fecha formateada
 */
function formatDate(isoDate) {
  const date = new Date(isoDate);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Hace un momento';
  if (diffMins < 60) return `Hace ${diffMins} minuto${diffMins > 1 ? 's' : ''}`;
  if (diffHours < 24) return `Hace ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
  if (diffDays < 7) return `Hace ${diffDays} día${diffDays > 1 ? 's' : ''}`;
  
  return date.toLocaleDateString('es-ES', { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric' 
  });
}

/**
 * Renderiza los comentarios en la lista
 * @param {Array} comments - Array de comentarios
 */
function renderComments(comments) {
  const commentsList = document.getElementById('comments-list');
  
  if (!comments || comments.length === 0) {
    commentsList.innerHTML = `
      <div class="comments-empty">
        No hay comentarios aún. ¡Sé el primero en comentar!
      </div>
    `;
    return;
  }
  
  commentsList.innerHTML = comments.map(comment => `
    <div class="comment-item">
      <div class="comment-meta">
        <span class="comment-date">${formatDate(comment.created_at)}</span>
      </div>
      <div class="comment-text">${escapeHtml(comment.comment)}</div>
    </div>
  `).join('');
}

/**
 * Escapa caracteres HTML para prevenir XSS
 * @param {string} text - Texto a escapar
 * @returns {string} Texto escapado
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Muestra un mensaje de error
 * @param {string} message - Mensaje de error
 */
function showError(message) {
  const errorDiv = document.getElementById('comment-error');
  if (errorDiv) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    
    // Ocultar el error después de 5 segundos
    setTimeout(() => {
      errorDiv.style.display = 'none';
    }, 5000);
  }
}

/**
 * Limpia el mensaje de error
 */
function clearError() {
  const errorDiv = document.getElementById('comment-error');
  if (errorDiv) {
    errorDiv.style.display = 'none';
  }
}

// ============================================================================
// MANEJADORES DE EVENTOS
// ============================================================================

/**
 * Configura los event listeners del bloque de comentarios
 * @param {string} propertyId - ID del inmueble
 */
function setupEventListeners(propertyId) {
  const submitBtn = document.getElementById('comment-submit-btn');
  const textarea = document.getElementById('comment-textarea');
  
  if (!submitBtn || !textarea) {
    console.error('[Idealista Comments] No se encontraron elementos del formulario');
    return;
  }
  
  submitBtn.addEventListener('click', async () => {
    const commentText = textarea.value.trim();
    
    if (!commentText) {
      showError('Por favor, escribe un comentario');
      return;
    }
    
    // Deshabilitar el botón mientras se envía
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';
    clearError();
    
    try {
      // Crear el comentario
      await createComment(propertyId, commentText);
      
      // Limpiar el textarea
      textarea.value = '';
      
      // Recargar los comentarios
      const comments = await fetchComments(propertyId);
      renderComments(comments);
      
      console.log('[Idealista Comments] Comentario añadido correctamente');
    } catch (error) {
      showError('Error al añadir el comentario. Por favor, inténtalo de nuevo.');
      console.error('[Idealista Comments] Error:', error);
    } finally {
      // Rehabilitar el botón
      submitBtn.disabled = false;
      submitBtn.textContent = 'Añadir comentario';
    }
  });
  
  // Permitir enviar con Ctrl+Enter o Cmd+Enter
  textarea.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      submitBtn.click();
    }
  });
}

// ============================================================================
// FUNCIÓN PRINCIPAL
// ============================================================================

/**
 * Función principal que ejecuta toda la lógica de la extensión
 * 
 * Flujo:
 * 1. Verifica que estamos en una página de inmueble
 * 2. Previene duplicados
 * 3. Extrae ID de URL
 * 4. Extrae referencia del anuncio
 * 5. Genera ID combinado
 * 6. Busca punto de inserción
 * 7. Crea e inserta el bloque
 * 8. Carga los comentarios
 * 9. Configura event listeners
 */
async function init() {
  console.log('[Idealista Comments] Iniciando extensión...');
  
  // 1. Verificar que estamos en una página de inmueble
  if (!window.location.pathname.includes('/inmueble/')) {
    console.log('[Idealista Comments] No es una página de inmueble, saliendo');
    return;
  }
  
  // 2. Prevenir duplicados (si ya se ejecutó antes)
  if (document.querySelector(`.${CONFIG.BLOCK_IDENTIFIER}`)) {
    console.log('[Idealista Comments] Bloque ya existe, evitando duplicado');
    return;
  }
  
  // 3. Extraer ID de la URL
  const urlId = extractUrlId();
  if (!urlId) {
    console.error('[Idealista Comments] No se pudo extraer el ID de la URL');
    return;
  }
  
  // 4. Extraer referencia del anuncio
  const reference = extractReference();
  
  // 5. Generar ID combinado
  const propertyId = generatePropertyId(urlId, reference);
  if (!propertyId) {
    console.error('[Idealista Comments] No se pudo generar el ID del inmueble');
    return;
  }
  
  // 6. Buscar punto de inserción
  const insertionPoint = findInsertionPoint();
  if (!insertionPoint) {
    console.error('[Idealista Comments] No se encontró punto de inserción');
    return;
  }
  
  // 7. Crear e insertar bloque
  const block = createCommentsBlock(propertyId);
  insertCommentsBlock(insertionPoint, block);
  
  // 8. Cargar comentarios
  const comments = await fetchComments(propertyId);
  renderComments(comments);
  
  // 9. Configurar event listeners
  setupEventListeners(propertyId);
  
  console.log('[Idealista Comments] ✅ Extensión ejecutada correctamente');
  console.log('[Idealista Comments] ID del inmueble:', propertyId);
}

// ============================================================================
// INICIALIZACIÓN
// ============================================================================

/**
 * Ejecuta la función principal cuando el DOM esté listo
 * Maneja tanto el caso de DOMContentLoaded como el de documento ya cargado
 */
if (document.readyState === 'loading') {
  // DOM aún no está listo, esperar al evento
  document.addEventListener('DOMContentLoaded', init);
  console.log('[Idealista Comments] Esperando a que el DOM esté listo...');
} else {
  // DOM ya está listo, ejecutar inmediatamente
  init();
}
