# AGENTS.md - Historial de Desarrollo

## Resumen del Proyecto

Este documento contiene el historial de desarrollo de la extensión de Chrome para Idealista.com, incluyendo decisiones técnicas, descubrimientos y progreso realizado.

---

## Objetivo del Proyecto

Crear una extensión de Chrome (Manifest V3) que:
1. Detecte cuando se navega por una página de inmueble en Idealista.com
2. Genere un ID único combinando el ID de la URL y la referencia del inmueble
3. Muestre comentarios asociados a ese inmueble (obtenidos del backend)
4. Permita añadir nuevos comentarios mediante un formulario

---

## Especificaciones Técnicas

### Formato del ID
- **Patrón:** `{urlId}-{referencia}`
- **Ejemplo:** `106927548-W-02UEQM`
- **Fallback:** Si no se encuentra referencia, usar `NOREF`

### Integración con Backend
- **API Base URL:** `https://ista-comments.sede2.es/api`
- **Endpoint GET:** `/comment/{external_id}` - Obtiene comentarios
- **Endpoint POST:** `/comment` - Crea nuevo comentario
- **Headers:** `Accept: application/json`, `Content-Type: application/json`
- **Comunicación:** AJAX (fetch API) sin recargar la página

### Requisitos de Diseño
- Insertar bloque debajo del bloque "Estadísticas"
- Usar estilos similares a Idealista para integración visual
- Mostrar ID del inmueble en header del bloque
- Lista de comentarios con scroll (max 400px)
- Textarea para nuevo comentario
- Botón de submit con estados (normal, enviando, deshabilitado)
- Mensajes de error en caso de fallo
- Sanitización de datos para casos edge y prevención XSS

### Características de v2.0
- ✅ Conexión con backend Laravel
- ✅ Carga automática de comentarios al abrir la página
- ✅ Formulario AJAX para añadir comentarios
- ✅ Recarga automática de comentarios después de POST
- ✅ Formateo de fechas relativas (hace X minutos/horas/días)
- ✅ Diseño responsive (mobile y desktop)
- ✅ Manejo de errores con mensajes visuales
- ✅ Soporte para Ctrl/Cmd+Enter en textarea

---

## Descubrimientos Técnicos

### Análisis del HTML de Idealista

**Archivo analizado:** `ejemplo.html` (277 KB, HTML real de Idealista)

#### Selectores Identificados:

1. **Bloque de Estadísticas:**
   - Selector principal: `#stats` (línea 950)
   - Único en la página, confiable

2. **Referencia del Inmueble:**
   - Selector principal: `.ad-reference-container .txt-ref` (líneas 1107-1113)
   - Ubicación: Sidebar de contacto
   - Ejemplo: `W-02UEQM`

3. **ID de URL:**
   - Patrón regex: `/inmueble/(\d+)/`
   - Ejemplo: `https://www.idealista.com/inmueble/106927548/` → `106927548`

4. **Clases de Estilo de Idealista:**
   - Bloques informativos: `ide-box-detail`, `overlay-box`, `mb-jumbo`
   - Estas clases se reutilizan para consistencia visual

#### Datos de Ejemplo Extraídos:
```
URL: https://www.idealista.com/inmueble/106927548/
URL ID: 106927548
Referencia: W-02UEQM
ID Generado: 106927548-W-02UEQM
```

---

## Estructura del Código

### 1. manifest.json (24 líneas)
**Propósito:** Configuración de la extensión Chrome Manifest V3

**Características:**
- Content script para `*://*.idealista.com/inmueble/*`
- Referencias a iconos (16px, 48px, 128px)
- Permisos: `activeTab`
- Host permissions: `https://ista-comments.sede2.es/*` (para API)
- **Versión:** 2.0.0 (actualizada con funcionalidad de comentarios)

---

### 2. content.js (~400 líneas)
**Propósito:** Lógica principal de extracción, inserción y comunicación con API

#### Funciones de Extracción:

1. **`extractUrlId()`**
   - Extrae el ID de la URL usando regex
   - Retorna: string del ID o null

