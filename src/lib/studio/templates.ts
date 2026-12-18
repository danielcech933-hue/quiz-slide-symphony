import { slideDefaults, type ProjectType, type SlideContent } from './model';

export type StudioTemplate = {
  id: string;
  name: string;
  type: ProjectType;
  description: string;
  slides: SlideContent[];
};

/** Starting points offered on the dashboard. Their texts are examples meant to be rewritten. */
export const TEMPLATES: StudioTemplate[] = [
  {
    id: 'firemni-prezentace',
    name: 'Firemní prezentace',
    type: 'presentation',
    description: 'Úvod, tři hlavní body, obrázek a závěr.',
    slides: [
      slideDefaults('title', { title: 'Čtvrtletní přehled', body: 'Co se povedlo a kam míříme', background: '#15161b' }),
      slideDefaults('text', { title: 'Kde jsme dnes', body: 'Shrňte výchozí situaci ve dvou až třech větách.', background: '#ffffff' }),
      slideDefaults('text', { title: 'Tři priority', body: '1. První priorita\n2. Druhá priorita\n3. Třetí priorita', background: '#f3efe6' }),
      slideDefaults('image', { title: 'Výsledky v obraze', body: 'Vložte graf nebo fotografii.', background: '#ffffff' }),
      slideDefaults('ending', { title: 'Děkujeme', body: 'Prostor pro vaše otázky.', background: '#1d3a5f' }),
    ],
  },
  {
    id: 'hospodsky-kviz',
    name: 'Hospodský kvíz',
    type: 'quiz',
    description: 'Úvod, kolo otázek s odpočtem a vyhlášení.',
    slides: [
      slideDefaults('title', { title: 'Hospodský kvíz', body: 'Kolo první · Všeobecný přehled', background: '#0f5a49' }),
      slideDefaults('question', { title: 'Které město je hlavním městem Austrálie?', answers: ['Sydney', 'Canberra', 'Melbourne', 'Perth'], correctAnswer: 1, background: '#15161b' }),
      slideDefaults('countdown', { title: 'Čas na odpověď', body: 'Zapište odpověď na lístek.', countdownSeconds: 20, background: '#f1c04b' }),
      slideDefaults('question', { title: 'Kolik strun má klasická kytara?', answers: ['Čtyři', 'Pět', 'Šest', 'Sedm'], correctAnswer: 2, background: '#15161b' }),
      slideDefaults('countdown', { title: 'Čas na odpověď', body: 'Zapište odpověď na lístek.', countdownSeconds: 20, background: '#f1c04b' }),
      slideDefaults('ending', { title: 'Konec kola', body: 'Odevzdejte lístky. Výsledky za chvíli.', background: '#0f5a49' }),
    ],
  },
  {
    id: 'vecerni-show',
    name: 'Večerní show',
    type: 'show',
    description: 'Moderovaný večer s uvítáním, pravidly a finálovou otázkou.',
    slides: [
      slideDefaults('title', { title: 'Velká večerní show', body: 'Vítejte! Začínáme za okamžik.', background: '#57297f' }),
      slideDefaults('text', { title: 'Pravidla večera', body: 'Tři kola, jedna finálová otázka.\nZa správnou odpověď bod.\nVyhrává tým s nejvíce body.', background: '#15161b' }),
      slideDefaults('question', { title: 'Finálová otázka: která planeta je nejblíže Slunci?', answers: ['Venuše', 'Mars', 'Merkur', 'Země'], correctAnswer: 2, background: '#57297f' }),
      slideDefaults('countdown', { title: 'Poslední vteřiny', body: '', countdownSeconds: 10, background: '#e2452d' }),
      slideDefaults('ending', { title: 'Gratulujeme vítězům', body: 'Děkujeme, že jste přišli.', background: '#15161b' }),
    ],
  },
  {
    id: 'skolni-opakovani',
    name: 'Školní opakování',
    type: 'quiz',
    description: 'Krátké opakování látky se dvěma otázkami.',
    slides: [
      slideDefaults('title', { title: 'Opakování', body: 'Téma hodiny', background: '#1d3a5f' }),
      slideDefaults('text', { title: 'Co už umíme', body: 'Připomeňte hlavní pojmy z minulé hodiny.', background: '#ffffff' }),
      slideDefaults('question', { title: 'Kolik je 7 × 8?', answers: ['54', '56', '58', '64'], correctAnswer: 1, background: '#f3efe6' }),
      slideDefaults('question', { title: 'Které slovo je podstatné jméno?', answers: ['Běžet', 'Rychle', 'Strom', 'Zelený'], correctAnswer: 2, background: '#f3efe6' }),
      slideDefaults('ending', { title: 'Hotovo!', body: 'Domácí úkol najdete v sešitě.', background: '#1d3a5f' }),
    ],
  },
];

export function findTemplate(id: string): StudioTemplate | undefined {
  return TEMPLATES.find(template => template.id === id);
}
