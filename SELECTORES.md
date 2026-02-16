# 📝 Selectores CSS y Estructura del DOM de Idealista

Este archivo documenta los selectores CSS y la estructura del DOM de Idealista
utilizados en la extensión, extraídos del análisis del HTML real.

## 🎯 Selectores Principales

### 1. Bloque de Estadísticas (Punto de Inserción)

**Selector principal:**
```css
#stats
```

**HTML completo:**
```html
<div id='stats' class="ide-box-detail overlay-box mb-jumbo">
    <h2 class='ide-box-detail-h2'>Estadísticas</h2>
    <p class="stats-text">Anuncio actualizado el 4 de febrero</p>
    <a class="stats-link" href="#">Ver número de visitas y contactos de este anuncio</a>
    <div id="stop-fixed-contact-scroll"></div>
</div>
```

**Ubicación en la página:**
- Línea aproximada: 950-955 del HTML
- Aparece después del mapa y antes del bloque del anunciante
- Es único en la página (ID único)

**Método de inserción:**
```javascript
statsBlock.insertAdjacentElement('afterend', block);
```

---

### 2. Referencia del Anuncio

**Selector principal:**
```css
.ad-reference-container .txt-ref
```

**HTML completo:**
```html
<div class="ad-reference-container">
    <div class="ref-help">
        Referencia del anuncio
    </div>
    <p class="txt-ref">
        W-02UEQM
    </p>
</div>
```

**Ubicación en la página:**
- Línea aproximada: 1107-1113 del HTML
- Dentro del módulo de contacto lateral
- Aparece después del bloque "Anunciante"

**Extracción:**
```javascript
const refElement = document.querySelector('.ad-reference-container .txt-ref');
const reference = refElement.textContent.trim(); // "W-02UEQM"
```

**Selectores alternativos (fallback):**
```css
.txt-ref                           /* Más general */
p.txt-ref                          /* Específico por tag */
.ad-reference-container > p        /* Por jerarquía */
```

---

### 3. Contenedor Principal del Detalle

**Selector:**
```css
main.detail-container
```

**HTML:**
```html
<main class="detail-container">
    <!-- Todo el contenido del inmueble -->
</main>
```

**Uso:**
- Fallback si no se encuentra `#stats`
- Contenedor principal de toda la información del inmueble

---

## 📍 Estructura Jerárquica del DOM

```
body
└── #wrapper
    └── #main
        └── .container
            └── main.detail-container
                ├── .main-image (fotos principales)
                ├── section.detail-info
                │   └── .detail-content-wrapper
                │       ├── nav#fixed-toolbar (barra sticky)
                │       ├── .main-info__title (título)
                │       ├── .info-data (precio)
                │       ├── .info-features (características)
                │       └── .commentsContainer (comentarios)
                ├── section#details
                │   └── .details-property (características básicas)
                ├── #multimedia-container (fotos y videos)
                ├── #mapWrapper (mapa)
                ├── #stats ⭐ (PUNTO DE INSERCIÓN)
                │   └── [AQUÍ SE INSERTA NUESTRO BLOQUE]
                └── aside#side-content
                    └── .module-contact-container
                        └── .ad-reference-container ⭐ (REFERENCIA)
                            └── .txt-ref
```

---

## 🔄 Selectores de Fallback

Si `#stats` no se encuentra, se intentan en orden:

```javascript
const FALLBACK_SELECTORS = [
  '#stats',                    // Prioridad 1
  '.ide-box-detail',          // Prioridad 2: Cualquier bloque de detalle
  '#mapWrapper',              // Prioridad 3: Bloque del mapa
  '.mortgages-content',       // Prioridad 4: Sección de hipotecas
  'main.detail-container'     // Prioridad 5: Contenedor principal
];
```

**Razones para cada fallback:**
1. `#stats` - Objetivo principal
2. `.ide-box-detail` - Clase común de bloques informativos
3. `#mapWrapper` - Siempre presente en inmuebles
4. `.mortgages-content` - Sección de hipotecas (común)
5. `main.detail-container` - Último recurso (siempre existe)

---

## 🎨 Clases CSS Reutilizadas de Idealista

Nuestra extensión reutiliza estas clases para integrarse visualmente:

```css
.ide-box-detail    /* Estilo base de bloques informativos */
.overlay-box       /* Caja con sombra y fondo */
.mb-jumbo          /* Margen inferior grande */
```

