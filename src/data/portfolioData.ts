export type Lang = 'en' | 'vi';

export type ProjectId =
  | 'pangaia'
  | 'clench'
  | 'emc2'
  | 'aidella'
  | 'fanny'
  | 'gemmyo'
  | 'homeserver';

export type FolderId = 'Works' | 'Projects';

export interface BioLocaleContent {
  greeting: string;
  role: string;
  paragraphs: string[];
  skillsLabel: string;
  skills: string[];
  clientsLabel: string;
  clients: string[];
  legend: string;
  sideNote: string;
}

/**
 * Centralized portfolio profile shared by the 3D desk scene and the Windows XP CRT OS.
 */
export const PORTFOLIO_PROFILE = {
  name: 'Paul Jaguin',
  role: {
    en: 'Full-Stack Web Developer',
    vi: 'Lập trình viên Web Full-Stack',
  } as Record<Lang, string>,
  email: 'jaguinpaul@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/pauljaguin/',
  linkedinHandle: 'in/pauljaguin',
  githubUrl: 'https://github.com/UnMugViolet',
  repoUrl: 'https://github.com/UnMugViolet/portfolio',
  coffeeUrl: 'https://buymeacoffee.com/unmugviolet',
  brandStamp: 'PAUL  /  XP',
  mugQuoteLine1: 'full-stack dev',
  mugQuoteLine2: 'is my passion',
  floppyHeader: 'PERSONAL BACKUP',
  floppyTitle: 'windows xp',
  floppyFooter: '1.44 MB / HANDLE WITH CARE',
  framePhotoUrl: '/img/icons/pictures/carroussel/colette.webp',
};

export const UI_COPY: Record<
  Lang,
  {
    contact: string;
    backToDesk: string;
    backShort: string;
    letsTalk: string;
    loading: string;
    hints: [string, string];
    captions: {
      disk: string[];
      frame: string[];
    };
    paperNext: string;
    paperPrev: string;
    switchLangAria: string;
  }
> = {
  en: {
    contact: 'Contact',
    backToDesk: 'Back to desk',
    backShort: 'Back',
    letsTalk: "Let's Talk!",
    loading: 'Loading...',
    hints: [
      'Scroll or interact with objects',
      'Zoom into the computer to explore Windows XP',
    ],
    captions: {
      disk: [
        'Windows XP was the first operating system I ever used.',
        'Scroll into the monitor to explore the interactive desktop.',
      ],
      frame: ['This is Colette — moral support while stepping on my keyboard.'],
    },
    paperNext: 'Next page →',
    paperPrev: '← Previous page',
    switchLangAria: 'EN - Switch to Vietnamese',
  },
  vi: {
    contact: 'Liên hệ',
    backToDesk: 'Về bàn làm việc',
    backShort: 'Quay lại',
    letsTalk: 'Trò chuyện!',
    loading: 'Đang tải...',
    hints: [
      'Cuộn chuột hoặc nhấn vào các đồ vật',
      'Cuộn vào màn hình máy tính để mở Windows XP',
    ],
    captions: {
      disk: [
        'Windows XP là hệ điều hành đầu tiên tôi từng sử dụng.',
        'Hãy cuộn vào màn hình để khám phá không gian làm việc tương tác.',
      ],
      frame: ['Đây là bé mèo Colette — trợ lý tinh thần hay dẫm lên bàn phím.'],
    },
    paperNext: 'Trang sau →',
    paperPrev: '← Trang trước',
    switchLangAria: 'VI - Chuyển sang tiếng Anh',
  },
};

export const BIO_CONTENT: Record<Lang, BioLocaleContent> = {
  en: {
    greeting: "Hi, I'm Paul Jaguin",
    role: 'Full-Stack Web Developer · Paris',
    paragraphs: [
      'Full-stack web developer passionate about crafting playful, interactive web applications with Vue.js, React, Laravel, PHP, TypeScript, SQL, and Docker.',
      'Trained at 42 Paris and MyDigitalSchool Rennes, I have shipped production websites, e-commerce platforms, custom back-offices, and self-hosted CI/CD servers.',
      'This CRT monitor runs a faithful Windows XP desktop where you can browse my projects, read my CV, listen to my playlist, play Minesweeper or Doom, and run terminal commands.',
      'Scroll down into the monitor or click the screen to log in and explore.',
    ],
    skillsLabel: 'Core Stack',
    skills: [
      'TypeScript & JS',
      'Vue.js & React',
      'Laravel & PHP',
      'Tailwind CSS',
      'PostgreSQL & MySQL',
      'Docker & Linux',
      'Jenkins CI/CD',
      'SEO & Performance',
    ],
    clientsLabel: 'Selected Projects',
    clients: [
      'Gemmyo',
      'Pangaia',
      'Les Terres d’Aidella',
      'Fanny Séraudie',
      'EMC2 (ScreenUp)',
      'Clench',
      'Homeserver NAS',
      'Portfolio XP',
    ],
    legend: 'Stack & Selected Work',
    sideNote: 'In my spare time: self-hosting Linux servers, indie music, retro OS design & cats.',
  },
  vi: {
    greeting: 'Xin chào, tôi là Paul Jaguin',
    role: 'Lập trình viên Web Full-Stack · Paris',
    paragraphs: [
      'Lập trình viên web full-stack đam mê xây dựng các ứng dụng web giàu tính tương tác bằng Vue.js, React, Laravel, PHP, TypeScript, SQL và Docker.',
      'Được đào tạo tại 42 Paris và MyDigitalSchool Rennes, tôi đã triển khai nhiều website thương mại điện tử, hệ thống quản trị nội dung và máy chủ CI/CD tự vận hành.',
      'Màn hình CRT này chạy giao diện Windows XP đầy đủ: bạn có thể xem dự án, đọc CV, nghe nhạc, chơi Dò mìn hoặc Doom và chạy lệnh Terminal.',
      'Hãy cuộn chuột hoặc nhấn trực tiếp vào màn hình máy tính để đăng nhập và khám phá.',
    ],
    skillsLabel: 'Công nghệ chính',
    skills: [
      'TypeScript & JS',
      'Vue.js & React',
      'Laravel & PHP',
      'Tailwind CSS',
      'PostgreSQL & MySQL',
      'Docker & Linux',
      'Jenkins CI/CD',
      'SEO & Hiệu năng',
    ],
    clientsLabel: 'Dự án tiêu biểu',
    clients: [
      'Gemmyo',
      'Pangaia',
      'Les Terres d’Aidella',
      'Fanny Séraudie',
      'EMC2 (ScreenUp)',
      'Clench',
      'Homeserver NAS',
      'Portfolio XP',
    ],
    legend: 'Công nghệ & Dự án tiêu biểu',
    sideNote: 'Sở thích cá nhân: tự dựng máy chủ Linux, nghe nhạc indie, thiết kế hệ điều hành cổ điển và nuôi mèo.',
  },
};
