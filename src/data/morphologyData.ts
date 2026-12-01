import type { BadgeDefinition, CategoryData } from '../types/morphology';

export const CATEGORIES: CategoryData[] = [
  {
    id: 'sustantivos',
    name: 'Sustantivos',
    accentHex: '#2563EB',
    variable: true,
    shortDesc: 'Nombran personas, animales, objetos, lugares, sentimientos o ideas.',
    definition:
      'Los sustantivos (o nombres) son palabras variables que designan seres vivos, cosas, lugares, sentimientos o conceptos. Admiten género (masculino o femenino) y número (singular o plural), y funcionan como núcleo del sintagma nominal.',
    morphologyTraits: ['Género (masculino / femenino)', 'Número (singular / plural)', 'Núcleo del grupo nominal'],
    types: [
      {
        name: 'Comunes y Propios',
        desc: 'Los comunes nombran seres u objetos de una clase general; los propios identifican a un ser o lugar concreto y se escriben con mayúscula inicial.',
        example: 'Mi **ciudad** favorita es **Valencia**.'
      },
      {
        name: 'Concretos y Abstractos',
        desc: 'Los concretos designan realidades que percibimos por los sentidos; los abstractos nombran ideas, cualidades o sentimientos.',
        example: 'La **lluvia** me transmite **serenidad**.'
      },
      {
        name: 'Individuales y Colectivos',
        desc: 'Los individuales nombran en singular un solo ser; los colectivos designan en singular un conjunto de seres de la misma especie.',
        example: 'Una **oveja** se separó del **rebaño**.'
      },
      {
        name: 'Contables e Incontables',
        desc: 'Los contables se pueden contar por unidades; los incontables nombran sustancias o materias que se miden pero no se cuentan por unidades.',
        example: 'Pon dos **vasos** con **agua** fresca.'
      }
    ],
    tips: [
      'Prueba del artículo: si puedes colocar "el", "la", "un" o "una" delante y suena natural, esa palabra funciona como sustantivo (ej. "la libertad", "el cuaderno").',
      'Cuidado con los colectivos: "árboles" es un sustantivo individual en plural, mientras que "bosque" es colectivo porque en singular nombra un conjunto.'
    ],
    levels: {
      1: [
        {
          id: 'sus-1-1',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el sustantivo de esta oración:',
          sentence: 'El [perro] corre muy rápido.',
          explanation: '"Perro" es un sustantivo común, concreto e individual porque nombra a un animal.'
        },
        {
          id: 'sus-1-2',
          type: 'choice',
          prompt: '¿Cuál de las siguientes palabras es un sustantivo propio?',
          options: ['montaña', 'España', 'río', 'planeta'],
          answer: 1,
          explanation: '"España" es un sustantivo propio (topónimo) porque identifica a un país concreto y lleva mayúscula inicial.'
        },
        {
          id: 'sus-1-3',
          type: 'classify',
          prompt: '¿Qué tipo de sustantivo es la palabra destacada?',
          sentence: 'Siento mucha **amistad** por mis compañeros.',
          options: ['Sustantivo concreto', 'Sustantivo propio', 'Sustantivo abstracto', 'Sustantivo colectivo'],
          answer: 2,
          explanation: '"Amistad" es un sustantivo abstracto porque nombra un sentimiento que no percibimos directamente por los sentidos.'
        },
        {
          id: 'sus-1-4',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el sustantivo que nombra un objeto:',
          sentence: 'Ayer perdí mi [mochila] nueva.',
          explanation: '"Mochila" es un sustantivo común, concreto, individual y contable.'
        },
        {
          id: 'sus-1-5',
          type: 'choice',
          prompt: '¿Cuál de estas parejas contiene únicamente sustantivos?',
          options: ['mesa / saltar', 'alegre / libro', 'cuaderno / lápiz', 'rápido / casa'],
          answer: 2,
          explanation: '"Cuaderno" y "lápiz" son dos sustantivos concretos. "Saltar" es verbo, y "alegre" y "rápido" son adjetivos.'
        }
      ],
      2: [
        {
          id: 'sus-2-1',
          type: 'classify',
          prompt: 'Clasifica el sustantivo destacado según su significado:',
          sentence: 'Vimos una **bandada** sobrevolando el lago.',
          options: ['Individual y abstracto', 'Colectivo y concreto', 'Propio y contable', 'Incontable y abstracto'],
          answer: 1,
          explanation: '"Bandada" está en singular pero designa un conjunto de aves: es un sustantivo colectivo y concreto.'
        },
        {
          id: 'sus-2-2',
          type: 'choice',
          prompt: '¿Cuál es el sustantivo colectivo correspondiente a "abeja"?',
          options: ['abejas', 'colmena', 'enjambre', 'panal'],
          answer: 2,
          explanation: '"Enjambre" es el sustantivo colectivo que designa a un conjunto de abejas.'
        },
        {
          id: 'sus-2-3',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el sustantivo incontable de la oración:',
          sentence: 'Necesitamos comprar tres platos y bastante [harina].',
          explanation: '"Harina" es incontable: no decimos "dos harinas", sino "un kilo de harina".'
        },
        {
          id: 'sus-2-4',
          type: 'choice',
          prompt: '¿Qué afirmación es verdadera sobre los sustantivos?',
          options: [
            'Son palabras invariables.',
            'Siempre tienen el mismo género.',
            'Tienen género y número.',
            'Solo nombran objetos físicos.'
          ],
          answer: 2,
          explanation: 'Los sustantivos son palabras variables porque poseen morfemas flexivos de género y número.'
        },
        {
          id: 'sus-2-5',
          type: 'classify',
          prompt: '¿Cómo es el sustantivo destacado?',
          sentence: 'El **archipiélago** canario tiene ocho islas.',
          options: ['Común, concreto, colectivo', 'Propio, abstracto, individual', 'Común, abstracto, incontable', 'Propio, concreto, colectivo'],
          answer: 0,
          explanation: '"Archipiélago" se escribe en minúscula (común), se percibe por los sentidos (concreto) y nombra un conjunto de islas (colectivo).'
        }
      ],
      3: [
        {
          id: 'sus-3-1',
          type: 'choice',
          prompt: '¿Cuál de estos sustantivos es epiceno (un solo género gramatical para ambos sexos)?',
          options: ['el/la pianista', 'el/la estudiante', 'la jirafa', 'el actor / la actriz'],
          answer: 2,
          explanation: '"Jirafa" es un sustantivo epiceno: tiene un único género gramatical (femenino) y precisa añadir "macho" o "hembra" para distinguir el sexo.'
        },
        {
          id: 'sus-3-2',
          type: 'sentence_click',
          prompt: 'Localiza el sustantivo abstracto de la oración:',
          sentence: 'El viejo marinero miró con [nostalgia] aquellas barcas azules.',
          explanation: '"Nostalgia" es un sentimiento (sustantivo abstracto). "Marinero" y "barcas" son sustantivos concretos.'
        },
        {
          id: 'sus-3-3',
          type: 'classify',
          prompt: 'Analiza morfológicamente el sustantivo destacado:',
          sentence: 'El **alumnado** participó en el torneo.',
          options: ['Individual y contable', 'Colectivo y común', 'Abstracto e incontable', 'Propio y colectivo'],
          answer: 1,
          explanation: '"Alumnado" es un sustantivo común y colectivo porque designa en singular al conjunto de alumnos.'
        },
        {
          id: 'sus-3-4',
          type: 'choice',
          prompt: '¿Qué sustantivo cambia de significado según se use en masculino o en femenino?',
          options: ['el/la periodista', 'el cólera / la cólera', 'el mar / la mar', 'el puente / la puente'],
          answer: 1,
          explanation: '"El cólera" es una enfermedad y "la cólera" es enfado o ira. ("El mar / la mar" es ambiguo en cuanto al género).'
        },
        {
          id: 'sus-3-5',
          type: 'choice',
          prompt: 'Identifica la serie formada únicamente por sustantivos abstractos:',
          options: [
            'paz, viento, justicia',
            'paciencia, bondad, miedo',
            'humo, tristeza, luz',
            'música, sueño, piedra'
          ],
          answer: 1,
          explanation: '"Paciencia", "bondad" y "miedo" son sentimientos o cualidades abstractas. "Viento", "humo", "luz" y "piedra" son concretos.'
        }
      ]
    }
  },
  {
    id: 'adjetivos',
    name: 'Adjetivos',
    accentHex: '#E11D48',
    variable: true,
    shortDesc: 'Expresan cualidades, rasgos o propiedades del sustantivo.',
    definition:
      'Los adjetivos calificativos son palabras variables que acompañan al sustantivo para expresar cualidades o propiedades. Concuerdan con él en género y número, y admiten grados de intensidad.',
    morphologyTraits: ['Género y número (concordancia)', 'Grado (positivo, comparativo, superlativo)', '1 o 2 terminaciones'],
    types: [
      {
        name: 'De una o dos terminaciones',
        desc: 'Los de dos terminaciones cambian para masculino y femenino (alto/alta). Los de una terminación mantienen la misma forma en ambos géneros (feliz, azul).',
        example: 'Un chico **alegre** y una niña **simpática**.'
      },
      {
        name: 'Especificativos y Explicativos',
        desc: 'El especificativo (normalmente detrás) distingue al sustantivo de otros. El explicativo o epíteto destaca una cualidad propia o valorativa.',
        example: 'Dame el bolígrafo **rojo** / La **blanca** nieve.'
      },
      {
        name: 'Grado Positivo y Comparativo',
        desc: 'Positivo expresa la cualidad sin intensificar. El comparativo compara esa cualidad (superioridad: más... que; igualdad: tan... como; inferioridad: menos... que).',
        example: 'Ana es **tan rápida como** Luis.'
      },
      {
        name: 'Grado Superlativo',
        desc: 'Expresa la cualidad en su grado máximo. Puede ser absoluto (muy alto, altísimo) o relativo (el más alto de la clase).',
        example: 'Esta película es **buenísima**.'
      }
    ],
    tips: [
      'No confundas adjetivo con adverbio: el adjetivo cambia si pasas el sustantivo al plural ("niña rápida" -> "niñas rápidas"). El adverbio nunca cambia ("corre rápido" -> "corren rápido").',
      'Recuerda los irregulares: bueno -> mejor / óptimo; malo -> peor / pésimo; grande -> mayor / máximo; pequeño -> menor / mínimo.'
    ],
    levels: {
      1: [
        {
          id: 'adj-1-1',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el adjetivo de la oración:',
          sentence: 'El coche [rojo] ganó la carrera.',
          explanation: '"Rojo" expresa una cualidad del sustantivo "coche" y concuerda con él en masculino singular.'
        },
        {
          id: 'adj-1-2',
          type: 'choice',
          prompt: '¿Cuál de estas palabras es un adjetivo de una sola terminación?',
          options: ['alto', 'guapo', 'inteligente', 'pequeño'],
          answer: 2,
          explanation: 'Decimos "un chico inteligente" y "una chica inteligente": no varía su forma para el femenino.'
        },
        {
          id: 'adj-1-3',
          type: 'classify',
          prompt: '¿En qué grado está el adjetivo destacado?',
          sentence: 'Mi hermano es **altísimo**.',
          options: ['Grado positivo', 'Comparativo de igualdad', 'Superlativo absoluto', 'Comparativo de superioridad'],
          answer: 2,
          explanation: 'El sufijo "-ísimo" expresa el grado superlativo absoluto (cualidad en su nivel máximo).'
        },
        {
          id: 'adj-1-4',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el adjetivo que acompaña a "día":',
          sentence: 'Hoy hace un día [soleado] en la costa.',
          explanation: '"Soleado" es un adjetivo calificativo que modifica al sustantivo "día".'
        },
        {
          id: 'adj-1-5',
          type: 'choice',
          prompt: '¿Con qué palabra concuerda siempre el adjetivo en género y número?',
          options: ['Con el verbo', 'Con el adverbio', 'Con el sustantivo', 'Con la preposición'],
          answer: 2,
          explanation: 'El adjetivo concuerda siempre en género y número con el sustantivo al que acompaña.'
        }
      ],
      2: [
        {
          id: 'adj-2-1',
          type: 'classify',
          prompt: '¿Qué grado aparece en la expresión destacada?',
          sentence: 'Este examen es **tan fácil como** el anterior.',
          options: ['Comparativo de superioridad', 'Comparativo de igualdad', 'Comparativo de inferioridad', 'Superlativo relativo'],
          answer: 1,
          explanation: 'La construcción "tan + adjetivo + como" forma el grado comparativo de igualdad.'
        },
        {
          id: 'adj-2-2',
          type: 'choice',
          prompt: '¿Cuál es el superlativo culto (irregular) del adjetivo "bueno"?',
          options: ['máximo', 'pésimo', 'óptimo', 'ínfimo'],
          answer: 2,
          explanation: '"Óptimo" es el superlativo culto de "bueno", y "mejor" es su comparativo.'
        },
        {
          id: 'adj-2-3',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el adjetivo de una terminación en esta frase:',
          sentence: 'La atleta [veloz] recibió una medalla dorada.',
          explanation: '"Veloz" tiene una sola terminación ("el atleta veloz / la atleta veloz"). "Dorada" tiene dos (dorado/dorada).'
        },
        {
          id: 'adj-2-4',
          type: 'classify',
          prompt: 'Indica el grado del adjetivo destacado:',
          sentence: 'Lucía es **la más rápida de** su equipo.',
          options: ['Positivo', 'Comparativo de superioridad', 'Superlativo absoluto', 'Superlativo relativo'],
          answer: 3,
          explanation: 'El superlativo relativo expresa el grado máximo dentro de un grupo ("la más... de").'
        },
        {
          id: 'adj-2-5',
          type: 'choice',
          prompt: '¿En qué oración aparece un adjetivo epíteto (cualidad propia y esperada)?',
          options: [
            'Compré una camisa verde.',
            'Caminamos sobre la verde hierba.',
            'El libro nuevo es divertido.',
            'Tengo un perro grande.'
          ],
          answer: 1,
          explanation: '"La verde hierba" es un epíteto porque la hierba ya es verde por naturaleza y el adjetivo va antepuesto con valor expresivo.'
        }
      ],
      3: [
        {
          id: 'adj-3-1',
          type: 'choice',
          prompt: '¿En qué oración la palabra "alto" funciona como adjetivo y NO como adverbio?',
          options: [
            'El avión volaba muy alto.',
            'Habla más alto, por favor.',
            'Subimos a un edificio alto.',
            'Saltó tan alto que tocó el techo.'
          ],
          answer: 2,
          explanation: 'En "edificio alto", acompaña al sustantivo "edificio" y varía en plural ("edificios altos"). En las demás modifica a verbos.'
        },
        {
          id: 'adj-3-2',
          type: 'classify',
          prompt: '¿Qué tipo de adjetivo es la palabra destacada?',
          sentence: 'Prefiero ponerme la chaqueta **impermeable**.',
          options: ['Epíteto', 'Especificativo', 'Superlativo absoluto', 'Comparativo irregular'],
          answer: 1,
          explanation: '"Impermeable" restringe y diferencia esa chaqueta concreta frente a otras: es especificativo.'
        },
        {
          id: 'adj-3-3',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el adjetivo en grado comparativo irregular:',
          sentence: 'Tu propuesta me parece [mejor] que la mía.',
          explanation: '"Mejor" es el comparativo de superioridad irregular de "bueno" (equivale a "más buena").'
        },
        {
          id: 'adj-3-4',
          type: 'choice',
          prompt: '¿Cuál es el superlativo culto de "fuerte" derivado de su raíz latina?',
          options: ['fuertísimo', 'fortísimo', 'muy fuertísimo', 'más fuerte'],
          answer: 1,
          explanation: 'Siguiendo la raíz latina "fortis", el superlativo culto es "fortísimo" (aunque "fuertísimo" también es válido).'
        },
        {
          id: 'adj-3-5',
          type: 'choice',
          prompt: 'Señala qué adjetivo cambia de significado si va delante o detrás del sustantivo:',
          options: ['azul', 'redondo', 'pobre (un pobre hombre / un hombre pobre)', 'español'],
          answer: 2,
          explanation: '"Un pobre hombre" significa "desdichado, digno de lástima", mientras que "un hombre pobre" significa "sin recursos económicos".'
        }
      ]
    }
  },
  {
    id: 'determinantes',
    name: 'Determinantes',
    accentHex: '#0891B2',
    variable: true,
    shortDesc: 'Presentan y concretan al sustantivo, concordando con él.',
    definition:
      'Los determinantes son palabras variables que acompañan siempre al sustantivo (normalmente delante) para presentarlo o concretar su significado (posesión, distancia, cantidad). Concuerdan con él en género y número.',
    morphologyTraits: ['Siempre acompañan a un sustantivo', 'Concordancia en género y número', '6 clases principales'],
    types: [
      {
        name: 'Artículos',
        desc: 'Determinados (el, la, los, las) para algo conocido; indeterminados (un, una, unos, unas) para algo nuevo. Formas contractas: al (a+el) y del (de+el).',
        example: '**La** profesora salió **del** aula con **un** libro.'
      },
      {
        name: 'Demostrativos y Posesivos',
        desc: 'Demostrativos indican distancia (este, ese, aquel y sus variantes). Posesivos indican pertenencia (mi, tu, su, nuestro, vuestro...).',
        example: '**Aquel** estuche es de **mi** hermana.'
      },
      {
        name: 'Numerales e Indefinidos',
        desc: 'Numerales expresan cantidad exacta (cardinales: dos) u orden (ordinales: segundo). Indefinidos expresan cantidad imprecisa (algún, mucho, varios, ningún).',
        example: 'Quedé en **tercer** lugar tras **muchos** intentos.'
      },
      {
        name: 'Interrogativos y Exclamativos',
        desc: 'Acompañan al sustantivo en preguntas o exclamaciones y siempre llevan tilde diacrítica (qué, cuánto/a/os/as, cuál).',
        example: '¡**Qué** alegría! ¿**Cuántos** goles marcaste?'
      }
    ],
    tips: [
      'Regla clave: un determinante SIEMPRE acompaña a un sustantivo. Si aparece solo sustituyéndolo, es un pronombre ("Este libro" = determinante; "Este me gusta" = pronombre).',
      'Recuerda las contracciones del artículo: "a + el = al" y "de + el = del".'
    ],
    levels: {
      1: [
        {
          id: 'det-1-1',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el determinante posesivo de la oración:',
          sentence: 'He dejado [tu] cuaderno encima de la mesa.',
          explanation: '"Tu" es un determinante posesivo (sin tilde) que acompaña al sustantivo "cuaderno".'
        },
        {
          id: 'det-1-2',
          type: 'choice',
          prompt: '¿Qué determinante es un artículo indeterminado?',
          options: ['los', 'aquella', 'unas', 'mi'],
          answer: 2,
          explanation: 'Los artículos indeterminados son un, una, unos, unas.'
        },
        {
          id: 'det-1-3',
          type: 'classify',
          prompt: '¿De qué tipo es el determinante destacado?',
          sentence: 'Pásame **ese** lápiz, por favor.',
          options: ['Posesivo', 'Demostrativo', 'Indefinido', 'Numeral'],
          answer: 1,
          explanation: '"Ese" es un determinante demostrativo que indica distancia media respecto al hablante.'
        },
        {
          id: 'det-1-4',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el determinante numeral cardinal:',
          sentence: 'Mi primo tiene [cuatro] gatos en su casa.',
          explanation: '"Cuatro" indica una cantidad exacta y acompaña al sustantivo "gatos".'
        },
        {
          id: 'det-1-5',
          type: 'choice',
          prompt: '¿Cuál de estas palabras es un determinante indefinido?',
          options: ['segundo', 'nuestro', 'algunos', 'aquel'],
          answer: 2,
          explanation: '"Algunos" expresa una cantidad imprecisa o inexacta: es un determinante indefinido.'
        }
      ],
      2: [
        {
          id: 'det-2-1',
          type: 'classify',
          prompt: 'Clasifica el determinante destacado:',
          sentence: 'Llegamos en **quinta** posición a la meta.',
          options: ['Numeral cardinal', 'Numeral ordinal', 'Indefinido', 'Demostrativo'],
          answer: 1,
          explanation: '"Quinta" indica orden dentro de una serie: es un determinante numeral ordinal.'
        },
        {
          id: 'det-2-2',
          type: 'choice',
          prompt: '¿En cuál de estas oraciones aparece un artículo contracto?',
          options: [
            'Voy con el perro.',
            'Salimos del cine tarde.',
            'La casa es grande.',
            'Unos amigos vinieron.'
          ],
          answer: 1,
          explanation: '"Del" es una forma contracta formada por la preposición "de" más el artículo "el".'
        },
        {
          id: 'det-2-3',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el determinante exclamativo:',
          sentence: '¡[Cuánta] gente ha venido hoy al concierto!',
          explanation: '"Cuánta" acompaña al sustantivo "gente" en una exclamación y lleva tilde.'
        },
        {
          id: 'det-2-4',
          type: 'classify',
          prompt: '¿Qué tipo de determinante es la palabra destacada?',
          sentence: '**Ningún** estudiante olvidó traer el trabajo.',
          options: ['Demostrativo', 'Posesivo', 'Indefinido', 'Interrogativo'],
          answer: 2,
          explanation: '"Ningún" es un determinante indefinido que expresa ausencia de cantidad.'
        },
        {
          id: 'det-2-5',
          type: 'choice',
          prompt: '¿Qué determinante demostrativo indica mayor lejanía?',
          options: ['esta', 'esa', 'aquella', 'nuestra'],
          answer: 2,
          explanation: '"Aquel / aquella / aquellos / aquellas" indican lejanía tanto espacial como temporal.'
        }
      ],
      3: [
        {
          id: 'det-3-1',
          type: 'choice',
          prompt: '¿En qué oración "muchos" funciona como determinante y NO como pronombre?',
          options: [
            'Muchos llegaron tarde al entrenamiento.',
            'No quedan muchos.',
            'Leí muchos libros durante el verano.',
            'A muchos les gustó la película.'
          ],
          answer: 2,
          explanation: 'En "muchos libros", acompaña al sustantivo "libros". En las demás sustituye al sustantivo (es pronombre).'
        },
        {
          id: 'det-3-2',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el determinante indefinido de la oración:',
          sentence: 'Solo bebí [poca] agua después del partido.',
          explanation: '"Poca" es un determinante indefinido que acompaña al sustantivo "agua" y concuerda en femenino singular.'
        },
        {
          id: 'det-3-3',
          type: 'classify',
          prompt: '¿Por qué usamos "el" en "el águila" si "águila" es femenino?',
          sentence: '**El** águila volaba alto.',
          options: [
            'Porque "águila" es masculino',
            'Para evitar la cacofonía ante "a-" tónica',
            'Porque es un pronombre',
            'Porque es un determinante demostrativo'
          ],
          answer: 1,
          explanation: 'Ante sustantivos femeninos que empiezan por "a-" o "ha-" tónicas se usa "el" en singular (el águila, el agua), aunque siguen siendo femeninos.'
        },
        {
          id: 'det-3-4',
          type: 'choice',
          prompt: '¿Cuál es el numeral ordinal correspondiente al número 11?',
          options: ['onceavo', 'undécimo', 'decimoprimero solamente', 'onceno'],
          answer: 1,
          explanation: 'El ordinal de 11 es "undécimo" (también se admite decimoprimero). "Onceavo" es un fraccionario (1/11), no ordinal.'
        },
        {
          id: 'det-3-5',
          type: 'choice',
          prompt: 'Identifica la oración donde hay un determinante interrogativo:',
          options: [
            '¿Qué quieres comer?',
            '¿Quién llamó por teléfono?',
            '¿Qué asignatura prefieres?',
            '¿Dónde pusiste las llaves?'
          ],
          answer: 2,
          explanation: 'En "¿Qué asignatura prefieres?", "qué" acompaña al sustantivo "asignatura". En "¿Qué quieres?" es pronombre y en "¿Dónde...?" es adverbio.'
        }
      ]
    }
  },
  {
    id: 'adverbios',
    name: 'Adverbios',
    accentHex: '#059669',
    variable: false,
    shortDesc: 'Palabras invariables que expresan circunstancias de lugar, tiempo, modo, etc.',
    definition:
      'Los adverbios son palabras invariables (sin género ni número) que complementan o modifican a un verbo, a un adjetivo o a otro adverbio, indicando circunstancias como lugar, tiempo, modo o cantidad.',
    morphologyTraits: ['Palabra invariable (no cambia)', 'Modifica verbos, adjetivos o adverbios', '7 clases según su significado'],
    types: [
      {
        name: 'De Lugar y Tiempo',
        desc: 'Lugar: aquí, ahí, allí, cerca, lejos, arriba, fuera. Tiempo: hoy, ayer, mañana, pronto, tarde, siempre, todavía.',
        example: '**Ayer** dejé la bicicleta **allí**.'
      },
      {
        name: 'De Modo',
        desc: 'Indican cómo ocurre la acción: bien, mal, así, despacio, deprisa, y muchos acabados en -mente (rápidamente).',
        example: 'Resolvió el problema **fácilmente**.'
      },
      {
        name: 'De Cantidad',
        desc: 'Expresan intensidad o grado: muy, mucho, poco, bastante, demasiado, más, menos, casi.',
        example: 'Estaba **muy** cansado porque corrió **demasiado**.'
      },
      {
        name: 'Afirmación, Negación y Duda',
        desc: 'Afirmación: sí, también, ciertamente. Negación: no, nunca, jamás, tampoco. Duda: quizá, quizás, acaso, probablemente.',
        example: '**Quizás** **no** venga **tampoco** hoy.'
      }
    ],
    tips: [
      'Prueba de invariabilidad: cambia la oración a plural o femenino. Si la palabra NO cambia nunca, es un adverbio ("Ella llegó pronto" -> "Ellos llegaron pronto").',
      'Los adverbios acabados en "-mente" conservan la tilde si el adjetivo original la llevaba ("fácil" -> "fácilmente").'
    ],
    levels: {
      1: [
        {
          id: 'adv-1-1',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el adverbio de tiempo:',
          sentence: 'Mis abuelos llegarán [mañana] en tren.',
          explanation: '"Mañana" indica cuándo ocurrirá la acción y es invariable: es un adverbio de tiempo.'
        },
        {
          id: 'adv-1-2',
          type: 'choice',
          prompt: '¿Cuál de estas palabras es un adverbio de lugar?',
          options: ['siempre', 'lejos', 'bien', 'quizás'],
          answer: 1,
          explanation: '"Lejos" expresa lugar. "Siempre" es de tiempo, "bien" de modo y "quizás" de duda.'
        },
        {
          id: 'adv-1-3',
          type: 'classify',
          prompt: 'Clasifica el adverbio destacado:',
          sentence: 'Mi hermano toca el piano **bien**.',
          options: ['De lugar', 'De tiempo', 'De modo', 'De cantidad'],
          answer: 2,
          explanation: '"Bien" responde a la pregunta "¿cómo toca?": es un adverbio de modo.'
        },
        {
          id: 'adv-1-4',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el adverbio de negación:',
          sentence: 'Yo [nunca] he visto una aurora boreal.',
          explanation: '"Nunca" es un adverbio de negación porque indica que algo no ha ocurrido en ningún momento.'
        },
        {
          id: 'adv-1-5',
          type: 'choice',
          prompt: '¿Qué característica cumplen TODOS los adverbios?',
          options: [
            'Concuerdan en género con el verbo.',
            'Son palabras invariables.',
            'Solo acompañan a sustantivos.',
            'Admiten morfema de plural.'
          ],
          answer: 1,
          explanation: 'Los adverbios son palabras invariables: no admiten morfemas flexivos de género ni de número.'
        }
      ],
      2: [
        {
          id: 'adv-2-1',
          type: 'classify',
          prompt: '¿A qué palabra modifica el adverbio "muy" en esta oración?',
          sentence: 'El examen fue **muy** sencillo.',
          options: ['A un sustantivo', 'A un verbo', 'A un adjetivo', 'A una preposición'],
          answer: 2,
          explanation: '"Muy" (adverbio de cantidad) intensifica el significado del adjetivo "sencillo".'
        },
        {
          id: 'adv-2-2',
          type: 'choice',
          prompt: '¿Cuál de estos adverbios expresa duda?',
          options: ['tampoco', 'ciertamente', 'acaso', 'jamás'],
          answer: 2,
          explanation: '"Acaso" (como "quizá" o "probablemente") es un adverbio de duda.'
        },
        {
          id: 'adv-2-3',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el adverbio de cantidad:',
          sentence: 'Hoy he estudiado [bastante] para el control de Lengua.',
          explanation: '"Bastante" modifica al verbo "he estudiado" e indica cantidad de forma invariable.'
        },
        {
          id: 'adv-2-4',
          type: 'classify',
          prompt: 'Clasifica el adverbio destacado:',
          sentence: 'Laura **también** participará en la obra de teatro.',
          options: ['De afirmación', 'De duda', 'De modo', 'De lugar'],
          answer: 0,
          explanation: '"También" confirma o suma una afirmación: es un adverbio de afirmación.'
        },
        {
          id: 'adv-2-5',
          type: 'choice',
          prompt: '¿Cómo se escribe correctamente el adverbio derivado del adjetivo "fácil"?',
          options: ['fácilmente', 'facilmente', 'fácila-mente', 'fácilesmente'],
          answer: 0,
          explanation: 'Los adverbios en "-mente" conservan la tilde si el adjetivo original la llevaba: "fácil" -> "fácilmente".'
        }
      ],
      3: [
        {
          id: 'adv-3-1',
          type: 'choice',
          prompt: '¿En qué oración la palabra "bastante" es un ADVERBIO (y no un determinante)?',
          options: [
            'Trajeron bastante comida para todos.',
            'Tuvimos bastante suerte en el sorteo.',
            'Este abrigo abriga bastante.',
            'Compré bastantes libros en la feria.'
          ],
          answer: 2,
          explanation: 'En "abriga bastante", modifica al verbo "abriga" y es invariable. En las demás acompaña a sustantivos.'
        },
        {
          id: 'adv-3-2',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el adverbio de cantidad que modifica a otro adverbio:',
          sentence: 'El cine queda [muy] cerca de nuestra casa.',
          explanation: '"Muy" (adverbio de cantidad) modifica al adverbio de lugar "cerca".'
        },
        {
          id: 'adv-3-3',
          type: 'classify',
          prompt: '¿Qué es la expresión destacada?',
          sentence: 'Llegaron al colegio **a oscuras** porque se fue la luz.',
          options: ['Locución adverbial de modo', 'Adjetivo epíteto', 'Locución preposicional', 'Adverbio de lugar'],
          answer: 0,
          explanation: '"A oscuras" es un grupo fijo de palabras que funciona como un único adverbio de modo (equivale a "oscuramente").'
        },
        {
          id: 'adv-3-4',
          type: 'choice',
          prompt: 'Elige la oración donde "medio" funciona como adverbio:',
          options: [
            'Me comí medio bocadillo.',
            'El medio ambiente es importante.',
            'La puerta estaba medio abierta.',
            'Tomó el camino del medio.'
          ],
          answer: 2,
          explanation: 'En "medio abierta", "medio" equivale a "parcialmente" y modifica al adjetivo "abierta" (por eso no cambia a *media abierta).'
        },
        {
          id: 'adv-3-5',
          type: 'choice',
          prompt: 'En "Apenas dormí anoche", ¿qué tipos de adverbios aparecen en orden?',
          options: ['Modo y lugar', 'Cantidad y tiempo', 'Negación y modo', 'Duda y tiempo'],
          answer: 1,
          explanation: '"Apenas" indica cantidad escasa ("casi nada") y "anoche" indica tiempo.'
        }
      ]
    }
  },
  {
    id: 'verbos',
    name: 'Verbos',
    accentHex: '#EA580C',
    variable: true,
    shortDesc: 'Expresan acciones, estados o procesos situados en el tiempo.',
    definition:
      'El verbo es una palabra variable que expresa acciones (correr), estados (estar) o procesos (crecer). Es el núcleo del predicado y sus desinencias indican persona, número, tiempo y modo.',
    morphologyTraits: ['Raíz (lexema) + desinencias', 'Persona, número, tiempo y modo', '3 conjugaciones (-ar, -er, -ir)'],
    types: [
      {
        name: 'Tres Conjugaciones',
        desc: 'Según la terminación del infinitivo: 1ª conjugación (-ar: amar), 2ª conjugación (-er: temer), 3ª conjugación (-ir: partir).',
        example: '**Cantar** (1ª), **beber** (2ª), **vivir** (3ª).'
      },
      {
        name: 'Persona, Número y Tiempo',
        desc: 'Indican quién realiza la acción (1ª, 2ª o 3ª; singular o plural) y cuándo ocurre (pasado/pretérito, presente, futuro o condicional).',
        example: '**Estudiaremos** = 1ª persona del plural, futuro.'
      },
      {
        name: 'Los Tres Modos Verbales',
        desc: 'Indicativo (hechos reales), Subjuntivo (deseo, duda, posibilidad) e Imperativo (órdenes o ruegos).',
        example: '**Llueve** (Ind.) / Ojalá **llueva** (Subj.) / ¡**Ven**! (Imp.).'
      },
      {
        name: 'Formas No Personales',
        desc: 'No expresan persona ni número: Infinitivo (-ar, -er, -ir), Gerundio (-ando, -iendo) y Participio (-ado, -ido).',
        example: '**Leer** (inf.), **leyendo** (ger.), **leído** (part.).'
      }
    ],
    tips: [
      'Para hallar la raíz (lexema) de un verbo, quita -ar, -er o -ir de su infinitivo: de "saltar" -> raíz "salt-".',
      'Un verbo es irregular si al conjugarlo cambia su raíz ("tener -> tengo") o sus desinencias se apartan del modelo regular.'
    ],
    levels: {
      1: [
        {
          id: 'ver-1-1',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el verbo de la oración:',
          sentence: 'Los alumnos [escriben] un cuento fantástico.',
          explanation: '"Escriben" es el verbo (3ª persona del plural del presente de indicativo de "escribir").'
        },
        {
          id: 'ver-1-2',
          type: 'choice',
          prompt: '¿A qué conjugación pertenece el verbo "protegieron"?',
          options: ['1ª conjugación', '2ª conjugación', '3ª conjugación', 'No tiene conjugación'],
          answer: 1,
          explanation: 'Su infinitivo es "proteger", acabado en -er, por lo tanto pertenece a la 2ª conjugación.'
        },
        {
          id: 'ver-1-3',
          type: 'classify',
          prompt: '¿Qué forma no personal es la palabra destacada?',
          sentence: 'Estuvimos **corriendo** por el parque toda la tarde.',
          options: ['Infinitivo', 'Gerundio', 'Participio', 'Imperativo'],
          answer: 1,
          explanation: '"Corriendo" acaba en "-iendo": es el gerundio del verbo "correr".'
        },
        {
          id: 'ver-1-4',
          type: 'choice',
          prompt: '¿En qué tiempo está el verbo "viajaréis"?',
          options: ['Presente', 'Pretérito perfecto', 'Futuro simple', 'Condicional'],
          answer: 2,
          explanation: '"Viajaréis" expresa una acción posterior al momento actual: es futuro simple de indicativo.'
        },
        {
          id: 'ver-1-5',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el verbo en modo imperativo (expresa una petición u orden):',
          sentence: 'Por favor, [cierra] la ventana ahora mismo.',
          explanation: '"Cierra" (tú) está en modo imperativo afirmativo.'
        }
      ],
      2: [
        {
          id: 'ver-2-1',
          type: 'classify',
          prompt: 'Indica persona, número y modo del verbo destacado:',
          sentence: 'Ojalá **ganemos** el partido del sábado.',
          options: [
            '1ª pers. plural, indicativo',
            '1ª pers. plural, subjuntivo',
            '3ª pers. plural, subjuntivo',
            '1ª pers. singular, imperativo'
          ],
          answer: 1,
          explanation: 'Tras "ojalá" expresamos un deseo: "ganemos" está en 1ª persona del plural del presente de subjuntivo.'
        },
        {
          id: 'ver-2-2',
          type: 'choice',
          prompt: '¿Cuál de estos verbos es irregular?',
          options: ['cantar', 'beber', 'dormir', 'vivir'],
          answer: 2,
          explanation: '"Dormir" altera la vocal de su raíz al conjugarse ("duermo", "durmió"), por eso es irregular.'
        },
        {
          id: 'ver-2-3',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el participio irregular de esta oración:',
          sentence: 'Alguien ha [abierto] la caja sin permiso.',
          explanation: '"Abierto" es el participio irregular de "abrir" (no se dice *"abrido").'
        },
        {
          id: 'ver-2-4',
          type: 'classify',
          prompt: '¿Cuál es la raíz (lexema) de la forma verbal "saltábamos"?',
          options: ['sal-', 'salt-', 'salta-', 'saltab-'],
          answer: 1,
          explanation: 'Quitando "-ar" al infinitivo "saltar", obtenemos la raíz "salt-". El resto ("-ábamos") son desinencias.'
        },
        {
          id: 'ver-2-5',
          type: 'choice',
          prompt: '¿Qué forma verbal está en pretérito imperfecto de indicativo?',
          options: ['comí', 'comía', 'comeré', 'he comido'],
          answer: 1,
          explanation: '"Comía" expresa una acción pasada habitual o en desarrollo: pretérito imperfecto de indicativo.'
        }
      ],
      3: [
        {
          id: 'ver-3-1',
          type: 'choice',
          prompt: 'Señala la 2ª persona del plural del pretérito perfecto simple de "andar":',
          options: ['andasteis', 'anduvisteis', 'andabais', 'habéis andado'],
          answer: 1,
          explanation: '"Andar" es irregular en el pretérito perfecto simple: anduve, anduviste, anduvo, anduvimos, anduvisteis, anduvieron.'
        },
        {
          id: 'ver-3-2',
          type: 'classify',
          prompt: '¿Qué tiempo verbal compuesto aparece destacado?',
          sentence: 'Cuando llegué, ya **habían salido** todos.',
          options: [
            'Pretérito perfecto compuesto',
            'Pretérito pluscuamperfecto',
            'Pretérito anterior',
            'Futuro compuesto'
          ],
          answer: 1,
          explanation: '"Habían salido" (pretérito imperfecto de haber + participio) es el pretérito pluscuamperfecto de indicativo.'
        },
        {
          id: 'ver-3-3',
          type: 'sentence_click',
          prompt: 'Pulsa sobre el verbo que está conjugado en modo subjuntivo:',
          sentence: 'No creo que [tenga] tiempo suficiente hoy.',
          explanation: '"Tenga" (de "tener") está en presente de subjuntivo, introducido por la negación "No creo que...".'
        },
        {
          id: 'ver-3-4',
          type: 'choice',
          prompt: '¿Cuál de estas formas verbales está en condicional simple?',
          options: ['sabría', 'sabía', 'supiera', 'sabrá'],
          answer: 0,
          explanation: '"Sabría" (terminación -ía sobre raíz de futuro sabr-) es el condicional simple de "saber".'
        },
        {
          id: 'ver-3-5',
          type: 'choice',
          prompt: '¿Qué par de palabras contiene SOLO formas no personales?',
          options: ['cantando / cantó', 'escrito / leyendo', 'estudiar / estudio', 'roto / rompe'],
          answer: 1,
          explanation: '"Escrito" es participio irregular y "leyendo" es gerundio: ambas son formas no personales.'
        }
      ]
    }
  },
  {
    id: 'conjunciones',
    name: 'Conjunciones',
    accentHex: '#7C3AED',
    variable: false,
    shortDesc: 'Unen palabras u oraciones estableciendo distintos tipos de relación.',
    definition:
      'Las conjunciones son palabras invariables que funcionan como nexos para unir palabras, sintagmas u oraciones. Pueden coordinar elementos del mismo nivel o subordinar una oración a otra.',
    morphologyTraits: ['Palabra invariable', 'Función de enlace (nexo)', 'Coordinantes y subordinantes'],
    types: [
      {
        name: 'Coordinantes Copulativas y Disyuntivas',
        desc: 'Copulativas suman elementos (y, e, ni). Disyuntivas presentan opciones o alternativas (o, u).',
        example: '¿Prefieres té **o** café? No tomo leche **ni** azúcar.'
      },
      {
        name: 'Coordinantes Adversativas',
        desc: 'Expresan oposición o contraste entre dos ideas (pero, mas, sino, aunque cuando equivale a pero).',
        example: 'Estudió mucho, **pero** se puso nervioso.'
      },
      {
        name: 'Subordinantes Causales y Condicionales',
        desc: 'Causales indican la causa (porque, puesto que). Condicionales expresan una condición (si).',
        example: 'Lleva paraguas **porque** llueve. **Si** vienes, jugamos.'
      },
      {
        name: 'Completivas y Temporales',
        desc: 'Completivas introducen una oración subordinada (que, si). Temporales sitúan en el tiempo (cuando, mientras).',
        example: 'Dijo **que** vendría **cuando** terminara.'
      }
    ],
    tips: [
      'Usa "e" en lugar de "y" ante palabras que empiezan por i- o hi- ("padres e hijos"). Usa "u" en lugar de "o" ante o- o ho- ("siete u ocho").',
      'Distingue "si" (conjunción condicional, SIN tilde) de "sí" (adverbio de afirmación, CON tilde), y "porque" (causal, junto y sin tilde) de "por qué" (pregunta).'
    ],
    levels: {
      1: [
        {
          id: 'con-1-1',
          type: 'sentence_click',
          prompt: 'Pulsa sobre la conjunción copulativa:',
          sentence: 'Compré manzanas [y] plátanos en el mercado.',
          explanation: '"Y" es una conjunción coordinante copulativa porque suma dos elementos.'
        },
        {
          id: 'con-1-2',
          type: 'choice',
          prompt: '¿Qué conjunción expresa opción o elección?',
          options: ['pero', 'ni', 'o', 'porque'],
          answer: 2,
          explanation: '"O" (y su variante "u") es una conjunción disyuntiva que plantea una elección.'
        },
        {
          id: 'con-1-3',
          type: 'classify',
          prompt: '¿Qué tipo de conjunción es la palabra destacada?',
          sentence: 'Corrimos mucho, **pero** perdimos el autobús.',
          options: ['Copulativa', 'Disyuntiva', 'Adversativa', 'Causal'],
          answer: 2,
          explanation: '"Pero" expresa contraste u oposición entre dos hechos: es coordinante adversativa.'
        },
        {
          id: 'con-1-4',
          type: 'choice',
          prompt: 'Completa correctamente: "Fuimos al museo mis padres ___ hijos".',
          options: ['y', 'e', 'o', 'u'],
          answer: 1,
          explanation: 'Cuando la palabra siguiente empieza por "i-" o "hi-" (como "hijos"), la conjunción "y" cambia a "e".'
        },
        {
          id: 'con-1-5',
          type: 'sentence_click',
          prompt: 'Pulsa sobre la conjunción causal:',
          sentence: 'Me puse el abrigo [porque] hacía bastante frío.',
          explanation: '"Porque" es una conjunción subordinante causal que introduce el motivo.'
        }
      ],
      2: [
        {
          id: 'con-2-1',
          type: 'choice',
          prompt: 'Completa la frase: "No sé si eran siete ___ ocho personas".',
          options: ['o', 'u', 'y', 'e'],
          answer: 1,
          explanation: 'Ante palabras que comienzan por "o-" o "ho-" (como "ocho"), la disyuntiva "o" cambia a "u".'
        },
        {
          id: 'con-2-2',
          type: 'classify',
          prompt: 'Clasifica la conjunción destacada:',
          sentence: 'No me gusta el brócoli **ni** las espinacas.',
          options: ['Adversativa', 'Copulativa', 'Disyuntiva', 'Condicional'],
          answer: 1,
          explanation: '"Ni" es una conjunción copulativa negativa (suma elementos negados).'
        },
        {
          id: 'con-2-3',
          type: 'sentence_click',
          prompt: 'Pulsa sobre la conjunción condicional:',
          sentence: '[Si] terminas los deberes antes, iremos al cine.',
          explanation: '"Si" (sin tilde) es una conjunción subordinante condicional.'
        },
        {
          id: 'con-2-4',
          type: 'classify',
          prompt: '¿Qué conjunción aparece destacada en la oración?',
          sentence: 'No quiero helado, **sino** fruta fresca.',
          options: ['Copulativa', 'Adversativa', 'Temporal', 'Causal'],
          answer: 1,
          explanation: '"Sino" (junto) contrapone una afirmación a una negación previa: es conjunción adversativa.'
        },
        {
          id: 'con-2-5',
          type: 'choice',
          prompt: '¿En qué caso está bien usada la palabra "porque"?',
          options: [
            '¿Porque no viniste ayer?',
            'No sé el porque de tu enfado.',
            'Llegué tarde porque había atasco.',
            'Dime porque lloras.'
          ],
          answer: 2,
          explanation: '"Porque" (junto y sin tilde) es la conjunción causal. En preguntas se escribe "por qué" y como sustantivo "el porqué".'
        }
      ],
      3: [
        {
          id: 'con-3-1',
          type: 'choice',
          prompt: '¿En qué oración "que" funciona como conjunción y NO como pronombre relativo?',
          options: [
            'El libro que me prestaste es genial.',
            'La chica que canta es mi prima.',
            'Espero que apruebes el examen.',
            'El perro que ladra es blanco.'
          ],
          answer: 2,
          explanation: 'En "Espero que apruebes", "que" no sustituye a ningún sustantivo anterior: es conjunción completiva.'
        },
        {
          id: 'con-3-2',
          type: 'classify',
          prompt: 'Analiza el valor de "aunque" en esta frase:',
          sentence: 'Saldremos a pasear **aunque** llueva un poco.',
          options: ['Copulativa', 'Concesiva', 'Disyuntiva', 'Causal'],
          answer: 1,
          explanation: 'Cuando "aunque" introduce un obstáculo que no impide la acción (con subjuntivo), es conjunción concesiva.'
        },
        {
          id: 'con-3-3',
          type: 'sentence_click',
          prompt: 'Pulsa sobre la conjunción adversativa culta equivalente a "pero":',
          sentence: 'Intentó convencerlos, [mas] nadie le hizo caso.',
          explanation: '"Mas" (sin tilde) es una conjunción adversativa equivalente a "pero". ("Más" con tilde es adverbio de cantidad).'
        },
        {
          id: 'con-3-4',
          type: 'choice',
          prompt: 'Elige la opción correcta respecto a "si no" frente a "sino":',
          options: [
            'Sino llueve, iremos a la playa.',
            'No es azul, si no verde.',
            'Si no estudias, suspenderás.',
            'No quiero té, si no café.'
          ],
          answer: 2,
          explanation: '"Si no" (separado) introduce una condición negativa. "Sino" (junto) es conjunción adversativa.'
        },
        {
          id: 'con-3-5',
          type: 'choice',
          prompt: '¿Qué par de palabras contiene SOLO conjunciones?',
          options: ['desde / hacia', 'pero / porque', 'muy / tampoco', 'sobre / aunque'],
          answer: 1,
          explanation: '"Pero" y "porque" son conjunciones. "Desde", "hacia" y "sobre" son preposiciones; "muy" y "tampoco" son adverbios.'
        }
      ]
    }
  },
  {
    id: 'preposiciones',
    name: 'Preposiciones',
    accentHex: '#0284C7',
    variable: false,
    shortDesc: 'Relacionan palabras indicando lugar, tiempo, causa, destino, etc.',
    definition:
      'Las preposiciones son palabras invariables que sirven para enlazar o relacionar unas palabras con otras, introduciendo un complemento (término). Forman un inventario cerrado.',
    morphologyTraits: ['Palabra invariable', 'Lista cerrada de 23 palabras', 'Introduce un término'],
    types: [
      {
        name: 'Lista oficial de la RAE (23)',
        desc: 'A, ante, bajo, cabe, con, contra, de, desde, durante, en, entre, hacia, hasta, mediante, para, por, según, sin, so, sobre, tras, versus, vía.',
        example: 'Viajaremos **desde** Madrid **hasta** Sevilla **en** tren.'
      },
      {
        name: 'Preposiciones arcaicas o formales',
        desc: '"Cabe" (junto a) y "so" (bajo) apenas se usan salvo en frases hechas ("so pena de"). "Versus" y "vía" son incorporaciones actuales.',
        example: 'El vuelo llegó **vía** París.'
      },
      {
        name: 'Principales significados',
        desc: 'Aportan matices de lugar (en, sobre), tiempo (durante, tras), compañía (con), carencia (sin), medio (mediante) o finalidad (para).',
        example: 'Café **sin** azúcar **para** el desayuno.'
      },
      {
        name: 'Locuciones preposicionales',
        desc: 'Grupos de dos o más palabras que funcionan juntos como una sola preposición (encima de, gracias a, respecto a, junto a).',
        example: 'El gato duerme **debajo de** la silla.'
      }
    ],
    tips: [
      'Aprende la lista por bloques: "a, ante, bajo, cabe, con, contra, de, desde, durante, en, entre, hacia, hasta, mediante, para, por, según, sin, so, sobre, tras, versus, vía".',
      'Diferencia "para" (destino o finalidad: "Un regalo para ti") de "por" (causa o medio: "Gracias por venir").'
    ],
    levels: {
      1: [
        {
          id: 'pre-1-1',
          type: 'sentence_click',
          prompt: 'Pulsa sobre la preposición de la oración:',
          sentence: 'El cuaderno está [sobre] el escritorio.',
          explanation: '"Sobre" es una preposición que indica lugar ("encima de").'
        },
        {
          id: 'pre-1-2',
          type: 'choice',
          prompt: '¿Cuál de estas palabras es una preposición?',
          options: ['pero', 'desde', 'ayer', 'mucho'],
          answer: 1,
          explanation: '"Desde" es una preposición. "Pero" es conjunción, "ayer" y "mucho" son adverbios.'
        },
        {
          id: 'pre-1-3',
          type: 'classify',
          prompt: '¿Qué indica la preposición destacada?',
          sentence: 'Hice un dibujo **para** mi abuela.',
          options: ['Carencia', 'Compañía', 'Destinatario / finalidad', 'Oposición'],
          answer: 2,
          explanation: '"Para" introduce en esta oración a la persona destinataria del dibujo.'
        },
        {
          id: 'pre-1-4',
          type: 'sentence_click',
          prompt: 'Pulsa sobre la preposición que expresa carencia o falta:',
          sentence: 'Me gusta tomar el té [sin] azúcar.',
          explanation: '"Sin" es una preposición que indica ausencia o falta de algo.'
        },
        {
          id: 'pre-1-5',
          type: 'choice',
          prompt: '¿Qué serie está formada únicamente por preposiciones?',
          options: [
            'con, sin, bajo, por',
            'a, y, de, en',
            'hacia, aunque, hasta, entre',
            'según, tras, bien, para'
          ],
          answer: 0,
          explanation: '"Con, sin, bajo, por" son todas preposiciones. "Y" y "aunque" son conjunciones; "bien" es adverbio.'
        }
      ],
      2: [
        {
          id: 'pre-2-1',
          type: 'choice',
          prompt: '¿Qué preposición significa "detrás de"?',
          options: ['ante', 'tras', 'contra', 'entre'],
          answer: 1,
          explanation: '"Tras" indica posterioridad en el espacio ("detrás de") o en el tiempo ("después de").'
        },
        {
          id: 'pre-2-2',
          type: 'sentence_click',
          prompt: 'Pulsa sobre la preposición temporal de la frase:',
          sentence: 'Estuvo lloviendo [durante] toda la excursión.',
          explanation: '"Durante" es una preposición de la lista oficial que expresa duración temporal.'
        },
        {
          id: 'pre-2-3',
          type: 'classify',
          prompt: '¿Cómo es morfológicamente la palabra "mediante"?',
          sentence: 'Lo solucionamos **mediante** el diálogo.',
          options: ['Adverbio de modo', 'Conjunción causal', 'Preposición', 'Adjetivo calificativo'],
          answer: 2,
          explanation: '"Mediante" es una preposición que indica el medio o instrumento ("por medio de").'
        },
        {
          id: 'pre-2-4',
          type: 'choice',
          prompt: '¿Qué preposiciones de la lista oficial están prácticamente en desuso hoy?',
          options: ['ante y tras', 'cabe y so', 'entre y hacia', 'según y mediante'],
          answer: 1,
          explanation: '"Cabe" (junto a) y "so" (bajo) son preposiciones arcaicas apenas usadas actualmente.'
        },
        {
          id: 'pre-2-5',
          type: 'sentence_click',
          prompt: 'Pulsa sobre la preposición que indica dirección aproximada:',
          sentence: 'Caminamos [hacia] el puerto al atardecer.',
          explanation: '"Hacia" indica dirección del movimiento sin señalar necesariamente el punto final.'
        }
      ],
      3: [
        {
          id: 'pre-3-1',
          type: 'choice',
          prompt: '¿En qué oración "bajo" funciona como PREPOSICIÓN (y no como adjetivo o verbo)?',
          options: [
            'Ese techo es muy bajo.',
            'Yo siempre bajo por las escaleras.',
            'Encontré las llaves bajo la alfombra.',
            'Habla en voz baja.'
          ],
          answer: 2,
          explanation: 'En "bajo la alfombra", equivale a "debajo de" y es invariable: es preposición. ("Techo bajo" es adjetivo; "yo bajo" es verbo).'
        },
        {
          id: 'pre-3-2',
          type: 'classify',
          prompt: '¿Qué es el grupo de palabras destacado?',
          sentence: 'Aprobamos el proyecto **gracias a** tu ayuda.',
          options: ['Conjunción subordinante', 'Locución preposicional', 'Locución adverbial', 'Preposición simple'],
          answer: 1,
          explanation: '"Gracias a" es una locución preposicional porque varias palabras funcionan como una sola preposición.'
        },
        {
          id: 'pre-3-3',
          type: 'sentence_click',
          prompt: 'Pulsa sobre la preposición que significa "delante de":',
          sentence: 'El testigo declaró [ante] el tribunal.',
          explanation: '"Ante" es una preposición que significa "delante de" o "en presencia de".'
        },
        {
          id: 'pre-3-4',
          type: 'choice',
          prompt: 'Identifica la oración con un uso INCORRECTO de la preposición (dequeísmo):',
          options: [
            'Se acordó de que hoy era fiesta.',
            'Pienso de que tienes razón.',
            'Confío en que llegarás a tiempo.',
            'Me alegro de que estés aquí.'
          ],
          answer: 1,
          explanation: '"Pienso de que..." es un error llamado dequeísmo. Lo correcto es "Pienso que tienes razón".'
        },
        {
          id: 'pre-3-5',
          type: 'choice',
          prompt: '¿Cuál de estas palabras NO forma parte de las 23 preposiciones de la RAE?',
          options: ['vía', 'versus', 'mientras', 'durante'],
          answer: 2,
          explanation: '"Mientras" es conjunción temporal o adverbio, no preposición. "Vía", "versus" y "durante" sí están en la lista de la RAE.'
        }
      ]
    }
  }
];

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first_win',
    iconName: 'sprout',
    title: 'Primeros Pasos',
    desc: 'Supera tu primer nivel con al menos 60%'
  },
  {
    id: 'streak_5',
    iconName: 'flame',
    title: 'En Racha',
    desc: 'Encadena 5 aciertos seguidos'
  },
  {
    id: 'perfect_lvl',
    iconName: 'award',
    title: 'Sin Fallos',
    desc: 'Completa un nivel con 100% de aciertos'
  },
  {
    id: 'var_master',
    iconName: 'layers',
    title: 'Dominio Variable',
    desc: 'Supera un nivel en Sustantivos, Adjetivos, Determinantes y Verbos'
  },
  {
    id: 'invar_master',
    iconName: 'anchor',
    title: 'Dominio Invariable',
    desc: 'Supera un nivel en Adverbios, Conjunciones y Preposiciones'
  },
  {
    id: 'mixed_champ',
    iconName: 'zap',
    title: 'Reto Superado',
    desc: 'Completa un Reto Mixto Global'
  }
];
