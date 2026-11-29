import stampEducacionBorder from '../assets/svg/stamp-educacion.svg';
import stampComunidadBorder from '../assets/svg/stamp-comunidad.svg';
import stampTerritorioBorder from '../assets/svg/stamp-territorio.svg';

import photoEducacion from '../assets/images/stamps/scroll1.png';
import photoComunidad from '../assets/images/stamps/scroll2.jpg';
import photoTerritorio from '../assets/images/stamps/scroll3.jpg';

export interface StampItem {
  id: 'educacion' | 'comunidad' | 'territorio';
  label: string;
  color: string;
  border: string;
  photo: string;
  alt: string;
  credit: string;
  license: string;
  isReference: boolean;
  /** Posición porcentual del chip fijo (en táctil / reduced-motion), fiel al Figma */
  staticChipPos: {
    left: string;
    top: string;
  };
  /** Escala relativa al frente (1062 px = 1) según Figma */
  figmaScale: number;
}

/**
 * Orden del mazo: índice 0 al frente (Educación), 1 al medio (Comunidad y cultura), 2 al fondo (Territorio).
 */
export const STAMPS: StampItem[] = [
  {
    id: 'educacion',
    label: 'Educación',
    color: '#da6b34',
    border: stampEducacionBorder,
    photo: photoEducacion,
    alt: 'Estudiantes jóvenes con uniforme escolar en un salón de clases en Alto Baudó, Chocó',
    credit: '[PENDIENTE]',
    license: '[PENDIENTE]',
    isReference: false,
    staticChipPos: { left: '72.88%', top: '65.52%' },
    figmaScale: 1,
  },
  {
    id: 'comunidad',
    label: 'Comunidad y cultura',
    color: '#a0b83d',
    border: stampComunidadBorder,
    photo: photoComunidad,
    alt: 'Integrantes de una comunidad indígena reunidos sosteniendo bastones de mando',
    credit: '[PENDIENTE]',
    license: '[PENDIENTE]',
    isReference: false,
    staticChipPos: { left: '17.85%', top: '64.3%' },
    figmaScale: 1019.79 / 1062,
  },
  {
    id: 'territorio',
    label: 'Territorio',
    color: '#eec751',
    border: stampTerritorioBorder,
    photo: photoTerritorio,
    alt: 'Montañas cubiertas de neblina y selva tropical húmeda en el Chocó',
    credit: '[PENDIENTE]',
    license: '[PENDIENTE]',
    isReference: false,
    staticChipPos: { left: '13.38%', top: '31.79%' },
    figmaScale: 949.53 / 1062,
  },
];
