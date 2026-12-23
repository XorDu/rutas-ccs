# Cómo contribuir a RutasCCS

Gracias por querer mejorar la guía de transporte público de Caracas y La Guaira. La información de calle se deteriora rápido: una parada se mueve, cambia un letrero o una ruta deja de pasar. Por eso cada aporte debe ser verificable, prudente y fácil de revisar.

## Regla de idioma

- Escribe en **español natural de Caracas** todos los nombres, instrucciones, notas, mensajes y documentación visible.
- Mantén en inglés únicamente identificadores técnicos como nombres de archivos, interfaces, variables y funciones.
- No presentes horarios, tarifas ni puntos de abordaje como oficiales si no tienes una fuente reciente y verificable.

## Formas de contribuir

1. **Corregir una parada:** mejora la descripción de acera, esquina o salida de Metro.
2. **Agregar una ruta:** documenta el recorrido, sus paradas, el letrero del parabrisas y una tarifa referencial.
3. **Aportar una foto:** usa una imagen propia o una fuente compatible con la licencia del proyecto. Incluye crédito y licencia.
4. **Reportar un problema:** indica la ruta, la parada, la fecha y qué observaste en la calle.
5. **Mejorar código o accesibilidad:** conserva el diseño móvil primero y los textos en español.

## Antes de abrir un Pull Request

1. Haz un fork del repositorio y crea una rama descriptiva.
2. Instala las dependencias con `npm install`.
3. Ejecuta `npm test`, `npm run typecheck` y `npm run build`.
4. Revisa que tu cambio no rompa las referencias entre zonas, paradas y rutas.
5. Incluye en el Pull Request la fecha de verificación, el método usado y, si aplica, fotos o enlaces de fuente.

## Datos de una parada

Cada entrada de `src/data/stops.json` debe incluir:

- `id` único y estable.
- `name` reconocible por una persona de la zona.
- `zoneId` existente en `zones.json`.
- `coords` con latitud y longitud aproximadas al punto de abordaje.
- `exactSpotDescription` con acera, esquina, salida de Metro o referencia inmediata.
- `referenceSign` con el texto que se lee en el parabrisas o cartel.
- `landmarkImage` con texto alternativo; si no hay foto, deja `url` vacío para mostrar el mini mapa.
- `dataQuality` con estado, fuente cuando exista, fecha y una nota honesta.

No uses una foto genérica del barrio como si mostrara la parada exacta. Tampoco inventes instrucciones de seguridad o accesibilidad que no hayas comprobado.

## Datos de una ruta

Cada entrada de `src/data/routes.json` debe incluir:

- `operatorType`: `camioneta`, `metrobus`, `metro` o `suburbana`.
- `fareReference` con monto en bolívares o dólares y una nota sobre su variabilidad.
- `schedule` con días, horas aproximadas, frecuencia y advertencias.
- `stops` ordenadas; la primera debe tener `travelMinutes: 0`.
- `coordinates` con una polilínea aproximada del recorrido.
- `bidirectional` según el sentido real del servicio.
- `dataQuality` con estado `comunitario`, `referencial` o `verificado`.

Las rutas nuevas creadas desde `/contribuir` deben entrar como **comunitarias**. Solo deben marcarse como verificadas cuando exista una revisión reciente identificable.

## Importación desde OpenStreetMap

El comando `npm run sync:osm` consulta Overpass API y genera `src/data/osm-imported.json`. Este archivo es un **staging crudo**, no la fuente de verdad:

1. Inspecciona los elementos relacionados con la parada o ruta que quieres aportar.
2. Confirma nombres, coordenadas, sentido y operador.
3. Convierte la información en una parada o ruta con descripción de calle y calidad del dato.
4. Agrega los cambios a `stops.json` y `routes.json` en un PR separado y revisable.

No copies el archivo completo ni fusiones elementos de OpenStreetMap sin revisión. Los datos de OSM se usan con atribución y bajo los términos de ODbL.

## Criterios de revisión

Un aporte se puede fusionar cuando:

- Las referencias y esquemas Zod son válidos.
- La ruta está conectada con la red existente.
- La descripción permite reconocer el punto sin conocer una dirección formal.
- Las tarifas y horarios se presentan como referencias.
- Las fuentes y licencias de imágenes están claras.
- Las pruebas y la compilación pasan.
- La redacción está en español natural y no promete una exactitud que los datos no tienen.

## Código de conducta

Trata a las personas con respeto. Este proyecto documenta desplazamientos cotidianos y realidades de barrio; las correcciones se hacen con evidencia y sin descalificar a quien aporta. La prioridad es que la próxima persona encuentre una parada con claridad y seguridad.
