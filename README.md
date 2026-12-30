# Sitio web — Ferdinand Porsche Automotive & Body Shop

Página de una sola sección (landing) para el taller. HTML, CSS y JavaScript puros: no necesita instalar nada.

## Cómo verla en VS Code

1. Descomprime el zip y abre la carpeta `taller-web` en VS Code (Archivo › Abrir carpeta).
2. Instala la extensión **Live Server** (de Ritwick Dey).
3. Clic derecho en `index.html` › **Open with Live Server**. Se abre en tu navegador y se recarga sola al guardar cambios.

También puedes abrir `index.html` con doble clic, pero el mapa de Google y las fuentes cargan mejor con Live Server.

## Estructura

```
taller-web/
├── index.html      → contenido y secciones
├── css/styles.css  → diseño (colores en :root, arriba del archivo)
├── js/main.js      → interacciones (datos del taller en CONFIG, arriba)
└── img/            → aquí van las fotos
```

## Qué editar

| Dato | Dónde |
|---|---|
| Número de WhatsApp | `js/main.js` → `CONFIG.whatsapp` |
| Horario del aviso "Abierto ahora" | `js/main.js` → `CONFIG.hours` |
| Horario escrito en Contacto | `index.html` → busca `[HORARIO]` |
| Enlace para dejar reseña | `js/main.js` → `CONFIG.reviewLink` |
| Reseñas | `index.html` → busca `[Reseña del cliente]` |
| Garantía | `index.html` → busca `[CONFIRMAR CONDICIONES]` |
| Colores | `css/styles.css` → `:root` |

### Poner las fotos
Guarda las fotos en `img/` y cambia los marcadores:
- Portada: `<div class="hero__bg placeholder ...">` → `<img class="hero__bg" src="img/portada.jpg" alt="">`
- Instalaciones: `<div class="why__img placeholder ...">` → `<img class="why__img" src="img/instalaciones.jpg" alt="Instalaciones del taller">`

## Lista de verificación

Después de cada cambio, revisa:

- [ ] La barra superior dice "Abierto ahora" o "Cerrado" según la hora real.
- [ ] El carrusel cambia solo cada 6 s y se pausa al pasar el mouse.
- [ ] Al tocar una tarjeta de servicio, baja al formulario con ese servicio elegido y en "Pedir cotización".
- [ ] El teléfono se acomoda como `443 314 8099` y aparece la palomita verde.
- [ ] Sin nombre o con teléfono incompleto, sale el mensaje de error.
- [ ] Con datos completos, se abre WhatsApp con el mensaje armado y el botón se pone verde.
- [ ] Las preguntas frecuentes abren y cierran una a la vez.
- [ ] El mapa muestra el pin en el taller y "Cómo llegar" abre la ruta.
- [ ] En el celular (F12 › ícono de celular en el navegador) todo se ve en una columna.
- [ ] La consola (F12 › Console) no muestra errores en rojo.

Si una función falla, la consola dice cuál (por ejemplo `[Carrusel] no se pudo iniciar`) y las demás siguen funcionando.

## Pendientes

- Menú hamburguesa en celular (hoy el menú se oculta en pantallas pequeñas).
- Aviso de privacidad (los enlaces ya están en el formulario y el pie de página).
- Imagen para compartir (`og:image`) e ícono de la pestaña (favicon).
- Dominio y hosting.
