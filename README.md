# Mailen Todisco — Portfolio

Sitio web personal: Licenciada en Comercialización (UADE, Diploma de Honor). Estrategia de marketing, investigación de mercado, naming, campañas en Meta Ads, contenido, fotografía, diseño web y coordinación de equipos creativos.

Hecho con HTML, CSS y JavaScript puros (sin frameworks ni dependencias), así que funciona directo en **GitHub Pages**.

## Estructura

Todos los archivos están sueltos en la raíz (sin carpetas), para poder subirlos a GitHub arrastrándolos desde cualquier navegador:

```
index.html   → contenido del sitio
style.css    → diseño, colores, tipografías y animaciones
main.js      → animaciones, carruseles, reels, cursor, menú
*.jpg        → fotos y renders
*.mp4        → videos
```

## Publicarlo en GitHub Pages (5 minutos)

1. Entrá a GitHub y creá un repositorio nuevo, **público**.
   - Si lo llamás `TU-USUARIO.github.io`, la web queda en `https://TU-USUARIO.github.io`.
   - Si le ponés otro nombre (por ejemplo `portfolio`), queda en `https://TU-USUARIO.github.io/portfolio`.
2. En el repo vacío, tocá **"uploading an existing file"** y arrastrá **todo el contenido** de esta carpeta (index.html, css, js, assets, README.md, .nojekyll). Confirmá con **Commit changes**.
   - Desde la terminal también sirve:
     ```bash
     git remote add origin https://github.com/TU-USUARIO/NOMBRE-DEL-REPO.git
     git branch -M main
     git push -u origin main
     ```
3. Andá a **Settings → Pages**. En *Build and deployment* elegí **Deploy from a branch**, rama **main** y carpeta **/ (root)**. Guardá.
4. En 1–2 minutos el sitio aparece en la dirección que muestra esa misma pantalla.

Cada vez que cambies algo y hagas commit, la web se actualiza sola.

## Cómo editar

- **Textos**: todo está en `index.html`, ordenado por secciones (Hero, Sobre mí, Resultados, Qué hago, Proyectos, Galería, Experiencia, Formación, Contacto).
- **Palabras que rotan en el hero**: en `main.js`, la lista `words`.
- **Trabajos por cliente**: cada tarjeta es un `<article class="card">` en `index.html`. Para sumar un cliente, copiá una tarjeta y cambiá fotos y textos.
- **Muro de fotos**: en `main.js`, la lista `photos` (`[nombre-del-archivo, etiqueta]`). Las fotos van en la raíz en `.jpg`.
- **Proyecto Piedra Serena & La Cantera**: renders y aplicaciones de marca en `ps-*.jpg` y `lc-*.jpg`; la lista de renders del carrusel está en la sección `PROYECTO DESDE CERO` de `index.html`.
- **Reels**: en la sección `REELS` de `index.html`, cada reel es un `data-reel="CÓDIGO"` (el código que aparece en el link de Instagram después de `/reel/`). Se ven embebidos cuando el sitio está publicado.
- **Web de Kairos**: los videos de la sección "Diseño web" son grabaciones del sitio real (`kairos-desktop.mp4` y `kairos-mobile.mp4`).
- **Colores**: al principio de `style.css`, en `:root`:
  - `--crema` `#F5EFE4` y `--hueso` `#ECE3D4` base cálida y prolija
  - `--celeste` `#A9CFEA` color protagonista, cercano y luminoso
  - `--naranja` `#F08A3C` toques de energía
  - `--tinta` `#23313D` texto, azul profundo que acompaña al celeste
- **Tipografía**: Urbanist (Google Fonts), en versión recta para títulos y en itálica liviana para los acentos.


## Capturas de resultados

La sección "Resultados" muestra una animación para cada número. Para reemplazarla por la captura real, subí la imagen con este nombre exacto (horizontal, idealmente 1600 × 1000 px):

- `resultado-meta-ads.jpg` → +100 consultas con Meta Ads
- `resultado-alcance.jpg` → +1.500% de alcance
- `resultado-visualizaciones.jpg` → +281K visualizaciones
- `resultado-seguidores.jpg` → de 300 a +2.000 seguidores
- `resultado-reel.jpg` → 50K+ reproducciones en un Reel
- `resultado-equipo.jpg` → equipo de 6 profesionales

Si el archivo existe, aparece solo; si no, se ve la animación.

## Accesibilidad y rendimiento

- Respeta la opción del sistema "reducir movimiento": quien la tenga activada ve el sitio sin animaciones.
- Los videos de proyectos se cargan recién cuando aparecen en pantalla.
- Las fotos cargan de a poco (`loading="lazy"`) y están comprimidas.
