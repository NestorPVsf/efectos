# Siete efectos de silueta

Se pueden pedir por el nombre corto o por el alias. Ejemplo de uso con un archivo de ajustes opcional:

```sh
node efectos.mjs torre toma.mp4 ajustes.json
```

```json
{"entrada": 1.5, "duracion": 3, "items": ["PIENSA", "PRUEBA", "PUBLICA"]}
```

Los tiempos van en segundos. Duran 2,4 s y empiezan a los 0,3 s salvo `soplar`, que termina con el vídeo. Se pueden alargar con `duracion` y mover con `entrada`. Si falta tiempo, el efecto se recorta al tramo disponible. Fuera del tramo se ve la toma original. El audio sigue intacto si es AAC. Los sonidos de abajo son sugerencias para el montaje.

La marca guardada aporta letra y colores a los elementos gráficos. Se puede desactivar con `"marca":false` o indicar `color` en formato `#RRGGBB`. Los cambios ópticos conservan los colores de la escena. Para el recorte se admite `motor` automático (`auto`), `cpu` o `dml`. Conviene usar una toma con una sola persona bien iluminada. La posición de la cabeza se estima por el contorno, así que una mano levantada puede desplazar los rótulos.

## Fila de copias · clones · clone-row

Las copias salen por parejas, rebotan y se alejan en dos filas cada vez más pequeñas. Sirve para abrir con energía o multiplicar una idea. Le van golpes cortos en estéreo. `copias` admite de 1 a 5 por lado, por defecto 3. En primeros planos o con la persona muy descentrada las últimas copias pueden quedar cortadas.

## Cuerpo de código · codigo · code-body

Un barrido convierte el cuerpo en signos luminosos que cambian según la luz de la toma. La cara conserva parte de la imagen. Sirve para presentar un tema digital. Le va un tecleo rápido. `signos` elige los caracteres y `color` la luz. Usa signos sencillos, ya que el detalle fino se pierde con mucha compresión.

## Torre de ideas · torre · head-stack

Caen tres etiquetas sobre la cabeza, se apilan y oscilan con ella. Útil para enumerar pasos. Le van tres golpes de madera. `items` requiere tres textos de una palabra, de abajo arriba. Si falta aire, la toma baja temporalmente y se refleja el borde superior. Conviene evitar techos con mucho detalle y palabras largas.

## Cambio de foco · enfoque · rack-focus

Primero se distingue el fondo. Después se aclara la persona y el fondo pierde detalle. Dirige la atención hacia quien habla. Le va un giro de objetivo. `desenfoque` admite de 10 a 60, por defecto 32 píxeles por cada 1080 del lado corto. Con un fondo liso el cambio se aprecia menos.

## Efecto túnel · tunel · dolly-zoom

El fondo se acerca, se asienta y retrocede mientras la persona conserva su tamaño. Subraya una revelación. Le va una subida de graves. `aumento` admite de 1,1 a 2,5, por defecto 1,75. El relleno prolonga las líneas visibles a los lados. Las diagonales y los objetos parcialmente ocultos pueden estirarse.

## Boceto a lápiz · boceto · sketch-words

El papel entra por detrás de la persona. Un lápiz traza letras rayadas y aparece un subrayado de color. Sirve para destacar un concepto. Le van papel y grafito. `palabra` admite hasta tres palabras. En horizontal con poco aire se escribe a la izquierda. Usa una expresión corta y deja libre esa zona. En un plano muy cerrado la cabeza puede ocultar letras.

## Dispersión · soplar · blow-away

La figura se detiene y se deshace en partículas hacia la derecha. Queda el sitio vacío. Sirve para rematar con una ráfaga de aire. Con `fondo` se usa una foto local JPG, PNG o WebP, centrada y ajustada para cubrir todo el plano. Grábala desde el mismo encuadre con cámara fija. Sin foto se avisa y se estima un fondo desenfocado a partir de los laterales. No se recupera el detalle de lo oculto. Si el tramo termina antes que el vídeo, la persona reaparece al volver a la toma.

## Integración

- `efectos.mjs` registra los siete nombres y alias, valida ajustes, carga el apoyo de dibujo y la foto opcional y aplica las duraciones de las plantillas nuevas.
- `motor.mjs` exporta la comprobación de formato de imagen que ya usaba internamente.
- `recorte.mjs` añade una caché para los siete efectos en `.local/mascaras/`. La clave incluye el contenido del vídeo, la versión del recorte y el motor elegido. Se guarda solo el alfa comprimido de cada fotograma solicitado. Otro efecto reutiliza los índices comunes y calcula los que le falten. Se puede borrar la caché con los renders detenidos.
- `silueta.js` comparte el recorte en lienzo, el seguimiento suavizado y el relleno horizontal. Los catorce efectos anteriores mantienen su recorrido.
