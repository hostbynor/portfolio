import type { Language } from '../utils/i18n';

export type RoleCategory = 'All' | 'Business Analyst' | 'Developer' | 'DevOps';

export type ContactTopicKey = 'hiring' | 'freelance' | 'collab' | 'hello';

export interface StorySceneMeta {
  index: number;
  id: string;
  code: string;
  name: string;
  shapeLabel: string;
  noiseLevel: string;
}

export interface ProjectItem {
  id: string;
  tapeCode: string;
  slug: string;
  subdomain: string;
  title: string;
  year: string;
  roles: Exclude<RoleCategory, 'All'>[];
  summary: string;
  problem: string;
  decision: string;
  outcome: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  status: string;
  featuredInStory?: boolean;
}

export interface ExperienceItem {
  id: string;
  period: string;
  organization: string;
  role: string;
  location: string;
  highlights: string[];
}

export interface AwardItem {
  id: string;
  year: string;
  title: string;
  tier: string;
  organizer: string;
  role: string;
  note: string;
}

export interface RoleLoopItem {
  index: string;
  title: Exclude<RoleCategory, 'All'>;
  motto: string;
  description: string;
  practices: string[];
}

export interface BrandSwatch {
  name: string;
  hex: string;
  usage: string;
  textColor: string;
}

export interface OwnerProfile {
  fullName: string;
  alias: string;
  originName: string;
  domain: string;
  education: string;
  degree: string;
  graduation: string;
  gpa: string;
  scholarship: string;
  leadership: string;
  rolesLine: string;
  summary: string;
  conceptMotto: string;
  location: string;
  phone: string;
  phoneHref: string;
  email: string;
  githubUrl: string;
  githubHandle: string;
  certification: string;
  languages: string[];
}

