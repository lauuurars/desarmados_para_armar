import photoCommunity from '../assets/images/divisor1/1.jpg';
import photoTraditional from '../assets/images/divisor1/2.jpg';
import photoRiverBoat from '../assets/images/divisor1/3.jpg';

import redDropSvg from '../assets/svg/divisor1/red-drop.svg';
import yellowLeafSvg from '../assets/svg/divisor1/yellow-leaf.svg';
import orangeBlobSvg from '../assets/svg/divisor1/orange-blob.svg';

export interface DividerPhoto {
  id: string;
  src: string;
  alt: string;
  credit: string;
  license: string;
  isReference: boolean;
  leftPct: number;
  topPct: number;
  widthPct: number;
  aspectRatio: string;
  width: number;
  height: number;
  objectPosition: string;
}

export const SECTION_7_DATA = {
  id: 'divisor-1',
  ariaDescription:
    'Secuencia fotográfica de vida comunitaria, saberes tradicionales y recorridos fluviales en el Pacífico colombiano.',
  photos: [
    {
      id: 'community-meeting',
      src: photoCommunity,
      alt: 'Reunión comunitaria bajo un techo abierto rodeado de vegetación en el Chocó',
      credit: '[PENDIENTE]',
      license: '[PENDIENTE]',
      isReference: false,
      leftPct: 17.13,
      topPct: 19.91,
      widthPct: 14.68,
      aspectRatio: '222 / 256',
      width: 222,
      height: 256,
      objectPosition: '78% 0%',
    },
    {
      id: 'traditional-dress',
      src: photoTraditional,
      alt: 'Mujer indígena con vestido tradicional frente a una joven que la fotografía en una casa de madera',
      credit: '[PENDIENTE]',
      license: '[PENDIENTE]',
      isReference: false,
      leftPct: 37.5,
      topPct: 32.89,
      widthPct: 26.39,
      aspectRatio: '399 / 270',
      width: 399,
      height: 270,
      objectPosition: '46% 50%',
    },
    {
      id: 'river-boat',
      src: photoRiverBoat,
      alt: 'Lancha con integrantes de la comunidad navegando sobre un río rodeado de selva',
      credit: '[PENDIENTE]',
      license: '[PENDIENTE]',
      isReference: false,
      leftPct: 69.25,
      topPct: 50.05,
      widthPct: 16.14,
      aspectRatio: '244 / 234',
      width: 244,
      height: 234,
      objectPosition: '63% 50%',
    },
  ] satisfies DividerPhoto[],
  shapes: {
    redDrop: {
      src: redDropSvg,
      leftPct: 9.79,
      topPct: 16.68,
      widthPct: 4.56,
      heightPct: 6.46,
      width: 69,
      height: 60,
      rotation: 0,
    },
    yellowLeaf: {
      src: yellowLeafSvg,
      leftPct: 58.44,
      topPct: 24.11,
      widthPct: 10.83,
      heightPct: 17.54,
      width: 142,
      height: 123,
      rotation: 22.35,
    },
    orangeBlob: {
      src: orangeBlobSvg,
      leftPct: 85.38,
      topPct: 73.95,
      widthPct: 8.14,
      heightPct: 13.48,
      width: 107,
      height: 119,
      rotation: 83.59,
    },
  },
} as const;
