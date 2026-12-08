import type {
  AchievementBadge,
  CreativePuzzle,
  DailyChallenge,
  GameLevelConfig,
  GuessToolChallenge,
  MaterialModule,
  MemoryDeck,
  QuizCategory,
  QuizQuestion,
  VideoCategory,
  VideoLesson,
} from '../types/app';

function makeSvgBanner(title: string, subtitle: string, c1: string, c2: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
      <radialGradient id="glow" cx="72%" cy="32%" r="48%">
        <stop offset="0%" stop-color="#38D6FF" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#071A36" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="640" height="360" fill="url(#g)"/>
    <rect width="640" height="360" fill="url(#glow)"/>
    <g stroke="#38D6FF" stroke-opacity="0.22" fill="none">
      <circle cx="480" cy="140" r="88" stroke-width="2"/>
      <circle cx="480" cy="140" r="54" stroke-width="1.5" stroke-dasharray="8 6"/>
      <path d="M40 280 L220 280 L255 245 L590 245" stroke-width="1.5"/>
    </g>
    <g fill="#38D6FF" fill-opacity="0.8">
      <circle cx="480" cy="140" r="14"/>
      <circle cx="110" cy="84" r="4"/>
      <circle cx="560" cy="64" r="3"/>
      <circle cx="330" cy="52" r="3"/>
    </g>
    <text x="42" y="138" fill="#38D6FF" font-family="sans-serif" font-size="16" font-weight="800" letter-spacing="3">${subtitle}</text>
    <text x="42" y="182" fill="#FFFFFF" font-family="sans-serif" font-size="30" font-weight="800">${title}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const AVATAR_SVG = (() => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#071A36"/>
        <stop offset="100%" stop-color="#1677FF"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" rx="28" fill="url(#bg)"/>
    <circle cx="60" cy="46" r="21" fill="#FDE68A"/>
    <path d="M26 108 C26 82 94 82 94 108" fill="#38D6FF"/>
    <path d="M42 40 C42 24 78 24 78 40" fill="#102B55"/>
    <rect x="44" y="42" width="32" height="9" rx="4.5" fill="#071A36" stroke="#38D6FF" stroke-width="2"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
})();

export const ASSETS = {
  futuristicSplash: makeSvgBanner('STUDIO MULTIMEDIA 3D', 'FUTURISTIC PLAY ENGINE', '#071A36', '#1677FF'),
  futuristicQuestWorld: makeSvgBanner('MULTIMEDIA QUEST', 'ARCADE & PUZZLE ARENA', '#071A36', '#0E3A7A'),
  userAvatar: AVATAR_SVG,
};

export const MATERIAL_MODULES: MaterialModule[] = [
  {
    id: 'ch-1-intro',
    chapterNumber: 1,
    title: 'Konsep Dasar Multimedia',
    englishTitle: 'Introduction to Multimedia',
    subtitle: '5 Elemen Utama, Linear vs Interaktif, dan Peran Digital',
    durationMinutes: 6,
    xpReward: 40,
    coinsReward: 20,
    visualTag: 'Fondasi Digital',
    heroImage: makeSvgBanner('KONSEP MULTIMEDIA', 'CHAPTER 01 · FONDASI', '#071A36', '#1677FF'),
    summary:
      'Multimedia memadukan teks, grafis, audio, video, dan animasi secara terpadu melalui komputer atau perangkat mobile untuk menyampaikan informasi yang efektif dan interaktif.',
    keyPoints: [
      'Multimedia tersusun atas lima elemen inti: Teks, Gambar, Audio, Video, dan Animasi.',
      'Multimedia Linear berjalan satu arah tanpa kontrol pengguna (misal siaran TV & film).',
      'Multimedia Interaktif memberi kendali penuh kepada pengguna melalui navigasi, tombol, game, dan kuis.',
    ],
    sections: [
      {
        heading: 'Lima Elemen Multimedia',
        body: 'Setiap produk multimedia modern mengombinasikan teks sebagai penjelas konsep, citra visual untuk memperkuat daya ingat, audio sebagai atmosfer, video untuk demonstrasi nyata, serta animasi untuk mensimulasikan proses abstrak.',
        example: 'Aplikasi e-learning interaktif menggabungkan teks ringkas, video narasi, dan mini-game simulasi.',
      },
      {
        heading: 'Linear vs Non-Linear (Interaktif)',
        body: 'Pada sistem linear, urutan konten sudah tetap dari awal hingga akhir. Pada sistem interaktif (non-linear), pengguna bebas melompat antar bab, memilih jawaban kuis, dan memicu respons real-time.',
        example: 'MULTIMEDIA LEARN adalah contoh multimedia interaktif dengan XP, video, kuis, dan game.',
      },
    ],
    proTip: 'Padukan teks maksimal 30% dengan visual 70% agar informasi multimedia mudah dipindai otak dalam hitungan detik.',
  },
  {
    id: 'ch-2-typography',
    chapterNumber: 2,
    title: 'Teks & Tipografi Digital',
    englishTitle: 'Digital Typography & Hierarchy',
    subtitle: 'Anatomi Huruf, Keterbacaan Mobile, & Kontras',
    durationMinutes: 5,
    xpReward: 40,
    coinsReward: 20,
    visualTag: 'Visual Teks',
    heroImage: makeSvgBanner('TIPOGRAFI DIGITAL', 'CHAPTER 02 · HIERARKI', '#0A2248', '#1C64F2'),
    summary:
      'Tipografi menentukan seberapa cepat pengguna memahami pesan pada layar smartphone maupun antarmuka aplikasi interaktif.',
    keyPoints: [
      'Sans-serif seperti Inter dan Plus Jakarta Sans unggul untuk antarmuka UI mobile karena bentuknya bersih.',
      'Hierarki ukuran (Heading, Subheading, Body) menuntun mata pengguna secara otomatis.',
      'Rasio kontras minimal 4.5:1 menjaga keterbacaan di luar ruangan.',
    ],
    sections: [
      {
        heading: 'Keluarga Huruf & Fungsi',
        body: 'Serif memberi kesan editorial dan formal, Sans-serif memberi kesan modern dan tajam pada layar digital, sedangkan Monospace menjaga angka skor dan timer sejajar rapi.',
        example: 'Gunakan tabular-nums pada skor game dan hitung mundur kuis agar angka tidak bergeser.',
      },
      {
        heading: 'Spasi & Line Height',
        body: 'Jarak antarbaris (leading) 1.4–1.6 kali ukuran font mencegah paragraf terasa sesak pada layar smartphone selebar 390px.',
        example: 'Body text 14px dengan line-height 21px nyaman dibaca tanpa zoom.',
      },
    ],
    proTip: 'Batasi maksimal 2 jenis font dalam satu aplikasi agar tampilan tetap konsisten dan elegan.',
  },
  {
    id: 'ch-3-graphics',
    chapterNumber: 3,
    title: 'Desain Grafis & Citra Digital',
    englishTitle: 'Raster vs Vector Graphics',
    subtitle: 'Bitmap, Kurva Vektor, DPI/PPI, dan Model Warna',
    durationMinutes: 7,
    xpReward: 40,
    coinsReward: 20,
    visualTag: 'Desain Grafis',
    heroImage: makeSvgBanner('GRAFIS & CITRA', 'CHAPTER 03 · RASTER & VEKTOR', '#071A36', '#0EA5E9'),
    summary:
      'Memahami perbedaan gambar berbasis piksel (raster) dan berbasis persamaan matematis (vektor) serta penggunaan RGB vs CMYK.',
    keyPoints: [
      'Grafis Raster (JPEG, PNG, WebP) tersusun atas grid piksel dan cocok untuk foto realistis.',
      'Grafis Vektor (SVG, AI) tersusun atas titik dan kurva Bezier sehingga tajam di segala ukuran.',
      'Model RGB digunakan untuk layar digital (cahaya), sedangkan CMYK untuk cetak tinta.',
    ],
    sections: [
      {
        heading: 'Perbandingan Raster dan Vektor',
        body: 'Memperbesar foto raster melewati resolusi aslinya menghasilkan efek pecah (pixelated). Sebaliknya, ikon UI dan logo vektor dapat diperbesar ke ukuran baliho tanpa kehilangan ketajaman.',
        example: 'Ikon pesawat luar angkasa dan tombol aplikasi dibuat memakai vektor SVG agar ringan dan tajam.',
      },
      {
        heading: 'Model Warna RGB & HSL',
        body: 'Layar smartphone memancarkan gabungan cahaya Red, Green, dan Blue (RGB). Dalam desain UI, palet warna konsisten (Primary, Accent, Background) membangun identitas produk.',
        example: 'Kombinasi Midnight Navy #071A36 dan Neon Cyan #38D6FF menciptakan kesan teknologi modern.',
      },
    ],
    proTip: 'Ekspor aset UI dalam format SVG untuk ikon dan WebP/PNG terkompresi untuk foto.',
  },
  {
    id: 'ch-4-audio',
    chapterNumber: 4,
    title: 'Audio Digital & Desain Suara',
    englishTitle: 'Digital Audio & Sound Design',
    subtitle: 'Sampling Rate, Bit Depth, Backsound, dan SFX',
    durationMinutes: 6,
    xpReward: 40,
    coinsReward: 20,
    visualTag: 'Audio Studio',
    heroImage: makeSvgBanner('AUDIO DIGITAL', 'CHAPTER 04 · SOUND ENGINE', '#081F44', '#2563EB'),
    summary:
      'Audio digital mengubah gelombang suara analog menjadi data biner melalui proses sampling dan kuantisasi untuk musik latar dan efek interaktif.',
    keyPoints: [
      'Sampling Rate (Hz) menentukan jumlah cuplikan suara per detik; standar video/studio adalah 48 kHz.',
      'Bit Depth menentukan rentang dinamis suara (16-bit untuk CD, 24-bit untuk produksi studio).',
      'Backsound membangun emosi suasana, sedangkan SFX memberi umpan balik instan terhadap aksi.',
    ],
    sections: [
      {
        heading: 'Konversi Analog ke Digital (ADC)',
        body: 'Menurut Teorema Nyquist, frekuensi sampling harus minimal dua kali frekuensi suara tertinggi agar suara dapat direkonstruksi secara akurat.',
        example: 'Telinga manusia mendengar hingga 20 kHz, sehingga standar audio CD memakai 44.1 kHz.',
      },
      {
        heading: 'Peran Backsound & SFX dalam Game Edukasi',
        body: 'Musik latar yang dinamis menjaga fokus belajar maupun adrenalin bermain, sementara efek suara konfirmasi langsung memberi tahu apakah jawaban kuis benar atau salah.',
        example: 'Saat video pembelajaran diputar, backsound aplikasi otomatis berhenti agar narasi video terdengar jernih.',
      },
    ],
    proTip: 'Selalu pisahkan kontrol volume Musik Latar (BGM) dan Efek Suara (SFX) demi kenyamanan pengguna.',
  },
  {
    id: 'ch-5-video',
    chapterNumber: 5,
    title: 'Produksi & Editing Video',
    englishTitle: 'Digital Video Production',
    subtitle: 'Frame Rate (FPS), Resolusi, Codec, dan Teknik Cut',
    durationMinutes: 7,
    xpReward: 40,
    coinsReward: 20,
    visualTag: 'Sinematografi',
    heroImage: makeSvgBanner('VIDEO & EDITING', 'CHAPTER 05 · TIMELINE NLE', '#071A36', '#1D4ED8'),
    summary:
      'Video digital adalah rangkaian gambar diam berurutan dengan kecepatan frame per detik tertentu yang dipadukan dengan trek audio tersinkron.',
    keyPoints: [
      'Frame Rate 24 fps memberi nuansa sinematik, 30 fps standar presentasi, dan 60 fps mulus untuk aksi/game.',
      'Codec seperti H.264 dan VP9 memampatkan ukuran video besar tanpa mengorbankan ketajaman visual.',
      'Teknik J-Cut dan L-Cut membuat perpindahan adegan video terasa halus secara auditori.',
    ],
    sections: [
      {
        heading: 'Resolusi & Aspect Ratio',
        body: 'Video horizontal memakai rasio 16:9 (Full HD 1920x1080 atau 4K 3840x2160), sedangkan video pendek mobile vertikal memakai rasio 9:16.',
        example: 'Pemutar video pembelajaran di aplikasi menggunakan kontainer adaptif 16:9 agar detail tutorial jelas.',
      },
      {
        heading: 'Alur Non-Linear Editing (NLE)',
        body: 'Tahapan editing mencakup assembly cut, pacing, color grading, audio mixing, hingga rendering ekspor.',
        example: 'Mendahulukan suara narasi klip berikutnya sebelum gambar muncul disebut J-Cut.',
      },
    ],
    proTip: 'Kunci white balance dan pencahayaan sebelum menekan tombol rekam untuk menghemat waktu color grading.',
  },
  {
    id: 'ch-6-animation',
    chapterNumber: 6,
    title: 'Animasi 2D, 3D & Motion',
    englishTitle: 'Animation Principles & 3D Pipeline',
    subtitle: 'Keyframe, Easing, dan 12 Prinsip Animasi Klasik',
    durationMinutes: 6,
    xpReward: 40,
    coinsReward: 20,
    visualTag: 'Motion & 3D',
    heroImage: makeSvgBanner('ANIMASI 2D & 3D', 'CHAPTER 06 · MOTION', '#071A36', '#0284C7'),
    summary:
      'Animasi menghidupkan objek diam melalui interpolasi keyframe, ritme waktu (timing), serta pemodelan dan rigging pada ruang 3D.',
    keyPoints: [
      'Prinsip Squash and Stretch memberi ilusi bobot dan kelenturan objek saat bergerak.',
      'Anticipation menyiapkan perhatian penonton sebelum gerakan inti terjadi.',
      'Alur 3D terdiri dari Modeling, Texturing, Rigging, Animation, Lighting, dan Rendering.',
    ],
    sections: [
      {
        heading: 'Keyframe & Kurva Easing',
        body: 'Gerakan linear kaku terasa mekanis. Dengan ease-in dan ease-out, objek mulai perlahan, melaju cepat, lalu berhenti lembut secara natural.',
        example: 'Transisi kartu menu dan ledakan partikel pesawat memakai kurva cubic-bezier agar terasa responsif.',
      },
      {
        heading: 'Pipeline Produksi 3D',
        body: 'Objek dibentuk dalam mesh 3D (Modeling), diberi material (Shading), dipasang tulang gerak (Rigging), lalu dirender dengan tata cahaya.',
        example: 'Game shooter luar angkasa memanfaatkan animasi thruster dan paralaks bintang berlapis.',
      },
    ],
    proTip: 'Tambahkan sedikit overshoot (10–15ms) pada animasi UI agar antarmuka terasa hidup namun tetap gesit.',
  },
  {
    id: 'ch-7-interactive',
    chapterNumber: 7,
    title: 'Teknologi Multimedia Interaktif',
    englishTitle: 'Interactive Systems & Gamification',
    subtitle: 'Game Loop, State Management, & UX Gamifikasi',
    durationMinutes: 8,
    xpReward: 40,
    coinsReward: 20,
    visualTag: 'Interaktivitas',
    heroImage: makeSvgBanner('SISTEM INTERAKTIF', 'CHAPTER 07 · GAMIFIKASI', '#071A36', '#1677FF'),
    summary:
      'Multimedia interaktif modern menggabungkan antarmuka responsif, logika permainan real-time, serta sistem progres XP dan tantangan.',
    keyPoints: [
      'Game Loop 60 FPS memperbarui input pemain, fisika tumbukan, dan render kanvas setiap frame.',
      'Gamifikasi memanfaatkan XP, level, streak harian, koin, dan trofi untuk menjaga motivasi belajar.',
      'Desain mobile-first mengutamakan area sentuh minimal 44px dan navigasi ibu jari di bagian bawah.',
    ],
    sections: [
      {
        heading: 'Arsitektur Game Real-Time',
        body: 'Pemisahan antara mesin simulasi murni (state & deteksi tabrakan) dan lapisan tampilan kanvas mencegah bug serta memudahkan pengujian.',
        example: 'Multimedia Galaxy Attack menghitung wave alien, peluru, dan skor per detik secara deterministik.',
      },
      {
        heading: 'Prinsip UI/UX Mobile Edukasi',
        body: 'Bottom navigation bar memudahkan perpindahan antar Materi, Video, Game, dan Kuis dengan satu tangan.',
        example: 'Setiap aksi belajar memberi hadiah XP dan Koin yang dapat dipakai membuka pesawat baru di toko game.',
      },
    ],
    proTip: 'Berikan umpan balik visual dan suara di bawah 100ms setiap kali pengguna menekan tombol interaksi.',
  },
];

export const VIDEO_CATEGORIES: VideoCategory[] = [
  'Semua',
  'Pengenalan Multimedia',
  'Desain Grafis',
  'Animasi',
  'Audio dan Video',
  'Teknologi Multimedia',
];

export const VIDEO_LESSONS: VideoLesson[] = [
  {
    id: 'vid-1',
    youtubeId: 'GQS7wPujL2k',
    title: 'Konsep Dasar Multimedia Pembelajaran & Komponennya',
    category: 'Pengenalan Multimedia',
    instructor: 'Studio Edukasi Multimedia',
    duration: '08:24',
    description:
      'Penjelasan terstruktur mengenai definisi multimedia, lima elemen penyusunnya (teks, gambar, audio, video, animasi), serta contoh penerapan di dunia pendidikan dan industri kreatif.',
    isPopular: true,
    isNew: true,
  },
  {
    id: 'vid-2',
    youtubeId: 'YqQx75OPRa0',
    title: 'Prinsip Dasar Desain Grafis: Layout, Warna, dan Tipografi',
    category: 'Desain Grafis',
    instructor: 'Tim Desain Visual',
    duration: '11:40',
    description:
      'Panduan visual memahami kontras, hierarki, alignment, keseimbangan whitespace, dan pemilihan kombinasi huruf serta warna yang harmonis untuk desain digital.',
    isPopular: true,
  },
  {
    id: 'vid-3',
    youtubeId: 'O753uuutqH8',
    title: 'Dasar Editing Video & Produksi Audio Digital',
    category: 'Audio dan Video',
    instructor: 'Lab Audio Visual',
    duration: '10:15',
    description:
      'Pelajari cara menyusun klip di timeline Non-Linear Editing, mixing audio narasi 48 kHz, serta teknik J-Cut dan L-Cut agar alur video terasa profesional.',
    isPopular: true,
  },
  {
    id: 'vid-4',
    youtubeId: 'uDqjIdI4bF4',
    title: '12 Prinsip Animasi 2D & Alur Modeling 3D',
    category: 'Animasi',
    instructor: 'Bengkel Motion & 3D',
    duration: '13:05',
    description:
      'Memahami bagaimana prinsip klasik seperti Squash & Stretch, Timing, dan Anticipation membuat gerakan animasi 2D maupun karakter 3D terlihat hidup dan ekspresif.',
    isNew: true,
  },
  {
    id: 'vid-5',
    youtubeId: 'dGcsHMXbSOA',
    title: 'Teknologi Multimedia Interaktif: Sampling, Codec & Grafis Modern',
    category: 'Teknologi Multimedia',
    instructor: 'Divisi Media Interaktif',
    duration: '09:50',
    description:
      'Mengupas teknologi di balik media digital: konversi analog-to-digital (ADC), kompresi H.264/WebP, resolusi PPI/DPI, serta interaktivitas real-time.',
    isNew: true,
  },
];

export const QUIZ_CATEGORIES: QuizCategory[] = [
  'Semua Kategori',
  'Pengenalan Multimedia',
  'Desain Grafis & Citra',
  'Audio dan Video',
  'Animasi & Teknologi',
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    category: 'Pengenalan Multimedia',
    topicTag: 'Pengenalan Multimedia · Introduction to Multimedia',
    question:
      'Jenis multimedia yang memungkinkan pengguna mengontrol alur informasi, memilih menu, dan berinteraksi langsung disebut...',
    options: [
      'Multimedia Linear',
      'Multimedia Interaktif',
      'Multimedia Statis',
      'Multimedia Analog',
    ],
    correctIndex: 1,
    explanation:
      'Multimedia Interaktif memberi kendali kepada pengguna melalui tombol, navigasi, kuis, atau simulasi, berbeda dengan multimedia linear yang berjalan satu arah.',
  },
  {
    id: 'q2',
    category: 'Desain Grafis & Citra',
    topicTag: 'Desain Grafis & Citra · Digital Imaging',
    question:
      'Format gambar yang tersusun atas kurva matematis sehingga tetap tajam meskipun diperbesar berkali-kali adalah...',
    options: [
      'Grafis Raster (JPEG)',
      'Grafis Bitmap (BMP)',
      'Grafis Vektor (SVG)',
      'Grafis GIF',
    ],
    correctIndex: 2,
    explanation:
      'Grafis Vektor seperti SVG menggunakan persamaan matematis (titik dan kurva), bukan piksel, sehingga skalabilitasnya tidak terbatas.',
  },
  {
    id: 'q3',
    category: 'Pengenalan Multimedia',
    topicTag: 'Pengenalan Multimedia · 5 Elemen Utama',
    question:
      'Manakah kombinasi lima elemen utama yang membentuk sebuah sistem multimedia lengkap?',
    options: [
      'Teks, Gambar, Audio, Video, dan Animasi',
      'HTML, CSS, Printer, Scanner, dan Kabel',
      'Kertas, Tinta, Kamera, Mikrofon, dan Proyektor',
      'Font, Warna, Margin, Spasi, dan Bingkai',
    ],
    correctIndex: 0,
    explanation:
      'Lima komponen inti multimedia digital adalah Teks, Gambar (Grafis), Audio, Video, dan Animasi.',
  },
  {
    id: 'q4',
    category: 'Desain Grafis & Citra',
    topicTag: 'Desain Grafis & Citra · Warna Digital',
    question:
      'Model warna standar yang digunakan oleh layar monitor, televisi, dan smartphone berbasis pencahayaan adalah...',
    options: ['CMYK', 'RGB', 'Pantone Ink', 'Grayscale Print'],
    correctIndex: 1,
    explanation:
      'Layar memancarkan cahaya Red, Green, dan Blue (RGB), sedangkan CMYK dipakai untuk pencampuran tinta pada media cetak.',
  },
  {
    id: 'q5',
    category: 'Desain Grafis & Citra',
    topicTag: 'Desain Grafis & Citra · Tipografi UI',
    question:
      'Jenis huruf yang paling direkomendasikan untuk teks antarmuka aplikasi mobile karena bentuknya bersih tanpa kait adalah...',
    options: ['Serif Klasik', 'Sans-Serif', 'Blackletter', 'Script Kaligrafi'],
    correctIndex: 1,
    explanation:
      'Huruf Sans-Serif memiliki garis sederhana dan bersih sehingga keterbacaannya tinggi pada layar kecil beresolusi beragam.',
  },
  {
    id: 'q6',
    category: 'Audio dan Video',
    topicTag: 'Audio dan Video · Digital Audio',
    question:
      'Parameter yang menyatakan jumlah cuplikan gelombang suara per detik saat mengubah audio analog ke digital adalah...',
    options: ['Bitrate', 'Sampling Rate (Hz)', 'Aspect Ratio', 'Frame Rate'],
    correctIndex: 1,
    explanation:
      'Sampling Rate (misalnya 44.1 kHz atau 48 kHz) mengukur seberapa sering gelombang suara dicuplik tiap detik.',
  },
  {
    id: 'q7',
    category: 'Audio dan Video',
    topicTag: 'Audio dan Video · Teorema Nyquist',
    question:
      'Agar suara dengan frekuensi tertinggi 20 kHz dapat direkam tanpa distorsi aliasing, sampling rate minimal harus sekitar...',
    options: ['10 kHz', '20 kHz', '40 kHz (atau standar 44.1 kHz)', '8 kHz'],
    correctIndex: 2,
    explanation:
      'Teorema Nyquist mensyaratkan sampling rate minimal dua kali frekuensi tertinggi sinyal (2 × 20 kHz = 40 kHz).',
  },
  {
    id: 'q8',
    category: 'Audio dan Video',
    topicTag: 'Audio dan Video · Sinematografi',
    question:
      'Kecepatan tampilan gambar sebesar 60 FPS pada video gameplay dan animasi modern menghasilkan gerakan yang...',
    options: [
      'Lebih patah-patah dibanding 12 FPS',
      'Sangat halus dan responsif',
      'Hanya bisa diputar tanpa suara',
      'Menghilangkan seluruh informasi warna',
    ],
    correctIndex: 1,
    explanation:
      'Semakin tinggi Frames Per Second (FPS), semakin halus pergerakan objek pada layar.',
  },
  {
    id: 'q9',
    category: 'Audio dan Video',
    topicTag: 'Audio dan Video · Teknik Editing',
    question:
      'Teknik penyuntingan video di mana suara dari klip berikutnya sudah mulai terdengar lebih dulu sebelum gambarnya muncul disebut...',
    options: ['Jump Cut', 'J-Cut', 'Freeze Frame', 'Chroma Key'],
    correctIndex: 1,
    explanation:
      'J-Cut mendahulukan audio klip berikutnya untuk menciptakan transisi cerita yang mengalir alami.',
  },
  {
    id: 'q10',
    category: 'Animasi & Teknologi',
    topicTag: 'Animasi & Teknologi · 12 Prinsip Animasi',
    question:
      'Prinsip animasi yang memberikan efek memadat dan meregang untuk menunjukkan kelenturan serta bobot benda adalah...',
    options: [
      'Squash and Stretch',
      'Solid Drawing',
      'Staging',
      'Reverse Keyframe',
    ],
    correctIndex: 0,
    explanation:
      'Squash and Stretch membuat bola pantul atau karakter terasa memiliki massa dan elastisitas nyata.',
  },
  {
    id: 'q11',
    category: 'Animasi & Teknologi',
    topicTag: 'Animasi & Teknologi · Produksi 3D',
    question:
      'Proses pemasangan kerangka tulang virtual (skeleton) pada karakter 3D agar dapat digerakkan oleh animator disebut...',
    options: ['UV Unwrapping', 'Rigging', 'Rendering', 'Compositing'],
    correctIndex: 1,
    explanation:
      'Rigging menghubungkan struktur tulang dan kontrol sendi ke model 3D sebelum tahap animasi dimulai.',
  },
  {
    id: 'q12',
    category: 'Animasi & Teknologi',
    topicTag: 'Animasi & Teknologi · UX & Gamifikasi',
    question:
      'Dalam game edukasi interaktif, penggunaan XP, Level, Koin, dan Streak Harian bertujuan utama untuk...',
    options: [
      'Memperlambat performa aplikasi',
      'Meningkatkan motivasi dan keterlibatan belajar pengguna',
      'Menghapus materi pelajaran teks',
      'Menggantikan seluruh fungsi audio',
    ],
    correctIndex: 1,
    explanation:
      'Elemen gamifikasi seperti XP, level, koin, dan pencapaian mendorong pengguna konsisten belajar secara menyenangkan.',
  },
];