export interface PortfolioContent {
  owner: OwnerProfile;
  storyScenes: StorySceneMeta[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  awards: AwardItem[];
  roleLoop: RoleLoopItem[];
  brandSwatches: BrandSwatch[];
  ui: {
    hud: {
      menu: string;
      scenePrefix: string;
      progressAria: string;
      canvasAria: string;
      noiseLabel: string;
      noiseOn: string;
      noiseOff: string;
      bgmOff: string;
      bgmPlay: string;
      bgmOn: string;
      bgmAriaEnable: string;
      bgmAriaStart: string;
      bgmAriaPause: string;
      bgmTitleEnable: string;
      bgmTitleStart: string;
      bgmTitlePause: string;
      bgmPlayingPrefix: string;
      bgmClickToPause: string;
      sfxMute: string;
      sfxEnable: string;
      sfxOn: string;
      sfxAriaUnmute: string;
      sfxAriaEnable: string;
      sfxAriaMute: string;
      sfxTitleUnmute: string;
      sfxTitleEnable: string;
      sfxTitleMute: string;
      mixerAria: string;
      mixerTitle: string;
      mixerHeading: string;
      sfxVolLabel: string;
      sfxVolAria: string;
      bgmVolLabel: string;
      audioUnlockPrompt: string;
      langSwitchAria: string;
      langSwitchTitle: string;
    };
    story: {
      s0Title: string;
      s0Sub: string;
      s0ScrollPrompt: string;
      s0JumpProjects: string;
      s1Eyebrow: string;
      s1Title: string;
      s1BodyBefore: string;
      s1BodyAfter: string;
      s1Sub: string;
      s2Eyebrow: string;
      s2Title: string;
      s2Milestones: { title: string; detail: string }[];
      s3Eyebrow: string;
      s3Title: string;
      s3Pillars: { index: string; title: string; detail: string }[];
      s4Eyebrow: string;
      s4Title: string;
      s4Notes: { tag: string; title: string; detail: string }[];
      s4Hint: string;
      s5Eyebrow: string;
      s5Title: string;
      s5Body: string;
      s5NoiseFading: string;
      s6Eyebrow: string;
      s6Title: string;
      s6Body: string;
      s6Sub: string;
      s7Eyebrow: string;
      s7Title: string;
      s7Sub: string;
      s7CtaProjects: string;
      s7CtaCv: string;
      s7CtaContact: string;
    };
    archive: {
      sec1Eyebrow: string;
      sec1Title: string;
      sec1Sub: string;
      filterAria: string;
      filterAll: string;
      showingPrefix: string;
      showingUnit: string;
      viewTapeBtn: string;
      sec2Eyebrow: string;
      sec2Title: string;
      sec3Eyebrow: string;
      sec3Title: string;
      sec3Sub: string;
      experienceLabel: string;
      educationLabel: string;
      languagesCertsLabel: string;
      tableYear: string;
      tableAward: string;
      tableRole: string;
      sec5Eyebrow: string;
      sec5Title: string;
      sec5Sub: string;
      emailLabel: string;
      phoneLabel: string;
      locationLabel: string;
      githubLabel: string;
      cvLabel: string;
      cvAction: string;
      copyEmailAria: string;
      copied: string;
      copy: string;
      formConfirmedBadge: string;
      formThanksPrefix: string;
      formConfirmBodyBefore: string;
      formConfirmBodyMiddle: string;
      formConfirmBodyAfter: string;
      formSendAnother: string;
      formNameLabel: string;
      formNamePlaceholder: string;
      formEmailLabel: string;
      formEmailPlaceholder: string;
      formTopicLabel: string;
      formTopics: Record<ContactTopicKey, string>;
      formMessageLabel: string;
      formMessagePlaceholder: string;
      formOrEmailPrefix: string;
      formSubmitBtn: string;
      rewindTop: string;
    };
    brand: {
      eyebrow: string;
      title: string;
      sub: string;
      downloadDark: string;
      downloadLight: string;
      copyColorAriaPrefix: string;
      copied: string;
      type1Sample: string;
      type1Desc: string;
      type2Sample: string;
      type2Desc: string;
      type3Desc: string;
      capAvatar: string;
      capCardFront: string;
      capCardBackRole: string;
      capCardBack: string;
      capSlideHeadline: string;
      capSlide: string;
      capSubdomainSlug: string;
      capSubdomainBack: string;
      capSubdomainTitle: string;
      capSubdomainDesc: string;
      capSubdomain: string;
    };
    menu: {
      dialogAria: string;
      closeBtn: string;
      bgmDeckTitle: string;
      bgmPlaying: string;
      bgmPaused: string;
      bgmDefaultTrack: string;
      bgmVolLabel: string;
      bgmVolAria: string;
      sfxVolLabel: string;
      sfxVolAria: string;
      bgmChooseFile: string;
      bgmDefaultBtn: string;
      bgmDefaultTitle: string;
      tabsAria: string;
      tabs: { id: 'projects' | 'awards' | 'story' | 'brand' | 'contact'; label: string }[];
      projectsNote: string;
      projectsAction: string;
      awardsAction: string;
      storyArchiveTitle: string;
      storyArchiveSub: string;
      brandDescBefore: string;
      brandDescAfter: string;
      brandAction: string;
      contactEmail: string;
      contactPhone: string;
      contactGithub: string;
      contactCv: string;
      contactCvAction: string;
      contactMessageAction: string;
      copied: string;
      copy: string;
    };
    projectModal: {
      dialogAriaPrefix: string;
      backHome: string;
      closeAria: string;
      subdomainLabel: string;
      copiedUrl: string;
      copyUrl: string;
      openSubdomain: string;
      step1: string;
      step2: string;
      step3: string;
      stackLabel: string;
      closeTape: string;
    };
    cvModal: {
      dialogAria: string;
      printBtn: string;
      closeAria: string;
      summaryHeading: string;
      educationHeading: string;
      skillsHeading: string;
      experienceHeading: string;
      projectsHeading: string;
      leadershipHeading: string;
      awardsHeading: string;
      certsLanguagesHeading: string;
      certificationLabel: string;
      languagesLabel: string;
    };
    notFound: {
      osdStatus: string;
      osdChannel: string;
      eyebrow: string;
      title: string;
      bodyBefore: string;
      bodyAfter: string;
      ctaHome: string;
      ctaProjects: string;
      ctaContact: string;
      canvasAria: string;
      documentTitle: string;
    };
    loader: {
      osdChannel: string;
      initializing: string;
      subline: string;
      statusAria: string;
    };
    awardImagesAlt: Record<string, string>;
  };
}

export const PORTFOLIO_CONTENT: Record<Language, PortfolioContent> = {
  vi: {
    owner: {
      fullName: 'Trần Nhật Phúc',
      alias: 'Nor',
      originName: 'Noir',
      domain: 'hostbynor.id.vn',
      education: 'Học viện Công nghệ Bưu chính Viễn thông (PTIT)',
      degree: 'Cử nhân Công nghệ Thông tin (Định hướng ứng dụng - UDU)',
      graduation: 'Dự kiến tốt nghiệp: 2027',
      gpa: 'CPA: 3.55 / 4.00',
      scholarship: 'Học bổng Đầu vào 100% Học phí (PTIT)',
      leadership: 'Phó Chủ nhiệm Câu lạc bộ Lập trình IU (2024 – 2025)',
      rolesLine: 'Developer · DevOps · Business Analyst',
      summary:
        'Sinh viên Công nghệ Thông tin tại PTIT (CPA 3.55/4.00, Học bổng 100% đầu vào) với kinh nghiệm thực chiến về hạ tầng Docker/CI-CD, phát triển Full-Stack/Backend (NestJS, Spring Boot, React, Next.js, FastAPI) và Phân tích Nghiệp vụ (BRD/SRS, BPMN, UML, định hướng BrSE Việt–Nhật).',
      conceptMotto: 'Gọn gàng & rõ ràng',
      location: 'Hà Nội, Việt Nam',
      phone: '(+84) 862 318 819',
      phoneHref: 'tel:+84862318819',
      email: 'noir.phuc@gmail.com',
      githubUrl: 'https://github.com/Nor262',
      githubHandle: 'github.com/Nor262',
      certification: 'Qualcomm L2Pro Vietnam — Sở hữu Trí tuệ & Nền tảng Bảo mật (12/2025)',
      languages: [
        'Tiếng Anh: Aptis B2 (Đọc tài liệu kỹ thuật & giao tiếp công việc quốc tế)',
        'Tiếng Nhật: Trình độ JLPT N4 (Đang học chuyên sâu N4–N2, mục tiêu N3 năm 2026–2027 · Định hướng BrSE)',
        'Tiếng Việt: Bản ngữ',
      ],
    },
    storyScenes: [
      { index: 0, id: 's0', code: '00', name: 'GIỚI THIỆU', shapeLabel: 'Hạt tụ thành “noir”', noiseLevel: 'Cao nhất' },
      { index: 1, id: 's1', code: '01', name: 'TÊN GỌI', shapeLabel: 'Từ Noir rút gọn thành Nor', noiseLevel: 'Cao' },
      { index: 2, id: 's2', code: '02', name: 'BẢN THÂN', shapeLabel: 'Cờ Tổ quốc Việt Nam bay trong không gian', noiseLevel: 'Vừa' },
      { index: 3, id: 's3', code: '03', name: 'CÁCH NGHĨ', shapeLabel: 'Ba vòng quỹ đạo lồng nhau', noiseLevel: 'Vừa' },
      { index: 4, id: 's4', code: '04', name: 'ĐỜI THƯỜNG', shapeLabel: 'Mạch điện, chữ あ, laptop code, tay cầm game & ván trượt', noiseLevel: 'Vừa' },
      { index: 5, id: 's5', code: '05', name: 'PHONG CÁCH', shapeLabel: 'Mọi hạt về một đường sóng phẳng', noiseLevel: 'Thấp' },
      { index: 6, id: 's6', code: '06', name: 'CỔNG NOR', shapeLabel: 'Ký hiệu cổng logic NOR', noiseLevel: 'Rất thấp' },
      { index: 7, id: 's7', code: '07', name: 'CHUYÊN MÔN', shapeLabel: 'Chuyển sang nền sáng phần chuyên môn', noiseLevel: 'Tắt' },
    ],
    experiences: [
      {
        id: 'exp-ript',
        period: '09/2024 – Hiện tại',
        organization: 'Viện Khoa học Kỹ thuật Bưu điện (RIPT) – PTIT',
        role: 'Thực tập sinh Hạ tầng, Full-Stack/Backend & BA Kỹ thuật (Nhóm Odoo & Blockchain)',
        location: 'Hà Nội',
        highlights: [
          'Triển khai & tự động hóa hạ tầng Open edX bằng Tutor + Docker Compose; viết script quản trị (env.sh, scheduler.py) giúp giảm thời gian cài đặt môi trường xuống dưới 5 phút.',
          'Xây dựng mạng Hyperledger Fabric 2.5.x + Fabric CA tích hợp NestJS API gateway, IPFS và xác thực Keycloak SSO (SSO Slink) kèm middleware phân quyền RBAC động.',
          'Phát triển giao diện học tập PTIT LMS trên React/Vite và thiết kế pipeline đổ dữ liệu telemetry nhà thông minh (IoT) vào Elasticsearch.',
        ],
      },
      {
        id: 'exp-greenvision',
        period: '12/2024 – 03/2025',
        organization: 'Dự án GreenVision (Hợp tác Quốc tế PTIT – FIT Nhật Bản)',
        role: 'Thành viên Hệ thống, Full-Stack & Business Analyst',
        location: 'Hà Nội · Hợp tác cùng Đại học Công nghệ Fukuoka (FIT)',
        highlights: [
          'Đóng gói dịch vụ Thị giác Máy tính (Python) và API FastAPI/Node.js trong Docker nhằm đồng bộ môi trường nghiên cứu giữa hai nhóm kỹ sư Việt Nam – Nhật Bản.',
          'Thiết kế lược đồ PostgreSQL có đánh chỉ mục và xây dựng Dashboard React theo dõi trực quan kết quả xử lý theo thời gian thực.',
          'Thu thập yêu cầu bằng tiếng Anh và đóng vai trò cầu nối kỹ thuật (định hướng BrSE) giữ tiến độ và chất lượng bàn giao giữa PTIT và FIT.',
        ],
      },
    ],
    projects: [
      {
        id: 'degree-chain',
        tapeCode: 'TAPE 01',
        slug: 'degree-chain',
        subdomain: 'degree.hostbynor.id.vn',
        title: 'Hệ thống Quản lý & Xác thực Văn bằng Blockchain',
        year: '2025',
        roles: ['Business Analyst', 'Developer', 'DevOps'],
        summary:
          'Nền tảng cấp phát và xác thực văn bằng đại học chống giả mạo trên Hyperledger Fabric 2.5.x, IPFS, NestJS và React.',
        problem:
          'Quy trình cấp phát và đối chiếu văn bằng truyền thống dễ phát sinh rủi ro chỉnh sửa tài liệu, mất nhiều ngày xác minh thủ công và việc khởi tạo mạng Fabric thủ công tốn tới 45 phút mỗi lần dựng lại.',
        decision:
          'Thiết kế đặc tả luồng phát hành/xác thực đa vai trò (nhà trường, sinh viên, nhà tuyển dụng). Xây dựng API gateway bằng NestJS tự động băm PDF lên IPFS và ghi metadata bất biến lên chaincode Fabric; đóng gói toàn bộ cụm bằng Docker Compose cùng Bash script mô-đun hóa.',
        outcome:
          'Rút ngắn thời gian khởi động cụm mạng Hyperledger Fabric từ 45 phút xuống dưới 3 phút, xác thực văn bằng minh bạch tức thời với quyền truy cập RBAC chặt chẽ.',
        metrics: [
          { label: 'Khởi động cụm Fabric', value: '< 3 phút' },
          { label: 'Giảm thời gian dựng mạng', value: '45m → 3m' },
          { label: 'Lưu trữ & Xác thực', value: 'IPFS + Fabric' },
        ],
        stack: ['Hyperledger Fabric 2.5', 'NestJS', 'React', 'IPFS', 'Docker Compose', 'Bash'],
        status: 'RIPT · PTIT',
        featuredInStory: true,
      },
      {
        id: 'nlms',
        tapeCode: 'TAPE 02',
        slug: 'nlms',
        subdomain: 'nlms.hostbynor.id.vn',
        title: 'NLMS — Hệ thống Quản lý Thư viện Đại học',
        year: '2025',
        roles: ['Business Analyst', 'Developer'],
        summary:
          'Hệ thống quản lý thư viện chuẩn nghiệp vụ với bộ tài liệu BRD/SRS v2.0, Spring Boot 3.x, React và PostgreSQL (3NF).',
        problem:
          'Nghiệp vụ mượn – trả – gia hạn sách thường xuyên phát sinh tranh chấp bản sao cuối cùng, tính phạt quá hạn thiếu nhất quán và phình phạm vi tính năng ngoài nhu cầu cốt lõi.',
        decision:
          'Hoàn thiện bộ BRD/SRS v2.0 cùng sơ đồ UML/ERD chuẩn hóa 3NF; chủ động cắt giảm các tính năng ngoài phạm vi để tập trung vào nghiệp vụ lõi. Cài đặt giới hạn mượn tối đa 5 cuốn/30 ngày, gia hạn có điều kiện 7–14 ngày, tính phạt 20% và khóa tương tranh lạc quan (optimistic locking).',
        outcome:
          'Loại bỏ xung đột dữ liệu khi nhiều sinh viên mượn đồng thời, kiểm soát 100% quy tắc nghiệp vụ từ tài liệu đặc tả đến tầng Hibernate/JPA.',
        metrics: [
          { label: 'Chuẩn hóa CSDL', value: 'PostgreSQL 3NF' },
          { label: 'Định mức mượn / Phạt', value: '5 cuốn · 20%' },
          { label: 'Đặc tả hệ thống', value: 'BRD/SRS v2.0' },
        ],
        stack: ['Spring Boot 3.x', 'Java', 'React', 'PostgreSQL', 'Hibernate / JPA', 'UML / ERD'],
        status: 'Bản ổn định',
        featuredInStory: true,
      },
      {
        id: 'careerverse',
        tapeCode: 'TAPE 03',
        slug: 'careerverse',
        subdomain: 'careerverse.hostbynor.id.vn',
        title: 'CareerVerse — Nền tảng Định hướng Nghề nghiệp',
        year: '2025',
        roles: ['Developer', 'Business Analyst'],
        summary:
          'Nền tảng đánh giá năng lực và gợi ý lộ trình nghề nghiệp cá nhân hóa — Top 10 Toàn quốc Cuộc thi KMAC 2025.',
        problem:
          'Sinh viên công nghệ thường lúng túng khi tự đánh giá khoảng trống kỹ năng giữa chương trình học và yêu cầu thực tế của các vai trò công việc.',
        decision:
          'Phân tích hành trình người dùng từ bài trắc nghiệm năng lực đến lộ trình học tập; xây dựng giao diện tương tác bằng Next.js, TypeScript và Tailwind CSS tích hợp biểu đồ radar trực quan hóa năng lực đa chiều.',
        outcome:
          'Xuất sắc lọt Top 10 Chung kết Toàn quốc Cuộc thi Đổi mới Sáng tạo KMAC 2025 nhờ trải nghiệm mượt mà và mô hình phân tích lộ trình sát thực tiễn.',
        metrics: [
          { label: 'Thành tích KMAC 2025', value: 'Top 10 Toàn quốc' },
          { label: 'Trực quan hóa năng lực', value: 'Radar Chart' },
          { label: 'Kiến trúc Frontend', value: 'Next.js + TS' },
        ],
        stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Data Visualization'],
        status: 'Top 10 KMAC 2025',
        featuredInStory: true,
      },
      {
        id: 'cicd-smart-home',
        tapeCode: 'TAPE 04',
        slug: 'ops-elk',
        subdomain: 'ops.hostbynor.id.vn',
        title: 'CI/CD Production & Hạ tầng Smart Home ELK',
        year: '2025',
        roles: ['DevOps', 'Developer'],
        summary:
          'Pipeline triển khai tự động GitHub Actions + Nginx TLS tự rollback kết hợp hệ thống giám sát nhà thông minh Raspberry Pi & ELK Stack.',
        problem:
          'Việc triển khai thủ công lên server riêng dễ gây gián đoạn khi bản build mới lỗi, đồng thời dữ liệu cảm biến IoT phân tán khó theo dõi trạng thái thời gian thực.',
        decision:
          'Thiết lập multi-stage Docker build đẩy lên GHCR, triển khai qua SSH kèm kiểm tra healthcheck tự động rollback và Nginx SSL/TLS (Let’s Encrypt). Tích hợp Raspberry Pi 3, Home Assistant, Z-Wave đổ log/telemetry tập trung vào ELK Stack và Prometheus/Grafana.',
        outcome:
          'Vận hành ổn định các dịch vụ web và dữ liệu cảm biến 24/7: phát hành tự động, giám sát tập trung và tự khôi phục khi bản build lỗi.',
        metrics: [
          { label: 'Triển khai & Bảo mật', value: 'GHCR + TLS' },
          { label: 'Giám sát tập trung', value: 'ELK + Grafana' },
          { label: 'Khôi phục lỗi', value: 'Auto-Rollback' },
        ],
        stack: ['GitHub Actions', 'Docker', 'Nginx', 'Linux', 'ELK Stack', 'Prometheus', 'Grafana', 'Raspberry Pi'],
        status: 'Hạ tầng lõi',
      },
      {
        id: 'lovio',
        tapeCode: 'TAPE 05',
        slug: 'lovio',
        subdomain: 'lovio.hostbynor.id.vn',
        title: 'Lovio — Ứng dụng Kết nối & Chăm sóc Cảm xúc',
        year: '2025',
        roles: ['Business Analyst', 'Developer'],
        summary:
          'Ứng dụng di động dành cho cặp đôi gồm 7 phân hệ cốt lõi (Love Quest, gợi ý cảm xúc) với tài liệu SRS v2.0, React Native và FastAPI.',
        problem:
          'Các ứng dụng chăm sóc mối quan hệ dễ bị quá tải tính năng và đứt gãy trải nghiệm giữa bản thiết kế sản phẩm với tầng API di động.',
        decision:
          'Biên soạn tài liệu SRS v2.0 bao phủ 7 phân hệ cốt lõi, thiết kế wireframe/luồng tương tác trên Figma và đồng phát triển ứng dụng React Native (Expo) kết nối backend FastAPI + PostgreSQL.',
        outcome:
          'Chuẩn hóa toàn bộ dòng dữ liệu từ nguyên mẫu Figma đến API thực thi, tạo nền tảng mở rộng mượt mà cho các chuỗi nhiệm vụ tương tác hàng ngày.',
        metrics: [
          { label: 'Phân hệ cốt lõi', value: '7 Modules' },
          { label: 'Tài liệu đặc tả', value: 'SRS v2.0 + Figma' },
          { label: 'Nền tảng', value: 'Expo + FastAPI' },
        ],
        stack: ['React Native', 'Expo', 'FastAPI', 'PostgreSQL', 'Figma', 'SRS v2.0'],
        status: 'Hoàn thiện MVP',
      },
    ],
    awards: [
      {
        id: 'aw-1',
        year: '2025',
        title: 'Top 10 Chung kết Toàn quốc — Cuộc thi Đổi mới Sáng tạo KMAC 2025 (CareerVerse)',
        tier: 'Top 10 Quốc gia',
        organizer: 'KMAC 2025 Innovation Challenge',
        role: 'Full-Stack Dev & BA',
        note: 'Phát triển nền tảng định hướng nghề nghiệp CareerVerse với bài đánh giá năng lực và biểu đồ radar cá nhân hóa.',
      },
      {
        id: 'aw-2',
        year: '2025',
        title: 'Giải Tiềm năng & Điều phối Ban Tổ chức — AI Challenge 2025 (AIC 2025)',
        tier: 'Giải Tiềm năng',
        organizer: 'AI Challenge 2025 · PTIT',
        role: 'Thí sinh & Điều phối BTC',
        note: 'Đạt Giải Tiềm năng cuộc thi đồng thời tham gia xây dựng thể lệ, bộ tiêu chí chấm điểm và hướng dẫn kỹ thuật cho các đội thi.',
      },
      {
        id: 'aw-3',
        year: '2024–2025',
        title: 'Phó Chủ nhiệm — Câu lạc bộ Lập trình IU (PTIT)',
        tier: 'Lãnh đạo CLB',
        organizer: 'Học viện Công nghệ Bưu chính Viễn thông (PTIT)',
        role: 'Phó Chủ nhiệm CLB IU',
        note: 'Tổ chức các chuỗi workshop về Linux, Git, Docker, React, Backend & phân tích yêu cầu; vận hành server nội bộ và SSH sandbox cho sinh viên.',
      },
      {
        id: 'aw-4',
        year: '2024',
        title: 'Học bổng Đầu vào 100% Học phí PTIT (CPA 3.55 / 4.00)',
        tier: 'Học bổng 100%',
        organizer: 'Học viện Công nghệ Bưu chính Viễn thông (PTIT)',
        role: 'Sinh viên CNTT (UDU)',
        note: 'Nhận học bổng toàn phần đầu vào và duy trì thành tích học tập xuất sắc CPA 3.55/4.00 cùng định hướng kỹ sư cầu nối Việt–Nhật.',
      },
      {
        id: 'aw-5',
        year: '2022–2024',
        title: 'Ba Giải Nhì Cấp Tỉnh — HSG Tin học, Robotics & Khoa học Kỹ thuật',
        tier: '3× Giải Nhì Tỉnh',
        organizer: 'Sở Giáo dục & Đào tạo',
        role: 'Thí sinh đội tuyển',
        note: 'Giải Nhì HSG Tin học cấp Tỉnh (2023–2024), Giải Nhì Robotics (2022–2023) và Giải Nhì Cuộc thi Khoa học Kỹ thuật cấp Tỉnh (2022–2023).',
      },
    ],
    roleLoop: [
      {
        index: '01',
        title: 'Business Analyst',
        motto: 'Hỏi cho đúng trước khi làm.',
        description:
          'Thu thập yêu cầu, chuẩn hóa BRD/SRS, UML/ERD và chủ động tinh gọn phạm vi ngay từ đầu. Hướng tới vai trò Kỹ sư Cầu nối (BrSE) kết nối đội ngũ Việt Nam – Nhật Bản.',
        practices: [
          'BRD / SRS v2.0 & Scope Control',
          'BPMN · UML · ERD (3NF) · Figma',
          'English (Aptis B2) · Japanese (JLPT N4→N3)',
          'Hợp tác kỹ thuật PTIT – FIT Nhật Bản',
        ],
      },
      {
        index: '02',
        title: 'Developer',
        motto: 'Dựng đúng thứ cần dựng.',
        description:
          'Phát triển ứng dụng Full-Stack từ Backend sạch sẽ, an toàn dữ liệu (NestJS, Spring Boot, FastAPI) đến giao diện web/mobile phản hồi mượt mà (React, Next.js, React Native).',
        practices: [
          'TypeScript · React · Next.js · React Native',
          'NestJS · Spring Boot 3.x · FastAPI · Node.js',
          'PostgreSQL · Elasticsearch · IPFS',
          'Keycloak SSO · Dynamic RBAC · Optimistic Lock',
        ],
      },
      {
        index: '03',
        title: 'DevOps',
        motto: 'Giữ cho nó chạy yên ắng.',
        description:
          'Đóng gói container, tự động hóa CI/CD có rollback, cấu hình Nginx TLS và giám sát hệ thống tập trung để mỗi bản triển khai diễn ra ổn định và dễ kiểm soát.',
        practices: [
          'Docker · Docker Compose · Linux · Bash',
          'GitHub Actions · GHCR · Auto-Rollback',
          'Nginx SSL/TLS · Open edX (Tutor) · Fabric 2.5',
          'ELK Stack · Prometheus · Grafana · Raspberry Pi',
        ],
      },
    ],
    brandSwatches: [
      { name: 'Noir', hex: '#0B0B0C', usage: 'Nền tối chủ đạo', textColor: '#E9E7E0' },
      { name: 'Than', hex: '#1B1B1E', usage: 'Lớp nổi trên nền tối', textColor: '#E9E7E0' },
      { name: 'Chì', hex: '#55575A', usage: 'Chữ phụ trên nền sáng', textColor: '#E9E7E0' },
      { name: 'Bạc LCD', hex: '#A7ABA6', usage: 'Chữ phụ trên nền tối', textColor: '#0B0B0C' },
      { name: 'Ngà', hex: '#E9E7E0', usage: 'Nền sáng & chữ chính', textColor: '#0B0B0C' },
      { name: 'Đỏ REC', hex: '#E5372B', usage: 'Điểm nhấn < 5% diện tích', textColor: '#E9E7E0' },
    ],
    ui: {
      hud: {
        menu: '☰ MENU',
        scenePrefix: 'CẢNH',
        progressAria: 'Tiến độ câu chuyện',
        canvasAria:
          'Đám hạt 3D giới thiệu Trần Nhật Phúc (Nor): từ tên gọi Noir sang Nor, hành trình cá nhân và cách tiếp cận vấn đề, trước khi mở sang nền sáng phần chuyên môn',
        noiseLabel: 'NHIỄU',
        noiseOn: 'BẬT',
        noiseOff: 'TẮT',
        bgmOff: 'BGM OFF',
        bgmPlay: 'PHÁT BGM',
        bgmOn: 'BGM',
        bgmAriaEnable: 'Bật nhạc nền',
        bgmAriaStart: 'Chạm để phát nhạc nền',
        bgmAriaPause: 'Tắt nhạc nền',
        bgmTitleEnable: 'Bật nhạc nền Noir Lo-Fi',
        bgmTitleStart: 'Chạm một lần để phát nhạc nền',
        bgmTitlePause: 'Tắt nhạc nền Noir Lo-Fi',
        bgmPlayingPrefix: 'Đang phát',
        bgmClickToPause: 'Bấm để tắt',
        sfxMute: 'MUTE',
        sfxEnable: 'BẬT SFX',
        sfxOn: 'SFX',
        sfxAriaUnmute: 'Bật âm thanh tương tác',
        sfxAriaEnable: 'Kích hoạt âm thanh tương tác',
        sfxAriaMute: 'Tắt âm thanh tương tác',
        sfxTitleUnmute: 'Bật âm thanh tương tác (Unmute SFX)',
        sfxTitleEnable: 'Chạm một lần để kích hoạt âm thanh trình duyệt',
        sfxTitleMute: 'Tắt âm thanh tương tác (Mute SFX)',
        mixerAria: 'Chỉnh âm lượng SFX và nhạc nền',
        mixerTitle: 'Chỉnh âm lượng SFX & BGM',
        mixerHeading: 'BỘ CHỈNH ÂM LƯỢNG',
        sfxVolLabel: 'SFX VOL',
        sfxVolAria: 'Âm lượng hiệu ứng SFX',
        bgmVolLabel: 'BGM VOL',
        audioUnlockPrompt: 'CHẠM ĐỂ BẬT ÂM THANH',
        langSwitchAria: 'Chuyển sang Tiếng Anh (Switch to English)',
        langSwitchTitle: 'Chuyển ngôn ngữ Tiếng Việt / English',
      },
      story: {
        s0Title: 'Chào bạn, tôi là Trần Nhật Phúc — hay gọi là Nor.',
        s0Sub: 'Sinh viên Công nghệ Thông tin tại PTIT, Hà Nội · hostbynor.id.vn',
        s0ScrollPrompt: 'CUỘN XUỐNG ĐỂ XEM TIẾP ▼',
        s0JumpProjects: 'XEM THẲNG PHẦN CHUYÊN MÔN',
        s1Eyebrow: '01 · VỀ CÁI TÊN',
        s1Title: 'Từ Noir rút gọn thành Nor.',
        s1BodyBefore: 'Trước đây tôi hay dùng nickname Noir. Sau này bỏ bớt chữ ',
        s1BodyAfter:
          ' cho ngắn gọn, dễ nhớ — giữ lại chấm đỏ và dấu gạch dưới cho vui mắt giống con trỏ terminal.',
        s1Sub:
          'Phần nền tối này giới thiệu ngắn về bản thân tôi. Cuộn qua nền sáng phía dưới sẽ là phần chuyên môn: dự án, kinh nghiệm, chứng chỉ và giải thưởng.',
        s2Eyebrow: '02 · ĐÔI NÉT VỀ TÔI',
        s2Title: 'Học, làm và lớn lên ở Việt Nam.',
        s2Milestones: [
          {
            title: 'Bắt đầu từ Tin học & Robotics hồi phổ thông',
            detail:
              'Thích lập trình từ những bài toán thuật toán đầu tiên và vài mô hình phần cứng nhỏ cùng đội tuyển ở trường.',
          },
          {
            title: 'Sinh viên CNTT tại PTIT',
            detail:
              'Hiện đang học tại Học viện Công nghệ Bưu chính Viễn thông, thích học qua việc tự tay dựng sản phẩm thật.',
          },
          {
            title: 'Hoạt động CLB & thực tập sớm',
            detail:
              'Từng phụ trách chuyên môn ở CLB Lập trình IU và đi thực tập sớm tại RIPT – PTIT để va chạm với bài toán thực tế.',
          },
        ],
        s3Eyebrow: '03 · CÁCH TÔI TIẾP CẬN VẤN ĐỀ',
        s3Title: 'Thích nhìn một việc đủ ba góc.',
        s3Pillars: [
          {
            index: '01',
            title: 'Hiểu đúng trước khi làm',
            detail:
              'Tôi thường hỏi kỹ mục đích và phạm vi trước khi mở máy code, tránh làm nhiều nhưng lệch nhu cầu.',
          },
          {
            index: '02',
            title: 'Tự tay dựng từ đầu tới cuối',
            detail:
              'Thích cảm giác nối trọn một tính năng từ giao diện, logic backend cho tới cơ sở dữ liệu.',
          },
          {
            index: '03',
            title: 'Để ý cả phần vận hành sau đó',
            detail:
              'Một sản phẩm chạy tốt trên máy cá nhân chưa đủ — cần dễ cài đặt, có log rõ và dễ sửa khi phát sinh lỗi.',
          },
        ],
        s4Eyebrow: '04 · NGOÀI GIỜ HỌC & LÀM',
        s4Title: 'Vài thứ tôi hay dành thời gian.',
        s4Notes: [
          {
            tag: 'NGOẠI NGỮ',
            title: 'Học tiếng Nhật & giao tiếp quốc tế',
            detail:
              'Ngoài tiếng Anh, tôi đang học tiếng Nhật nghiêm túc với mục tiêu làm việc trực tiếp cùng các đội kỹ thuật Việt – Nhật.',
          },
          {
            tag: 'CỘNG ĐỒNG',
            title: 'Chia sẻ & tổ chức workshop ở CLB',
            detail:
              'Thích soạn tài liệu ngắn gọn và cùng các bạn sinh viên thực hành Linux, Git, Docker hay dựng web cơ bản.',
          },
          {
            tag: 'TỰ MÀY MÒ',
            title: 'Nghịch homelab & Raspberry Pi',
            detail:
              'Rảnh rỗi hay tự dựng các dịch vụ nhỏ trên Raspberry Pi và tên miền hostbynor.id.vn để hiểu mạng và server hoạt động ra sao.',
          },
        ],
        s4Hint: 'Cuộn tiếp để xem phần chuyên môn và các dự án chi tiết ở nền sáng phía dưới.',
        s5Eyebrow: '05 · PHONG CÁCH LÀM VIỆC',
        s5Title: 'Rõ ràng và vừa đủ.',
        s5Body:
          'Tôi không thích làm mọi thứ phức tạp hơn mức cần thiết. Dù làm một mình hay làm nhóm, tôi ưu tiên trao đổi thẳng thắn, viết tài liệu gọn gàng và giữ tiến độ đều đặn.',
        s5NoiseFading: 'SẮP CHUYỂN SANG PHẦN CHUYÊN MÔN...',
        s6Eyebrow: '06 · MỘT CHI TIẾT NHỎ',
        s6Title: 'NOR(0, 0) = 1',
        s6Body:
          'Tình cờ tên gọi Nor trùng với cổng logic NOR trong kỹ thuật số — một cổng rất cơ bản nhưng có thể ghép lại thành mọi mạch logic khác.',
        s6Sub: 'Đó cũng là lý do tôi chọn hình cổng NOR làm dấu hiệu chuyển cảnh cho trang cá nhân này.',
        s7Eyebrow: '07 · PHẦN CHUYÊN MÔN',
        s7Title: 'Dự án, kinh nghiệm & dấu mốc.',
        s7Sub:
          'Từ đây là hồ sơ công việc của tôi: các dự án đã triển khai, vai trò chuyên môn, kinh nghiệm tại RIPT – PTIT, học vấn, chứng chỉ và giải thưởng.',
        s7CtaProjects: 'XEM DỰ ÁN ▼',
        s7CtaCv: 'XEM & IN CV',
        s7CtaContact: 'LIÊN HỆ',
      },
      archive: {
        sec1Eyebrow: '01 · DỰ ÁN ĐÃ LÀM (*.HOSTBYNOR.ID.VN)',
        sec1Title: 'Các dự án triển khai thực tế.',
        sec1Sub:
          'Từ Blockchain Hyperledger Fabric, hệ thống thư viện chuẩn BRD/SRS, sản phẩm Top 10 KMAC 2025 tới hạ tầng CI/CD và ELK Stack.',
        filterAria: 'Lọc dự án theo vai trò',
        filterAll: 'Tất cả',
        showingPrefix: 'HIỂN THỊ',
        showingUnit: 'DỰ ÁN',
        viewTapeBtn: 'XEM CHI TIẾT',
        sec2Eyebrow: '02 · CHUYÊN MÔN CỐT LÕI',
        sec2Title: 'Ba vai trò tôi thường đảm nhận.',
        sec3Eyebrow: '03 · KINH NGHIỆM, CHỨNG CHỈ & GIẢI THƯỞNG',
        sec3Title: 'PTIT, RIPT, CLB IU, chứng chỉ & các dấu mốc.',
        sec3Sub:
          'Kết hợp thực chiến hạ tầng & phần mềm tại RIPT – PTIT, hợp tác quốc tế cùng Đại học Công nghệ Fukuoka (Nhật Bản) và hoạt động chuyên môn tại CLB Lập trình IU.',
        experienceLabel: 'KINH NGHIỆM THỰC TẾ',
        educationLabel: 'HỌC VẤN',
        languagesCertsLabel: 'CHỨNG CHỈ & NGOẠI NGỮ',
        tableYear: 'NĂM',
        tableAward: 'GIẢI THƯỞNG / GHI NHẬN',
        tableRole: 'VAI TRÒ',
        sec5Eyebrow: '05 · LIÊN HỆ',
        sec5Title: 'Bắt đầu một cuộc trò chuyện.',
        sec5Sub:
          'Sẵn sàng trao đổi về cơ hội thực tập / cộng tác DevOps, Backend/Full-Stack, Business Analyst hoặc định hướng BrSE Việt – Nhật.',
        emailLabel: 'EMAIL',
        phoneLabel: 'ĐIỆN THOẠI',
        locationLabel: 'ĐỊA ĐIỂM',
        githubLabel: 'GITHUB',
        cvLabel: 'HỒ SƠ CV',
        cvAction: 'Xem & In bản nền ngà',
        copyEmailAria: 'Sao chép địa chỉ email',
        copied: 'ĐÃ CHÉP',
        copy: 'CHÉP',
        formConfirmedBadge: '● ĐÃ GHI NHẬN LỜI NHẮN',
        formThanksPrefix: 'Cảm ơn',
        formConfirmBodyBefore: 'Lời nhắn về chủ đề “',
        formConfirmBodyMiddle: '” đã được ghi nhận. Tôi sẽ phản hồi lại địa chỉ ',
        formConfirmBodyAfter: ' trong thời gian sớm nhất.',
        formSendAnother: 'GỬI LỜI NHẮN KHÁC',
        formNameLabel: 'TÊN CỦA BẠN *',
        formNamePlaceholder: 'Nguyễn Văn A',
        formEmailLabel: 'EMAIL *',
        formEmailPlaceholder: 'ban@congty.vn',
        formTopicLabel: 'CHỦ ĐỀ',
        formTopics: {
          hiring: 'Tuyển dụng / Thực tập',
          freelance: 'Dự án Freelance',
          collab: 'Hợp tác kỹ thuật / Nghiên cứu',
          hello: 'Chào hỏi / Kết nối',
        },
        formMessageLabel: 'LỜI NHẮN *',
        formMessagePlaceholder: 'Chia sẻ ngắn gọn về vị trí, dự án hoặc ý tưởng bạn muốn trao đổi...',
        formOrEmailPrefix: 'Hoặc gửi thẳng tới',
        formSubmitBtn: 'GỬI LỜI NHẮN',
        rewindTop: 'LÊN ĐẦU TRANG',
      },
      brand: {
        eyebrow: '04 · HỆ NHẬN DIỆN & ẤN PHẨM',
        title: 'Một ngôn ngữ thị giác xuyên suốt.',
        sub: 'Hệ thống chữ, bảng màu và bố cục dùng chung cho website, CV bản in và các subdomain dự án.',
        downloadDark: 'TẢI LOGO SVG (TỐI)',
        downloadLight: 'TẢI LOGO SVG (NGÀ)',
        copyColorAriaPrefix: 'Sao chép mã màu',
        copied: 'ĐÃ CHÉP',
        type1Sample: 'Bớt một chữ',
        type1Desc: 'Tiêu đề và giọng kể điện ảnh.',
        type2Sample: 'Rõ ràng, dễ đọc',
        type2Desc: 'Nội dung tiếng Việt chuẩn dấu & tiếng Anh sắc nét.',
        type3Desc: 'Lớp máy quay 2000 & nhãn kỹ thuật ngắn.',
        capAvatar: 'Avatar mạng xã hội & Favicon rút gọn (“n_•”)',
        capCardFront: 'Danh thiếp mặt trước · Nền Noir + dòng quét mảnh',
        capCardBackRole: 'PTIT · RIPT · Phó Chủ nhiệm CLB IU',
        capCardBack: 'Danh thiếp mặt sau & CV · Nền ngà bỏ hết nhiễu để in',
        capSlideHeadline: 'Trần Nhật Phúc — Developer, DevOps & Business Analyst.',
        capSlide: 'Ảnh bìa GitHub README / Hồ sơ năng lực / Bìa slide thuyết trình',
        capSubdomainSlug: '/ ten-du-an',
        capSubdomainBack: '← VỀ TRANG CHÍNH',
        capSubdomainTitle: 'Không gian tự do cho từng dự án.',
        capSubdomainDesc: 'Giữ thanh đầu trang & favicon “n_•”, phần thân tùy biến theo sản phẩm.',
        capSubdomain: 'Thanh liên kết chuẩn cho mọi subdomain *.hostbynor.id.vn',
      },
      menu: {
        dialogAria: 'Menu điều hướng Nor',
        closeBtn: 'ĐÓNG ✕',
        bgmDeckTitle: 'BĂNG NHẠC NỀN',
        bgmPlaying: 'ĐANG PHÁT',
        bgmPaused: 'TẠM DỪNG',
        bgmDefaultTrack: 'Noir Lo-Fi Ambient (Fmaj7 · Mặc định)',
        bgmVolLabel: 'BGM VOL',
        bgmVolAria: 'Âm lượng nhạc nền',
        sfxVolLabel: 'SFX VOL',
        sfxVolAria: 'Âm lượng hiệu ứng SFX',
        bgmChooseFile: 'CHỌN FILE NHẠC',
        bgmDefaultBtn: 'MẶC ĐỊNH',
        bgmDefaultTitle: 'Quay lại nhạc nền mặc định',
        tabsAria: 'Các mục chính',
        tabs: [
          { id: 'projects', label: 'Dự án' },
          { id: 'awards', label: 'Kinh nghiệm & Giải thưởng' },
          { id: 'story', label: 'Giới thiệu' },
          { id: 'brand', label: 'Nhận diện' },
          { id: 'contact', label: 'Liên hệ' },
        ],
        projectsNote:
          'Mỗi dự án triển khai trên một subdomain riêng của hostbynor.id.vn và có thể xem hồ sơ chi tiết ngay tại đây.',
        projectsAction: 'MỞ KHO LƯU TRỮ DỰ ÁN →',
        awardsAction: 'XEM CHI TIẾT HÀNH TRÌNH →',
        storyArchiveTitle: '08 · PHẦN CHUYÊN MÔN & HỒ SƠ',
        storyArchiveSub: 'Nền sáng · Dự án · Kinh nghiệm · Chứng chỉ · Giải thưởng',
        brandDescBefore: 'Hệ nhận diện “',
        brandDescAfter:
          '” dùng xuyên suốt cho website, subdomain dự án, CV giấy ngà, danh thiếp và ảnh bìa GitHub.',
        brandAction: 'MỞ BỘ ẤN PHẨM & TẢI SVG →',
        contactEmail: 'Email',
        contactPhone: 'Điện thoại',
        contactGithub: 'GitHub',
        contactCv: 'Hồ sơ CV',
        contactCvAction: 'XEM & IN BẢN NỀN NGÀ ↗',
        contactMessageAction: 'GỬI LỜI NHẮN TRỰC TIẾP →',
        copied: 'ĐÃ CHÉP',
        copy: 'CHÉP',
      },
      projectModal: {
        dialogAriaPrefix: 'Chi tiết dự án',
        backHome: 'VỀ HOSTBYNOR.ID.VN',
        closeAria: 'Đóng chi tiết dự án',
        subdomainLabel: 'SUBDOMAIN TRIỂN KHAI',
        copiedUrl: 'ĐÃ SAO CHÉP',
        copyUrl: 'SAO CHÉP URL',
        openSubdomain: 'MỞ SUBDOMAIN',
        step1: '01 · BÀI TOÁN',
        step2: '02 · QUYẾT ĐỊNH',
        step3: '03 · KẾT QUẢ',
        stackLabel: 'CÔNG CỤ & HẠ TẦNG',
        closeTape: 'ĐÓNG BĂNG ✕',
      },
      cvModal: {
        dialogAria: 'Hồ sơ năng lực (CV) của Trần Nhật Phúc',
        printBtn: 'IN / LƯU PDF',
        closeAria: 'Đóng bản xem CV',
        summaryHeading: 'TÓM TẮT HỒ SƠ',
        educationHeading: 'HỌC VẤN',
        skillsHeading: 'NĂNG LỰC KỸ THUẬT',
        experienceHeading: 'KINH NGHIỆM THỰC TẾ',
        projectsHeading: 'DỰ ÁN TIÊU BIỂU (*.HOSTBYNOR.ID.VN)',
        leadershipHeading: 'HOẠT ĐỘNG LÃNH ĐẠO',
        awardsHeading: 'GIẢI THƯỞNG & HỌC BỔNG',
        certsLanguagesHeading: 'CHỨNG CHỈ & NGOẠI NGỮ',
        certificationLabel: 'Chứng chỉ',
        languagesLabel: 'Ngoại ngữ',
      },
      notFound: {
        osdStatus: 'NO SIGNAL',
        osdChannel: 'CH 04 · 404',
        eyebrow: '404 · MẤT TÍN HIỆU',
        title: 'Không tìm thấy trang này.',
        bodyBefore: 'Đường dẫn ',
        bodyAfter: ' không tồn tại hoặc đã được chuyển sang địa chỉ khác.',
        ctaHome: 'VỀ TRANG CHÍNH',
        ctaProjects: 'XEM DỰ ÁN',
        ctaContact: 'LIÊN HỆ',
        canvasAria:
          'Hoạt ảnh sóng tín hiệu tối giản đứt quãng thành các hạt sáng mờ trên nền tối tượng trưng cho lỗi 404 mất tín hiệu',
        documentTitle: '404 · Không tìm thấy trang — Nor (Trần Nhật Phúc)',
      },
      loader: {
        osdChannel: 'LOAD · CH 00',
        initializing: 'ĐANG KHỞI TẠO...',
        subline: 'Đang nạp phông chữ & khung hình đầu tiên',
        statusAria: 'Đang khởi tạo nội dung trang cá nhân',
      },
      awardImagesAlt: {
        'aw-1': 'Top 10 Chung kết Toàn quốc KMAC 2025 với sản phẩm CareerVerse',
        'aw-2': 'Giải Tiềm năng và Điều phối Ban Tổ chức AI Challenge 2025 (AIC 2025)',
        'aw-3': 'Hoạt động điều hành và workshop kỹ thuật Câu lạc bộ Lập trình IU tại PTIT',
        'aw-4': 'Học bổng Đầu vào 100% học phí tại Học viện Công nghệ Bưu chính Viễn thông PTIT',
        'aw-5': 'Ba Giải Nhì Cấp Tỉnh: HSG Tin học, Robotics và Khoa học Kỹ thuật',
      },
    },
  },

  en: {
    owner: {
      fullName: 'Tran Nhat Phuc',
      alias: 'Nor',
      originName: 'Noir',
      domain: 'hostbynor.id.vn',
      education: 'Posts and Telecommunications Institute of Technology (PTIT)',
      degree: 'B.S. in Information Technology (Application-Oriented Program – UDU)',
      graduation: 'Expected Graduation: 2027',
      gpa: 'GPA: 3.55 / 4.00',
      scholarship: '100% PTIT Full Entrance Merit Scholarship',
      leadership: 'Vice President — IU Programming Club (2024 – 2025)',
      rolesLine: 'Developer · DevOps · Business Analyst',
      summary:
        'IT undergraduate at PTIT (GPA 3.55/4.00, 100% Full Entrance Merit Scholarship) with hands-on experience across Docker/CI-CD infrastructure, Full-Stack & Backend engineering (NestJS, Spring Boot, React, Next.js, FastAPI), and Technical Business Analysis (BRD/SRS, BPMN, UML, Vietnam–Japan BrSE trajectory).',
      conceptMotto: 'Minimal & clear',
      location: 'Hanoi, Vietnam',
      phone: '(+84) 862 318 819',
      phoneHref: 'tel:+84862318819',
      email: 'noir.phuc@gmail.com',
      githubUrl: 'https://github.com/Nor262',
      githubHandle: 'github.com/Nor262',
      certification: 'Qualcomm L2Pro Vietnam — Intellectual Property & Security Fundamentals (Dec 2025)',
      languages: [
        'English: Aptis B2 (Professional working proficiency & cross-border technical collaboration)',
        'Japanese: JLPT N4 level (Intensive N4–N2 track, targeting JLPT N3 in 2026–2027 · BrSE trajectory)',
        'Vietnamese: Native',
      ],
    },
    storyScenes: [
      { index: 0, id: 's0', code: '00', name: 'INTRO', shapeLabel: 'Particles form “noir”', noiseLevel: 'Highest' },
      { index: 1, id: 's1', code: '01', name: 'THE NAME', shapeLabel: 'Shortened from Noir to Nor', noiseLevel: 'High' },
      { index: 2, id: 's2', code: '02', name: 'BACKGROUND', shapeLabel: 'Flag of Vietnam waving in 3D space', noiseLevel: 'Medium' },
      { index: 3, id: 's3', code: '03', name: 'PERSPECTIVE', shapeLabel: 'Three nested orbital rings', noiseLevel: 'Medium' },
      { index: 4, id: 's4', code: '04', name: 'BEYOND CODE', shapeLabel: 'Circuit board, あ, coding laptop, gamepad & skateboard', noiseLevel: 'Medium' },
      { index: 5, id: 's5', code: '05', name: 'STYLE', shapeLabel: 'Particles settle into a calm wave', noiseLevel: 'Low' },
      { index: 6, id: 's6', code: '06', name: 'NOR GATE', shapeLabel: 'Universal NOR logic gate symbol', noiseLevel: 'Minimal' },
      { index: 7, id: 's7', code: '07', name: 'WORK', shapeLabel: 'Transition into the light professional portfolio', noiseLevel: 'Off' },
    ],
    experiences: [
      {
        id: 'exp-ript',
        period: '09/2024 – Present',
        organization: 'Research Institute of Posts and Telecoms (RIPT) – PTIT',
        role: 'Infrastructure, Full-Stack/Backend & Technical BA Intern (Odoo & Blockchain Team)',
        location: 'Hanoi, Vietnam',
        highlights: [
          'Operated and automated containerized Open edX infrastructure via Tutor and Docker Compose; authored ops scripts (env.sh, scheduler.py) streamlining environment provisioning.',
          'Engineered Hyperledger Fabric 2.5.x + Fabric CA networks integrated with a NestJS API gateway, IPFS storage, Keycloak SSO (SSO Slink), and dynamic RBAC middleware.',
          'Built React/Vite interfaces for PTIT LMS and designed IoT smart home telemetry ingestion pipelines into Elasticsearch.',
        ],
      },
      {
        id: 'exp-greenvision',
        period: '12/2024 – 03/2025',
        organization: 'GreenVision Project (International Collaboration PTIT – FIT Japan)',
        role: 'Systems, Full-Stack & Technical BA Contributor',
        location: 'Hanoi · In partnership with Fukuoka Institute of Technology (FIT)',
        highlights: [
          'Containerized Python computer-vision services alongside FastAPI/Node.js APIs in Docker for reproducible environments across Vietnam and Japan teams.',
          'Built a real-time React monitoring dashboard backed by indexed PostgreSQL schemas for vision analytics results.',
          'Elicited technical requirements in English and served as a cross-team technical bridge (BrSE trajectory) aligning deliverables between PTIT and FIT.',
        ],
      },
    ],
    projects: [
      {
        id: 'degree-chain',
        tapeCode: 'TAPE 01',
        slug: 'degree-chain',
        subdomain: 'degree.hostbynor.id.vn',
        title: 'Academic Degree Verification System on Blockchain',
        year: '2025',
        roles: ['Business Analyst', 'Developer', 'DevOps'],
        summary:
          'Tamper-resistant diploma issuance and verification platform built with Hyperledger Fabric 2.5.x, IPFS, NestJS, and React.',
        problem:
          'Manual academic diploma verification is slow and vulnerable to document tampering, while bootstrapping a multi-org Hyperledger Fabric network manually took 45 minutes per rebuild.',
        decision:
          'Specified multi-role issuance and verification workflows; built a NestJS gateway hashing diploma PDFs to IPFS and anchoring immutable metadata on Fabric chaincode, wrapped in modular Bash automation and Docker Compose.',
        outcome:
          'Cut Hyperledger Fabric cluster startup from 45 minutes down to under 3 minutes while delivering instant, verifiable credential checks with strict RBAC.',
        metrics: [
          { label: 'Fabric Cluster Startup', value: '< 3 min' },
          { label: 'Provisioning Reduction', value: '45m → 3m' },
          { label: 'Storage & Trust Layer', value: 'IPFS + Fabric' },
        ],
        stack: ['Hyperledger Fabric 2.5', 'NestJS', 'React', 'IPFS', 'Docker Compose', 'Bash'],
        status: 'RIPT · PTIT',
        featuredInStory: true,
      },
      {
        id: 'nlms',
        tapeCode: 'TAPE 02',
        slug: 'nlms',
        subdomain: 'nlms.hostbynor.id.vn',
        title: 'NLMS — Campus Library Management System',
        year: '2025',
        roles: ['Business Analyst', 'Developer'],
        summary:
          'Enterprise-grade campus library system anchored by BRD/SRS v2.0 specifications, Spring Boot 3.x, React, and 3NF PostgreSQL.',
        problem:
          'Concurrent borrowing of final book copies caused race conditions, inconsistent overdue fine calculations, and recurring feature creep outside core library workflows.',
        decision:
          'Authored BRD/SRS v2.0 with normalized 3NF UML/ERD models and deliberate scope rationalization. Enforced 5-book/30-day loan rules, conditional 7–14 day renewals, 20% overdue fines, and Hibernate optimistic concurrency locking.',
        outcome:
          'Eliminated simultaneous loan conflicts and maintained 100% traceability from business requirements down to JPA transactions.',
        metrics: [
          { label: 'Schema Design', value: 'PostgreSQL 3NF' },
          { label: 'Loan Cap / Overdue Fine', value: '5 books · 20%' },
          { label: 'Specification Suite', value: 'BRD/SRS v2.0' },
        ],
        stack: ['Spring Boot 3.x', 'Java', 'React', 'PostgreSQL', 'Hibernate / JPA', 'UML / ERD'],
        status: 'Production-Ready',
        featuredInStory: true,
      },
      {
        id: 'careerverse',
        tapeCode: 'TAPE 03',
        slug: 'careerverse',
        subdomain: 'careerverse.hostbynor.id.vn',
        title: 'CareerVerse — Interactive Career Orientation Platform',
        year: '2025',
        roles: ['Developer', 'Business Analyst'],
        summary:
          'Interactive skill assessment and personalized career roadmap web platform — Top 10 National Finalist at KMAC 2025.',
        problem:
          'University students struggle to map classroom coursework to concrete role competencies and actionable learning paths.',
        decision:
          'Designed an end-to-end assessment journey in Next.js, React, TypeScript, and Tailwind CSS featuring multi-axis skill radar charts and tailored progression roadmaps.',
        outcome:
          'Earned Top 10 National Finalist recognition at KMAC 2025 Innovation Challenge for its clarity, interactive visualizations, and practical career guidance.',
        metrics: [
          { label: 'KMAC 2025 Placement', value: 'Top 10 National' },
          { label: 'Competency View', value: 'Radar Charts' },
          { label: 'Web Architecture', value: 'Next.js + TS' },
        ],
        stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Data Visualization'],
        status: 'Top 10 KMAC 2025',
        featuredInStory: true,
      },
      {
        id: 'cicd-smart-home',
        tapeCode: 'TAPE 04',
        slug: 'ops-elk',
        subdomain: 'ops.hostbynor.id.vn',
        title: 'Production CI/CD & Smart Home ELK Telemetry',
        year: '2025',
        roles: ['DevOps', 'Developer'],
        summary:
          'Automated GitHub Actions + Nginx TLS rollback pipelines paired with Raspberry Pi Home Assistant and ELK observability.',
        problem:
          'Manual deployments risked downtime on bad releases, while distributed IoT smart home sensor telemetry lacked centralized alerting and historical indexing.',
        decision:
          'Built multi-stage Docker pipelines publishing to GHCR with SSH auto-rollback and Let’s Encrypt Nginx TLS. Connected Raspberry Pi 3, Home Assistant, and Z-Wave devices into ELK Stack and Prometheus/Grafana.',
        outcome:
          'Delivered repeatable automated deployments, centralized sensor observability, and automatic rollback on failed healthchecks.',
        metrics: [
          { label: 'Release & Transport', value: 'GHCR + TLS' },
          { label: 'Observability Stack', value: 'ELK + Grafana' },
          { label: 'Failure Recovery', value: 'Auto-Rollback' },
        ],
        stack: ['GitHub Actions', 'Docker', 'Nginx', 'Linux', 'ELK Stack', 'Prometheus', 'Grafana', 'Raspberry Pi'],
        status: 'Core Infrastructure',
      },
      {
        id: 'lovio',
        tapeCode: 'TAPE 05',
        slug: 'lovio',
        subdomain: 'lovio.hostbynor.id.vn',
        title: 'Lovio — Mobile Relationship & Wellbeing App',
        year: '2025',
        roles: ['Business Analyst', 'Developer'],
        summary:
          'Cross-platform couple wellbeing app spanning 7 core modules (Love Quest, mood prompts) built with SRS v2.0, React Native, and FastAPI.',
        problem:
          'Consumer wellbeing apps frequently suffer from scope bloat and misalignment between Figma user flows and backend API contracts.',
        decision:
          'Authored SRS v2.0 across 7 cohesive modules, crafted interactive Figma flows, and co-developed the React Native (Expo) mobile client backed by FastAPI and PostgreSQL.',
        outcome:
          'Delivered a clean, extensible MVP with seamless parity between specification, UI prototypes, and production APIs.',
        metrics: [
          { label: 'Core Scope', value: '7 Modules' },
          { label: 'Product Artifacts', value: 'SRS v2.0 + Figma' },
          { label: 'App Stack', value: 'Expo + FastAPI' },
        ],
        stack: ['React Native', 'Expo', 'FastAPI', 'PostgreSQL', 'Figma', 'SRS v2.0'],
        status: 'MVP Complete',
      },
    ],
    awards: [
      {
        id: 'aw-1',
        year: '2025',
        title: 'Top 10 National Finalist — KMAC 2025 Innovation Challenge (CareerVerse)',
        tier: 'Top 10 National',
        organizer: 'KMAC 2025 Innovation Challenge',
        role: 'Full-Stack Dev & BA',
        note: 'Built CareerVerse, an interactive career orientation platform featuring assessment workflows, skill radar charts, and tailored roadmaps.',
      },
      {
        id: 'aw-2',
        year: '2025',
        title: 'Potential Award & Organizing Coordinator — AI Challenge 2025 (AIC 2025)',
        tier: 'Potential Award',
        organizer: 'AI Challenge 2025 · PTIT',
        role: 'Awardee & OC Coordinator',
        note: 'Won the Potential Award while coordinating competition rules, scoring rubrics, and technical briefings for participating teams.',
      },
      {
        id: 'aw-3',
        year: '2024–2025',
        title: 'Vice President — IU Programming Club (PTIT)',
        tier: 'Club Leadership',
        organizer: 'Posts & Telecoms Institute of Technology (PTIT)',
        role: 'Vice President',
        note: 'Led hands-on workshops on Linux, Git, Docker, React, Backend & requirements framing; maintained internal club servers and SSH sandboxes.',
      },
      {
        id: 'aw-4',
        year: '2024',
        title: '100% PTIT Full Entrance Merit Scholarship (GPA 3.55 / 4.00)',
        tier: '100% Scholarship',
        organizer: 'Posts & Telecoms Institute of Technology (PTIT)',
        role: 'IT Undergraduate (UDU)',
        note: 'Awarded full entrance tuition scholarship while maintaining a 3.55/4.00 GPA and pursuing the Vietnam–Japan BrSE track.',
      },
      {
        id: 'aw-5',
        year: '2022–2024',
        title: 'Triple 2nd Prize — Provincial Informatics Olympiad, Robotics & Science Fair',
        tier: '3× Provincial 2nd',
        organizer: 'Provincial Department of Education',
        role: 'Competition Team Member',
        note: '2nd Prize in Provincial Informatics Olympiad (2023–2024), 2nd Prize in Robotics (2022–2023), and 2nd Prize in Provincial Science & Engineering Fair (2022–2023).',
      },
    ],
    roleLoop: [
      {
        index: '01',
        title: 'Business Analyst',
        motto: 'Ask the right question first.',
        description:
          'Elicit clear requirements, author structured BRD/SRS and UML/ERD models, and rationalize scope early. Building toward a Vietnam–Japan Bridge Software Engineer (BrSE) role.',
        practices: [
          'BRD / SRS v2.0 & Scope Rationalization',
          'BPMN · UML · ERD (3NF) · Figma',
          'English (Aptis B2) · Japanese (JLPT N4→N3)',
          'PTIT – FIT Japan Cross-Border Collaboration',
        ],
      },
      {
        index: '02',
        title: 'Developer',
        motto: 'Build only what matters.',
        description:
          'Ship maintainable Full-Stack & Backend systems (NestJS, Spring Boot, FastAPI) paired with responsive web and mobile interfaces (React, Next.js, React Native).',
        practices: [
          'TypeScript · React · Next.js · React Native',
          'NestJS · Spring Boot 3.x · FastAPI · Node.js',
          'PostgreSQL · Elasticsearch · IPFS',
          'Keycloak SSO · Dynamic RBAC · Optimistic Lock',
        ],
      },
      {
        index: '03',
        title: 'DevOps',
        motto: 'Keep it running quietly.',
        description:
          'Containerize workloads, automate zero-drama CI/CD with rollback, secure Nginx TLS edges, and wire centralized ELK/Prometheus observability.',
        practices: [
          'Docker · Docker Compose · Linux · Bash',
          'GitHub Actions · GHCR · Auto-Rollback',
          'Nginx SSL/TLS · Open edX (Tutor) · Fabric 2.5',
          'ELK Stack · Prometheus · Grafana · Raspberry Pi',
        ],
      },
    ],
    brandSwatches: [
      { name: 'Noir', hex: '#0B0B0C', usage: 'Primary dark canvas', textColor: '#E9E7E0' },
      { name: 'Charcoal', hex: '#1B1B1E', usage: 'Elevated dark surface', textColor: '#E9E7E0' },
      { name: 'Graphite', hex: '#55575A', usage: 'Secondary ink on light', textColor: '#E9E7E0' },
      { name: 'LCD Silver', hex: '#A7ABA6', usage: 'Secondary ink on dark', textColor: '#0B0B0C' },
      { name: 'Ivory', hex: '#E9E7E0', usage: 'Paper surface & primary ink', textColor: '#0B0B0C' },
      { name: 'REC Red', hex: '#E5372B', usage: 'Accent < 5% viewport', textColor: '#E9E7E0' },
    ],
    ui: {
      hud: {
        menu: '☰ MENU',
        scenePrefix: 'SCENE',
        progressAria: 'Story reading progress',
        canvasAria:
          'Interactive 3D particle intro for Tran Nhat Phuc (Nor): moving from Noir to Nor, personal background, and perspective before opening into the light professional portfolio',
        noiseLabel: 'NOISE',
        noiseOn: 'ON',
        noiseOff: 'OFF',
        bgmOff: 'BGM OFF',
        bgmPlay: 'PLAY BGM',
        bgmOn: 'BGM',
        bgmAriaEnable: 'Enable background music',
        bgmAriaStart: 'Click to start background music',
        bgmAriaPause: 'Pause background music',
        bgmTitleEnable: 'Enable Noir Lo-Fi background music',
        bgmTitleStart: 'Click once to start background music',
        bgmTitlePause: 'Pause Noir Lo-Fi background music',
        bgmPlayingPrefix: 'Now playing',
        bgmClickToPause: 'Click to pause',
        sfxMute: 'MUTE',
        sfxEnable: 'ENABLE SFX',
        sfxOn: 'SFX',
        sfxAriaUnmute: 'Unmute UI sound effects',
        sfxAriaEnable: 'Enable UI sound effects',
        sfxAriaMute: 'Mute UI sound effects',
        sfxTitleUnmute: 'Unmute interactive sound effects',
        sfxTitleEnable: 'Click once to unlock browser audio',
        sfxTitleMute: 'Mute interactive sound effects',
        mixerAria: 'Adjust SFX and BGM volume levels',
        mixerTitle: 'Adjust SFX & BGM Volume',
        mixerHeading: 'AUDIO MIXER',
        sfxVolLabel: 'SFX VOL',
        sfxVolAria: 'Interactive SFX volume',
        bgmVolLabel: 'BGM VOL',
        langSwitchAria: 'Switch language to Vietnamese (Chuyển sang Tiếng Việt)',
        langSwitchTitle: 'Switch language between English and Vietnamese',
        audioUnlockPrompt: 'CLICK FOR SOUND',
      },
      story: {
        s0Title: 'Hi, I’m Tran Nhat Phuc — you can call me Nor.',
        s0Sub: 'IT student at PTIT in Hanoi · hostbynor.id.vn',
        s0ScrollPrompt: 'SCROLL TO CONTINUE ▼',
        s0JumpProjects: 'SKIP TO WORK',
        s1Eyebrow: '01 · THE NAME',
        s1Title: 'Shortened from Noir to Nor.',
        s1BodyBefore: 'I used to go by Noir online. Eventually I dropped the ',
        s1BodyAfter:
          ' to keep it short and easy to remember — keeping the dot and underscore like a simple terminal cursor.',
        s1Sub:
          'This dark section is a quick personal introduction. Once the page turns light below, it moves straight into projects, experience, certifications, and awards.',
        s2Eyebrow: '02 · A BIT ABOUT ME',
        s2Title: 'Studying and growing in Vietnam.',
        s2Milestones: [
          {
            title: 'Started with high-school CS & Robotics',
            detail:
              'Got hooked on programming through early algorithm problems and small hardware builds with my school team.',
          },
          {
            title: 'IT undergraduate at PTIT',
            detail:
              'Currently studying Information Technology at PTIT, learning best by building and shipping real things from scratch.',
          },
          {
            title: 'Student community & early practice',
            detail:
              'Helped run IU Programming Club workshops and started interning early at RIPT – PTIT to work on real systems.',
          },
        ],
        s3Eyebrow: '03 · HOW I THINK',
        s3Title: 'Looking at problems from three angles.',
        s3Pillars: [
          {
            index: '01',
            title: 'Understand the goal first',
            detail:
              'Before jumping into code, I like clarifying what people actually need so we avoid building the wrong thing.',
          },
          {
            index: '02',
            title: 'Build end-to-end',
            detail:
              'I enjoy connecting all the moving pieces — from interface and backend logic down to the data model.',
          },
          {
            index: '03',
            title: 'Care about life after launch',
            detail:
              'Working on localhost is only half of it; good setups are easy to deploy, inspect, and maintain.',
          },
        ],
        s4Eyebrow: '04 · BEYOND THE SCREEN',
        s4Title: 'A few things I spend time on.',
        s4Notes: [
          {
            tag: 'LANGUAGES',
            title: 'Studying Japanese for cross-border work',
            detail:
              'Alongside English, I am actively learning Japanese so I can collaborate directly between Vietnamese and Japanese teams.',
          },
          {
            tag: 'COMMUNITY',
            title: 'Workshops & mentoring at IU Club',
            detail:
              'I enjoy putting together practical notes and running hands-on Linux, Git, Docker, and web sessions with fellow students.',
          },
          {
            tag: 'HOMELAB',
            title: 'Tinkering with Raspberry Pi & self-hosting',
            detail:
              'In my spare time I run small personal services on a Raspberry Pi and hostbynor.id.vn to learn networking and Linux hands-on.',
          },
        ],
        s4Hint: 'Keep scrolling for the professional section, projects, and credentials below.',
        s5Eyebrow: '05 · WORKING STYLE',
        s5Title: 'Clear, steady, straightforward.',
        s5Body:
          'I prefer keeping things straightforward rather than overcomplicating them. Whether working solo or with a team, I value clear documentation, honest communication, and steady progress.',
        s5NoiseFading: 'MOVING INTO PROFESSIONAL WORK...',
        s6Eyebrow: '06 · A SMALL DETAIL',
        s6Title: 'NOR(0, 0) = 1',
        s6Body:
          'My nickname happens to match the NOR gate from digital logic — a simple fundamental block that can be combined to build any other logic circuit.',
        s6Sub: 'That felt like a fitting visual mark to bridge this intro into the technical side.',
        s7Eyebrow: '07 · PROFESSIONAL WORK',
        s7Title: 'Projects, experience & milestones.',
        s7Sub:
          'Below is the work half of the page: shipped projects, core roles, experience at RIPT – PTIT, education, certifications, and awards.',
        s7CtaProjects: 'VIEW PROJECTS ▼',
        s7CtaCv: 'OPEN PRINTABLE CV',
        s7CtaContact: 'CONTACT',
      },
      archive: {
        sec1Eyebrow: '01 · SHIPPED PROJECTS (*.HOSTBYNOR.ID.VN)',
        sec1Title: 'Projects built and deployed.',
        sec1Sub:
          'Spanning Hyperledger Fabric blockchain verification, BRD/SRS-driven enterprise systems, KMAC Top 10 web apps, and automated CI/CD + ELK infrastructure.',
        filterAria: 'Filter projects by role',
        filterAll: 'All',
        showingPrefix: 'SHOWING',
        showingUnit: 'PROJECTS',
        viewTapeBtn: 'VIEW DETAILS',
        sec2Eyebrow: '02 · CORE CAPABILITIES',
        sec2Title: 'Three roles I work across.',
        sec3Eyebrow: '03 · EXPERIENCE, CERTIFICATIONS & AWARDS',
        sec3Title: 'PTIT, RIPT, IU Club, certifications & milestones.',
        sec3Sub:
          'Hands-on infrastructure & software delivery at RIPT – PTIT, international engineering with Fukuoka Institute of Technology (Japan), and technical leadership at IU Programming Club.',
        experienceLabel: 'EXPERIENCE',
        educationLabel: 'EDUCATION',
        languagesCertsLabel: 'CERTIFICATION & LANGUAGES',
        tableYear: 'YEAR',
        tableAward: 'HONOR / RECOGNITION',
        tableRole: 'ROLE',
        sec5Eyebrow: '05 · CONTACT',
        sec5Title: 'Start a conversation.',
        sec5Sub:
          'Open to internships and collaborations across DevOps, Backend/Full-Stack Engineering, Business Analysis, and Vietnam–Japan BrSE tracks.',
        emailLabel: 'EMAIL',
        phoneLabel: 'PHONE',
        locationLabel: 'LOCATION',
        githubLabel: 'GITHUB',
        cvLabel: 'RESUME / CV',
        cvAction: 'Preview & Print Ivory Sheet',
        copyEmailAria: 'Copy email address',
        copied: 'COPIED',
        copy: 'COPY',
        formConfirmedBadge: '● MESSAGE RECORDED',
        formThanksPrefix: 'Thank you,',
        formConfirmBodyBefore: 'Your inquiry regarding “',
        formConfirmBodyMiddle: '” has been recorded. I will follow up at ',
        formConfirmBodyAfter: ' shortly.',
        formSendAnother: 'SEND ANOTHER MESSAGE',
        formNameLabel: 'YOUR NAME *',
        formNamePlaceholder: 'Alex Nguyen',
        formEmailLabel: 'EMAIL *',
        formEmailPlaceholder: 'you@company.com',
        formTopicLabel: 'TOPIC',
        formTopics: {
          hiring: 'Hiring / Internship',
          freelance: 'Freelance Project',
          collab: 'Technical / Research Collaboration',
          hello: 'Say Hello / Connect',
        },
        formMessageLabel: 'MESSAGE *',
        formMessagePlaceholder: 'Share a brief note about the role, project, or idea you would like to discuss...',
        formOrEmailPrefix: 'Or email directly at',
        formSubmitBtn: 'SEND MESSAGE',
        rewindTop: 'BACK TO TOP',
      },
      brand: {
        eyebrow: '04 · BRAND SYSTEM & ARTIFACTS',
        title: 'One cohesive visual language.',
        sub: 'Shared typography, color palette, and layout system across the main site, printable CV, and project subdomains.',
        downloadDark: 'DOWNLOAD SVG (DARK)',
        downloadLight: 'DOWNLOAD SVG (IVORY)',
        copyColorAriaPrefix: 'Copy hex color',
        copied: 'COPIED',
        type1Sample: 'Drop one letter',
        type1Desc: 'Display headlines and cinematic editorial voice.',
        type2Sample: 'Clear and readable',
        type2Desc: 'Crisp bilingual body copy in Vietnamese and English.',
        type3Desc: 'Y2K MiniDV camcorder HUD and compact technical metadata.',
        capAvatar: 'Social avatar & compact favicon mark (“n_•”)',
        capCardFront: 'Business card front · Noir matte + subtle CRT scanlines',
        capCardBackRole: 'PTIT · RIPT · IU Club Vice President',
        capCardBack: 'Business card back & CV · Clean ivory stock ready for print',
        capSlideHeadline: 'Tran Nhat Phuc — Developer, DevOps & Business Analyst.',
        capSlide: 'GitHub README banner / Portfolio cover / Technical presentation slide',
        capSubdomainSlug: '/ project-slug',
        capSubdomainBack: '← BACK TO MAIN',
        capSubdomainTitle: 'Dedicated room for every product.',
        capSubdomainDesc: 'Shared top bar and “n_•” favicon, with full layout freedom inside.',
        capSubdomain: 'Standard navigation bar for every *.hostbynor.id.vn subdomain',
      },
      menu: {
        dialogAria: 'Nor navigation menu',
        closeBtn: 'CLOSE ✕',
        bgmDeckTitle: 'AMBIENT TAPE DECK',
        bgmPlaying: 'PLAYING',
        bgmPaused: 'PAUSED',
        bgmDefaultTrack: 'Noir Lo-Fi Ambient (Fmaj7 · Default)',
        bgmVolLabel: 'BGM VOL',
        bgmVolAria: 'Background music volume',
        sfxVolLabel: 'SFX VOL',
        sfxVolAria: 'Interactive SFX volume',
        bgmChooseFile: 'LOAD AUDIO FILE',
        bgmDefaultBtn: 'DEFAULT',
        bgmDefaultTitle: 'Return to built-in ambient music',
        tabsAria: 'Main sections',
        tabs: [
          { id: 'projects', label: 'Projects' },
          { id: 'awards', label: 'Experience & Honors' },
          { id: 'story', label: 'About' },
          { id: 'brand', label: 'Identity' },
          { id: 'contact', label: 'Contact' },
        ],
        projectsNote:
          'Each project lives on its own hostbynor.id.vn subdomain with a complete architecture dossier available here.',
        projectsAction: 'OPEN PROJECT ARCHIVE →',
        awardsAction: 'VIEW FULL JOURNEY →',
        storyArchiveTitle: '08 · PROFESSIONAL WORK & ARCHIVE',
        storyArchiveSub: 'Light section · Projects · Experience · Certifications · Awards',
        brandDescBefore: 'The “',
        brandDescAfter:
          '” visual identity runs across the main site, project subdomains, printable ivory CV, business cards, and GitHub headers.',
        brandAction: 'OPEN BRAND SYSTEM & SVG KIT →',
        contactEmail: 'Email',
        contactPhone: 'Phone',
        contactGithub: 'GitHub',
        contactCv: 'Printable CV',
        contactCvAction: 'PREVIEW & PRINT IVORY CV ↗',
        contactMessageAction: 'SEND A DIRECT MESSAGE →',
        copied: 'COPIED',
        copy: 'COPY',
      },
      projectModal: {
        dialogAriaPrefix: 'Project details for',
        backHome: 'BACK TO HOSTBYNOR.ID.VN',
        closeAria: 'Close project details',
        subdomainLabel: 'DEPLOYED SUBDOMAIN',
        copiedUrl: 'COPIED URL',
        copyUrl: 'COPY URL',
        openSubdomain: 'OPEN SUBDOMAIN',
        step1: '01 · PROBLEM',
        step2: '02 · DECISION',
        step3: '03 · OUTCOME',
        stackLabel: 'STACK & INFRASTRUCTURE',
        closeTape: 'EJECT TAPE ✕',
      },
      cvModal: {
        dialogAria: 'Curriculum Vitae of Tran Nhat Phuc',
        printBtn: 'PRINT / SAVE PDF',
        closeAria: 'Close CV preview',
        summaryHeading: 'PROFESSIONAL SUMMARY',
        educationHeading: 'EDUCATION',
        skillsHeading: 'CORE TECHNICAL SKILLS',
        experienceHeading: 'PROFESSIONAL EXPERIENCE',
        projectsHeading: 'FEATURED PROJECTS (*.HOSTBYNOR.ID.VN)',
        leadershipHeading: 'LEADERSHIP & ACTIVITIES',
        awardsHeading: 'HONORS, SCHOLARSHIPS & AWARDS',
        certsLanguagesHeading: 'CERTIFICATION & LANGUAGES',
        certificationLabel: 'Certification',
        languagesLabel: 'Languages',
      },
      notFound: {
        osdStatus: 'NO SIGNAL',
        osdChannel: 'CH 04 · 404',
        eyebrow: '404 · LOST IN TRANSMISSION',
        title: 'This page could not be found.',
        bodyBefore: 'The path ',
        bodyAfter: ' does not exist or may have been moved.',
        ctaHome: 'RETURN HOME',
        ctaProjects: 'VIEW PROJECTS',
        ctaContact: 'CONTACT',
        canvasAria:
          'Subtle dark-themed lost-in-transmission signal wave dissolving into drifting monochrome particles',
        documentTitle: '404 · Page Not Found — Nor (Tran Nhat Phuc)',
      },
      loader: {
        osdChannel: 'LOAD · CH 00',
        initializing: 'INITIALIZING...',
        subline: 'Preparing typography and stage',
        statusAria: 'Initializing portfolio content',
      },
      awardImagesAlt: {
        'aw-1': 'Top 10 National Finalist at KMAC 2025 Innovation Challenge with CareerVerse',
        'aw-2': 'Potential Award and Organizing Coordinator at AI Challenge 2025 (AIC 2025)',
        'aw-3': 'Technical workshops and server leadership at IU Programming Club, PTIT',
        'aw-4': '100% Full Entrance Merit Scholarship at Posts and Telecommunications Institute of Technology (PTIT)',
        'aw-5': 'Triple 2nd Prize in Provincial Informatics Olympiad, Robotics, and Science Fair',
      },
    },
  },
};

export function getPortfolioContent(lang: Language): PortfolioContent {
  return PORTFOLIO_CONTENT[lang];
}

// Default Vietnamese exports preserved for backwards compatibility with unit tests & utilities
export const OWNER_PROFILE = PORTFOLIO_CONTENT.vi.owner;
export const STORY_SCENES = PORTFOLIO_CONTENT.vi.storyScenes;
export const EXPERIENCES = PORTFOLIO_CONTENT.vi.experiences;
export const PROJECTS = PORTFOLIO_CONTENT.vi.projects;
export const AWARDS = PORTFOLIO_CONTENT.vi.awards;
export const ROLE_LOOP = PORTFOLIO_CONTENT.vi.roleLoop;
export const BRAND_SWATCHES = PORTFOLIO_CONTENT.vi.brandSwatches;
