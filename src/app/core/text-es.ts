type Said = 'ella' | 'el' | 'nombre';
const seen = (v: Said) => ({ ella: 'la vieron', el: 'lo vieron', nombre: 'le vieron' })[v];
/** "llama al 123", or "llama a la policía" while nobody has written the number. */
const toPolice = (n: string) => (n ? `al ${n}` : 'a la policía');

export const es = {
  other: 'Otro',
  urgent: { before: 'Primero llama ', police: 'a la policía', to: 'al ', after: ' y pon la denuncia. ', wait: 'No esperes.', wait72: 'No tienes que esperar 72 horas.' },
  bar: { found: '¿Ya apareció?', swap: 'English' },
  screens: {
    name: 'Nombre y país', body: 'Edad y estatura', photo: 'Foto', skin: 'Piel', hair: 'Cabello', top: 'Ropa de arriba', bottom: 'Ropa de abajo', shoes: 'Zapatos',
    items: 'Lo que llevaba', marks: 'Señas', extra: 'Otro dato', when: 'Día y hora', where: 'Lugar', map: 'Mapa', contact: 'Contacto', flyer: 'Ficha',
  },
  progress: 'Avance',
  back: 'Atrás', next: 'Seguir', skip: 'Saltar', toFlyer: 'Volver a la ficha',

  name: {
    title: '¿A quién buscas?', intro: 'Haz su ficha y compártela. Son preguntas cortas y puedes saltar las que no sepas.',
    label: 'Nombre', help: 'Como le dicen en la calle. No hace falta el apellido.', country: 'País donde se perdió', pickCountry: 'Elige el país',
    voice: 'En la ficha digan', voices: { ella: 'La viste', el: 'Lo viste', nombre: 'Solo el nombre' },
    private: 'Nada se guarda.', privateMore: 'La foto y los datos se quedan en este celular o computador, y se borran al cerrar la página. Solo el mapa usa internet, para buscar el lugar.',
    example: 'Ver un ejemplo terminado',
  },
  body: {
    title: '¿Qué edad tiene y cuánto mide?', age: 'Edad', height: 'Estatura en centímetros', feet: 'Estatura, pies', inches: 'Y pulgadas', help: 'Si no sabes la estatura, déjala vacía.',
    minor: 'La ficha de un menor la hace la autoridad', minorCall: 'Llama ya ', minorCo: ' o a la línea ', minorCoMore: ' del ICBF',
    minorMore: ' y pide que activen la alerta oficial. Es gratis. Cuando exista, comparte esa.',
  },
  photo: {
    title: '¿Tienes una foto?', titleDone: 'Acomoda la foto', intro: 'Reciente, de frente y sin filtros. Si no tienes, sáltala: la ficha lleva un dibujo de cómo iba vestida la persona.',
    private: 'La foto no se sube a ningún lado.', privateMore: 'Se edita aquí mismo y se le quita la ubicación que guarda la cámara.',
    pick: 'Elegir una foto', pickMore: 'También puedes arrastrarla o pegarla aquí. Que se vea bien la cara.', wrong: 'Ese archivo no se pudo abrir. Prueba con una foto JPG o PNG.',
    canvas: 'Foto. Muévela con las flechas y acércala con más y menos.', card: 'La foto que subiste',
    tools: 'Herramienta', move: 'Encuadrar', smudge: 'Tapar algo', moveHint: 'Arrastra la foto para acomodarla. Acércala con dos dedos o con la rueda del mouse.',
    smudgeHint: 'Pasa el dedo por otras caras, placas o direcciones. Quedan borrosas en la ficha y no se pueden recuperar.',
    zoom: 'Acercar', tilt: 'Enderezar', light: 'Luz', contrast: 'Contraste', size: 'Tamaño',
    improve: 'Mejorar luz', fine: 'La luz ya está bien.', turn: 'Girar', undo: 'Deshacer', reset: 'Empezar de cero', change: 'Cambiar foto',
  },
  skin: { title: '¿Cuál es su tono de piel?', legend: 'Tono de piel', tone: (i: number, n: number) => `Tono ${i} de ${n}, de claro a oscuro`, help: 'Es solo para el dibujo. No sale escrito.' },
  hair: { title: '¿Cómo es su cabello?', legend: 'Cabello', example: 'trenzas hasta la cintura', color: 'negro con mechones rojos' },
  top: { title: '¿Qué llevaba arriba?', legend: 'Arriba', example: 'saco de lana con cuello alto' },
  bottom: { title: '¿Y abajo?', legend: 'Abajo', example: 'overol con tirantas' },
  shoes: { title: '¿Qué zapatos llevaba?', legend: 'Zapatos', example: 'alpargatas' },
  wear: { tell: 'Cuéntalo con tus palabras', unsure: 'No estoy seguro, quitar' },
  color: { title: 'Color', other: 'Otro color', otherShort: 'otro', example: 'a rayas azules y blancas', draw: 'Color para el dibujo', describe: 'Describe el color' },
  items: { title: '¿Llevaba algo más?', legend: 'También llevaba', example: 'un carrito de mercado', color: (item: string, feminine: boolean) => `Color ${feminine ? 'de la' : 'del'} ${item}`, colorExample: 'negro con rojo' },
  marks: {
    title: '¿Tiene alguna seña?', intro: 'Un tatuaje, una cicatriz o un lunar que se note. Toca el dibujo en esa parte.', part: (n: number) => `Parte del cuerpo de la seña ${n}`, mark: (n: number) => `Seña ${n}`,
    remove: 'Quitar', removeMark: (n: number) => `Quitar la seña ${n}`, example: 'Tatuaje de una hoja', add: 'Agregar una seña', enough: 'Con tres señas basta para que la ficha se lea bien.',
  },
  extra: { title: '¿Hay algo más que ayude?', intro: 'Lo que quieras contar: cómo le dicen, cómo camina, si necesita un medicamento.', label: 'Otro dato', example: 'Le dicen Rosita y camina despacio', left: (n: number) => `Sale en la ficha. Te quedan ${n} letras.` },
  when: { title: (v: Said) => `¿Cuándo fue la última vez que ${seen(v)}?`, day: 'Día', hour: 'Hora', pick: 'Elige la hora', unsure: 'No sé la hora exacta' },
  where: {
    title: '¿Dónde fue?', town: 'Ciudad, municipio o pueblo', townHelp: 'Elige el lugar de la lista y el punto aparece en el mapa.',
    place: 'Zona o sitio cercano', placeExample: 'un parque, una estación, un barrio', placeHelp: 'Escribe y elige: el punto se mueve hasta ahí. Un sitio conocido ayuda más que una dirección, y no revela dónde vive.',
    sources: 'El nombre del lugar se busca en OpenStreetMap. Ciudades: GeoNames y DANE.',
  },
  map: {
    title: (v: Said) => `Toca el mapa donde ${seen(v)}`, titleDone: '¿El punto quedó bien?', intro: 'Marca el sitio público más cercano, no la casa. La ficha muestra la zona donde podría estar.',
    introDone: 'Si no, toca el mapa y se mueve. Marca un sitio público, no la casa.', radius: '¿Hasta dónde pudo llegar?', remove: 'Quitar el punto', offline: 'El mapa necesita internet. Puedes seguir sin él.',
    zoomIn: 'Acercar', zoomOut: 'Alejar', point: 'Último sitio donde fue vista la persona',
  },
  contact: {
    title: '¿A quién pueden llamar?', introCo: 'El 123 siempre sale en la ficha. Aquí puedes agregar a la familia.', intro: 'La policía siempre sale en la ficha. Aquí puedes agregar a la familia.',
    police: 'Número de la policía', policeHelp: 'Confirma que funciona donde se perdió. Es el número más grande de la ficha.', phone: 'Teléfono o WhatsApp', phoneExample: '310 000 0000', phoneAbroad: '+34 600 000 000',
    abroadHelp: 'Con el código del país, para que puedan llamar desde cualquier lugar.',
    who: '¿Quién contesta?', whoExample: 'Andrea, su hija', wrong: 'Al teléfono le faltan o le sobran números. Revísalo.', add: 'Agregar otro contacto',
    scam: 'Con tu número publicado pueden llamarte a pedir plata con mentiras. No pagues nada y avisa a la ', scamCo: 'línea ', scamCoMore: ' contra la extorsión.', scamPolice: 'policía.',
  },
  issues: {
    name: 'Falta el nombre.', country: 'Falta el país.', age: 'Falta la edad.', minor: 'Es menor de edad: la ficha la hace la autoridad.', look: 'Falta una foto o contar cómo iba vestida la persona.',
    hour: 'Falta la hora. Si no la sabes, elige una parte del día.', future: 'Esa hora todavía no ha pasado.', town: 'Falta la ciudad o el municipio.', police: 'Falta el número de la policía.', phone: 'Al teléfono le faltan o le sobran números.',
  },
  finish: {
    example: 'Así queda una ficha', exampleIntro: 'Rosalba no existe. Es un ejemplo para que veas el resultado.', mine: 'Hacer la mía', almost: 'Ya casi está', ready: 'La ficha está lista', complete: 'Completar',
    allowed: 'Ya pusimos la denuncia y la familia está de acuerdo con publicar esta ficha.', change: 'Cambiar algo', showMap: 'Mostrar el mapa', showDrawing: 'Mostrar el dibujo de la ropa',
    swapHelp: '¿Se perdió donde hablan inglés? Toca «English» arriba y la ficha cambia de idioma. Lo que escribiste queda igual.',
    pink: 'Pide también la Alerta Rosa. Es la alerta oficial y gratuita para niñas, niños, jóvenes y mujeres.', clear: 'Borrar todo', clearYes: 'Sí, borrar todo', no: 'No',
    noMap: 'El mapa no cargó y la ficha quedó sin él. Revisa tu internet y vuelve a marcar «Mostrar el mapa».',
  },
  found: {
    title: '¿Ya apareció?', intro: 'Comparte esta ficha donde pusiste la otra, para que la gente deje de buscar. No dice dónde ni cómo está.', name: 'Nombre', after: 'Después',
    tellCo: 'Avísale al 123 o a la Fiscalía para que cierren la búsqueda.', tell: 'Avísale a la policía para que cierren la búsqueda.', erase: 'Borra la ficha anterior de tus redes.',
    line: 'ya apareció.', thanks: 'Gracias por compartir.', old: 'Si tienes la ficha anterior, bórrala.', slug: 'aparecio',
    caption: (name: string) => `${name} ya apareció. Gracias por compartir.\nPor favor borra la ficha anterior.`,
  },
  share: {
    share: 'Compartir', busy: 'Preparando…', save: 'Descargar imagen', copy: 'Copiar imagen', text: 'Texto para acompañarla', copyText: 'Copiar texto', textCopied: 'Texto copiado.',
    saved: 'Imagen guardada en tus descargas.', saveFailed: 'No se pudo crear la imagen. Inténtalo otra vez.', shared: 'Lista. Si la app no puso el texto, cópialo de aquí.', shareFailed: 'No se pudo abrir el menú de compartir. Descarga la imagen.',
    again: 'La imagen ya está lista. Toca el botón otra vez.', copied: 'Imagen copiada. Pégala en WhatsApp Web, Facebook o X.', copyFailed: 'No se pudo copiar. Descarga la imagen.', textFailed: 'No se pudo copiar. Selecciona el texto y cópialo a mano.',
  },
  formats: {
    title: 'Tamaño de la ficha', for: (use: string) => `Para ${use}.`,
    post: { label: 'Publicación', use: 'Instagram, Facebook, X y chats' }, story: { label: 'Historia', use: 'estados de WhatsApp e historias de Instagram' }, poster: { label: 'Afiche', use: 'imprimir en tamaño carta' },
  },
  figure: 'Dibujo de cómo iba vestida la persona',
  flyer: {
    ask: '¿Viste a', invented: 'Persona inventada. Ficha de ejemplo.', zone: 'Puede estar en esta zona', credit: 'Nombres', alt: 'Ficha',
    call: (v: Said, n: string) => `${{ ella: 'Si la viste', el: 'Si lo viste', nombre: 'Si sabes algo' }[v]}, llama ${toPolice(n)}`,
    quiet: (n: string) => (n ? `No publiques dónde está. Cuéntaselo solo al ${n}.` : 'No publiques dónde está. Cuéntaselo solo a la policía.'),
    comments: 'No escribas en los comentarios dónde está: avisa por teléfono.', mark: (m: string) => `Seña: ${m}`,
  },
};