**Ejemplo de uso:**
```javascript
block.className = 'idealista-id-block ide-box-detail overlay-box mb-jumbo';
```

Esto hace que nuestro bloque se vea **idéntico** a los bloques nativos de Idealista.

---

## 🔍 Patrones de URL

**Formato de URL de inmuebles:**
```
https://www.idealista.com/inmueble/{ID}/
```

**Ejemplos:**
- `https://www.idealista.com/inmueble/106927548/`
- `https://www.idealista.com/inmueble/123456789/`
- `https://www.idealista.com/ca/inmueble/106927548/` (idiomas)
- `https://www.idealista.com/en/inmueble/106927548/` (idiomas)

**Regex de extracción:**
```javascript
/\/inmueble\/(\d+)\/?/
```

**Nota:** También funciona con subdominios de idioma:
- `www.idealista.com`
- `es.idealista.com`
- `ca.idealista.com`
- etc.

---

## 📊 Metadatos en JavaScript

Idealista también expone datos en variables JavaScript globales:

```javascript
// En el HTML, línea ~1694
var config = {
    propertyId: 106927548,
    typology: 'home',
    operation: 'sale',
    // ... más datos
};
```

**Método alternativo de extracción del ID:**
```javascript
const propertyId = window.config?.propertyId;
```

**Ventaja:** Más directo, no requiere regex
**Desventaja:** Depende de que Idealista mantenga esta variable

---

## 🧩 Tipos de Inmuebles

La extensión funciona en todos los tipos de inmuebles:

| Tipo | URL Pattern | Funciona |
|------|-------------|----------|
| Venta | `/venta-viviendas/...` | ✅ |
| Alquiler | `/alquiler-viviendas/...` | ✅ |
| Compartidos | `/pisos-compartidos/...` | ✅ |
| Obra nueva | `/obra-nueva/...` | ✅ |
| Vacacional | `/alquiler-vacacional/...` | ✅ |

**Todos usan el mismo patrón:** `/inmueble/{ID}/`

---

## 🛡️ Cambios Futuros en Idealista

Si Idealista cambia su estructura, estos son los puntos críticos:

### ⚠️ Alto Riesgo (Críticos)
- Cambio del ID `#stats` → Actualizar `STATS_SELECTOR`
- Cambio de `.txt-ref` → Actualizar `REFERENCE_SELECTOR`
- Cambio del patrón de URL → Actualizar regex

### ⚡ Medio Riesgo
- Cambio de clases `.ide-box-detail` → Actualizar estilos
- Cambio de estructura del DOM → Actualizar fallbacks

### ✅ Bajo Riesgo
- Cambios en el contenido textual → No afecta
- Nuevos bloques añadidos → No afecta
- Cambios en JavaScript de Idealista → No afecta

---

## 🔧 Testing de Selectores

Para verificar que los selectores funcionan en la consola:

```javascript
// Test 1: Bloque de estadísticas
console.log(document.querySelector('#stats'));
// Debe retornar: <div id="stats"...>

// Test 2: Referencia del anuncio
console.log(document.querySelector('.ad-reference-container .txt-ref'));
// Debe retornar: <p class="txt-ref">W-02UEQM</p>

// Test 3: Obtener valores
const urlId = window.location.pathname.match(/\/inmueble\/(\d+)\//)?.[1];
const ref = document.querySelector('.txt-ref')?.textContent.trim();
console.log('URL ID:', urlId);        // "106927548"
console.log('Referencia:', ref);      // "W-02UEQM"
console.log('ID Final:', `${urlId}-${ref}`);  // "106927548-W-02UEQM"
```

---

## 📅 Última Actualización

**Fecha:** 16 de febrero de 2026  
**Página analizada:** https://www.idealista.com/inmueble/106927548/  
**Versión de Idealista:** HTML capturado el 16/02/2026  

**Nota:** Los selectores fueron validados con HTML real de producción.

---

## 🔗 Referencias

- **Archivo de análisis:** `ejemplo.html` (277 KB)
- **Selector stats:** Línea 950 del HTML
- **Selector referencia:** Línea 1112 del HTML
- **Config JavaScript:** Línea 1694 del HTML

---

**Mantenido por:** Extensión Idealista ID Generator v1.0.0
