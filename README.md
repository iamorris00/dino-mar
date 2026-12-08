# Dino Mar

Juegos de dinosaurios para Mar (3–4 años). Funciona en el móvil como PWA: se puede instalar en la pantalla de inicio y jugar sin internet.
No usa archivos de imagen ni de audio: los 59 dinosaurios se dibujan como SVG desde `js/dinos.js`, y la música y los efectos se sintetizan en `js/sfx.js`.

## Juegos

| Juego | Qué aprende | Cómo se juega |
|---|---|---|
| Sombras | emparejar formas | arrastrar cada dino a su sombra (2 → 3 → 4 dinos) |
| Caja de formas | formas y colores | meter las formas en sus agujeros; al final sale un dino de la caja |
| Huevos sorpresa | causa-efecto, contar | tocar cada huevo 3 veces para que nazca un bebé; luego se cuentan |
| Dino pizza | secuencias, motricidad | harina y agua (tocar), mezclar dando vueltas con la cuchara, amasar frotando, elegir y untar salsas, cortar ingredientes, poner todos los que quiera, al horno (tocar el fuego) y el dino se la come trozo a trozo |
| Dino hambriento | dirigir con el dedo | tocar/arrastrar y el dino camina hasta allí para comer 10 cosas |
| Puzle de dinos | partes de un todo | piezas 2 → 3 → 4 para armar el dino |
| ¡Corre, Pachy! | plataformas suave | Pachy camina solo; tocar para saltar (doble salto). Las rocas no hacen daño: las rompe con la cabeza |
| Parejas | memoria | dar la vuelta a dos cartas para encontrar dinos iguales (2 → 8 parejas; al principio se ven un momento) |
| Escondite | causa-efecto, atención | tocar arbustos, rocas y troncos para encontrar los dinos escondidos (en fácil asoma la cola) |
| Colorear | colores, creatividad | elegir un color y tocar cuerpo, tripa, cresta o manchas; cada dino guarda sus colores |
| Mezcla dinos | partes del cuerpo, humor | tocar la cola, el cuerpo o la cabeza para cambiarlos; el dado mezcla todo; el bicho recibe un nombre inventado |
| Dino música | causa-efecto, ritmo | xilófono de 8 dinos; con Estrellita, Corderito o Escalera brilla la tecla siguiente |
| Libro de dinos | nombres, colección | álbum de pegatinas: cada ronda terminada en cualquier juego regala un dino nuevo; los que faltan salen como sombras |

## Dificultad y niveles sin fin

En el inicio hay tres botones: **Fácil** (empieza en nivel 1), **Medio** (nivel 4) y **Difícil** (nivel 7). Al elegir uno, todos los juegos vuelven a ese nivel.
Cada juego guarda su nivel en el móvil y sube uno cada vez que se completa una ronda, sin límite. Cada tarjeta muestra su nivel actual.

| Juego | Cómo se vuelve más difícil |
|---|---|
| Sombras | 2 → 5 dinos; desde el nivel 8, sombras de la misma familia (se parecen) |
| Caja de formas | 3 → 8 formas (6 en vertical); desde el nivel 6 entran óvalo, luna, pentágono y rectángulo |
| Huevos sorpresa | 3 → 6 huevos que contar; cada huevo pide 3, 4 y luego 5 toques |
| Dino pizza | 3 → 6 ingredientes que cortar con 3, 4 y luego 5 cortes; más harina, más rato mezclando y amasando, y 8 trozos en vez de 6 |
| Dino hambriento | desde el nivel 3 la comida se mueve, cada vez un poco más rápido |
| Puzle de dinos | 2 → 3 → 4 → 6 → 8 → 9 piezas, recorriendo los 59 dinos |
| ¡Corre, Pachy! | niveles más largos, un poco más rápidos, moras altas (doble salto) y rocas dobles |
| Parejas | 2 → 8 parejas; el vistazo inicial se acorta y desaparece desde el nivel 8 |
| Escondite | 5 → 10 escondites y 2 → 5 dinos; desde el nivel 4 ya no asoma la cola |

Nada penaliza: los errores solo devuelven la pieza a su sitio, no hay tiempo ni vidas. Si no toca nada durante unos segundos, una pieza parpadea como pista.

## Probar en el ordenador

```
python -m http.server 8000
```
y abrir http://localhost:8000

## Ponerlo en el móvil

Las PWA necesitan HTTPS. La forma más fácil: subir la carpeta entera a un hosting estático gratuito (Netlify Drop, Cloudflare Pages o GitHub Pages).
Luego abrir la URL en el móvil:
- **Android (Chrome):** menú ⋮ → *Instalar aplicación*.
- **iPhone (Safari):** Compartir → *Añadir a pantalla de inicio*.

Tras cambiar archivos, sube el número de `VERSION` en `sw.js` para que el móvil descargue la versión nueva.

## Añadir la voz (IA)

Todos los juegos ya llaman a `SFX.say('¡Texto en español!')` (nombres de dinos, formas, números, felicitaciones). Ahora mismo no suena nada.
Para conectar tu voz, define `window.DinoVoice` antes de que se cargue `js/sfx.js` (o en cualquier momento):

```html
<script>
  // Ejemplo con clips pregrabados: voice/triceratops.mp3, voice/muy-bien.mp3 ...
  const slug = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  let current;
  window.DinoVoice = text => { if (current) current.pause(); current = new Audio('voice/' + slug(text) + '.mp3'); current.play().catch(() => {}); };
</script>
```

Para ver todas las frases que se dicen: `grep -rn "say" js/`. Si añades clips, inclúyelos en la lista `FILES` de `sw.js` para que funcionen sin internet.

## Cambiar cosas

- Nombre del niño: `KID` en `js/core.js`.
- Dinos (colores, nombres): la lista `L` en `js/dinos.js`.
- Música: `MELODY`, `BASS`, `CHORDS` y `BPM` en `js/sfx.js`.