2. **`extractReference()`**
   - Estrategia de fallback múltiple:
     - `.ad-reference-container .txt-ref`
     - Búsqueda de texto "Referencia del anuncio"
   - Limpia espacios y caracteres especiales

3. **`sanitizeString(str)`**
   - Elimina caracteres especiales
   - Solo permite: letras, números, guiones
   - Previene XSS y formato inconsistente

4. **`generatePropertyId(urlId, reference)`**
   - Combina URL ID + referencia
   - Formato: `{urlId}-{reference}`
   - Fallback: `{urlId}-NOREF`

#### Funciones de DOM:

5. **`findInsertionPoint()`**
   - Busca `#stats` con 5 estrategias de fallback
   - Logging detallado para debugging

6. **`createCommentsBlock(propertyId)`**
   - Genera elemento HTML con estructura completa:
     - Header con título y ID del inmueble
     - Lista de comentarios (scrolleable)
     - Formulario con textarea y botón
     - Área de mensajes de error
   - Accesible y responsive

7. **`insertCommentsBlock(insertionPoint, block)`**
   - Inserta después del bloque de estadísticas
   - Previene duplicados

#### Funciones de API:

8. **`fetchComments(externalId)`** (async)
   - GET request a `/comment/{external_id}`
   - Manejo de errores con fallback a array vacío
   - Headers: `Accept: application/json`

9. **`createComment(externalId, comment)`** (async)
   - POST request a `/comment`
   - Body: `{external_id, comment}`
   - Headers: `Content-Type: application/json`, `Accept: application/json`
   - Retorna comentario creado o lanza error

#### Funciones de Renderizado:

10. **`formatDate(isoDate)`**
    - Formatea fechas ISO a formato legible en español
    - Muestra tiempo relativo: "Hace X minutos/horas/días"
    - Fallback a fecha completa para más de 7 días

11. **`renderComments(comments)`**
    - Renderiza array de comentarios en el DOM
    - Muestra mensaje si no hay comentarios
    - Sanitiza HTML para prevenir XSS

12. **`escapeHtml(text)`**
    - Prevención de XSS escapando HTML
    - Usa método seguro con `textContent`

13. **`showError(message)`** y **`clearError()`**
    - Muestra/oculta mensajes de error
    - Auto-oculta después de 5 segundos

#### Funciones de Eventos:

14. **`setupEventListeners(propertyId)`**
    - Configura click handler para botón submit
    - Maneja estados del botón (normal, enviando, deshabilitado)
    - Limpia textarea después de envío exitoso
    - Recarga comentarios después de crear uno nuevo
    - Soporte para Ctrl/Cmd+Enter en textarea

15. **`init()`** (async)
    - Función principal de ejecución
    - Orquesta todas las funciones
    - Carga inicial de comentarios
    - Logging comprehensivo en cada paso

#### Características de Robustez:
- ✅ Logging detallado en consola
- ✅ Prevención de duplicados
- ✅ Múltiples estrategias de fallback
- ✅ Sanitización de datos
- ✅ Manejo de errores con try/catch
- ✅ Async/await para operaciones de red
- ✅ Prevención XSS
- ✅ Estados de UI (loading, error, success)

---

### 3. styles.css (~350 líneas)
**Propósito:** Estilos integrados con el diseño de Idealista

#### Características:

1. **Integración Visual:**
   - Usa clases de Idealista: `ide-box-detail`, `overlay-box`
   - Colores coherentes: `#333` (texto), `#7F8B96` (secundario), `#4A90E2` (acciones)
   - Sombras sutiles: `0 1px 3px rgba(0,0,0,0.05)`

2. **Componentes Estilizados:**
   - **Header:** Flex layout con título y ID del inmueble
   - **Lista de comentarios:** Max height 400px con scroll personalizado
   - **Items de comentario:** Fondo `#f9f9fa`, borde izquierdo azul
   - **Textarea:** Border focus azul con sombra sutil
   - **Botón submit:** Azul con estados hover/active/disabled
   - **Mensajes de error:** Fondo rojo claro con borde

3. **Responsive:**
   - Desktop: padding `24px`, título `20px`
   - Tablet (<768px): padding `16px`, título `18px`, header column
   - Mobile (<480px): padding `12px`, título `16px`, altura reducida

