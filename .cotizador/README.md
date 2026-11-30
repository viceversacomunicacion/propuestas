# Publicación desde el Cotizador Viceversa

El cotizador (artefacto "Cotizador Viceversa", slug `e7953689-734c-47f2-9832-29e60145e30c`) guarda las cotizaciones en su base de datos.
El botón **Subir a GitHub** marca la cotización con `publicacion.estado = "pendiente"`.

Para publicar las pendientes:

1. Leer `cotizaciones` del artefacto y quedarse con las que tienen `publicacion.estado == "pendiente"`. Leer también `config/equipo` (trae el contacto).
2. Guardar cada cotización y la config como JSON y correr `node .cotizador/publicar.mjs cotizacion.json config.json`. Escribe `<carpeta>/index.html`.
3. Commit y push a `main`.
4. En el artefacto, actualizar la cotización: `publicacion = { estado: "publicada", url: "https://viceversacomunicacion.github.io/propuestas/<carpeta>/", fecha }`.

Hay dos plantillas con el marcador `/*__PROPUESTA__*/`: `template.html` para propuestas de planes (`tipo: "planes"`, como Denise Pastrello) y `template-fee.html` para fee por horas (`tipo: "fee"`, como Central Puerto). El script elige según `tipo`. Si se cambia el diseño, hay que cambiarlo acá y en el cotizador.
Esta carpeta empieza con punto, así que GitHub Pages no la publica.
