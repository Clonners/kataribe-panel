# Las fuentes del Panel

`index.html` sale de esta carpeta y de `_estandar/`. No se edita a mano.

```
node _panel/armar.mjs                arma los nueve archivos: la página, las cinco letras y tres licencias
node _panel/armar.mjs --comprobar    no escribe: falla si lo publicado no es lo que sale de acá (lo corre la prueba del repo)
node _panel/grabar-muestra.mjs       vuelve a grabar los datos de la página sin programa; después, armar
```

No hace falta instalar nada ni tener internet para armar. Con las mismas fuentes sale siempre lo mismo, letra por letra.

| Dónde | Qué |
|---|---|
| `lecturas.js` | las lecturas y las cuentas; no toca la pantalla |
| `pagina/panel.html`, `pagina/panel.css` | el armado, y lo que el estándar no trae: cómo se acomoda esta página |
| `pagina/textos.{js,json}` | todo lo que dice, en seis idiomas |
| `pagina/panel.js` | escribe los datos en la página |
| `pagina/tocar-panel.js`, `pagina/tocar-panel.css` | la máscara que explica lo que tocaste: qué frase dice, dónde y cuándo se cierra. La máscara y su globo son del estándar |
| `pagina/cuadro.js` | el cuadro que abre «¿Qué más?»: el resto de la explicación y de dónde sale el dato |
| `pagina/dragon.js` | el dragón, sólo donde falta algo: sin conexión, una lectura que no se pudo hacer o nadie minando. Dice qué pose va en cada lugar; el dibujo, de día y de noche, lo pone `panel-nuevo.css` |
| `pagina/panel-nuevo.css`, `pagina/panel-puntos.css` | la cara nueva (olas, tarjetas, gráficos, dragón) y la marca de «estás acá» con el signo de aviso. Después de `estilo.css`: `panel-nuevo.css`, `tocar.css`, `tocar-panel.css`, `panel-puntos.css` |
| `pagina/{memoria,ayudas,arranque}.js` | lo que recuerda el aparato, las ayudas y el arranque |
| `estatica.mjs`, `muestra.json` | la página sin programa |
| `pruebas/cambio-y-filas.mjs` | la línea de cambio bajo el precio, las filas que se tocan enteras, los dos botones de arriba (idioma y luz), que ninguna explicación se abra sola ni la página hable y que la página dé una sola respuesta sin lectura; se corre igual |
| `pruebas/curva.mjs` | que la curva sea la pieza del estándar sin copiarla, con su verde y su rojo en «Un día» y «7 días», que se toque y se arrastre y que un número marcado no cambie de signo; se corre igual |
| `pruebas/curva-neutra.mjs` | que el tramo justo en el precio de salida vaya en tinta neutra, sin color encima, también en la punta; que lo que está apenas arriba o apenas abajo vaya entero de un solo color, el de su signo; cada número una sola vez; la pastilla con su signo y su color, o neutra sin cambio; que tejido, toque, arrastre y teclado sigan igual, y que nadie reciba la curva nueva con el estilo viejo; se corre igual |
| `pruebas/arreglos.mjs` | defectos vistos en la página puesta, uno por caso: el monto vacío, los números de la curva, la marca de la barra, la explicación del fondo, la sección que marca el menú, la lista de idiomas, «sin datos» a la vez y los dólares como en el Portal |
| `pruebas/cajas-y-orden.mjs` | las dos cajas de «Cambiar» y las cinco columnas, el orden de las secciones con y sin nodo propio, la marca de «estás acá» y que no se confunda con el aviso de la red, los dólares y los renglones del recibo, y las barras de «Dos maneras»; se corre igual |
| `pruebas/dibujo.mjs` | que el dragón salga sólo donde falta algo y uno por motivo, que quede quieto con «reducir movimiento», y que si la pieza falta o falla quede el dibujo y la página siga; se corre igual |
| `pruebas/frases.mjs` | lo que se dice con palabras, en los seis idiomas: qué límite pasó la calculadora, «dos semanas o más», «100 o más» bloques, la frase propia de cada número y que no falte ningún texto; se corre igual |
| `pruebas/guardas.mjs` | los colores de ganar y perder con su valor, el foco al cerrar el cuadro, el nodo recordado, lo que manda un nodo ajeno, tocar la curva y que `armar.mjs` falle si falta una pieza enlazada; se corre igual |
| `pruebas/mascara.mjs` | la máscara: sin dato no se toca, dato viejo dicho sin su número, nunca dos cosas abiertas, ninguna frase en dos lugares, la pista una sola vez y los seis idiomas; se corre igual |
| `pruebas/toques.mjs` | toques de verdad en un Chrome (`CHROME` o `google-chrome`), con red inventada: cada lugar tocable, con el número arriba, al medio y al pie, abre su globo, adentro de la pantalla y sin tapar el número; informa los botones que roza y cuánto tarda. Tamaños, idiomas, temas y CPU, por el segundo argumento |
| `pruebas/barra.mjs` | la barra de secciones en un Chrome: en la computadora, el nombre y su dato en el mismo renglón, medido con número, palabra, aviso y «…», en los seis idiomas, claro y oscuro; en el celular, el nombre abajo de su dato; se corre igual |
| `pruebas/chrome.mjs` | el Chrome por su tubería que usan `toques.mjs` y `barra.mjs` |
| `pruebas/estilo.mjs` | qué color y qué medida le tocan a cada cosa según las hojas de la página, a un ancho y de día o de noche; lo usan `cajas-y-orden.mjs` y `arreglos.mjs` |
| `pruebas/mundo.mjs` | el documento mínimo y la red inventada que usan las pruebas |
| `pruebas/red-y-mineria.mjs` | qué muestran «La red» y «Minería» con datos, sin datos, con la red frenada y sin mineros; se corre con `node`, sin instalar nada |
| `pruebas/titulos.mjs` | la noticia que abre cada bloque: que diga lo mismo que las filas y que el cuadro, y que no afirme nada sin lectura |

