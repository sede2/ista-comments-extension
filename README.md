# Idealista ID Generator - Extensión de Chrome

Extensión de Chrome que genera y muestra un ID único para cada inmueble en Idealista.com

## 🎯 Funcionalidad

Esta extensión:
1. Detecta automáticamente cuando navegas a una página de inmueble en Idealista
2. Extrae el **ID de la URL** del inmueble (ej: `106927548`)
3. Extrae la **referencia del anuncio** (ej: `W-02UEQM`)
4. Genera un **ID único combinado** (ej: `106927548-W-02UEQM`)
5. Muestra el ID en un **bloque visual** debajo del bloque de "Estadísticas"

## 📁 Estructura del Proyecto

```
extension/
├── manifest.json          # Configuración de la extensión (Manifest V3)
├── content.js            # Lógica principal (286 líneas)
├── styles.css            # Estilos visuales (169 líneas)
├── icons/                # Iconos de la extensión
│   ├── icon16.png       # 16x16px
│   ├── icon48.png       # 48x48px
│   └── icon128.png      # 128x128px
├── generate_icons.py     # Script para regenerar iconos (opcional)
├── ejemplo.html          # Ejemplo de HTML de Idealista (referencia)
└── README.md            # Este archivo
```

## 🚀 Instalación

### Opción 1: Modo Desarrollador (Recomendado para testing)

1. **Abrir Chrome** y navegar a:
   ```
   chrome://extensions/
   ```

2. **Activar el "Modo de desarrollador"** (toggle en la esquina superior derecha)

3. **Clic en "Cargar extensión sin empaquetar"**

4. **Seleccionar la carpeta** `extension/` de este proyecto

5. La extensión aparecerá en la lista y estará **activa automáticamente**

### Opción 2: Empaquetar la extensión (Para distribución)

1. En `chrome://extensions/`, clic en **"Empaquetar extensión"**

2. Seleccionar la carpeta `extension/`

3. Se generará un archivo `.crx` que puedes distribuir

## 📖 Uso

1. **Navega a cualquier inmueble en Idealista**:
   - Ejemplo: https://www.idealista.com/inmueble/106927548/

2. **Busca el bloque de "Estadísticas"** en la página

3. **Justo debajo** verás el ID único del inmueble:
   ```
   ┌─────────────────────────────────┐
   │      106927548-W-02UEQM         │
   └─────────────────────────────────┘
   ```

4. **El ID es siempre el mismo** para ese inmueble (determinístico)

5. **Puedes seleccionar y copiar** el ID haciendo clic sobre él

## 🔍 Cómo Funciona

### Extracción del ID de la URL
```javascript
// URL: https://www.idealista.com/inmueble/106927548/
// Extrae: "106927548"
const match = pathname.match(/\/inmueble\/(\d+)\/?/);
```

### Extracción de la Referencia
```javascript
// Busca en: <p class="txt-ref">W-02UEQM</p>
// Extrae: "W-02UEQM"
const refElement = document.querySelector('.ad-reference-container .txt-ref');
```

### Generación del ID
```javascript
// Combina: urlId + "-" + referencia
// Resultado: "106927548-W-02UEQM"
const propertyId = `${urlId}-${reference}`;
```

### Punto de Inserción
```javascript
// Busca el bloque de estadísticas
const statsBlock = document.querySelector('#stats');

// Inserta el bloque justo después
statsBlock.insertAdjacentElement('afterend', block);
```

## 🎨 Diseño

La extensión está diseñada para **integrarse perfectamente** con el diseño de Idealista:

- ✅ Reutiliza las clases CSS de Idealista
- ✅ Usa la misma tipografía y colores
- ✅ Responsive (funciona en móvil y desktop)
- ✅ Efecto hover sutil
- ✅ Fuente monoespaciada para el ID (mejor legibilidad)

## 🧪 Testing

### Caso 1: Inmueble Normal
- **URL**: https://www.idealista.com/inmueble/106927548/
- **ID Esperado**: `106927548-W-02UEQM`
- **Ubicación**: Debajo del bloque "Estadísticas"

### Caso 2: Sin Referencia
- Si no se encuentra la referencia del anuncio
- **ID Esperado**: `{urlId}-NOREF`
- Ejemplo: `123456-NOREF`

### Caso 3: Re-carga de Página
- Refrescar la página del mismo inmueble
- **Resultado**: El ID debe ser **exactamente el mismo**

### Caso 4: Navegación entre Inmuebles
- Navegar de un inmueble a otro
- **Resultado**: El ID debe **cambiar** al del nuevo inmueble
- **No debe haber duplicados** del bloque