export const GAME_LEVELS: GameLevelConfig[] = [
  {
    level: 1,
    title: 'Perangkat Produksi Studio',
    subtitle: 'Cocokkan hardware utama dengan peran produksinya',
    timeLimitSeconds: 60,
    pairs: [
      {
        id: 'p1',
        name: 'Kamera Sinema',
        functionDesc: 'Merekam gambar bergerak resolusi tinggi dengan kontrol lensa & fokus',
        iconKey: 'camera',
      },
      {
        id: 'p2',
        name: 'Mikrofon Kondensor',
        functionDesc: 'Menangkap vokal narasi jernih dengan sensitivitas detail studio',
        iconKey: 'mic',
      },
      {
        id: 'p3',
        name: 'Pen Tablet Grafis',
        functionDesc: 'Menggambar ilustrasi digital presisi dengan sensor tekanan pena',
        iconKey: 'pen',
      },
      {
        id: 'p4',
        name: 'Monitor Kalibrasi',
        functionDesc: 'Menampilkan akurasi warna RGB secara tepat saat color grading',
        iconKey: 'monitor',
      },
    ],
  },
  {
    level: 2,
    title: 'Konsep Desain & Warna',
    subtitle: 'Pasangkan elemen desain visual dengan fungsinya',
    timeLimitSeconds: 55,
    pairs: [
      {
        id: 'c1',
        name: 'Grafis Vektor (SVG)',
        functionDesc: 'Kurva matematis yang tetap tajam diperbesar ke ukuran apa pun',
        iconKey: 'sparkles',
      },
      {
        id: 'c2',
        name: 'Palet Warna RGB',
        functionDesc: 'Model warna berbasis cahaya Red-Green-Blue khusus layar digital',
        iconKey: 'palette',
      },
      {
        id: 'c3',
        name: 'Layer Masking',
        functionDesc: 'Menyembunyikan atau menampilkan area gambar secara non-destruktif',
        iconKey: 'layers',
      },
      {
        id: 'c4',
        name: 'Keyframe Easing',
        functionDesc: 'Mengatur akselerasi gerak animasi agar terasa alami tidak kaku',
        iconKey: 'film',
      },
    ],
  },
  {
    level: 3,
    title: 'Teknologi Audio & 3D',
    subtitle: 'Cocokkan istilah teknis multimedia interaktif',
    timeLimitSeconds: 50,
    pairs: [
      {
        id: 't1',
        name: 'Sampling Rate 48kHz',
        functionDesc: 'Frekuensi pencuplikan audio standar untuk produksi video profesional',
        iconKey: 'music',
      },
      {
        id: 't2',
        name: 'Codec H.264 / MP4',
        functionDesc: 'Kompresi efisien agar video berkualitas tinggi ringan diputar online',
        iconKey: 'video',
      },
      {
        id: 't3',
        name: '3D Rigging',
        functionDesc: 'Pemasangan kerangka tulang virtual agar model 3D bisa berpose',
        iconKey: 'box',
      },
      {
        id: 't4',
        name: 'Game Loop 60 FPS',
        functionDesc: 'Siklus pembaruan input, fisika, dan grafis secara real-time tiap detik',
        iconKey: 'cpu',
      },
    ],
  },
];

