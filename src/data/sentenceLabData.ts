import type { LabSentence } from '../types/morphology';

export const LAB_SENTENCES: LabSentence[] = [
  {
    id: 'lab-1',
    title: 'El paseo por el parque',
    difficulty: 'Básico',
    tokens: [
      {
        word: 'Nuestro',
        categoryId: 'determinantes',
        categoryLabel: 'Determinante',
        variable: true,
        subtype: 'Posesivo',
        analysis: 'Determinante posesivo, masculino singular. Acompaña y concreta al sustantivo "perro".'
      },
      {
        word: 'perro',
        categoryId: 'sustantivos',
        categoryLabel: 'Sustantivo',
        variable: true,
        subtype: 'Común, concreto, individual',
        analysis: 'Sustantivo común, concreto, individual y contable; masculino singular.'
      },
      {
        word: 'alegre',
        categoryId: 'adjetivos',
        categoryLabel: 'Adjetivo',
        variable: true,
        subtype: 'Una terminación, grado positivo',
        analysis: 'Adjetivo calificativo de una sola terminación; concuerda en masculino singular con "perro".'
      },
      {
        word: 'corre',
        categoryId: 'verbos',
        categoryLabel: 'Verbo',
        variable: true,
        subtype: '2ª conjugación (correr)',
        analysis: 'Verbo en 3ª persona del singular del presente de indicativo (modo indicativo).'
      },
      {
        word: 'rápidamente',
        categoryId: 'adverbios',
        categoryLabel: 'Adverbio',
        variable: false,
        subtype: 'Adverbio de modo',
        analysis: 'Palabra invariable formada por "rápida + mente". Indica cómo corre el perro.'
      },
      {
        word: 'por',
        categoryId: 'preposiciones',
        categoryLabel: 'Preposición',
        variable: false,
        subtype: 'Preposición simple',
        analysis: 'Palabra invariable que enlaza el verbo "corre" con el lugar "el parque".'
      },
      {
        word: 'el',
        categoryId: 'determinantes',
        categoryLabel: 'Determinante',
        variable: true,
        subtype: 'Artículo determinado',
        analysis: 'Artículo determinado, masculino singular; presenta al sustantivo "parque".'
      },
      {
        word: 'parque',
        punctuationAfter: '.',
        categoryId: 'sustantivos',
        categoryLabel: 'Sustantivo',
        variable: true,
        subtype: 'Común, concreto, individual',
        analysis: 'Sustantivo común, concreto y contable; masculino singular.'
      }
    ]
  },
  {
    id: 'lab-2',
    title: 'Preparativos para la excursión',
    difficulty: 'Intermedio',
    tokens: [
      {
        word: 'Ayer',
        categoryId: 'adverbios',
        categoryLabel: 'Adverbio',
        variable: false,
        subtype: 'Adverbio de tiempo',
        analysis: 'Palabra invariable que sitúa la acción en el pasado.'
      },
      {
        word: 'guardamos',
        categoryId: 'verbos',
        categoryLabel: 'Verbo',
        variable: true,
        subtype: '1ª conjugación (guardar)',
        analysis: '1ª persona del plural del pretérito perfecto simple de indicativo.'
      },
      {
        word: 'tres',
        categoryId: 'determinantes',
        categoryLabel: 'Determinante',
        variable: true,
        subtype: 'Numeral cardinal',
        analysis: 'Determinante numeral cardinal que indica cantidad exacta ante "bocadillos".'
      },
      {
        word: 'bocadillos',
        categoryId: 'sustantivos',
        categoryLabel: 'Sustantivo',
        variable: true,
        subtype: 'Común, concreto, contable',
        analysis: 'Sustantivo común, concreto, individual y contable; masculino plural.'
      },
      {
        word: 'y',
        categoryId: 'conjunciones',
        categoryLabel: 'Conjunción',
        variable: false,
        subtype: 'Coordinante copulativa',
        analysis: 'Palabra invariable que suma los dos sustantivos ("bocadillos" y "agua").'
      },
      {
        word: 'agua',
        categoryId: 'sustantivos',
        categoryLabel: 'Sustantivo',
        variable: true,
        subtype: 'Común, concreto, incontable',
        analysis: 'Sustantivo común, concreto e incontable; femenino singular.'
      },
      {
        word: 'fresca',
        categoryId: 'adjetivos',
        categoryLabel: 'Adjetivo',
        variable: true,
        subtype: 'Dos terminaciones, especificativo',
        analysis: 'Adjetivo calificativo (fresco/fresca), femenino singular; concuerda con "agua".'
      },
      {
        word: 'en',
        categoryId: 'preposiciones',
        categoryLabel: 'Preposición',
        variable: false,
        subtype: 'Preposición simple',
        analysis: 'Palabra invariable que introduce el complemento de lugar ("la mochila").'
      },
      {
        word: 'la',
        categoryId: 'determinantes',
        categoryLabel: 'Determinante',
        variable: true,
        subtype: 'Artículo determinado',
        analysis: 'Artículo determinado, femenino singular; acompaña a "mochila".'
      },
      {
        word: 'mochila',
        punctuationAfter: '.',
        categoryId: 'sustantivos',
        categoryLabel: 'Sustantivo',
        variable: true,
        subtype: 'Común, concreto, individual',
        analysis: 'Sustantivo común, concreto y contable; femenino singular.'
      }
    ]
  },
  {
    id: 'lab-3',
    title: 'Esfuerzo y resultado',
    difficulty: 'Avanzado',
    tokens: [
      {
        word: 'Aunque',
        categoryId: 'conjunciones',
        categoryLabel: 'Conjunción',
        variable: false,
        subtype: 'Subordinante concesiva',
        analysis: 'Palabra invariable que introduce una dificultad que no impide el resultado.'
      },
      {
        word: 'aquella',
        categoryId: 'determinantes',
        categoryLabel: 'Determinante',
        variable: true,
        subtype: 'Demostrativo (lejanía)',
        analysis: 'Determinante demostrativo de lejanía, femenino singular; acompaña a "prueba".'
      },
      {
        word: 'prueba',
        categoryId: 'sustantivos',
        categoryLabel: 'Sustantivo',
        variable: true,
        subtype: 'Común, concreto, individual',
        analysis: 'Sustantivo común, femenino singular.'
      },
      {
        word: 'parecía',
        categoryId: 'verbos',
        categoryLabel: 'Verbo',
        variable: true,
        subtype: '2ª conjugación (parecer)',
        analysis: '3ª persona del singular del pretérito imperfecto de indicativo.'
      },
      {
        word: 'muy',
        categoryId: 'adverbios',
        categoryLabel: 'Adverbio',
        variable: false,
        subtype: 'Adverbio de cantidad',
        analysis: 'Palabra invariable que intensifica al adjetivo "difícil".'
      },
      {
        word: 'difícil',
        punctuationAfter: ',',
        categoryId: 'adjetivos',
        categoryLabel: 'Adjetivo',
        variable: true,
        subtype: 'Una terminación',
        analysis: 'Adjetivo calificativo de una terminación en grado positivo.'
      },
      {
        word: 'el',
        categoryId: 'determinantes',
        categoryLabel: 'Determinante',
        variable: true,
        subtype: 'Artículo determinado',
        analysis: 'Artículo determinado, masculino singular.'
      },
      {
        word: 'alumnado',
        categoryId: 'sustantivos',
        categoryLabel: 'Sustantivo',
        variable: true,
        subtype: 'Común, colectivo',
        analysis: 'Sustantivo común colectivo (en singular designa al conjunto de estudiantes).'
      },
      {
        word: 'respondió',
        categoryId: 'verbos',
        categoryLabel: 'Verbo',
        variable: true,
        subtype: '2ª conjugación (responder)',
        analysis: '3ª persona del singular del pretérito perfecto simple de indicativo.'
      },
      {
        word: 'con',
        categoryId: 'preposiciones',
        categoryLabel: 'Preposición',
        variable: false,
        subtype: 'Preposición simple',
        analysis: 'Palabra invariable que introduce un complemento de modo ("con serenidad").'
      },
      {
        word: 'serenidad',
        punctuationAfter: '.',
        categoryId: 'sustantivos',
        categoryLabel: 'Sustantivo',
        variable: true,
        subtype: 'Común, abstracto',
        analysis: 'Sustantivo común y abstracto (nombra una cualidad o estado de ánimo).'
      }
    ]
  },
  {
    id: 'lab-4',
    title: 'Decisión bajo la lluvia',
    difficulty: 'Intermedio',
    tokens: [
      {
        word: 'No',
        categoryId: 'adverbios',
        categoryLabel: 'Adverbio',
        variable: false,
        subtype: 'Adverbio de negación',
        analysis: 'Palabra invariable que niega el verbo "saldremos".'
      },
      {
        word: 'saldremos',
        categoryId: 'verbos',
        categoryLabel: 'Verbo',
        variable: true,
        subtype: '3ª conjugación irregular (salir)',
        analysis: '1ª persona del plural del futuro simple de indicativo (raíz irregular saldr-).'
      },
      {
        word: 'sin',
        categoryId: 'preposiciones',
        categoryLabel: 'Preposición',
        variable: false,
        subtype: 'Preposición simple',
        analysis: 'Palabra invariable que expresa carencia o ausencia.'
      },
      {
        word: 'paraguas',
        categoryId: 'sustantivos',
        categoryLabel: 'Sustantivo',
        variable: true,
        subtype: 'Común, concreto, invariable en plural',
        analysis: 'Sustantivo común, concreto y contable; masculino (misma forma en singular y plural).'
      },
      {
        word: 'porque',
        categoryId: 'conjunciones',
        categoryLabel: 'Conjunción',
        variable: false,
        subtype: 'Subordinante causal',
        analysis: 'Palabra invariable que introduce la causa por la que no salen.'
      },
      {
        word: 'llueve',
        categoryId: 'verbos',
        categoryLabel: 'Verbo',
        variable: true,
        subtype: '2ª conjugación (llover)',
        analysis: 'Verbo impersonal en 3ª persona del singular del presente de indicativo.'
      },
      {
        word: 'bastante',
        categoryId: 'adverbios',
        categoryLabel: 'Adverbio',
        variable: false,
        subtype: 'Adverbio de cantidad',
        analysis: 'Funciona como adverbio (invariable) porque modifica al verbo "llueve".'
      },
      {
        word: 'desde',
        categoryId: 'preposiciones',
        categoryLabel: 'Preposición',
        variable: false,
        subtype: 'Preposición simple',
        analysis: 'Palabra invariable que señala el inicio en el tiempo.'
      },
      {
        word: 'esta',
        categoryId: 'determinantes',
        categoryLabel: 'Determinante',
        variable: true,
        subtype: 'Demostrativo (cercanía)',
        analysis: 'Determinante demostrativo de cercanía, femenino singular; acompaña a "mañana".'
      },
      {
        word: 'mañana',
        punctuationAfter: '.',
        categoryId: 'sustantivos',
        categoryLabel: 'Sustantivo',
        variable: true,
        subtype: 'Común, abstracto (tiempo)',
        analysis: 'Aquí es sustantivo (lleva el determinante "esta" delante), no adverbio.'
      }
    ]
  }
];
