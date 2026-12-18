// ─────────────────────────────────────────────────────────────
//  PERSONALIZE EVERYTHING HERE. This is the only file you need to edit.
//  Photos go in /public/photos (see public/photos/README.txt).
// ─────────────────────────────────────────────────────────────

// Her name lives here once; every text below uses these two.
const NICK = 'Choti';
const NAME = 'Charlotte';
// Her new age: number of candles on the cake, the big number in the finale and the letter.
const AGE = 19;

export const config = {
  herName: NICK,
  herFullName: NAME,
  signature: 'Tu enamorado',

  age: AGE,

  // Unlock code (digits only). Example: the day you met as DDMM.
  pin: '1912',
  pinHint: 'Pista: el día más especial del año',

  // Day you started dating (YYYY-MM-DD). Used for the "days together" counter.
  togetherSince: '2026-07-12',

  // Optional: put an mp3 in /public/music and set e.g. 'music/our-song.mp3'.
  // Empty string (or a missing file) = soft ambient music generated in the browser.
  songUrl: 'music/so-high-school.mp3',

  lock: {
    title: `${NICK}, hay algo para ti`,
  },

  garden: {
    title: `El jardín de ${NICK}`,
    hint: 'Toca la pantalla para sembrar flores',
    daysLabel: (days) => `Llevamos ${days} días juntos`,
    messages: [
      `Te quiero, ${NICK}`,
      `${NAME} ♡`,
      'Florece, mi vida',
      'Eres mi lugar favorito',
      'Contigo todo florece',
      'Mi persona favorita',
      'Gracias por existir',
      'Eres mi casualidad más bonita',
      'Te elijo cada día',
      'Me encanta tu sonrisa',
      `Feliz cumple, ${NICK}`,
    ],
    flowersToContinue: 5,
  },

  memories: {
    title: 'Cada corazón guarda un recuerdo',
    hint: 'Tócalos todos',
    items: [
      { photo: 'photos/1.webp', title: 'Nuestra primera cita', date: '10 agos 2026', text: 'Estaba tan nervioso que casi no hablé, pero no podía dejar de mirarte.' },
      { photo: 'photos/2.webp', title: 'Esa salida', date: '16 agos 2024', text: 'Aunque estabas enfema he querido estar contigo y estar a tu lado aunque todo esté gris.' },
      { photo: 'photos/3.webp', title: 'Tu risa', date: 'siempre', text: 'Si pudiera guardar un sonido para toda la vida, sería ese.' },
      { photo: 'photos/4.webp', title: 'Los días difíciles', date: 'Ahora y siempre', text: 'Incluso ahí, estar contigo lo hacía más fácil.' },
      { photo: 'photos/5.webp', title: 'Hoy', date: 'tu cumpleaños', text: 'Y lo que nos falta por vivir. Lo mejor todavía no llega.' },
    ],
  },

  rose: {
    title: 'Una rosa que nunca se marchita',
    text: 'Como lo que siento por ti.',
    // "Charlotte" comes from Charles, which means "free".
    note: `${NAME} significa «libre». Que florezcas siempre así, ${NICK}.`,
    hint: 'Desliza para girarla',
  },

  cake: {
    title: (name) => `Pide un deseo, ${name}`,
    hint: 'Y sopla las velas',
    micButton: 'Activar micrófono y soplar',
    listening: 'Te escucho… ¡sopla fuerte!',
    tapFallback: 'Si el micrófono no funciona, toca las velas',
    happy: (name, age) => `¡Feliz cumpleaños número ${age}, ${name}!`,
  },

  letter: {
    hold: 'Mantén presionado para abrir',
    greeting: `Mi ${NICK}:`,
    paragraphs: [
      `Hoy cumples ${AGE} años, ${NICK}, y no quería regalarte algo que se guarda en un cajón. Quería regalarte algo que pudieras abrir cada vez que me extrañes.`,
      'Desde que llegaste, los días tienen otro color. Las cosas simples se volvieron mis favoritas: tu risa, tus mensajes, la forma en que me miras cuando crees que no me doy cuenta.',
      'Gracias por tu paciencia en los días difíciles, por celebrar conmigo los buenos y por hacerme sentir en casa sin importar dónde estemos.',
      'No sé todo lo que traerá este nuevo año, pero sé que quiero vivirlo contigo. Quiero verte cumplir cada sueño y estar ahí aplaudiendo más fuerte que nadie.',
      `Que tus ${AGE} estén llenos de abrazos, de aventuras y de momentos que te hagan sonreír como sonríes cuando eres feliz de verdad. Te lo mereces todo.`,
      'Feliz cumpleaños, mi vida.',
    ],
    finale: 'Te amo',
    nextCta: 'Una última sorpresa',
  },

  finale: {
    lines: [`Feliz cumpleaños, ${NAME}`, 'y quiero estar en cada uno de los que vienen'],
    tapHint: 'Toca el cielo',
    couponsTitle: 'Tus vales de cumpleaños',
    couponsHint: 'Toca cada uno para descubrirlo',
    coupons: [
      { icon: '🌙', title: 'Vale por una cita sorpresa', text: 'Yo planeo todo. Tú solo tienes que llegar.' },
      { icon: '🫂', title: 'Vale por un abrazo infinito', text: 'Canjeable cuando quieras. No vence nunca.' },
      { icon: '🍰', title: 'Vale por tu comida favorita', text: 'Tú eliges el lugar, yo invito.' },
    ],
    redeem: 'Haz captura y mándamela para canjearlos 😉',
    closing: (name) => `Te amo, ${name}`,
    replay: 'Volver a empezar',
  },

  ui: {
    next: 'Seguir',
    loading: 'Cargando…',
    musicOn: 'Silenciar música',
    musicOff: 'Activar música',
  },
};
