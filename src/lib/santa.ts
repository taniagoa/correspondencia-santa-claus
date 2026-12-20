export const MAX_CARTA_LENGTH = 500;
const MAX_STORED_CARTAS = 50;

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRegistro extends CartaInput {
  id: string;
  respuesta: string;
  creadaEn: string;
}

type PlantillaSanta = (input: CartaInput) => string;

const PLANTILLAS_SANTA: PlantillaSanta[] = [
  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! Querido/a ${nombre} de ${ciudad}:\n\n` +
    `¡Qué alegría tan grande recibir tu carta aquí en el taller del Polo Norte! ` +
    `Los elfos se reunieron alrededor de la chimenea para leer tus palabras con una sonrisa enorme, ` +
    `y hasta Rodolfo asomó su nariz brillante por la ventana para celebrar.\n\n` +
    `Muchas gracias por tomarte el tiempo de escribirme con tanto cariño. ` +
    `Recuerda que, junto con el Niño Jesús, cuidamos cada ilusión de la Navidad: el regalo te llegará si fuiste un niño bueno durante el año.\n\n` +
    `Mientras terminamos de pulir el trineo, te envío un abrazo abrigado lleno de magia navideña hasta ${ciudad}.\n\n` +
    `Con todo mi cariño,`,

  ({ nombre, ciudad }) =>
    `Estimado/a ${nombre}, hasta la hermosa ciudad de ${ciudad}:\n\n` +
    `Tu carta llegó volando sobre las nubes nevadas directo a mi escritorio. ` +
    `Quiero agradecerte de corazón por tu mensaje; mis elfos ayudantes ya la guardaron en el libro dorado de esta Navidad.\n\n` +
    `Esta noche estamos preparando el trineo y alimentando a Rodolfo y a los demás renos con zanahorias mágicas para el gran viaje. ` +
    `Ten presente el hermoso mensaje del Niño Jesús: la bondad ilumina cada hogar, y el regalo te llegará si fuiste un niño bueno.\n\n` +
    `Sigue compartiendo alegría con tu familia en ${ciudad}. ¡Nos vemos muy pronto bajo las estrellas!\n\n` +
    `Con afecto festivo,`,

  ({ nombre, ciudad }) =>
    `¡Feliz Navidad, querido/a ${nombre} en ${ciudad}!\n\n` +
    `Acabo de terminar de revisar tu carta mientras tomaba un chocolate caliente junto a los elfos en el taller. ` +
    `Muchas gracias por escribirme y compartir tus deseos con tanta sinceridad.\n\n` +
    `El trineo ya reluce bajo la aurora boreal y Rodolfo está más que listo para guiar nuestro camino hasta ${ciudad}. ` +
    `Junto con el Niño Jesús celebramos los corazones generosos, así que no lo olvides: el regalo te llegará si fuiste un niño bueno.\n\n` +
    `Que la paz y la alegría abracen tu casa en estas fiestas.\n\n` +
    `Tu amigo del taller nevado,`,

  ({ nombre, ciudad }) =>
    `Querido/a ${nombre}, un saludo muy especial hasta ${ciudad}:\n\n` +
    `¡Muchas gracias por tu hermosa carta! Apenas aterrizó en nuestro buzón del Polo Norte, ` +
    `los elfos dejaron por un momento los lazos y papeles de regalo para venir a contarme que había llegado correo desde ${ciudad}.\n\n` +
    `Rodolfo ya está ensayando el despegue del trineo sobre la nieve fresca. ` +
    `Recuerda siempre el espíritu del Niño Jesús en estas fechas: el cariño y las buenas acciones son el mayor tesoro, y el regalo te llegará si fuiste un niño bueno.\n\n` +
    `¡Que tengas una Nochebuena inolvidable!\n\n` +
    `Con un gran ¡Jo, jo, jo!,`,
];

/**
 * Genera una respuesta cálida y festiva de Santa Claus usando plantillas en español.
 * Esta función está desacoplada para poder reemplazarse fácilmente en el futuro
 * por una llamada a un modelo de IA.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const semilla = (nombre.length + ciudad.length + carta.length) % PLANTILLAS_SANTA.length;
  const indiceAleatorio = Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  const indice = (semilla + indiceAleatorio) % PLANTILLAS_SANTA.length;
  return PLANTILLAS_SANTA[indice]({ nombre, ciudad, carta });
}

const globalForStore = globalThis as typeof globalThis & {
  __santaCartasStore?: CartaRegistro[];
};

function getStore(): CartaRegistro[] {
  if (!globalForStore.__santaCartasStore) {
    globalForStore.__santaCartasStore = [];
  }
  return globalForStore.__santaCartasStore;
}

/**
 * Guarda una nueva carta con su respuesta en la lista en memoria del servidor.
 */
export function guardarCarta(
  input: CartaInput,
  respuestaPersonalizada?: string
): CartaRegistro {
  const respuesta = respuestaPersonalizada ?? generarRespuesta(input);
  const registro: CartaRegistro = {
    id: crypto.randomUUID(),
    nombre: input.nombre,
    ciudad: input.ciudad,
    carta: input.carta,
    respuesta,
    creadaEn: new Date().toISOString(),
  };

  const store = getStore();
  store.unshift(registro);

  if (store.length > MAX_STORED_CARTAS) {
    store.length = MAX_STORED_CARTAS;
  }

  return registro;
}

/**
 * Devuelve las cartas recientes almacenadas en memoria (de la más nueva a la más antigua).
 */
export function obtenerCartasRecientes(): CartaRegistro[] {
  return [...getStore()];
}