4. **Scrollbar Personalizado:**
   - Width: 8px
   - Track: `#f0f0f0`
   - Thumb: `#cccccc` con hover `#999999`

5. **Interactividad:**
   - Hover effect en items de comentario
   - Hover/active states en botón
   - Focus state en textarea con outline azul
   - Transiciones suaves: `0.2s ease`

6. **Accesibilidad:**
   - Alto contraste
   - Tamaños de fuente legibles
   - Selección de texto habilitada
   - Media query `prefers-contrast`
   - Media query `prefers-reduced-motion`

7. **Futuro:**
   - Modo oscuro comentado (preparado para v3.0)

---

### 4. Iconos (icons/)

**Archivos generados:**
- `icon16.png` (94 bytes)
- `icon48.png` (170 bytes)
- `icon128.png` (393 bytes)

**Características:**
- Fondo degradado: azul (#4A90E2) a violeta (#9B59B6)
- Texto: "CI" (blanco, bold)
- Generados con Python + PIL

**Script de generación:** `generate_icons.py`

---

## Documentación Creada

### README.md (7.8 KB)
- Descripción completa del proyecto
- Instrucciones de instalación
- Detalles técnicos
- Estructura de archivos
- Troubleshooting
- Roadmap futuro

### INSTALL.md (2.4 KB)
- Guía rápida de instalación
- Pasos numerados con capturas de pantalla descriptivas
- Verificación de funcionamiento

### SELECTORES.md (6.5 KB)
- Documentación técnica de selectores DOM
- Estructura del HTML de Idealista
- Estrategias de extracción
- Casos edge documentados
- Notas de mantenimiento

### .gitignore
- Configuración estándar para proyecto JavaScript
- Excluye: node_modules, .DS_Store, archivos temporales

---

## Estado Actual del Proyecto

### ✅ Completado (v2.0)

1. **Core Functionality:**
   - ✅ Extracción de ID de URL
   - ✅ Extracción de referencia con fallbacks
   - ✅ Generación de ID único
   - ✅ Sanitización de datos
   - ✅ Inserción visual en DOM
   - ✅ Comunicación con API backend
   - ✅ Carga de comentarios existentes
   - ✅ Creación de nuevos comentarios

2. **API Integration:**
   - ✅ GET `/comment/{external_id}` - Fetch comments
   - ✅ POST `/comment` - Create comment
   - ✅ AJAX requests sin recargar página
   - ✅ Manejo de errores HTTP
   - ✅ Recarga automática después de POST
   - ✅ Headers correctos (Accept, Content-Type)

3. **UI/UX:**
   - ✅ Diseño integrado con Idealista
   - ✅ Responsive design (mobile y desktop)
   - ✅ Lista de comentarios con scroll
   - ✅ Formulario con textarea
   - ✅ Botón submit con estados (normal, enviando, disabled)
   - ✅ Mensajes de error visuales
   - ✅ Formateo de fechas relativas
   - ✅ Efectos hover
   - ✅ Accesibilidad

4. **Features Avanzados:**
   - ✅ Prevención XSS (escape HTML)
   - ✅ Ctrl/Cmd+Enter para enviar
   - ✅ Auto-ocultación de errores (5 segundos)
   - ✅ Scroll personalizado en lista
   - ✅ Estados de loading

5. **Assets:**
   - ✅ Iconos generados (3 tamaños)
   - ✅ Script de generación de iconos

6. **Documentación:**
   - ✅ README completo
   - ✅ Guía de instalación
   - ✅ Documentación de selectores
   - ✅ Documentación de API
   - ✅ Comentarios en código

7. **Configuración:**
   - ✅ Manifest V3
   - ✅ Host permissions para ista-comments.sede2.es
   - ✅ .gitignore

### 🔄 Pendiente de Testing

- 🧪 Instalación en Chrome con la nueva versión
- 🧪 Pruebas en páginas reales de Idealista
- 🧪 Verificación de carga de comentarios
- 🧪 Testing de creación de comentarios
- 🧪 Validación de manejo de errores
- 🧪 Testing responsive en diferentes dispositivos
- 🧪 Verificación de que el backend esté funcionando

### 🚀 Futuro (v3.0+)

**Posibles mejoras identificadas:**
- Botón de copiar ID al portapapeles
- Edición de comentarios existentes
- Eliminación de comentarios
- Sistema de autenticación
- Timestamps de "editado"
- Paginación de comentarios (si hay muchos)
- Modo oscuro
- Configuración de usuario (URL de API personalizada)
- Extensión a otras páginas de Idealista (búsquedas, favoritos)

---

## Decisiones Técnicas Importantes

### 1. Manifest V3 vs V2
**Decisión:** Usar Manifest V3
**Razón:** Es el estándar actual de Chrome, V2 será deprecado

### 2. Estrategia de Inserción
**Decisión:** Insertar después de `#stats`
**Razón:** 
- Selector único y estable
- Ubicación visible y lógica
- Fácil de encontrar para usuarios

### 3. Formato de ID
**Decisión:** `{urlId}-{reference}` sin etiquetas
**Razón:**
- Simple y directo
- Fácil de copiar manualmente
- Único por inmueble

### 4. Fallback para Referencia
**Decisión:** Usar "NOREF" si no se encuentra
**Razón:**
- Evita errores
- Indica visualmente el problema
- ID sigue siendo válido con solo URL ID

### 5. Backend con Laravel (v2.0)
**Decisión:** Integrar con API Laravel en ista-comments.sede2.es
**Razón:**
- Permite persistencia de comentarios
- Usuario ya tiene backend desarrollado
- API RESTful simple y estándar
- Headers JSON correctos para comunicación
- Recarga automática después de POST para UX fluida

---

## Archivos del Proyecto

```
/Users/sede/iacosas/comentarios-idealista/extension/
├── manifest.json              # Configuración Chrome Extension
├── content.js                 # Lógica principal (286 líneas)
├── styles.css                 # Estilos visuales (169 líneas)
├── icons/                     # Iconos de la extensión
│   ├── icon16.png            # 16x16px (94 bytes)
│   ├── icon48.png            # 48x48px (170 bytes)
│   └── icon128.png           # 128x128px (393 bytes)
├── README.md                  # Documentación completa (7.8 KB)
├── INSTALL.md                 # Guía de instalación (2.4 KB)
├── SELECTORES.md             # Doc. selectores DOM (6.5 KB)
├── AGENTS.md                  # Este archivo
├── .gitignore                # Configuración Git
├── generate_icons.py         # Script generación iconos
└── ejemplo.html              # HTML de Idealista (referencia, 277 KB)
```

**Total de líneas de código:** ~474 líneas (JS + CSS + JSON)

---

## Comandos Útiles

### Generar iconos nuevamente:
```bash
python generate_icons.py
```

### Cargar extensión en Chrome:
1. Abrir `chrome://extensions/`
2. Activar "Modo de desarrollador"
3. Click "Cargar extensión sin empaquetar"
4. Seleccionar carpeta `/extension`

### Testing:
1. Navegar a cualquier inmueble en Idealista
2. Abrir DevTools Console (F12)
3. Buscar logs que empiecen con `[Custom Property ID]`
4. Verificar que aparece el bloque con el ID debajo de Estadísticas

---

## Notas de Mantenimiento

### Si Idealista Cambia su HTML:

1. **Revisar selectores en SELECTORES.md**
2. **Actualizar content.js** si es necesario:
   - `extractReference()` - fallbacks de selectores
   - `findInsertionPoint()` - selector de #stats
3. **Verificar clases CSS en styles.css**
4. **Probar en página real**

### Si se Añaden Nuevas Features:

1. Actualizar README.md (sección Features)
2. Actualizar este AGENTS.md (sección Estado Actual)
3. Añadir logging en content.js
4. Documentar decisiones técnicas aquí

---

## Contacto y Contribución

Este proyecto fue desarrollado como una extensión personalizada para uso del usuario.

**Repositorio:** `/Users/sede/iacosas/comentarios-idealista/extension/`

---

*Última actualización: 16 de febrero de 2026*
