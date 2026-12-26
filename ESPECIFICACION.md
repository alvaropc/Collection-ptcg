# App de coleccionismo Pokémon — especificación validada

Fecha: 25-12-2026. Validación: Argon (gemini-4-argon, OpenCode Go) + correcciones de Muse.
Usuario: coleccionista español que abre sobres/cajas, no especulador; vende solo hits que no le gustan. Coleccionismo sano con presupuesto.

## Arquitectura
- PWA instalable en GitHub Pages, sin servidor propio. Offline-first: IndexedDB local primero, sincronización a Google Drive del usuario (appDataFolder) cuando haya token; piloto «copia pendiente» si caduca (token 1 h, sin refresh silencioso fiable en móvil).
- Precios: TCGdex (gratis, sin clave, datos en español, Cardmarket EUR diario: trend/avg/avg1/7/30, holo separado). Cachear expansiones en IndexedDB; la colección se consulta offline.
- Reconocimiento por capas: 1) OCR local (Tesseract.js) del código de expansión + número impreso, 2) hash perceptual contra imágenes oficiales, 3) solo si falla, visión con API key del usuario (Gemini/OpenAI/Claude/OpenRouter). IA mínima.
- Imágenes de cartas: cargar desde TCGdex en el cliente y cachear localmente; no alojarlas en el repo. Sin logos/Pokéball/fuentes oficiales. Disclaimer de no afiliación.
- Sonidos originales: foley físico (carta en funda, cartón en caja, snap de toploader) + micro-síntesis Web Audio. Nunca audios de Pokémon.

## Veredicto de Argon (resumen)
- Foso real: ubicación física + triaje logístico (qué funda, qué binder, qué caja), ritual de apertura con cámara continua + presupuesto sano, soberanía de datos sin suscripción.
- Humo a cortar: alertas de stock en tiempo real (imposible sin backend), precios de gradeadas (sin fuente fiable), pre-gradeado completo por foto (fraudulento), constructor de decks competitivos (otro producto; congelado a v2 lejana).
- Contradicción a vigilar: «coleccionar sano» contra KPIs/alertas de especulador. Los KPIs se enmarcan como coste de avanzar en objetivos, no como bolsa.

## Diegesis
- Home = tapete/playmat oscuro microtexturizado; encima binders cerrados, caja de bulk, bandeja de triaje.
- Binder = páginas 3x3 sobre microfibra negra, brillo especular del plástico al inclinar, hueco vacío visible, swipe de página <250 ms con sonido de plástico.
- Detalle = sacar la carta del bolsillo; tilt 3D con máscara holo/reverse/etching siguiendo dedo/giroscopio; si lleva toploader, se renderiza dentro del plástico rígido.
- Escáner = mesa de luz: cámara a pantalla completa, guías de tapete de centrado, etiqueta física de triaje que entra y se apila.
- Objetivos = mazos con separadores y pestañas rotuladas.
- Presupuesto = tickets térmicos/libreta; barra física de lo que queda del tope.
- Reglas: nada de madera rústica iBooks, nada de handwritten para números (etiquetas tipo Dymo), cero transiciones bloqueantes, 60 fps.

## Objetivos
Preestablecidos: Pokédex nacional (por generaciones, con sustitución/mejora conservando historial del hueco), todas las cartas de un Pokémon (buscador; ojo Tag Team/entrenadores, permitir añadir a mano), expansión concreta (elegir standard/parallel/master), ilustrador (Yuka Morii, Asako Ito, Shinji Kanda…), subset de rareza (p. ej. todas las Illustration Rare de una era). Legendarios y generación como filtros/subcolecciones, no objetivos sueltos. Futuro: deck competitivo como objetivo.

## Tratamiento por carta (cascada)
1. Trend ≥35 € → penny sleeve + toploader (nunca toploader sin sleeve).
2. Objetivo activo: ≥3 € u holo/reverse/EX/IR → sleeve + bolsillo de binder; <3 € común → bolsillo directo.
3. Repetida/sobrante: 10–35 € → sleeve individual, carpeta de cambio/venta; 1,50–10 € → sleeve, caja de hits; holo/reverse <1,50 € → sleeve compartido (sandwich anti-combadura), caja bulk holo; común <0,50 € → a pelo, caja bulk.
- Gradear: casi nunca en español por dinero. Solo sugerir si raw ≥80 € (español ≥120 €) y centrado ≥55/45, o valor sentimental → recomendar One-Touch UV de ~3,50 € en vez de gradear. Costes Argon estimados 22–28 €/carta PSA/CGC vía intermediario, 2–4 meses (sin verificar).

## Pre-gradeado honesto
Rebautizado «Lupa de centrado e inspección»: mide centrado frontal/trasero con corrección de perspectiva; estima whitening/esquinas con fondo oscuro; ciego a micro-rayaduras, print lines, dents. Checklist humano con flash oblicuo. Salida: «techo máximo teórico», nunca un grado prometido.

## Precios, KPIs y alertas sin servidor
- Precio mostrado como «~X € (Ref. EU Trend)», con fecha; enlace 1 clic a Cardmarket filtrado por idioma/estado para vender hits. Sin botón falso de actualización en tiempo real: TCGdex es snapshot diario.
- Corrección de Muse a Argon: no aplicar factor −20% al español; los datos del 23-12-2026 muestran la carta española típica entre 0,93× y 1,18× la inglesa según umbral. Precio por idioma solo al vender, vía enlace filtrado.
- Alertas pull-on-open: al abrir, si pasaron >24 h, refrescar precios de expansiones con cartas (priorizar hits >2 €); snapshot semanal en IndexedDB/Drive; nota adhesiva en el tapete si algo de la carpeta de cambios sube >30% y >5 € netos. Sin push en segundo plano.

## Ideas extra de Argon
1. Ritual de sobre / factura de realidad: coste pagado, cartas nuevas para objetivos, valor vendible de repetidas, coste neto de la diversión. No «has perdido X».
2. Mesa de intercambio offline: dos mitades, balanza de precios en vivo, cerrar trato actualiza colección.
3. Modo mudanza de binder: reorganización física guiada hueco a hueco.

## Alcance
### MVP (probar con la ETB Dominio Delta el domingo 27-12-2026)
- IndexedDB + catálogo TCGdex en español cacheado.
- Escáner continuo modo apertura: OCR código+número + buscador manual por número como fallback instantáneo. Sin hash ni visión LLM aún.
- Sonidos de triaje (nueva/bulk/hit) + sugerencia inmediata de tratamiento.
- 2 objetivos: expansión de la ETB y Pokédex.
- Binder 3x3 básico + detalle con tilt holo y precio trend.
### v1
- Drive appDataFolder, ubicaciones físicas (binders/cajas creables), presupuesto con topes mensual/trimestral/semestral/anual para sellado y sueltas, lupa de centrado, capa BYOK de visión, boletín semanal, resto de objetivos, novedades de expansiones y trackers de precio (chequeo al abrir, sin stock en tiempo real).
### Congelado / cortado
- Decks competitivos (v2 lejana), precios gradeadas y alertas de stock (cortados).

## Riesgos
- iOS: purga de IndexedDB si no se instala en pantalla de inicio; foco macro de cámara (alejar carta + zoom digital). Android primero para el usuario.
- Dependencia TCGdex: mitigar con caché offline.
- Drive OAuth sin backend: token 1 h; offline-first con bandera dirty.
