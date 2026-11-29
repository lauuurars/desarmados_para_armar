export interface SupportLineCard {
  id: string;
  label: string;
  number: string;
  telHref: string;
  description: string;
  bgColor: string;
  textColor: string;
}

export interface SourceEntry {
  id: number;
  text: string;
  url?: string;
}

export const SECTION_8_DATA = {
  id: 'apoyo',
  support: {
    marker: '[05]',
    title: 'Hablar también es una forma de cuidar',
    intro:
      'El miedo y la violencia pueden afectar el bienestar emocional. Escuchar sin juzgar y buscar apoyo profesional puede marcar una diferencia. Si tú o alguien cercano lo necesita, estas son líneas oficiales:',
    cards: [
      {
        id: 'linea-106',
        label: 'Línea 106',
        number: '106',
        telHref: 'tel:106',
        description:
          'Orientación en salud mental: apoyo emocional, crisis o necesidad de hablar con un profesional. Gratuita y confidencial, las 24 horas.',
        bgColor: '#eec751',
        textColor: '#4a3b00',
      },
      {
        id: 'linea-141',
        label: 'Línea 141 · ICBF',
        number: '141',
        telHref: 'tel:141',
        description:
          'Protección de niñas, niños y adolescentes: reporta violencias o cualquier vulneración de sus derechos. Gratuita, las 24 horas.',
        bgColor: '#da6b34',
        textColor: '#3b1b0a',
      },
      {
        id: 'linea-choco',
        label: 'Línea amiga del Chocó',
        number: '314 890 7244',
        telHref: 'tel:+573148907244',
        description:
          'Teleorientación en salud mental para el Chocó. Las 24 horas, todos los días.',
        bgColor: '#a0b83d',
        textColor: '#315132',
      },
      {
        id: 'emergencias-123',
        label: 'Emergencias',
        number: '123',
        telHref: 'tel:123',
        description:
          'Línea nacional de emergencias. Úsala si hay un riesgo inmediato.',
        bgColor: '#f1edde',
        textColor: '#315132',
      },
    ] satisfies SupportLineCard[],
  },
  limits: {
    title: 'Escuchar también implica reconocer nuestros límites',
    body: 'Esta página no representa todas las experiencias de Alto Baudó ni habla en nombre de sus comunidades. Se basa en documentos y voces publicadas, sin inventar testimonios ni exponer a menores.',
  },
  sources: {
    title: 'Fuentes',
    items: [
      {
        id: 1,
        text: 'Defensoría del Pueblo (2022). Alerta Temprana 034-22 para Alto, Medio y Bajo Baudó.',
      },
      {
        id: 2,
        text: 'Defensoría del Pueblo (2026). Buen futuro en el Pacífico colombiano.',
      },
      {
        id: 3,
        text: 'Restrepo Moreno, Silva Bolívar y Vergara Vélez (2025). Transformaciones culturales y comunicativas de los pueblos Emberá Dóbida y Chamí del Alto Baudó. Comunicación, educación y cultura.',
      },
      {
        id: 4,
        text: 'Médicos Sin Fronteras & Fernanda Pineda. (s. f.). Riografías del Baudó: ¿Cómo se cura un territorio herido?',
      },
      {
        id: 5,
        text: 'UNICEF Colombia (10 mar. 2025). Reportaje sobre una profesora del Alto Baudó, Chocó.',
      },
      {
        id: 6,
        text: 'Ministerio de Salud y Protección Social (2025). Línea 106 y Directorio nacional de líneas territoriales de atención en salud mental.',
      },
      {
        id: 7,
        text: 'Instituto Colombiano de Bienestar Familiar. Línea 141.',
      },
      {
        id: 8,
        text: 'Policía Nacional de Colombia. (s. f.). Líneas de emergencia: Línea 123.',
      },
    ] satisfies SourceEntry[],
  },
} as const;
