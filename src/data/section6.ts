import cardYellowFront from '../assets/svg/garantias/card-yellow-front.svg';
import cardOrangeFront from '../assets/svg/garantias/card-orange-front.svg';
import cardOliveFront from '../assets/svg/garantias/card-olive-front.svg';

export interface GuaranteeCardItem {
  id: 'derechos' | 'proteccion' | 'condiciones';
  color: string;
  textColor: string;
  front: string;
  title: string;
  body: string;
  /** Inclinación en grados fiel a Figma (escritorio) */
  tilt: number;
  /** Inclinación reducida en móvil (<= 900 px) */
  mobileTilt: number;
  /** Z-index base en reposo (la naranja va por encima de las otras dos) */
  baseZ: number;
}

export const SECTION_6_DATA = {
  id: 'garantias',
  marker: '[04]',
  titlePrefix: 'Que cuidar No cueste el ',
  titleHighlight: 'Futuro',
  titleFull: 'Que cuidar No cueste el Futuro',
  paragraph1: {
    text: 'Cuando el miedo amenaza la vida cotidiana, las comunidades encuentran formas de acompañarse, proteger sus vínculos y mantener viva su identidad. Pero no deberían tener que enfrentar solas una responsabilidad que también exige garantías del Estado.',
    italicWord: 'responsabilidad',
  },
  subhead: 'El Estado debe garantizar:',
  paragraph2: {
    text: 'Proteger a la niñez y garantizar que pueda construir su futuro es una responsabilidad de todos.',
    italicWord: 'todos',
  },
  cards: [
    {
      id: 'derechos',
      color: '#eec751',
      textColor: '#4a3b00',
      front: cardYellowFront,
      title: 'Derechos y oportunidades',
      body: 'Garantizar el acceso a educación, salud física y mental, cultura y espacios seguros para el desarrollo de las juventudes.',
      tilt: 5.84,
      mobileTilt: 2.5,
      baseZ: 10,
    },
    {
      id: 'proteccion',
      color: '#da6b34',
      textColor: '#f1edde',
      front: cardOrangeFront,
      title: 'Protección frente al reclutamiento',
      body: 'Prevenir la vinculación de niñas, niños y adolescentes a grupos armados y activar respuestas oportunas ante los riesgos.',
      tilt: -11.3,
      mobileTilt: -3,
      baseZ: 20,
    },
    {
      id: 'condiciones',
      color: '#a0b83d',
      textColor: '#f1edde',
      front: cardOliveFront,
      title: 'Condiciones para permanecer',
      body: 'Proteger a las comunidades y garantizar condiciones de seguridad y movilidad para que puedan vivir en su territorio sin amenazas.',
      tilt: 11.33,
      mobileTilt: 3,
      baseZ: 10,
    },
  ] satisfies GuaranteeCardItem[],
} as const;
