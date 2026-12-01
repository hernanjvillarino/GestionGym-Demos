# Muestras (demos)

Cada carpeta es una muestra navegable que se publica sola en GitHub Pages:

- Índice: `https://hernanjvillarino.github.io/GestionGym-Demos/`
- Cada muestra: `https://hernanjvillarino.github.io/GestionGym-Demos/<carpeta>/`

## Agregar una muestra nueva

1. Crear `<nombre-corto>/index.html` (HTML autocontenido; puede tener más archivos al lado).
2. Ponerle un `<title>` y, si se quiere, `<meta name="description" content="...">`: son el título y la descripción de la tarjeta en el índice.
3. Mergear a `main`. El workflow `Muestras en GitHub Pages` arma el índice y publica en un par de minutos.

Para actualizar una muestra existente, reemplazar su `index.html` y mergear.
Las carpetas que empiezan con `_` o `.` no se publican.

Probar el índice en local: `node build-index.mjs _site` y abrir `_site/index.html`.

Ojo: todo lo que está acá queda **público** en internet. Solo datos ficticios.