export const MEMORY_DECKS: MemoryDeck[] = [
  {
    id: 'mem-studio',
    title: 'Perangkat & Elemen Studio',
    timeLimitSeconds: 65,
    xpReward: 70,
    coinsReward: 35,
    cards: [
      { id: 'm1', label: 'Kamera', tag: 'Video', iconKey: 'camera' },
      { id: 'm2', label: 'Mikrofon', tag: 'Audio', iconKey: 'mic' },
      { id: 'm3', label: 'Vektor SVG', tag: 'Grafis', iconKey: 'pen' },
      { id: 'm4', label: 'Timeline', tag: 'Editing', iconKey: 'film' },
      { id: 'm5', label: 'Palet RGB', tag: 'Warna', iconKey: 'palette' },
      { id: 'm6', label: 'Mesh 3D', tag: 'Animasi', iconKey: 'box' },
    ],
  },
  {
    id: 'mem-tech',
    title: 'Teknologi Multimedia',
    timeLimitSeconds: 60,
    xpReward: 85,
    coinsReward: 40,
    cards: [
      { id: 't1', label: '48 kHz', tag: 'Sampling', iconKey: 'music' },
      { id: 't2', label: '60 FPS', tag: 'Frame Rate', iconKey: 'video' },
      { id: 't3', label: 'Layer', tag: 'Komposisi', iconKey: 'layers' },
      { id: 't4', label: 'GPU Render', tag: '3D Engine', iconKey: 'cpu' },
      { id: 't5', label: 'Monitor', tag: 'Display', iconKey: 'monitor' },
      { id: 't6', label: 'Efek FX', tag: 'Motion', iconKey: 'sparkles' },
    ],
  },
];

