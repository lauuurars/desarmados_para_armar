import womanPhoto from '../assets/images/herencia/2.jpg';
import landscapePhoto from '../assets/images/herencia/foto1.jpg';
import youthCameraPhoto from '../assets/images/herencia/3.jpg';
import childrenDancePhoto from '../assets/images/herencia/4.jpg';

import oliveBlobSvg from '../assets/svg/herencia/olive-blob.svg';
import yellowSquareSvg from '../assets/svg/herencia/yellow-square.svg';
import redDropSvg from '../assets/svg/herencia/red-drop.svg';
import darkPlantSvg from '../assets/svg/herencia/dark-plant.svg';
import yellowLeafSvg from '../assets/svg/herencia/yellow-leaf.svg';
import oliveFlowerSvg from '../assets/svg/herencia/olive-flower.svg';

export type Photo = {
  id: string;
  src: string;
  alt: string;
  credit: string;
  license: string;
  isReference: boolean;
  /** Encuadre interior fiel al recorte de Figma */
  objectPosition?: string;
  /** Dimensiones intrínsecas de referencia para evitar saltos de layout */
  width: number;
  height: number;
};

export interface Section4Paragraph {
  id: string;
  text: string;
  italicWord?: string;
  source: string | null;
}

export const SECTION_4_DATA = {
  id: 'herencia',
  marker: '[02]',
  /** Respeta el espacio doble exacto del Figma («La Herencia que nos  Une») */
  title: 'La Herencia que nos Une',
  titleAria: 'La Herencia que nos Une',
  paragraphs: [
    {
      id: 'herencia-p1',
      text: 'El futuro de una comunidad también vive en los saberes que pasan de una generación a otra. En el Alto Baudó, los jaibanás cumplen un papel importante en la transmisión de la historia, las tradiciones y la espiritualidad.',
      italicWord: 'jaibanás',
      source: 'Restrepo Moreno et al. (2025), p. 89',
    },
    {
      id: 'herencia-p2',
      text: 'Cuando la violencia obliga a las comunidades a abandonar su territorio, no solo se interrumpe su relación con la tierra. También se ponen en riesgo las formas de compartir, aprender y mantener viva su cultura.',
      source: null,
    },
  ] satisfies Section4Paragraph[],
  photos: {
    woman: {
      id: 'woman-singing',
      src: womanPhoto,
      alt: 'Mujer cantando frente a un micrófono en tarima con vestuario tradicional del Pacífico colombiano',
      credit: '[PENDIENTE]',
      license: '[PENDIENTE]',
      isReference: false,
      objectPosition: '44% 85%',
      width: 115,
      height: 166,
    },
    landscape: {
      id: 'territory-houses',
      src: landscapePhoto,
      alt: 'Casas sobre palafitos rodeadas de vegetación y río en Alto Baudó, Chocó',
      credit: '[PENDIENTE]',
      license: '[PENDIENTE]',
      isReference: false,
      objectPosition: '50% 50%',
      width: 142,
      height: 95,
    },
    youthCamera: {
      id: 'youth-camera',
      src: youthCameraPhoto,
      alt: 'Jóvenes indígenas grabando con una cámara de video en comunidad',
      credit: '[PENDIENTE]',
      license: '[PENDIENTE]',
      isReference: false,
      objectPosition: '62% 50%',
      width: 414,
      height: 246,
    },
    childrenDance: {
      id: 'children-dance',
      src: childrenDancePhoto,
      alt: 'Niñas y niños indígenas bailando en ronda sobre una tarima de madera tradicional',
      credit: '[PENDIENTE]',
      license: '[PENDIENTE]',
      isReference: false,
      objectPosition: '85% 50%',
      width: 247,
      height: 181,
    },
  } satisfies Record<string, Photo>,
  shapes: {
    oliveBlob: { src: oliveBlobSvg, width: 97, height: 89 },
    yellowSquare: { src: yellowSquareSvg, width: 46, height: 52 },
    redDrop: { src: redDropSvg, width: 44, height: 38 },
    darkPlant: { src: darkPlantSvg, width: 71, height: 73, rotation: 19.49 },
    yellowLeaf: { src: yellowLeafSvg, width: 130, height: 136, rotation: 31.85 },
    oliveFlower: { src: oliveFlowerSvg, width: 74, height: 74 },
  },
} as const;
