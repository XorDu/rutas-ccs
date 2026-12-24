# RutasCCS

[![CI](https://github.com/XorDu/rutas-ccs/actions/workflows/ci.yml/badge.svg)](https://github.com/XorDu/rutas-ccs/actions/workflows/ci.yml)

**Guía abierta de transporte público para Caracas y La Guaira.**

**Demo en vivo:** [https://xordu.github.io/rutas-ccs/](https://xordu.github.io/rutas-ccs/)

RutasCCS ayuda a responder una pregunta cotidiana: **¿cómo llego?** Reúne camionetas, busetas, suburbanas, Metrobús y Metro en una sola experiencia, con paradas exactas, instrucciones de acera y el letrero que debes buscar antes de subir.

El nombre conserva dos señales que la gente reconoce: **Rutas** por los recorridos de calle y **CCS** por el código de Caracas. La aplicación está pensada para móviles, con una interfaz rápida que no depende de claves de Google Maps ni de servicios pagos.

> **Aviso importante:** RutasCCS no es una aplicación oficial del Metro de Caracas, Metrobús, operadores suburbanos ni de ningún ente gubernamental. Horarios, tarifas, paradas y recorridos son referencias comunitarias. Confirma siempre con el conductor, el personal de la estación o una persona de la zona.

## Qué puedes hacer

- Planificar un viaje por origen y destino con alternativas directas y con transbordo.
- Comparar opciones por **Más directa**, **Más económica** o **Solo camioneta**.
- Ver cada tramo en el mapa con colores distintos según el modo de transporte.
- Consultar el paso a paso con la acera, la esquina y el letrero del parabrisas.
- Explorar todas las salidas desde zonas como Las Mayas y Los Jardines.
- Preparar una ruta nueva en `/contribuir` y generar JSON validado para un Pull Request.
- Usar la aplicación como PWA en el teléfono sin una tienda de aplicaciones.

RutasCCS no inventa una red completa de transporte. El conjunto de datos inicial se concentra en corredores concretos de Caracas y La Guaira y crece cuando una persona verifica una parada en calle.

## Escenarios obligatorios cubiertos

La suite automatizada comprueba estos recorridos para evitar que una contribución rompa los casos principales:

1. **Los Jardines → CC La Candelaria**
   - Camioneta directa hacia el centro, con caminata corta al destino.
   - Metro L3 con transbordo a Metro L1 y caminata final.
2. **Gato Negro / Capitolio → Catia La Mar**
   - Metrobús 531 en la salida de Gato Negro.
   - Suburbana que carga unos metros más abajo, en Gato Negro.
   - Metro L1 hacia el centro y suburbana desde Capitolio o El Silencio.
3. **Los Jardines → Catia La Mar**
   - Camioneta comunitaria hasta Capitolio y transbordo a la suburbana del litoral.
4. **Las Mayas → CC La Candelaria**
   - Camioneta directa hacia La Candelaria, además de combinaciones por Coche y el centro.

## Cobertura inicial de los corredores

El conjunto de datos suma **43 zonas, 54 paradas y 19 rutas**. No pretende cubrir toda Caracas: prioriza corredores que permiten probar el motor con viajes reales y aportes verificables.

- **Las Mayas:** salidas directas hacia Coche, Plaza Venezuela, Capitolio y La Candelaria, con combinaciones por Coche para enlazar con la Línea 3 del Metro.
- **Los Jardines:** Línea 3 del Metro, camionetas directas hacia La Candelaria, Plaza Venezuela y Capitolio, y transbordo en el centro hacia las suburbanas de Catia La Mar.
- **Centro de Caracas:** Plaza Venezuela, Chacaíto, La Candelaria, Capitolio y El Silencio como puntos de enlace entre Metro y camionetas. Desde Capitolio o El Silencio se enlaza con la Línea 2 hacia Antímano y Caricuao.
- **Este de Caracas:** la Línea 1 conecta Plaza Venezuela con Sabana Grande, Chacao, Altamira, Los Dos Caminos, La California, Petare y Palo Verde. La combinación desde los hubs usa la Línea 3 o una camioneta hasta Plaza Venezuela.
- **Baruta y El Hatillo:** camioneta desde Plaza Venezuela hacia la parada central de Baruta y el casco de El Hatillo.
- **La Vega:** camioneta desde Coche, con transbordo corto desde Las Mayas o Los Jardines.
- **San Martín y Fuerzas Armadas:** camioneta desde Capitolio, alcanzable directamente desde ambos hubs.
- **Av. Victoria y El Valle:** conexión por Coche hacia Av. Victoria y por la Línea 3 hacia El Valle.
- **Catia La Mar:** Playa Verde, Plaza Mayor, avenida Atlántida, La Soublette y el terminal La Zorra, con paradas diferenciadas para el Metrobús 531 y las suburbanas de Gato Negro.
- **La Guaira:** referencia suburbana desde El Silencio y Capitolio, sujeta a validación de campo.

Los recorridos comunitarios y sus polilíneas son aproximados. Una ruta presente en el mapa no garantiza que una unidad esté circulando en este momento.

## Stack técnico

- **Next.js 15** con App Router y TypeScript.
- **Tailwind CSS** para una interfaz móvil primero.
- **Leaflet** y **react-leaflet** con mosaicos gratuitos de OpenStreetMap y CARTO Positron.
- **Zod** para validar los archivos de datos y detectar referencias rotas.
- **Lucide React** para iconografía.
- **Vitest** para pruebas del motor de rutas, los datos y el constructor de aportes.
- **PWA** con manifiesto, iconos y service worker básico.

No se necesita ninguna API key. Los mosaicos del mapa son servicios públicos con atribución visible en la interfaz.

## Requisitos

- Node.js 20 LTS o superior.
- npm 10 o superior.

## Desarrollo local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

### Comandos de validación

```bash
npm test
npm run typecheck
npm run build
```

Antes de enviar un Pull Request deben pasar los tres comandos. `npm run typecheck` compila TypeScript sin emitir archivos y `npm run build` confirma que Next.js puede generar la aplicación completa.

La suite incluye una prueba de conectividad que toma **todas las zonas presentes en `zones.json`** y exige que cada una sea alcanzable desde **Las Mayas** y desde **Los Jardines** con una unidad o con un solo transbordo. Si una contribución agrega una zona sin conectarla, `npm test` falla con el nombre y el identificador de las zonas huérfanas.

## Sincronización con OpenStreetMap

El proyecto incluye un importador gratuito que consulta la API pública de Overpass y guarda una muestra revisable de paradas y rutas de autobús:

```bash
npm run sync:osm
```

El script consulta `highway=bus_stop` y `route=bus` dentro del área de Caracas y La Guaira (`10.38,-67.15,10.62,-66.75`). Si el servidor principal no responde, prueba espejos públicos de Overpass. No requiere clave, registro ni tarjeta de crédito.

El resultado se escribe en `src/data/osm-imported.json`, un archivo de **staging** separado de la red validada. Contiene:

- Fecha de generación, espejo utilizado, licencia ODbL, consulta ejecutada y advertencia de revisión.
- Conteos de paradas y rutas importadas.
- Elementos normalizados con tipo e identificador de OpenStreetMap, nombre, referencia, coordenadas y etiquetas ordenadas.

La aplicación **no carga** `osm-imported.json` y el motor de rutas **no lo usa**. Es materia prima para que una persona compare la información con la calle, complete la zona, el punto exacto de abordaje, el letrero y la calidad del dato, y luego proponga un Pull Request manual sobre `stops.json` y `routes.json`.

> No fusiones el staging de forma automática. OpenStreetMap puede tener paradas desactualizadas, sentidos incompletos o rutas que ya no operan. Una importación cruda no es una verificación de campo.

## Arquitectura

```text
src/
  app/                  Rutas y páginas de Next.js
    contribuir/         Constructor para Pull Requests
    zonas/              Explorador y fichas de zonas
  components/
    contributor/        Formularios y editor de rutas comunitarias
    maps/               Leaflet cargado solo en el navegador
    planner/            Planificador y tarjetas de viaje
    transit/            Fichas de parada, badges y calidad del dato
  data/
    zones.json          Zonas, barrios, estaciones y lugares de referencia
    stops.json          Puntos exactos de abordaje y descenso
    routes.json         Líneas, horarios, tarifas y polilíneas
    osm-imported.json   Staging crudo de OpenStreetMap, nunca cargado por la app
  lib/
    data.ts             Validación y acceso tipado a los JSON
    schemas.ts          Esquemas Zod y tipos TypeScript
    router.ts           Motor de rutas y transbordos
    geo.ts              Distancias, tiempos y utilidades geográficas
    contributor.ts      Generación y validación de aportes
tests/                  Pruebas de datos, motor y constructor
scripts/
  sync-osm.ts           Importador reproducible de Overpass API
public/                 PWA, iconos y service worker
```

Leaflet nunca se renderiza en el servidor. Los mapas se cargan con `dynamic(..., { ssr: false })` desde componentes cliente para evitar errores de `window` durante la compilación de Next.js.

## Metodología de datos

Las estaciones y puntos de referencia principales se contrastaron con nodos, vías y resultados públicos de **OpenStreetMap**. Para el corredor de Catia La Mar se usaron referencias de la avenida Atlántida, La Soublette, Playa Verde y el terminal del litoral. Los nombres de sectores, alias de búsqueda y descripciones de calle se redactaron en español de Caracas para que una persona pueda reconocer el punto sin depender de una dirección formal.

El proyecto no consulta Google Maps, no usa claves privadas y no descarga datos operativos en tiempo de ejecución. Los JSON son la fuente de verdad. Cuando no existe una fuente oficial reciente, la parada o ruta se marca como **referencial** o **comunitaria**, con una nota que explica qué falta verificar.

## Modelo de datos

### `zones.json`

Cada zona contiene un identificador estable, nombre, tipo, coordenadas, alias de búsqueda, descripción, nota de acceso y nivel de calidad del dato. Los alias permiten encontrar un lugar aunque la persona escriba una variante del nombre.

### `stops.json`

Cada parada debe incluir:

- `id`, `name`, `zoneId` y `coords`.
- `exactSpotDescription`: instrucciones de acera, esquina, salida de Metro o referencia inmediata.
- `referenceSign`: texto del letrero del parabrisas que la persona debe buscar.
- `landmarkImage`: foto opcional y texto alternativo.
- `dataQuality`: estado, fuente, fecha y nota.

Si `landmarkImage.url` está vacío, la interfaz muestra un mini mapa interactivo con un pin pulsante en la ubicación exacta. Si una URL remota falla al cargar, la tarjeta cambia automáticamente a ese mismo mini mapa. El respaldo evita inventar una foto o presentar una imagen genérica como si fuera la parada real.

### `routes.json`

Una ruta incluye:

- `operatorType`: `camioneta`, `metrobus`, `metro` o `suburbana`.
- `fareReference`: monto referencial en bolívares y/o dólares, siempre con una nota.
- `schedule`: días, horas, frecuencia y advertencias en español.
- `stops`: paradas ordenadas con minutos acumulados.
- `coordinates`: polilínea aproximada para dibujar el recorrido.
- `bidirectional`: indica si la línea también se puede recorrer en sentido contrario.

Todos los archivos se validan al iniciar con Zod. Además, `src/lib/data.ts` comprueba que cada parada apunte a una zona existente, que cada ruta apunte a paradas existentes y que la primera parada de una ruta tenga `0` minutos de recorrido.

## Cómo funciona el motor de rutas

El motor de `src/lib/router.ts` trabaja únicamente con la red declarada en los JSON:

1. Busca paradas cercanas a la zona de origen y a la zona de destino.
2. Permite caminatas de acceso y salida con un radio amplio para conectar la zona con sus paradas.
3. Permite transbordos a pie entre paradas separadas por un máximo de **400 metros**.
4. Encuentra viajes directos y combinaciones de hasta tres tramos en transporte.
5. Reconoce el sentido inverso cuando una ruta es bidireccional.
6. Recorta la polilínea entre la parada de abordaje y la de descenso.
7. Calcula caminatas, tiempo estimado y costo referencial cuando los datos existen.
8. Ordena las alternativas en español: **Más directa**, **Más económica** y **Solo camioneta**.

Los tiempos y distancias son estimaciones de orientación. No deben usarse para navegación vehicular ni para prometer una hora exacta de llegada.

## Calidad del dato

Los estados permitidos son:

- **Verificado:** existe una fuente o una revisión reciente identificable.
- **Referencial:** el dato proviene de una observación general y puede cambiar.
- **Comunitario:** fue aportado por la comunidad y todavía necesita verificación.

Una ruta nueva generada desde `/contribuir` siempre se marca como **comunitaria**. No se debe cambiar a **verificado** sin fuente y fecha de revisión. Las tarifas se muestran como referencias y llevan una nota sobre su variabilidad.

## Contribuir desde la aplicación

Abre `/contribuir` y sigue este flujo:

1. Completa el código, nombre, operador, tarifas y horario aproximado.
2. Haz clic en el mapa para agregar cada parada.
3. Arrastra los pines hasta la acera o esquina exacta.
4. Completa nombre, zona, instrucciones de calle, letrero y referencia visual.
5. Ordena las paradas y revisa los minutos acumulados.
6. Corrige los pendientes que muestra la validación Zod en español.
7. Copia o descarga el bloque de paradas y el bloque de la ruta.

El constructor usa identificadores técnicos con el prefijo `comunidad-` para reducir el riesgo de colisión con los datos existentes.

## Contribuir manualmente

Si prefieres editar los archivos directamente:

1. Crea una rama nueva.
2. Agrega las paradas nuevas a `src/data/stops.json`.
3. Agrega la ruta a `src/data/routes.json` usando los IDs de esas paradas.
4. Comprueba que las referencias entre archivos sean correctas.
5. Ejecuta `npm test`, `npm run typecheck` y `npm run build`.
6. Abre un Pull Request con la fuente, la fecha de verificación y una descripción o foto del punto.

Una contribución útil no es solo una línea en el mapa: explica cómo reconocer la parada, qué letrero mirar y qué lado de la vía tomar.

### Plantilla de paradas

Los IDs deben ser únicos y estables. Si no tienes una foto propia con licencia compatible, omite `url`: la interfaz mostrará el mini mapa pulsante como respaldo. Agrega un objeto por cada parada del recorrido.

```json
[
  {
    "id": "comunidad-petare-centro",
    "name": "Parada comunitaria de Petare Centro",
    "zoneId": "petare",
    "coords": [10.4777, -66.81],
    "exactSpotDescription": "Acera sur de la avenida principal, frente al comercio de la esquina y antes del paso peatonal. Confirma el punto con el conductor.",
    "referenceSign": "PETARE / ALTAMIRA",
    "landmarkImage": {
      "caption": "Acera sur frente al comercio de la esquina, cerca del paso peatonal."
    },
    "dataQuality": {
      "status": "comunitario",
      "checkedAt": "2026-12-12",
      "note": "Punto observado por la comunidad; falta una segunda verificación en hora pico."
    }
  },
  {
    "id": "comunidad-altamira-llegada",
    "name": "Bajada comunitaria en Altamira",
    "zoneId": "altamira",
    "coords": [10.4962, -66.848],
    "exactSpotDescription": "Acera este de la avenida principal, después del cruce semaforizado y frente a la entrada del centro comercial. Pide la bajada con anticipación.",
    "referenceSign": "PETARE / ALTAMIRA",
    "landmarkImage": {
      "caption": "Acera este de la avenida principal, frente a la entrada del centro comercial."
    },
    "dataQuality": {
      "status": "comunitario",
      "checkedAt": "2026-12-12",
      "note": "Punto de descenso aportado por la comunidad; requiere confirmar la acera exacta."
    }
  }
]
```

### Plantilla de ruta

El primer tramo siempre debe tener `travelMinutes: 0`. Cada `stopId` debe existir en `stops.json`, aparecer una sola vez y conservar el orden real del recorrido. La polilínea es aproximada y sirve para orientar en el mapa.

```json
{
  "id": "comunidad-petare-altamira",
  "code": "COMUNIDAD PETARE",
  "name": "Camioneta comunitaria Petare hacia Altamira",
  "operatorType": "camioneta",
  "bidirectional": true,
  "fareReference": {
    "usd": 0.25,
    "notes": "Tarifa referencial observada en calle; puede variar según la unidad, la hora y el punto de abordaje."
  },
  "schedule": {
    "days": "Lunes a sábado",
    "approximateHours": "5:30 a. m. a 8:00 p. m.",
    "frequency": "Cada 10 a 20 minutos",
    "notes": "Horario comunitario aproximado; la última unidad puede salir antes de lo indicado."
  },
  "stops": [
    { "stopId": "comunidad-petare-centro", "travelMinutes": 0 },
    { "stopId": "comunidad-altamira-llegada", "travelMinutes": 24 }
  ],
  "coordinates": [
    [10.4777, -66.81],
    [10.4868, -66.8281],
    [10.4962, -66.848]
  ],
  "dataQuality": {
    "status": "comunitario",
    "checkedAt": "2026-12-12",
    "note": "Recorrido aportado por la comunidad; requiere confirmar frecuencia y sentido de vuelta."
  }
}
```

### Checklist para un Pull Request

- [ ] El idioma de nombres, instrucciones, notas y tarifas es español natural de Caracas.
- [ ] La parada incluye acera, esquina o salida de Metro y el letrero del parabrisas.
- [ ] Las coordenadas corresponden al punto exacto de abordaje, no al centro del barrio.
- [ ] Las referencias a `zoneId` y `stopId` existen y no hay IDs duplicados.
- [ ] La primera parada de la ruta tiene `travelMinutes: 0`.
- [ ] Horarios y tarifas se presentan como referencias, con una nota sobre su variabilidad.
- [ ] Las fotos tienen fuente, licencia compatible y texto alternativo en español.
- [ ] `npm test`, `npm run typecheck` y `npm run build` pasan sin errores.
- [ ] El Pull Request explica qué se verificó, cuándo y con qué fuente.

## Diseño y accesibilidad

- Navegación principal con textos en español y etiquetas accesibles.
- Enlace para saltar al contenido principal.
- Estados de validación anunciados con `aria-live` en el constructor.
- Botones con nombres accesibles para mover o eliminar paradas.
- Mensajes de error en español natural, sin códigos técnicos como única explicación.
- Soporte para movimiento reducido en animaciones.
- Interfaz móvil primero y controles táctiles amplios.

## Limitaciones conocidas

- La red de datos es inicial y no cubre todos los barrios, municipios ni operadores.
- Las coordenadas, aceras y polilíneas son aproximadas y pueden requerir ajuste en campo.
- Las frecuencias, tarifas y horas de operación cambian sin aviso y no se presentan como datos oficiales.
- La disponibilidad de una unidad puede cambiar por lluvia, tráfico, horario, operativos o decisiones del conductor.
- Un punto de carga puede moverse unos metros o dejar de operar; el letrero del parabrisas y la confirmación con el conductor siguen siendo obligatorios.
- Los mosaicos gratuitos de OpenStreetMap y CARTO requieren conexión a internet.
- Las fotos de referencia son opcionales; el mini mapa pulsante es el respaldo previsto.

## Próximos pasos

- Verificar en calle los puntos de abordaje de Las Mayas, Los Jardines, Coche y cada sector de Catia La Mar.
- Sumar fotografías comunitarias con fuente y fecha.
- Incorporar más rutas suburbanas hacia La Guaira y el litoral central.
- Añadir historial de cambios y enlaces directos a la fuente de cada dato.
- Publicar una guía de revisión para mantenedores del repositorio.

## Créditos

Mapas y datos geográficos: [OpenStreetMap](https://www.openstreetmap.org/copyright) y [CARTO](https://carto.com/attributions). Librerías principales: Next.js, React, Leaflet, react-leaflet, Zod, Tailwind CSS y Lucide.

RutasCCS existe gracias a las personas que caminan, preguntan, se montan y corrigen la información para que la próxima persona no tenga que adivinar.
