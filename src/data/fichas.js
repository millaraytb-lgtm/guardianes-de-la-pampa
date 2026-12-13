// Fichas educativas del Mundo 1 — Estación Baquedano.
// Cada dato está respaldado en docs/FUENTES.md (la columna "fuente" indica la referencia).
// Para editar textos: cambia "texto" / "sabias" y, si existe audio grabado, vuelve a grabar su narración.

export const CATEGORIAS = [
  { id: 'ferroviario', nombre: 'Patrimonio ferroviario', color: 0xC73B2E },
  { id: 'salitrero', nombre: 'Patrimonio salitrero', color: 0xF4A742 },
  { id: 'minero', nombre: 'Patrimonio minero', color: 0x7B5C6E },
  { id: 'identidad', nombre: 'Identidad comunal', color: 0x6E8F4E },
  { id: 'florafauna', nombre: 'Flora y fauna', color: 0x2AA39A },
  { id: 'tradiciones', nombre: 'Tradiciones', color: 0x8A6BD1 },
  { id: 'objetos', nombre: 'Objetos históricos', color: 0x8B4513 },
];

export const CREDITO_FOTO = 'Fotografía aportada al proyecto. Autoría y licencia por confirmar (ver docs/LICENCIAS.md).';

export const FICHAS = {
  baquedano: {
    mundo: 'baquedano', categoria: 'identidad', etiqueta: '¡Nuevo descubrimiento!',
    titulo: 'Pueblo Estación Baquedano',
    texto: 'Baquedano es un pueblo de la comuna de Sierra Gorda. Aquí, en medio del desierto, se cruzan dos líneas de tren: la del Ferrocarril de Antofagasta a Bolivia y la del antiguo tren longitudinal del norte, que hoy usa la empresa Ferronor.',
    sabias: 'Por eso Baquedano fue un lugar muy importante para los trenes que cruzaban la pampa.',
    ilustracion: 'cruce_ferroviario', fuente: 'F1, F3',
  },
  rieles: {
    mundo: 'baquedano', categoria: 'ferroviario', etiqueta: '¿Sabías que...?',
    titulo: 'Rieles y durmientes',
    texto: 'Los rieles son las barras de acero por donde ruedan los trenes. Descansan sobre los durmientes, unas piezas que los mantienen firmes y siempre a la misma distancia.',
    sabias: 'En esta zona los rieles están separados por un metro. A eso se le llama trocha métrica.',
    ilustracion: 'durmientes', fuente: 'F5, F6',
  },
  estanque: {
    mundo: 'baquedano', categoria: 'ferroviario', etiqueta: 'Secretos de la Pampa',
    titulo: 'El estanque de agua',
    texto: 'Las locomotoras a vapor necesitaban mucha agua. El fuego calentaba el agua hasta convertirla en vapor, y la fuerza del vapor movía las ruedas. Por eso, junto a las vías había estanques elevados para llenar las locomotoras.',
    sabias: 'Antes de que llegara el tren longitudinal, en Baquedano ya había un estanque de agua para los trenes.',
    ilustracion: 'estanque_agua', foto: 'foto_estanque_agua', fuente: 'F1',
  },
  locomotora: {
    mundo: 'baquedano', categoria: 'ferroviario', etiqueta: '¡Nuevo descubrimiento!',
    titulo: 'La locomotora 3511',
    texto: 'Esta es la locomotora a vapor número 3511. Fue fabricada por la empresa Baldwin, de Estados Unidos. Tiene ocho grandes ruedas que le daban fuerza para tirar los vagones por el desierto.',
    sabias: 'En 1985 la restauraron y volvió a funcionar. ¡Hizo paseos por el desierto de Atacama!',
    ilustracion: 'locomotora_3511_ilustrada', foto: 'foto_locomotora_3511', fuente: 'F1, F4',
  },
  casa_maquinas: {
    mundo: 'baquedano', categoria: 'ferroviario', etiqueta: 'Historias del Desierto',
    titulo: 'La Casa de Máquinas',
    texto: 'La Casa de Máquinas de Baquedano es un gran edificio de un solo piso con forma de medio círculo. Allí se guardaban, revisaban y reparaban las locomotoras.',
    sabias: 'Se construyó hace más de cien años, cerca de 1912 o 1913. Desde 1983 es Monumento Histórico de Chile, junto con sus locomotoras.',
    ilustracion: 'casa_de_maquinas', foto: 'foto_casa_de_maquinas', fuente: 'F1, F2',
  },
  tornamesa: {
    mundo: 'baquedano', categoria: 'ferroviario', etiqueta: '¿Sabías que...?',
    titulo: 'La tornamesa ferroviaria',
    texto: 'Antiguamente se usaba una plataforma giratoria para cambiar la dirección de las locomotoras. Así podían continuar sus viajes por el desierto o entrar a su lugar en la Casa de Máquinas.',
    sabias: 'Desde la tornamesa salen muchas vías, como los rayos de una rueda. Cada vía lleva a una puerta de la Casa de Máquinas.',
    ilustracion: 'casa_de_maquinas', foto: 'foto_casa_de_maquinas', fuente: 'F1, F7',
  },
  oficios: {
    mundo: 'baquedano', categoria: 'tradiciones', etiqueta: 'Historias del Desierto',
    titulo: 'Oficios ferroviarios',
    texto: 'En el ferrocarril trabajaban muchas personas. El maquinista conducía la locomotora, el fogonero cuidaba el fuego y el agua, y los mecánicos reparaban las máquinas.',
    sabias: 'En Baquedano todavía se pueden ver los antiguos campamentos donde vivían los trabajadores del ferrocarril.',
    ilustracion: 'engranajes', fuente: 'F3, F7',
  },
  cuidado: {
    mundo: 'baquedano', categoria: 'identidad', etiqueta: 'Secretos de la Pampa',
    titulo: 'Cuidemos el patrimonio',
    texto: 'La Casa de Máquinas y sus locomotoras son patrimonio de todas y todos. Para cuidarlas, miramos sin rayar, no nos llevamos piezas y respetamos los letreros.',
    sabias: 'Un Guardián de la Pampa protege la historia para que otros niños y niñas también puedan conocerla.',
    ilustracion: 'insignia_ferrocarril', fuente: 'F2',
  },
  // Objetos históricos coleccionables
  pala: {
    mundo: 'baquedano', categoria: 'objetos', etiqueta: '¡Objeto histórico encontrado!',
    titulo: 'La pala del fogonero',
    texto: 'Con una pala como esta, el fogonero echaba carbón al fuego de la locomotora para que el agua hirviera y se formara vapor.',
    ilustracion: 'pala', fuente: 'F7',
  },
  aceitera: {
    mundo: 'baquedano', categoria: 'objetos', etiqueta: '¡Objeto histórico encontrado!',
    titulo: 'La aceitera',
    texto: 'La aceitera servía para poner aceite en las piezas de la locomotora. Así las partes se movían suavemente y no se gastaban.',
    ilustracion: 'aceitera', fuente: 'F7',
  },
  farol: {
    mundo: 'baquedano', categoria: 'objetos', etiqueta: '¡Objeto histórico encontrado!',
    titulo: 'El farol de señales',
    texto: 'Con la luz de los faroles, las personas del ferrocarril se comunicaban y daban avisos a los trenes, sobre todo de noche.',
    ilustracion: 'farol', fuente: 'F7',
  },
};

// Fotografías reales coleccionables: al encontrarlas se desbloquea la foto real de su ficha
export const FOTOS = {
  f_locomotora: { ficha: 'locomotora', foto: 'foto_locomotora_3511', titulo: 'Fotografía: locomotora 3511' },
  f_casa: { ficha: 'casa_maquinas', foto: 'foto_casa_de_maquinas', titulo: 'Fotografía: Casa de Máquinas y tornamesa' },
  f_estanque: { ficha: 'estanque', foto: 'foto_estanque_agua', titulo: 'Fotografía: estanque de agua' },
};