## Lo que viene del estándar de la marca: no se cambia acá

`armar.mjs` lo toma de `_estandar/` y lo mete en la página:

| Dónde | Qué |
|---|---|
| `_estandar/estandar/piezas/{marca,piezas,estilo}.css` | colores, letras, medidas y el aspecto de cada pieza |
| `_estandar/estandar/piezas/letra/` | las letras; `armar.mjs` las copia a `letra/` y a `fonts/` |
| `_estandar/estandar/piezas/tocar.js`, `tocar.css`, `careta.svg` | la máscara que explica y su globo |
| `brand/dragon2-logo.svg`, `brand/dragon2-logo-oscuro.svg` | el logo de arriba, de día y de noche |
| `brand/dragon2-panel-pestana.svg` | el ícono de la pestaña |
| `_estandar/poses/` | el dragón de error y el de sin conexión, de día y de noche; `armar.mjs` los mete adentro de las hojas |
| `brand/dragon2-lista-vacia*.svg`, `brand/dragon2-saludo*.svg` | el dragón de nadie minando y el de la entrada |
| `_estandar/estandar/piezas/dibujo/` | las olas y el signo de aviso; `armar.mjs` los mete adentro de las hojas |

Todo eso está en `_estandar/huellas.sha256`. Si algo tiene que cambiar, cambia en el estándar y vuelve con su lista nueva;
después se corre `armar.mjs`. Son dos controles y van juntos: `estandar-igual` mira que `_estandar/` sea el del estándar, y
`armar.mjs --comprobar`, que lo publicado salga de ahí.

`panel.css` va después de las hojas del estándar. Ahí va sólo lo propio de esta página; un color o una pieza nueva, no.

El estándar trae también el programa de sus piezas. De
ése esta página usa `curva.js` (la misma curva del Portal, con el puente `pagina/marca.js`) y `tocar.js`; lo demás es suyo y está en `pagina/`.

# Los datos, separados del dibujo

`lecturas.js` hace las lecturas y las cuentas del Panel. No toca la pantalla, no escribe textos y no guarda nada.
Es un guion clásico: se pega antes del que dibuja y deja un solo nombre, `Lecturas`.