export const GUESS_TOOL_CHALLENGES: GuessToolChallenge[] = [
  {
    id: 'guess-1',
    category: 'Produksi Audio',
    iconKey: 'mic',
    answer: 'Mikrofon Kondensor',
    acceptedAliases: ['mikrofon', 'condenser mic', 'microphone'],
    clues: [
      'Menangkap getaran suara dan mengubahnya menjadi sinyal listrik.',
      'Memerlukan phantom power +48V dan banyak dipakai di studio rekaman vokal.',
      'Sering dipasang bersama pop filter untuk meredam letupan huruf P dan B.',
    ],
    options: ['Mikrofon Kondensor', 'Kamera Sinema', 'Pen Tablet', 'Proyektor'],
    funFact:
      'Mikrofon kondensor memiliki diafragma sangat tipis sehingga mampu menangkap detail frekuensi tinggi suara manusia dengan jernih.',
  },
  {
    id: 'guess-2',
    category: 'Desain Grafis',
    iconKey: 'pen',
    answer: 'Pen Tablet',
    acceptedAliases: ['drawing tablet', 'stylus tablet', 'wacom'],
    clues: [
      'Perangkat input berbentuk papan datar yang digunakan bersama stylus.',
      'Mengukur tingkat tekanan tangan (pressure sensitivity) hingga ribuan level.',
      'Andalan ilustrator digital, animator 2D, dan desainer grafis vektor.',
    ],
    options: ['Speaker Monitor', 'Pen Tablet', 'Audio Interface', 'Tripod'],
    funFact:
      'Dengan 8.192 tingkat sensitivitas tekanan, ketebalan kuas digital berubah alami sesuai kuat lemahnya goresan tangan.',
  },
  {
    id: 'guess-3',
    category: 'Produksi Video',
    iconKey: 'film',
    answer: 'Timeline NLE',
    acceptedAliases: ['non-linear editing', 'timeline', 'video editor'],
    clues: [
      'Area kerja horizontal berisi beberapa trek video dan audio bertumpuk.',
      'Memungkinkan pemotongan klip di posisi mana saja tanpa merusak file asli.',
      'Dipakai untuk menyusun transisi J-Cut, L-Cut, teks judul, dan musik latar.',
    ],
    options: ['Green Screen', 'Timeline NLE', 'Shutter Speed', 'ISO Sensor'],
    funFact:
      'Berbeda dengan pita seluloid masa lalu, Non-Linear Editing (NLE) membiarkan editor menyisipkan klip di tengah video kapan saja.',
  },
];

