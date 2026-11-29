import img1 from '../assets/images/section3/1.jpg';
import img2 from '../assets/images/section3/2.jpg';
import img3 from '../assets/images/section3/3.jpg';
import img4 from '../assets/images/section3/4.jpg';
import img5 from '../assets/images/section3/5.jpg';
import zoomImg from '../assets/images/section3/zoom.png';
import img7 from '../assets/images/section3/7.jpg';
import img8 from '../assets/images/section3/8.jpg';
import guapiSchool from '../assets/images/section3/guapi-school.jpg';
import corridorBg from '../assets/images/section3/corridor-bg.jpg';

import blobOlive from '../assets/svg/blob-olive.svg';
import blobOrange from '../assets/svg/blob-orange.svg';
import blobYellow from '../assets/svg/blob-yellow.svg';
import blobOrangeCard from '../assets/svg/blob-orange-card.svg';

export interface OrbitPhotoItem {
  id: string;
  src: string;
  alt: string;
  /** Posición final en el anillo (% respecto al contenedor de 100vw × 100svh) */
  xPct: number;
  yPct: number;
  /** Ancho fluido en vw (proporción aireada fiel a la composición circular) */
  widthVw: number;
  aspectRatio: string;
  /** Marca cuál foto se separa y se amplía a pantalla completa */
  isZoomTarget?: boolean;
}

export interface OrbitBlobItem {
  id: string;
  src: string;
  xPct: number;
  yPct: number;
  widthVw: number;
}

/**
 * Composición circular aireada de las 8 fotografías y 3 formas orgánicas
 * alrededor de "[01] ¿Qué permite imaginar el futuro?".
 */
export const ORBIT_PHOTOS: OrbitPhotoItem[] = [
  {
    id: 'orbit-1',
    src: img1,
    alt: 'Niñas y niños reunidos en círculo frente a una maloca comunitaria en el Chocó',
    xPct: 44,
    yPct: 16,
    widthVw: 12.2,
    aspectRatio: '233 / 155',
  },
  {
    id: 'orbit-2',
    src: img2,
    alt: 'Vista aérea de una comunidad ribereña rodeada de selva en el Chocó',
    xPct: 62,
    yPct: 20,
    widthVw: 10.6,
    aspectRatio: '192 / 108',
  },
  {
    id: 'orbit-3',
    src: img3,
    alt: 'Mujeres y niñas indígenas sentadas juntas en comunidad',
    xPct: 87,
    yPct: 31,
    widthVw: 9.8,
    aspectRatio: '177 / 133',
  },
  {
    id: 'orbit-4',
    src: img4,
    alt: 'Joven indígena de espaldas con los brazos abiertos frente a la selva',
    xPct: 82,
    yPct: 75,
    widthVw: 9.6,
    aspectRatio: '167 / 111',
  },
  {
    id: 'orbit-5',
    src: img5,
    alt: 'Integrantes de la comunidad reunidos bajo una estructura comunitaria',
    xPct: 71,
    yPct: 81,
    widthVw: 6.2,
    aspectRatio: '108 / 143',
  },
  {
    id: 'orbit-6',
    src: zoomImg,
    alt: 'Patio y aulas de una escuela rural pintada de terracota y amarillo rodeada de vegetación',
    xPct: 43,
    yPct: 87,
    widthVw: 10.2,
    aspectRatio: '172 / 148',
    isZoomTarget: true,
  },
  {
    id: 'orbit-7',
    src: img7,
    alt: 'Grupo de estudiantes jóvenes sonriendo con uniforme escolar en su salón',
    xPct: 30,
    yPct: 81,
    widthVw: 7.2,
    aspectRatio: '129 / 195',
  },
  {
    id: 'orbit-8',
    src: img8,
    alt: 'Canoas de madera cargadas con plátanos a la orilla del río',
    xPct: 11,
    yPct: 60,
    widthVw: 10.6,
    aspectRatio: '184 / 123',
  },
];

export const ORBIT_BLOBS: OrbitBlobItem[] = [
  {
    id: 'blob-olive',
    src: blobOlive,
    xPct: 28,
    yPct: 27,
    widthVw: 5.2,
  },
  {
    id: 'blob-orange',
    src: blobOrange,
    xPct: 90,
    yPct: 58,
    widthVw: 6.6,
  },
  {
    id: 'blob-yellow',
    src: blobYellow,
    xPct: 46,
    yPct: 67,
    widthVw: 4.5,
  },
];

export const FUTURE_MEDIA = {
  zoomPhoto: {
    src: zoomImg,
    alt: 'Patio y aulas de una escuela rural pintada de terracota y amarillo rodeada de vegetación',
  },
  guapiSchool: {
    src: guapiSchool,
    alt: 'Escuela de madera azul construida sobre palafitos en zona rural del Pacífico',
  },
  corridorBg: {
    src: corridorBg,
    alt: 'Pasillo escolar de madera con ventanas hacia los árboles',
  },
  orangeCardBlob: blobOrangeCard,
} as const;
