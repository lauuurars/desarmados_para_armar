import womanClothesline from '../assets/images/territorio/1.jpg';
import shelfBooks from '../assets/images/territorio/2.jpg';
import elderWoman from '../assets/images/territorio/3.jpg';
import riverHouses from '../assets/images/territorio/foto4.jpg';

import orangeDropSvg from '../assets/svg/territorio/orange-drop.svg';
import yellowLeafSvg from '../assets/svg/territorio/yellow-leaf.svg';
import oliveCurveSvg from '../assets/svg/territorio/olive-curve.svg';

export interface TerritoryPhoto {
  id: string;
  src: string;
  alt: string;
  credit: string;
  license: string;
  isReference: boolean;
  leftPct: number;
  widthPct: number;
  aspectRatio: string;
  width: number;
  height: number;
  objectPosition?: string;
  /** Factor de velocidad individual en el carrusel (0.92–1.08) */
  speedFactor: number;
}

export interface TerritoryParagraph {
  id: string;
  text: string;
  italicWord?: string;
  widthPct: number;
  source?: string;
}

export const SECTION_5_DATA = {
  id: 'territorio',
  marker: '[03]',
  title: 'Un territorio al que queremos volver',
  paragraphs: [
    {
      id: 'territorio-p1',
      text: 'Los saberes y las tradiciones de una comunidad también están ligados a los lugares donde se practican y se comparten.',
      italicWord: 'comunidad',
      widthPct: 30.6,
    },
    {
      id: 'territorio-p2',
      text: 'En Puesto Indio, muchas familias han tenido que desplazarse y dejar atrás sus hogares. Rogelina Arce, partera de la comunidad, cuenta que el miedo a las minas incluso les impide recorrer libremente el monte y que sus herramientas de trabajo quedaron en el lugar que tuvieron que abandonar.',
      italicWord: 'abandonar',
      widthPct: 40.3,
      source: '[PENDIENTE]',
    },
  ] satisfies TerritoryParagraph[],
  photos: [
    {
      id: 'woman-clothesline',
      src: womanClothesline,
      alt: 'Mujer de pie sobre una pasarela de madera bajo un tendedero de ropa con palmeras y cielo azul detrás',
      credit: '[PENDIENTE]',
      license: '[PENDIENTE]',
      isReference: false,
      leftPct: 18.39,
      widthPct: 12.57,
      aspectRatio: '190 / 285',
      width: 190,
      height: 285,
      objectPosition: '50% 50%',
      speedFactor: 1.06,
    },
    {
      id: 'books-shelf',
      src: shelfBooks,
      alt: 'Estante de madera con cuadernos apilados, un espejo reflejando a un niño y una mochila colgada',
      credit: '[PENDIENTE]',
      license: '[PENDIENTE]',
      isReference: false,
      leftPct: 15.15,
      widthPct: 19.05,
      aspectRatio: '288 / 192',
      width: 288,
      height: 192,
      objectPosition: '50% 50%',
      speedFactor: 0.96,
    },
    {
      id: 'elder-woman',
      src: elderWoman,
      alt: 'Retrato de mujer mayor de la comunidad sentada con blusa morada mirando hacia la cámara',
      credit: '[PENDIENTE]',
      license: '[PENDIENTE]',
      isReference: false,
      leftPct: 16.8,
      widthPct: 15.81,
      aspectRatio: '239 / 204',
      width: 239,
      height: 204,
      objectPosition: '46% 50%',
      speedFactor: 1.04,
    },
    {
      id: 'river-houses',
      src: riverHouses,
      alt: 'Casas de madera coloridas sobre palafitos frente al río y la selva en el Chocó',
      credit: '[PENDIENTE]',
      license: '[PENDIENTE]',
      isReference: false,
      leftPct: 17.79,
      widthPct: 13.82,
      aspectRatio: '209 / 270',
      width: 209,
      height: 270,
      objectPosition: '46% 50%',
      speedFactor: 0.94,
    },
  ] satisfies TerritoryPhoto[],
  shapes: {
    orangeDrop: {
      src: orangeDropSvg,
      width: 96,
      height: 83,
      widthPct: 6.3,
    },
    yellowLeaf: {
      src: yellowLeafSvg,
      width: 110,
      height: 108,
      leftPct: 9.19,
      widthPct: 7.23,
      /** +21 px a 1512 px = 1.39vw bajo el top de la primera imagen */
      offsetTopVw: (21 / 1512) * 100,
    },
    oliveCurve: {
      src: oliveCurveSvg,
      width: 137,
      height: 129,
      leftPct: 30.95,
      widthPct: 10.99,
      rotation: 65.95,
      /** +86 px a 1512 px = 5.69vw bajo el top de la segunda imagen */
      offsetTopVw: (86 / 1512) * 100,
    },
  },
} as const;