export const CREATIVE_PUZZLES: CreativePuzzle[] = [
  {
    id: 'puz-video',
    title: 'Alur Produksi Video Edukasi',
    subtitle: 'Urutkan tahapan produksi video dari awal hingga siap tayang.',
    xpReward: 75,
    coinsReward: 35,
    correctStages: [
      {
        id: 'v-1',
        title: '1. Konsep & Naskah Storyboard',
        description: 'Menyusun ide cerita, poin materi, dan sketsa urutan adegan.',
      },
      {
        id: 'v-2',
        title: '2. Pengambilan Gambar & Rekam Audio',
        description: 'Syuting visual kamera dengan pencahayaan serta rekaman narasi jernih.',
      },
      {
        id: 'v-3',
        title: '3. Editing Timeline & Mixing Suara',
        description: 'Memotong klip, menambahkan transisi, color grading, dan backsound.',
      },
      {
        id: 'v-4',
        title: '4. Rendering & Publikasi Video',
        description: 'Mengekspor ke format MP4/H.264 dan mempublikasikan ke aplikasi belajar.',
      },
    ],
  },
  {
    id: 'puz-3d',
    title: 'Pipeline Animasi Pesawat 3D',
    subtitle: 'Susun langkah pembuatan aset animasi 3D secara berurutan.',
    xpReward: 85,
    coinsReward: 40,
    correctStages: [
      {
        id: 'a-1',
        title: '1. 3D Modeling',
        description: 'Membentuk geometri dasar pesawat dari verteks, edge, dan poligon.',
      },
      {
        id: 'a-2',
        title: '2. Texturing & Shading',
        description: 'Memberi warna metalik, neon cyan, dan tekstur permukaan objek.',
      },
      {
        id: 'a-3',
        title: '3. Rigging & Keyframe Animation',
        description: 'Memasang kontrol gerak dan mengatur keyframe lintasan terbang.',
      },
      {
        id: 'a-4',
        title: '4. Lighting & Final Render',
        description: 'Menata pencahayaan futuristik lalu merender hasil akhir animasi.',
      },
    ],
  },
];

