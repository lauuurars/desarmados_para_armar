import foto1 from '../assets/images/cursor/foto1.png';
import foto2 from '../assets/images/cursor/foto2.jpg';
import foto3 from '../assets/images/cursor/foto3.png';
import foto4 from '../assets/images/cursor/foto4.png';

export interface HeroImageItem {
  src: string;
  alt: string;
  credit: string;
  license: string;
  isReference: boolean;
}

export const HERO_GALLERY_LABEL =
  'Fotografías del territorio, la comunidad y la vida cotidiana en Alto Baudó, Chocó.';

export const HERO_IMAGES: HeroImageItem[] = [
  {
    src: foto1,
    alt: 'Casas y vegetación verde en una comunidad de Alto Baudó, Chocó',
    credit: '[PENDIENTE]',
    license: '[PENDIENTE]',
    isReference: false,
  },
  {
    src: foto2,
    alt: 'Paisaje y territorio de Alto Baudó, Chocó',
    credit: '[PENDIENTE]',
    license: '[PENDIENTE]',
    isReference: false,
  },
  {
    src: foto3,
    alt: 'Escena cotidiana en Alto Baudó, Chocó',
    credit: '[PENDIENTE]',
    license: '[PENDIENTE]',
    isReference: false,
  },
  {
    src: foto4,
    alt: 'Mirada al entorno natural de Alto Baudó, Chocó',
    credit: '[PENDIENTE]',
    license: '[PENDIENTE]',
    isReference: false,
  },
];