```js
const L=Lecturas.crear({visita:Lecturas.visitaDe(memoria)}); // memoria: lo guardado en kataribe.ser.v5.panel5, leído ANTES de anotar esta visita
L.alCambiar((que,nuevo,D)=>pinta());                         // que: red, dex, usd, historia, nodo, saldo o conexion
L.arranca();                                                 // L.para() corta todo
```

- `L.D` es siempre el mismo objeto: `X.mundo=L.D`. Antes de dibujar por reloj, `L.alDia()`: hay datos que vencen solos (el dólar a los 15 minutos).
- `L.cuentas(dias)` da los números con los nombres de siempre (`dex.precio`, `dex.d24`, `v100.costo`, `zona.media`, `red.salud`…). Los cambios y las partes van en %, los tiempos en segundos. Conviene usar éstos y no volver a calcular en el dibujo.
- `L.fuentes()` da por cada fuente `{id, de, est, leido, edad (s), fallas, error:{que,t}|null}`. El error va aparte: puede haber error y todavía un dato bueno, con su edad.
- `est`: `lee` (todavía no llegó), `ok`, `viejo` (falló, queda lo último), `no` (no hay). El precio pasa a `no` en la tercera falla seguida; al abrir, sin ningún dato todavía, un tropiezo que se va a reintentar sigue en `lee`.
- `L.cambiar('qi'|'quai',cantidad)`; `L.buscarMinero(texto)` y `L.minero()` (`gan`: lee, ok, falla); `L.verNodo(direccion)` contesta `pide`, `mal` o `casa`; `L.volverKata()`; `L.paraRecordar()` da lo que hay que anotar en la memoria.

## Lo que falta es null

Nunca NaN, undefined ni un cero inventado. El dibujo tiene que mirar null antes de escribir, sobre todo en: `usd.quai`, `red.qiQuai`, `dex.n24`, `dex.vol24`, `nodo.*.desde`, `altura`, `bloques`, `gente[].bl`, `gente[].gan`, el tercer dato de `algo` y los minutos de `ult`.

## De dónde sale lo que se presta a confusión

- Lo ganado (`gan`) se lee sólo para la dirección buscada. En los demás mineros va en null.
- El último share de cada minero es `gente[].visto`; el del nodo entero, `cuentas()['min.ult']`.
- El nodo de Kataribe se lee por el puente público: `nodo.kata.via` lo dice.
- Se lee un nodo por vez: con un nodo propio puesto, `nodo.kata` queda en `lee`.
- La salud de la red, el cambio de un día y el máximo y el mínimo salen de `cuentas()`; «cambió hace», de `dex.ult`. El dibujo no los vuelve a calcular.

## Diferencias a propósito con la página anterior

- Los pedidos al RPC se cortan a los 10 s; antes no tenían límite y uno colgado deja el dato viejo como si fuera de ahora.
- Si el RPC contesta un error en vez del número de bloque, cuenta como falla; antes pasaba por lectura buena.
- Si el nodo no manda los conectados, va null; antes se mostraba 0.
- Con la pestaña escondida la red no se consulta nunca.

## Lo normal (`NORMAL`)

Son los números con que la página dice «anda lenta», «está frenada», «quieto» y «movido». No se eligen: se miden, y va la fecha.

| Número | Principio | 15/11/2026 | 23/12/2026 |
|---|---|---|---|
| `paso` | espera media de 6.000 bloques seguidos | 5,17 s | 7,40 s |
| `lenta` | espera que a este paso pasa menos de una vez por día | 9,72 veces | 9,37 veces (69 s) |
| `frenada` | espera que pasaría menos de una vez por año | 15,62 veces | 15,27 veces (113 s) |
| `lento30` | treinta bloques seguidos así de lentos, menos de una vez por día | 1,86 veces | 1,84 veces |
| `quieto` | menos cambios en 24 horas que en tres de cada cuatro días de los últimos 60 | 12 | 8 |
| `movido` | más cambios en 24 horas que en tres de cada cuatro días de los últimos 60 | 204 | 63 |

El paso viene cambiando: el 23/12 el promedio de 48 días era 5,53 s, el de una semana 6,93 s y el de las últimas 12 horas 7,40 s.
Conviene volver a medir cada tanto. `bloques` y `medido` van en la explicación de «Lo normal es cada»: se cambian junto con `paso`.