export const ACHIEVEMENTS: AchievementBadge[] = [
  {
    id: 'first-module',
    title: 'Penjelajah Pertama',
    description: 'Menyelesaikan 1 bab materi multimedia.',
    pointsReward: 50,
    iconKey: 'book',
  },
  {
    id: 'all-modules',
    title: 'Sarjana Multimedia',
    description: 'Menuntaskan seluruh 7 bab materi visual interaktif.',
    pointsReward: 150,
    iconKey: 'award',
  },
  {
    id: 'video-explorer',
    title: 'Penonton Aktif',
    description: 'Menonton minimal 3 video pembelajaran multimedia.',
    pointsReward: 80,
    iconKey: 'video',
  },
  {
    id: 'quiz-master',
    title: 'Master Kuis',
    description: 'Meraih skor minimal 80% pada Kuis Multimedia.',
    pointsReward: 100,
    iconKey: 'trophy',
  },
  {
    id: 'match-champion',
    title: 'Juara Multimedia Quest',
    description: 'Menyelesaikan seluruh 3 level game Multimedia Match.',
    pointsReward: 120,
    iconKey: 'gamepad',
  },
  {
    id: 'point-collector',
    title: 'Kolektor 500 XP',
    description: 'Mengumpulkan total minimal 500 XP di MULTIMEDIA LEARN.',
    pointsReward: 100,
    iconKey: 'sparkles',
  },
];

