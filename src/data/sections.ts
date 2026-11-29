export interface SectionItem {
  id: string;
  label: string;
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
    ready: true,
  },
  {
    id: 'herencia',
    label: 'La Herencia que nos Une',
    ready: true,
  },
  {
    id: 'territorio',
    label: 'Un territorio al que queremos volver',
    ready: true,
  },
  {
    id: 'garantias',
    label: 'Que cuidar No cueste el Futuro',
    ready: true,
  },
  {
    id: 'apoyo',
    label: 'Apoyo y fuentes',
    ready: true,
  },
];
