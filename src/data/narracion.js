// Guiones de narración (español de Chile). Cada id corresponde a un archivo de audio
// opcional: assets/audio/narracion/<id>.mp3 (ver docs/MANUAL_CONTENIDOS.md).
import { FICHAS } from './fichas.js';

export const GUIONES = {
  bienvenida: '¡Hola, pequeño explorador! Bienvenido a Guardianes de la Pampa. Mila y Teo te acompañarán en una aventura por el desierto. Juntos descubriremos lugares increíbles y conoceremos las historias que guarda nuestra pampa. ¿Estás listo para comenzar?',
  seleccion: '¿Con quién quieres viajar? Elige a Mila o a Teo. Los dos pueden vivir toda la aventura.',
  seleccion_mila: '¡Elegiste a Mila! Es curiosa, alegre y le encanta descubrir historias.',
  seleccion_teo: '¡Elegiste a Teo! Es aventurero, creativo y le encantan los acertijos.',
  dificultad: 'Ahora elige tu modo de juego. Pequeño explorador es para niños y niñas de cinco a siete años. Gran explorador es para quienes tienen de ocho a diez años.',
  apodo: 'Si quieres, escribe tu apodo de Guardián. Puedes dejarlo en blanco.',
  mapa: 'Este es el mapa de la comuna de Sierra Gorda. Toca la Estación Baquedano para comenzar el viaje.',
  mapa_bloqueado: 'Este lugar todavía está en preparación. ¡Muy pronto podrás visitarlo!',

  m1_intro: '¡Llegamos a Baquedano! Aquí, en medio del desierto, se cruzan dos líneas de tren. Hace muchos años, por estos rieles pasaban locomotoras a vapor. ¡Vamos a descubrir sus secretos!',
  tutorial_mover: 'Para caminar, usa las flechas o las letras A y D. En la pantalla táctil, toca las flechas de abajo.',
  tutorial_saltar: 'Para saltar, presiona la barra espaciadora o la flecha hacia arriba. En la pantalla, toca el botón de salto.',
  tutorial_interactuar: 'Cuando veas este signo brillante, acércate y presiona la letra E, o toca el botón de la mano, para descubrir algo nuevo.',

  mision_lista: 'Estas son tus misiones en Baquedano: encontrar tres herramientas ferroviarias, conocer la locomotora 3511, resolver el desafío de la tornamesa, ordenar cómo funciona una locomotora a vapor y descubrir tres fotografías del lugar.',
  mision_herramientas: 'Misión: encuentra tres herramientas ferroviarias escondidas en la estación.',
  mision_fotos: 'Misión: descubre tres fotografías reales de este lugar.',
  herramienta_1: '¡Encontraste una herramienta! Te faltan dos.',
  herramienta_2: '¡Muy bien! Solo te falta una herramienta.',
  herramienta_3: '¡Encontraste las tres herramientas ferroviarias! ¡Misión cumplida!',
  foto_encontrada: '¡Encontraste una fotografía real! La guardé en tu Álbum Patrimonial.',
  fotos_completas: '¡Descubriste las tres fotografías! ¡Misión cumplida!',

  pregunta_humo: '¿Por dónde sale el humo de una locomotora a vapor?',
  pregunta_agua: '¿Qué necesitaba una locomotora a vapor para funcionar?',
  pregunta_ruedas: '¿Cuántas ruedas grandes tiene la locomotora 3511 para avanzar con fuerza?',
  locomotora_completa: '¡Conociste la locomotora 3511! ¡Misión cumplida!',

  tornamesa_intro: 'Desafío de la tornamesa. Gira la tornamesa con las flechas hasta que la locomotora quede frente a la vía que brilla. Después, toca el botón Entrar.',
  tornamesa_intro_numero: 'Desafío de la tornamesa. Gira la tornamesa hasta la vía con el número que te pido. Después, toca el botón Entrar.',
  tornamesa_bien: '¡Excelente! La locomotora entró a su lugar.',
  tornamesa_otra: 'Esa no es la vía. Observemos nuevamente: busca la vía que brilla.',
  tornamesa_completa: '¡Resolviste el desafío de la tornamesa! ¡Misión cumplida!',

  orden_intro: 'Ordena los pasos para que la locomotora a vapor se mueva. Toca las tarjetas en el orden correcto.',
  orden_bien: '¡Muy bien! Ese es el paso correcto.',
  orden_completo: '¡Ordenaste todos los pasos! Ahora sabes cómo funciona una locomotora a vapor. ¡Misión cumplida!',

  bien_1: '¡Muy bien!', bien_2: '¡Excelente respuesta!', bien_3: '¡Lo lograste!',
  intento: '¡Muy buen intento! Observemos nuevamente.',
  pista: 'Te daré una pequeña pista.',
  animo: '¡Tú puedes hacerlo!',
  caida: '¡Uy! Volvamos al último lugar seguro. Tus descubrimientos están a salvo.',
  misiones_listas: '¡Completaste todas las misiones! Camina hasta el Gran Final para recibir tu insignia.',
  falta_algo: 'Aún te faltan algunas misiones. Mira la lista de misiones arriba de la pantalla.',
  mundo_completo: '¡Felicitaciones! Completaste la Estación Baquedano. Ahora eres un Guardián del Ferrocarril.',
  descanso: '¡Hora de una pausa! Estira los brazos, toma agua y descansa la vista un ratito.',
  tiempo_fin: 'Por hoy terminó el tiempo de juego. ¡Gracias por cuidar la pampa! Te esperamos mañana.',
  album: 'Este es tu Álbum Patrimonial. Aquí se guardan todos tus descubrimientos.',
  pasaporte: 'Este es tu Pasaporte del Guardián. Aquí ves tus viajes, misiones e insignias.',
};

// Narraciones de las fichas: título + texto + dato curioso
for (const [id, f] of Object.entries(FICHAS)) {
  GUIONES['ficha_' + id] = `${f.titulo}. ${f.texto}${f.sabias ? ' ¿Sabías que...? ' + f.sabias : ''}`;
}

// Pronunciación sugerida para la locutora (también se usa como ayuda para la voz del dispositivo)
export const PRONUNCIACION = {
  Baquedano: 'ba-ke-DA-no', 'Sierra Gorda': 'SIE-rra GOR-da', Chacabuco: 'cha-ka-BU-ko',
  Caracoles: 'ka-ra-KO-les', Ferronor: 'fe-rro-NOR', Baldwin: 'BÓL-duin', tornamesa: 'tor-na-ME-sa',
};