## 🐛 Debug

La extensión incluye **console.log** detallados para debugging:

1. **Abrir DevTools** (F12) en la página de Idealista

2. **Ver la pestaña Console**

3. **Buscar logs con prefijo** `[Idealista ID]`:
   ```
   [Idealista ID] Iniciando extensión...
   [Idealista ID] URL ID extraído: 106927548
   [Idealista ID] Referencia encontrada (selector): W-02UEQM
   [Idealista ID] ID generado: 106927548-W-02UEQM
   [Idealista ID] Punto de inserción encontrado: #stats
   [Idealista ID] Bloque insertado correctamente en el DOM
   [Idealista ID] ✅ Extensión ejecutada correctamente
   ```

## ⚠️ Casos Edge

| Caso | Comportamiento | Solución |
|------|----------------|----------|
| **No se encuentra #stats** | Usa selectores de fallback | `.ide-box-detail`, `#mapWrapper`, etc. |
| **No se encuentra referencia** | Usa placeholder | `{urlId}-NOREF` |
| **URL sin ID numérico** | No inserta nada | Sale silenciosamente |
| **Referencia con caracteres raros** | Sanitiza el string | Elimina caracteres no alfanuméricos |
| **Bloque ya insertado** | No duplica | Verifica existencia antes de insertar |

## 🔧 Configuración Avanzada

### Cambiar el Placeholder de "NOREF"
Editar `content.js`, línea ~20:
```javascript
NO_REFERENCE_PLACEHOLDER: 'TU-PLACEHOLDER'
```

### Cambiar Estilos
Editar `styles.css`:
```css
.idealista-id-value {
  font-size: 18px;  /* Cambiar tamaño */
  color: #333333;   /* Cambiar color */
  /* ... */
}
```

### Añadir Más Selectores de Fallback
Editar `content.js`, línea ~15:
```javascript
FALLBACK_SELECTORS: [
  '#stats',
  '.ide-box-detail',
  // Añadir más aquí
]
```

## 📊 Información Técnica

- **Manifest Version**: 3 (última versión de Chrome)
- **Permisos**: Ninguno (solo inyección de contenido)
- **Content Script**: Se ejecuta solo en `*://*.idealista.com/inmueble/*`
- **Run At**: `document_idle` (cuando el DOM está listo)
- **Tamaño**: ~15 KB (código + iconos)
- **Lenguaje**: JavaScript vanilla (sin dependencias)

## 🔮 Futuras Mejoras

Ideas para próximas versiones:

- [ ] Botón para copiar el ID al portapapeles
- [ ] Historial de inmuebles visitados
- [ ] Exportar lista de IDs a CSV
- [ ] Integración con backend para comentarios
- [ ] Sincronización entre dispositivos (Chrome Storage Sync)
- [ ] Badge mostrando cuántos inmuebles has visitado
- [ ] Modo oscuro automático

## 🤝 Integración con Backend

Este ID es **determinístico** y **consistente**, lo que lo hace ideal para:

- **Base de datos**: Usar como clave primaria
- **Comentarios**: Asociar comentarios a inmuebles
- **API REST**: Endpoints tipo `/api/properties/{id}/comments`
- **Caché**: Cachear datos del inmueble por ID

**Formato del ID**:
```
{urlId}-{referencia}
Ejemplo: 106927548-W-02UEQM
```

**Sanitización**:
- Solo alfanuméricos y guiones (`-`)
- Sin espacios ni caracteres especiales
- Safe para URLs y bases de datos

## 📝 Notas

1. **La extensión NO modifica** el contenido de Idealista, solo añade el bloque de ID

2. **El ID es visible solo para ti** (no afecta a otros usuarios de Idealista)

3. **Compatible con** todas las páginas de inmuebles (venta, alquiler, compartidos, etc.)

4. **Funciona en** Chrome, Edge, Brave y otros navegadores basados en Chromium

5. **No requiere conexión a internet** después de instalarse

## 🆘 Soporte

Si encuentras algún problema:

1. Verifica la consola del navegador (F12 → Console)
2. Busca errores con el prefijo `[Idealista ID]`
3. Verifica que el selector `#stats` existe en la página
4. Comprueba que la extensión está activa en `chrome://extensions/`

## 📄 Licencia

Este proyecto es de código abierto para uso personal y educativo.

---

**Desarrollado para Idealista.com** 🏠  
**Versión**: 1.0.0  
**Fecha**: Febrero 2026
