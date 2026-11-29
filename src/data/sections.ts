export interface SectionItem {
  id: string;
  label: string;
  marker?: string;
  ready: boolean;
}

export const SECTIONS: SectionItem[] = [
  {
    id: 'inicio',
    label: 'Inicio',
    ready: true,
  },
  {
    id: 'raices',
    label: 'Raíces para imaginar el futuro',
    ready: true,
  },
  {
    id: 'seccion-3',
    label: '¿Qué permite imaginar el futuro?',
    marker: '[01]',
    ready: true,
  },
  {
    id: 'herencia',
    label: 'La Herencia que nos Une',
    marker: '[02]',
    ready: true,
  },
  {
    id: 'territorio',
    label: 'Un territorio al que queremos volver',
    marker: '[03]',
    ready: true,
  },
  {
    id: 'garantias',
    label: 'Que cuidar No cueste el Futuro',
    marker: '[04]',
    ready: true,
  },
  {
    id: 'apoyo',
    label: 'Apoyo y fuentes',
    marker: '[05]',
    ready: true,
  },
];
