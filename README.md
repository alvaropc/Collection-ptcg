# Mesa del coleccionista

PWA de coleccionismo Pokémon sano, construida según `ESPECIFICACION.md` (validada con Argon el 25-12-2026). Sin servidor, sin suscripción, sin cuentas: tus datos viven en tu móvil y, si quieres, en tu Google Drive.

## Cómo probarla en local

```bash
cd ~/workspace/pokemon-app
python3 -m http.server 8734
# abre http://localhost:8734
```

La cámara (`getUserMedia`) exige HTTPS o `localhost`. En el móvil, sírvela por HTTPS (GitHub Pages) o instala la PWA desde ahí.

## Qué hace

- **Tapete (home):** valor de referencia de la colección, presupuesto del mes, binders/cajas/bandeja de entrada como objetos, objetivos en marcha, novedades de expansiones y notas de aviso (trackers y subidas en carpeta de cambios, comprobados al abrir).
- **Explorar:** catálogo TCGdex en español por era → expansión → carta; búsqueda por nombre, ilustrador o tu colección; filtros tengo/me faltan.
- **Detalle de carta:** tilt 3D con brillo holo que sigue dedo/ratón/giroscopio, precio Cardmarket de referencia (trend, media 30 días, fecha) refrescado al abrir, enlace a Cardmarket, tratamiento sugerido, consejo de gradeo honesto, tus copias con ubicación física.
- **Objetivos:** Pokédex nacional por generaciones con sustitución/mejora e historial del hueco, legendarios/singulares, todas las cartas de un Pokémon (con añadir a mano), expansión standard/parallel/master, generación, ilustrador, subset de rareza y deck competitivo (qué tienes, qué falta, coste). Progreso y coste estimado de completar.
- **Binders y cajas:** sitios físicos creables (binder/carpeta/caja, color de lomo), página 3×3 diegética con huecos vacíos y brillo de plástico, ubicación por copia (página/hueco o caja), modo mudanza guiado con intercambio de huecos.
- **Escáner modo apertura:** cámara continua, OCR local (Tesseract.js) del código de expansión + número impreso, fallback manual por código+número o nombre, capa BYOK opcional (Gemini/OpenAI/Claude/OpenRouter con tu clave, solo si la pulsas), sonidos por tratamiento (hit penny sleeve / toploader o superior / golpe seco bulk), con ranuras de sonido propio solo en el navegador con vibración, sugerencia inmediata de tratamiento, modo inspección separado y **factura de realidad** al cerrar la apertura.
- **Tratamiento por carta:** cascada de la especificación (≥35 € toploader con sleeve; objetivo sleeve+binder; repetida vendible a cambios; hits; sandwich anti-combadura; bulk), editable por copia.
- **Lupa de centrado:** guías arrastrables, medición izq/der y arriba/abajo, checklist con luz oblicua y techo máximo teórico. Nunca promete un grado.
- **Presupuesto:** compras de sellado y sueltas, topes mensual/trimestral/semestral/anual con aviso de freno antes de pasarte, historial y aperturas con coste neto.
- **Mesa de intercambio:** doy/recibo con balanza de precios en vivo, equilibrio ±10%, cerrar trato actualiza la colección.
- **Boletín/KPIs:** valor total, snapshot semanal automático, mayores movimientos, trackers de precio y lista de compra con precio máximo.
- **Datos:** offline-first en `localStorage` (colección pequeña; el catálogo se cachea aparte), export/import JSON y CSV, sincronización opcional a Google Drive `appDataFolder` con tu OAuth Client ID, piloto de «copia pendiente».

## Sustitutos honestos (sin humo)

- Sin alertas de stock en tiempo real ni push en segundo plano: sin servidor no existen. Los trackers se comprueban al abrir la app.
- Sin precios de cartas gradeadas inventados: no hay fuente fiable gratuita; el valor gradeado lo asignas tú.
- Pre-gradeado = lupa de centrado con techo teórico, no un grado prometido.
- Precio mostrado = referencia europea Cardmarket vía TCGdex (snapshot diario), no por idioma ni estado de tu copia. Para vender un hit, enlace a Cardmarket y filtras allí.

## Verificado el 25-12-2026

- API TCGdex real con curl: `/v2/es/series`, `/sets`, `/sets/me06` (Dominio Delta, 141 cartas, código impreso `DLR`), `/cards/me06-001` y `/cards/me06-141` (Mega-Rayquaza ex, trend Cardmarket 149,59 €), búsqueda por nombre e ilustrador, filtro por rareza, imágenes `low.webp`/`high.png` (200).
- `dexId` existe en expansiones antiguas pero falta en las nuevas (me06): la app cae a emparejar por nombre de especie (lista de 1.025 especies incrustada).
- Sintaxis JS con `node --check` y 21 tests de lógica pura con Node (parseo de código, cascada de tratamiento, generaciones, presupuesto, objetivos): todos OK.
- Servido por HTTP local: index/app.js/manifest devuelven 200.

## No verificado todavía

- Cámara real y OCR con cartas físicas: se prueba el domingo 27-12-2026 con la ETB Dominio Delta. El OCR lee la franja inferior; brillo holo y ángulo pueden obligar al fallback manual o BYOK.
- Captura headless: la VM no tiene Chromium; la revisión visual queda para el móvil.
- Drive: requiere que el usuario cree su OAuth Client ID web en Google Cloud (Drive API, scope `drive.appdata`, origen autorizado = dominio de GitHub Pages) y lo pegue en Más → Tus datos. Sin eso, la app funciona 100% local y lo dice.
- BYOK: llamadas construidas según las API públicas de cada proveedor; sin clave real no se han ejecutado.
- iOS: instalar en pantalla de inicio para evitar purga de almacenamiento; foco macro de cámara limitado en Safari.

## Despliegue en GitHub Pages (cuando se autorice)

1. Crear repo y subir esta carpeta (sin `ESPECIFICACION.md` si se quiere, no estorba).
2. Settings → Pages → Deploy from branch `main`, carpeta raíz.
3. La PWA se instala desde el navegador del móvil («Añadir a pantalla de inicio»).
4. Si se usa Drive, añadir el origen `https://<usuario>.github.io` al OAuth Client ID.

Sin afiliación con Nintendo, Creatures Inc., GAME FREAK ni The Pokémon Company. Imágenes y catálogo vía TCGdex, cargados en el cliente; no se alojan en el repo.