export const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    id: 'daily-materi',
    title: 'Tantangan Harian: Baca & Pahami 1 Bab',
    description: 'Selesaikan satu bab materi hari ini untuk meraih bonus XP & Koin!',
    targetPage: 'materi',
    xpReward: 45,
    coinsReward: 25,
  },
  {
    id: 'daily-quiz',
    title: 'Tantangan Harian: Raih Skor Kuis ≥ 70%',
    description: 'Ikuti evaluasi kuis dan capai nilai minimal 70% untuk hadiah ekstra.',
    targetPage: 'quiz',
    xpReward: 60,
    coinsReward: 30,
  },
  {
    id: 'daily-game',
    title: 'Tantangan Harian: Misi Game Edukasi',
    description: 'Mainkan Multimedia Galaxy Attack atau Quest untuk mengklaim bonus.',
    targetPage: 'game',
    xpReward: 55,
    coinsReward: 30,
  },
];

export const GUIDE_STEPS = [
  {
    step: '01',
    title: 'Pelajari 7 Bab Materi Visual',
    desc: 'Buka menu Materi untuk mempelajari konsep multimedia, tipografi, grafis, audio, video, dan animasi hingga tuntas (+40 XP & +20 Koin per bab).',
  },
  {
    step: '02',
    title: 'Tonton Video Pembelajaran',
    desc: 'Putar video tutorial langsung di menu Video dengan audio asli video dan slider Kontrol Volume Video terpisah.',
  },
  {
    step: '03',
    title: 'Uji Pemahaman di Menu Kuis',
    desc: 'Pilih kategori soal di menu Kuis, tekan MULAI KUIS, pilih opsi A–D lalu tekan JAWAB untuk mendapat pembahasan dan XP.',
  },
  {
    step: '04',
    title: 'Taklukkan Multimedia Galaxy Attack',
    desc: 'Mainkan game pesawat 5 level (masing-masing 5 wave & 3 nyawa/level). Kumpulkan koin untuk membeli 10 model pesawat di Ship Garage!',
  },
];

export const GUIDE_FAQS = [
  {
    q: 'Apakah progres belajar, koin, dan pesawat tersimpan otomatis?',
    a: 'Ya, seluruh progres bab, video ditonton, riwayat kuis, skor game, koin, serta pesawat yang sudah dibeli otomatis tersimpan pada perangkat ini.',
  },
  {
    q: 'Bagaimana sistem nyawa di game Multimedia Galaxy Attack?',
    a: 'Setiap level dimulai dengan 3 nyawa penuh. Jika kehabisan nyawa pada Level X, tekan COBA LAGI untuk mengulang dari awal level yang sama dengan 3 nyawa penuh.',
  },
  {
    q: 'Di mana letak pengaturan volume musik dan efek suara?',
    a: 'Tekan ikon Gerigi (Settings) di layar menu game, HUD permainan, atau menu Pause untuk mengatur Musik Aplikasi, Musik Game, Efek Suara, dan Mute All.',
  },
];
