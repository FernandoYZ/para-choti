// ─────────────────────────────────────────────────────────────
//  PERSONALIZE EVERYTHING HERE. This is the only file you need to edit.
//  Photos go in /public/photos (see public/photos/README.txt).
// ─────────────────────────────────────────────────────────────

export const config = {
  herName: 'Mi amor',
  signature: 'Tu enamorado',

  // Her new age: number of candles on the cake and the big number in the finale.
  age: 19,

  // Unlock code (digits only). Example: the day you met as DDMM.
  pin: '1912',
  pinHint: 'Pista: el día más especial del año (DDMM)',

  // Day you started dating (YYYY-MM-DD). Used for the "days together" counter.
  togetherSince: '2024-02-14',

  // Optional: put an mp3 in /public/music and set e.g. 'music/our-song.mp3'.
  // Empty string (or a missing file) = soft ambient music generated in the browser.
  songUrl: 'music/so-high-school.mp3',

  lock: {
    title: 'Hay algo para ti',
  },

  garden: {
    title: 'Nuestro jardín',
    hint: 'Toca la pantalla para sembrar flores',
    daysLabel: (days) => `Llevamos ${days} días juntos`,
    messages: [
      'Te quiero',
      'Eres mi lugar favorito',
      'Contigo todo florece',
      'Mi persona favorita',
      'Gracias por existir',
      'Eres mi casualidad más bonita',
      'Te elijo cada día',
      'Me encanta tu sonrisa',
    ],
    flowersToContinue: 5,
  },

  memories: {
    title: 'Cada corazón guarda un recuerdo',
    hint: 'Tócalos todos',
    items: [
      { photo: 'photos/1.jpg', title: 'Nuestra primera cita', date: '14 feb 2024', text: 'Estaba tan nervioso que casi no hablé, pero no podía dejar de mirarte.' },
      { photo: 'photos/2.jpg', title: 'Ese viaje', date: 'mayo 2024', text: 'Nos perdimos, nos reímos y fue el mejor día del año.' },
      { photo: 'photos/3.jpg', title: 'Tu risa', date: 'siempre', text: 'Si pudiera guardar un sonido para toda la vida, sería ese.' },
      { photo: 'photos/4.jpg', title: 'Los días difíciles', date: '2025', text: 'Incluso ahí, estar contigo lo hacía más fácil.' },
      { photo: 'photos/5.jpg', title: 'Hoy', date: 'tu cumpleaños', text: 'Y lo que nos falta por vivir. Lo mejor todavía no llega.' },
    ],
  },

  rose: {
    title: 'Una rosa que nunca se marchita',
    text: 'Como lo que siento por ti.',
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
    greeting: 'Mi amor:',
    paragraphs: [
      'Hoy es tu día y quería regalarte algo que pudieras abrir cuantas veces quieras.',
      'Gracias por cada momento, por tu paciencia, por tu risa y por hacerme sentir en casa.',
      'Deseo que este nuevo año te traiga todo lo que sueñas, y que me dejes estar a tu lado para verlo.',
      'Feliz cumpleaños. Te amo.',
    ],
    finale: 'Te amo',
    nextCta: 'Una última sorpresa',
  },

  finale: {
    lines: ['Feliz cumpleaños', 'y quiero estar en cada uno de los que vienen'],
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
