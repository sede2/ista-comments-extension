# 🚀 Instalación Rápida - Idealista ID Generator

## Pasos para instalar la extensión en Chrome

### 1️⃣ Abrir Chrome Extensions
Navega a:
```
chrome://extensions/
```
O:
- Menú Chrome (⋮) → Más herramientas → Extensiones

### 2️⃣ Activar Modo Desarrollador
- En la esquina superior derecha, activa el toggle **"Modo de desarrollador"**

### 3️⃣ Cargar la extensión
- Clic en **"Cargar extensión sin empaquetar"**
- Navega a la carpeta de este proyecto:
  ```
  /Users/sede/iacosas/comentarios-idealista/extension
  ```
- Selecciona la carpeta y haz clic en **"Seleccionar"**

### 4️⃣ ¡Listo!
La extensión aparecerá en tu lista de extensiones con:
- ✅ Nombre: **Idealista ID Generator**
- ✅ Versión: **1.0.0**
- ✅ Estado: **Activado**

---

## 🧪 Probar la extensión

1. **Abre cualquier inmueble en Idealista**:
   - Ejemplo: https://www.idealista.com/inmueble/106927548/

2. **Busca el bloque "Estadísticas"** en la página

3. **Justo debajo verás el ID único**:
   ```
   ┌─────────────────────────────────┐
   │      106927548-W-02UEQM         │
   └─────────────────────────────────┘
   ```

---

## 🐛 Si algo no funciona

1. **Abre la consola del navegador**:
   - Presiona `F12` o `Cmd+Option+I` (Mac)
   - Ve a la pestaña **Console**

2. **Busca mensajes con** `[Idealista ID]`:
   ```
   [Idealista ID] ✅ Extensión ejecutada correctamente
   [Idealista ID] ID del inmueble: 106927548-W-02UEQM
   ```

3. **Si no ves el bloque**:
   - Verifica que estás en una URL tipo `/inmueble/{numero}/`
   - Refresca la página (F5)
   - Verifica que la extensión está activada en `chrome://extensions/`

4. **Si hay errores en la consola**:
   - Revisa el README.md para más información
   - Verifica que todos los archivos están presentes

---

## 📁 Archivos de la extensión

```
extension/
├── manifest.json      # Configuración
├── content.js        # Lógica principal (286 líneas)
├── styles.css        # Estilos (169 líneas)
├── icons/            # Iconos
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md         # Documentación completa
```

---

## ✅ Verificación

Para verificar que todo está correcto:

```bash
# En la carpeta extension/
ls -la

# Deberías ver:
# - manifest.json
# - content.js
# - styles.css
# - icons/ (carpeta con 3 archivos .png)
# - README.md
```

---

## 🔄 Actualizar la extensión

Si haces cambios en el código:

1. Ve a `chrome://extensions/`
2. Busca **Idealista ID Generator**
3. Haz clic en el icono de **recarga** (🔄)

---

## 🗑️ Desinstalar

1. Ve a `chrome://extensions/`
2. Busca **Idealista ID Generator**
3. Haz clic en **"Quitar"**

---

**¡Disfruta de tu nueva extensión!** 🎉
