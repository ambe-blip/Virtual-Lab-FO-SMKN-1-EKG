import { useState, useEffect, useCallback, type FormEvent, type ChangeEvent } from 'react';
import {
  Shield, Zap, Cpu, Activity, Award, CheckCircle,
  RefreshCw, Scissors, Eye, Radio,
  UserCheck, Plus, Trash2, Download, Upload, FileSpreadsheet,
  Printer, Search, Check, X, Layers,
  ChevronRight, Database, ClipboardList, Sparkles,
  Edit3, School, User, Cloud, CloudOff, Lock, Unlock, LogOut, type LucideIcon
} from 'lucide-react';
import {
  isSupabaseConfigured,
  fetchQuestionsFromCloud,
  insertQuestionToCloud,
  upsertQuestionsToCloud,
  deleteQuestionFromCloud,
  fetchReportsFromCloud,
  insertReportToCloud,
  deleteReportFromCloud,
  type Question,
  type ModuleStatus,
  type ParticipantReport
} from './lib/supabase';

// ============================================================================
// DEFINISI TIPE LOKAL COMPONENT
// ============================================================================
type ModuleKey = keyof ModuleStatus;

export interface StudentProfile {
  name: string;
  school: string;
  className: string;
}

interface K3Items {
  glasses: boolean;
  gloves: boolean;
  bin: boolean;
  mat: boolean;
}

type K3Key = keyof K3Items;
type LayerKey = 'core' | 'cladding' | 'coating' | 'jacket';
type SplicingState = 'idle' | 'aligning' | 'arcing' | 'done' | 'error';
type SplitterType = '1:4' | '1:8' | '1:16';
type CloudStatus = 'connecting' | 'online' | 'local' | 'error';

interface NewQuestionForm {
  category: string;
  question: string;
  optA: string;
  optB: string;
  optC: string;
  optD: string;
  correctAnswer: number;
  explanation: string;
}

type OptionFieldKey = 'optA' | 'optB' | 'optC' | 'optD';

interface NavTabItem {
  id: number;
  title: string;
  icon: LucideIcon;
  done?: boolean;
  special?: 'cyan' | 'amber';
}

// Helper aman membaca & menulis localStorage sebagai cache / fallback offline
function safeLoadStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;
    return JSON.parse(saved) as T;
  } catch {
    return fallback;
  }
}

function safeSaveStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika browser memblokir storage atau kuota penuh
  }
}

// ============================================================================
// KONFIGURASI ROLE ADMIN / GURU (PIN DARI .env ATAU BAWAAN 12345678)
// ============================================================================
const ADMIN_PIN =
  (import.meta.env?.VITE_ADMIN_PIN as string | undefined)?.trim() || '12345678';
const ADMIN_SESSION_KEY = 'opticlab_admin_mode_session';

const QUESTION_CATEGORIES = [
  'K3 & Anatomi',
  'Splicing & Cleaving',
  'Topologi FTTH',
  'Alat Ukur & Loss Budget'
] as const;

// ============================================================================
// DATABASE SOAL BAWAAN (FALLBACK OFFLINE & SEED AWAL)
// ============================================================================
const DEFAULT_QUESTION_BANK: Question[] = [
  {
    id: 'Q-001',
    category: 'K3 & Anatomi',
    question:
      'Berapakah diameter standar Core (inti) dan Cladding (selubung) pada serat optik Single-Mode (G.652D) yang digunakan pada jaringan FTTH?',
    options: [
      '50 mikron (Core) dan 125 mikron (Cladding)',
      '9 mikron (Core) dan 125 mikron (Cladding)',
      '62.5 mikron (Core) dan 250 mikron (Cladding)',
      '9 mikron (Core) dan 900 mikron (Cladding)'
    ],
    correctAnswer: 1,
    explanation:
      'Serat optik Single-Mode memiliki diameter Core 9 µm dan Cladding 125 µm untuk merambatkan satu mode cahaya laser dengan redaman sangat rendah.'
  },
  {
    id: 'Q-002',
    category: 'K3 & Anatomi',
    question:
      'Mengapa teknisi fiber optik wajib menggunakan kacamata pelindung (Safety Glasses) dan wadah khusus (Fiber Bin) saat melakukan pengupasan serta pemotongan serat kaca?',
    options: [
      'Agar mata tidak silau terkena lampu layar Fusion Splicer',
      'Potongan serat silika berukuran mikron sangat tajam, transparan, dan berbahaya jika menembus kulit atau kornea mata',
      'Untuk memperbesar tampilan serat optik saat dikupas dengan Miller Stripper',
      'Mencegah kabel Drop Core terkena debu ruangan laboratorium'
    ],
    correctAnswer: 1,
    explanation:
      'Pecahan serat kaca silika berdiameter 125 mikron nyaris tak terlihat mata telanjang dan tidak bisa terurai secara biologis jika masuk ke pembuluh darah atau mata.'
  },
  {
    id: 'Q-003',
    category: 'Splicing & Cleaving',
    question:
      'Berapakah batas toleransi maksimal sudut potong (Cleave Angle) yang baik pada High-Precision Fiber Cleaver agar hasil penyambungan Fusion Splicer optimal?',
    options: [
      'Di bawah 0.5° hingga maksimal 1.0°',
      'Antara 5.0° hingga 10.0°',
      'Tepat 45.0° miring',
      'Bebas asalkan panjang kupasan 16 mm'
    ],
    correctAnswer: 0,
    explanation:
      'Sudut permukaan potong (end-face angle) wajib rata mendekati 90 derajat tegak lurus, dengan deviasi kemiringan di bawah 1.0° (ideal ≤ 0.5°) untuk mencegah gelembung (bubble) saat busur api menyala.'
  },
  {
    id: 'Q-004',
    category: 'Splicing & Cleaving',
    question:
      'Berapakah standar nilai redaman (Splice Loss) maksimal yang diizinkan untuk satu titik sambungan Fusion Splicing menurut standar industri telekomunikasi?',
    options: [
      'Maksimal 2.50 dB',
      'Maksimal 1.00 dB',
      'Maksimal 0.05 dB (toleransi hingga 0.10 dB)',
      'Maksimal 10.5 dB'
    ],
    correctAnswer: 2,
    explanation:
      'Fusion splicing yang baik menghasilkan estimasi redaman ≤ 0.05 dB (maksimal 0.10 dB). Nilai di atas itu menandakan kotoran atau ketidakselarasan sumbu (misalignment).'
  },
  {
    id: 'Q-005',
    category: 'Topologi FTTH',
    question:
      'Berdasarkan standar TIA/EIA-598, apakah urutan warna tube/core ke-1 hingga ke-4 pada kabel serat optik?',
    options: [
      'Merah, Kuning, Hijau, Biru',
      'Biru, Oranye, Hijau, Cokelat',
      'Putih, Abu-abu, Hitam, Ungu',
      'Oranye, Putih, Hijau, Biru'
    ],
    correctAnswer: 1,
    explanation:
      'Urutan 12 warna standar fiber optik dimulai dari: 1-Biru, 2-Oranye, 3-Hijau, 4-Cokelat, 5-Abu-abu, 6-Putih, 7-Merah, 8-Hitam, 9-Kuning, 10-Ungu, 11-Pink, 12-Toska.'
  },
  {
    id: 'Q-006',
    category: 'Topologi FTTH',
    question:
      'Berapakah perkiraan redaman (Insertion Loss) standar yang dihasilkan oleh sebuah Passive Splitter rasio 1:8 pada perangkat ODC atau ODP?',
    options: [
      'Sekitar 3.5 dB',
      'Sekitar 7.2 dB',
      'Sekitar 10.5 dB',
      'Sekitar 17.5 dB'
    ],
    correctAnswer: 2,
    explanation:
      'Setiap pembagian daya optik 1:2 menambah redaman ~3.5 dB. Maka splitter 1:8 (2 pangkat 3) memiliki redaman sekitar 3 x 3.5 dB = 10.5 dB.'
  },
  {
    id: 'Q-007',
    category: 'Alat Ukur & Loss Budget',
    question:
      'Berapakah rentang daya terima (Receive Optical Power) yang ideal dan memenuhi standar di sisi ONT pelanggan pada jaringan GPON FTTH?',
    options: [
      'Antara +5 dBm sampai +15 dBm',
      'Antara -15 dBm sampai -25 dBm (Batas kritis -27 dBm)',
      'Antara -35 dBm sampai -50 dBm',
      'Harus tepat 0.00 dBm'
    ],
    correctAnswer: 1,
    explanation:
      'Sensitivitas optik ONT GPON Kelas B+ bekerja optimal pada rentang -8 dBm hingga -25 dBm, dengan ambang batas LOS (Loss of Signal) sekitar -27 dBm s/d -28 dBm.'
  },
  {
    id: 'Q-008',
    category: 'Alat Ukur & Loss Budget',
    question:
      'Panjang gelombang (Wavelength) berapakah yang digunakan pada jaringan GPON untuk mengirimkan sinyal Downstream (dari OLT ke ONT) dan Upstream (dari ONT ke OLT)?',
    options: [
      'Downstream 850 nm dan Upstream 1300 nm',
      'Downstream 1490 nm dan Upstream 1310 nm',
      'Downstream 1550 nm dan Upstream 1625 nm',
      'Downstream 650 nm dan Upstream 1490 nm'
    ],
    correctAnswer: 1,
    explanation:
      'Pada teknologi GPON, sinyal Downstream ditransmisikan pada panjang gelombang 1490 nm, sedangkan Upstream dari pelanggan menggunakan 1310 nm.'
  },
  {
    id: 'Q-009',
    category: 'Alat Ukur & Loss Budget',
    question:
      'Alat apakah yang memancarkan sinar laser merah tampak (650 nm) untuk mendeteksi patahan atau tekukan tajam (macrobending) pada jarak dekat/patchcord?',
    options: [
      'Optical Power Meter (OPM)',
      'Optical Time Domain Reflectometer (OTDR)',
      'Visual Fault Locator (VFL)',
      'Fusion Splicer Arc Calibrator'
    ],
    correctAnswer: 2,
    explanation:
      'Visual Fault Locator (VFL) menggunakan laser merah 650 nm yang akan berpendar keluar dari jaket pelindung jika terjadi patahan atau tekukan ekstrem.'
  },
  {
    id: 'Q-010',
    category: 'Splicing & Cleaving',
    question:
      'Cairan apakah yang wajib digunakan pada tisu bebas serat (Kimwipes) untuk membersihkan core serat optik setelah lapisan coating dikupas?',
    options: [
      'Air mineral murni',
      'Alkohol Isopropil (IPA) kadar ≥ 99%',
      'Cairan pembersih kaca rumah tangga',
      'Minyak pelumas silikon'
    ],
    correctAnswer: 1,
    explanation:
      'Alkohol Isopropil 99% menguap dengan cepat tanpa meninggalkan residu air atau minyak pada permukaan kaca silika.'
  },
  {
    id: 'Q-011',
    category: 'K3 & Anatomi',
    question:
      'Pada struktur kabel Drop Core FTTH, apakah fungsi utama dari kawat baja (FRP / Messenger Wire) yang berada di sisi kabel?',
    options: [
      'Menghantarkan arus listrik DC ke modem ONT pelanggan',
      'Sebagai penopang beban tarikan mekanis (Strength Member) saat kabel dibentangkan di udara antar tiang',
      'Memantulkan cahaya laser agar tidak keluar dari cladding',
      'Menurunkan nilai redaman sambungan konektor SC'
    ],
    correctAnswer: 1,
    explanation:
      'Strength member (kawat baja/FRP) berfungsi menahan tegangan tarik agar serat kaca di bagian tengah tidak putus saat instalasi udara (aerial).'
  },
  {
    id: 'Q-012',
    category: 'Topologi FTTH',
    question:
      'Apakah perbedaan utama antara konektor SC/UPC (warna Biru) dan konektor SC/APC (warna Hijau)?',
    options: [
      'SC/UPC untuk kabel multimode, sedangkan SC/APC untuk kabel tembaga',
      'Permukaan ferule SC/UPC rata (0°), sedangkan SC/APC dipoles miring 8° untuk meredam pantulan balik (Return Loss)',
      'SC/UPC memiliki redaman 10 dB, sedangkan SC/APC 0 dB',
      'Tidak ada perbedaan teknis selain warna plastik pelindungnya'
    ],
    correctAnswer: 1,
    explanation:
      'APC (Angled Physical Contact) memiliki sudut kemiringan ujung ferule 8 derajat sehingga pantulan cahaya kembali ke sumber laser (ORL) sangat kecil.'
  },
  {
    id: 'Q-013',
    category: 'Alat Ukur & Loss Budget',
    question:
      'Jika daya pancar SFP OLT adalah +4 dBm, dan total redaman sepanjang jalur (kabel, splitter, konektor, splice) adalah 22.5 dB, berapakah daya terima yang terukur di OPM pada sisi ONT?',
    options: ['+26.5 dBm', '-18.5 dBm', '-22.5 dBm', '-14.0 dBm'],
    correctAnswer: 1,
    explanation:
      'Rumus Link Power Budget: Prx = Ptx - Total Loss = (+4 dBm) - 22.5 dB = -18.5 dBm (Memenuhi standar ideal).'
  },
  {
    id: 'Q-014',
    category: 'Splicing & Cleaving',
    question:
      'Apa fungsi dari Protection Sleeve yang dipanaskan di dalam Heater Oven mesin Fusion Splicer setelah proses penyambungan selesai?',
    options: [
      'Menambah kecepatan rambat cahaya di dalam core',
      'Melindungi titik sambungan kaca yang telanjang dengan batang penguat stainless steel dan plastik heat-shrink (selongsong bakar) agar tidak patah',
      'Mengubah panjang gelombang cahaya dari 1310 nm ke 1550 nm',
      'Membersihkan sisa alkohol pada serat optik'
    ],
    correctAnswer: 1,
    explanation:
      'Titik leburan kaca hasil splicing sangat rapuh karena tidak lagi memiliki lapisan coating, sehingga wajib dilindungi dengan Protection Sleeve.'
  },
  {
    id: 'Q-015',
    category: 'Topologi FTTH',
    question:
      'Perangkat pasif jaringan FTTH yang dipasang di tiang dekat rumah pelanggan untuk membagi jalur kabel distribusi ke kabel Drop Core disebut...',
    options: [
      'OLT (Optical Line Terminal)',
      'ODF (Optical Distribution Frame)',
      'ODP (Optical Distribution Point)',
      'SFP Transceiver Module'
    ],
    correctAnswer: 2,
    explanation:
      'ODP (Optical Distribution Point) merupakan titik terminasi kabel distribusi tempat dipasangnya splitter tahap akhir menuju kabel drop ke rumah pelanggan.'
  }
];

// Data Contoh Riwayat Peserta Awal (dipakai hanya saat Mode Lokal belum terhubung Supabase)
const INITIAL_PARTICIPANT_REPORTS: ParticipantReport[] = [
  {
    id: 'RPT-1001',
    name: 'Andi Pratama Putra',
    school: 'SMKN 1 EKG',
    className: 'XII TJKT 1',
    timestamp: '28/10/2026, 08:30 WITA',
    modulesCompleted: { m1: true, m2: true, m3: true, m4: true, m5: true },
    historyLog: [
      'Selesai M1: Checklist K3 & Identifikasi Core 9µm (100 XP)',
      'Selesai M2: Fusion Splicing Loss 0.02 dB (250 XP)',
      'Selesai M3: Terminasi ODP Port 1 Biru (200 XP)',
      'Selesai M4: Uji OPM -19.25 dBm PASS (200 XP)',
      'Lulus Ujian Sertifikasi: Skor 100/100'
    ],
    examScore: 100,
    totalXP: 1050,
    status: 'KOMPETEN (Teknisi Ahli FTTH)'
  },
  {
    id: 'RPT-1002',
    name: 'Siti Rahmawati',
    school: 'SMKN 1 EKG',
    className: 'XII TJKT 2',
    timestamp: '28/10/2026, 09:10 WITA',
    modulesCompleted: { m1: true, m2: true, m3: true, m4: true, m5: true },
    historyLog: [
      'Selesai M1: Checklist K3 & Identifikasi Core 9µm (100 XP)',
      'Selesai M2: Fusion Splicing Loss 0.03 dB (250 XP)',
      'Selesai M3: Terminasi ODP Port 3 Hijau (200 XP)',
      'Selesai M4: Uji OPM -18.80 dBm PASS (200 XP)',
      'Lulus Ujian Sertifikasi: Skor 80/100'
    ],
    examScore: 80,
    totalXP: 950,
    status: 'KOMPETEN (Teknisi Madya FTTH)'
  }
];

// Algoritma Pengacak Fisher-Yates untuk memilih N soal acak dari Bank Soal
function getRandomQuestions(bank: Question[], count = 5): Question[] {
  const shuffled = [...bank];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export default function OpticLabPro() {
  // ============================================================================
  // STATE IDENTITAS PESERTA & PROGRESS PEMBELAJARAN
  // ============================================================================
  const [studentProfile, setStudentProfile] = useState<StudentProfile>(() =>
    safeLoadStorage<StudentProfile>('opticlab_active_student', {
      name: 'Siswa Praktikan TJKT',
      school: 'SMKN 1 EKG',
      className: 'XII TJKT 1'
    })
  );
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [tempProfile, setTempProfile] = useState<StudentProfile>(studentProfile);

  // Navigasi Menu Utama (7 Tab: 5 Modul Praktikum + Bank Soal + Laporan Peserta)
  const [activeTab, setActiveTab] = useState<number>(1);

  // ============================================================================
  // STATE & HANDLER SISTEM 2 ROLE (PESERTA VS ADMIN/GURU)
  // ============================================================================
  const [isAdminMode, setIsAdminMode] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [adminPinInput, setAdminPinInput] = useState<string>('');
  const [adminPinError, setAdminPinError] = useState<string>('');

  // Pengaman: paksa kembali ke Modul 1 jika non-Admin berada di Tab 6 atau 7
  useEffect(() => {
    if (!isAdminMode && (activeTab === 6 || activeTab === 7)) {
      setActiveTab(1);
    }
  }, [isAdminMode, activeTab]);

  const handleAdminLogin = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (adminPinInput.trim() === ADMIN_PIN) {
      setIsAdminMode(true);
      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
      } catch {
        // abaikan jika sessionStorage diblokir browser
      }
      setShowAdminModal(false);
      setAdminPinInput('');
      setAdminPinError('');
      setCaptainMessage(
        'Mode Admin / Guru aktif! Menu Bank Soal dan Laporan Peserta kini terbuka.'
      );
    } else {
      setAdminPinError('PIN salah! Silakan masukkan PIN Admin/Guru yang benar.');
    }
  };

  const handleAdminLogout = () => {
    setIsAdminMode(false);
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // abaikan jika sessionStorage diblokir browser
    }
    if (activeTab === 6 || activeTab === 7) {
      setActiveTab(1);
    }
    setCaptainMessage(
      'Berhasil keluar dari Mode Admin/Guru. Tampilan kembali ke Mode Peserta (Menu 1–5).'
    );
  };

  const [xp, setXp] = useState<number>(0);
  const [badges, setBadges] = useState<string[]>([]);
  const [moduleStatus, setModuleStatus] = useState<ModuleStatus>({
    m1: false,
    m2: false,
    m3: false,
    m4: false,
    m5: false
  });
  const [learningHistory, setLearningHistory] = useState<string[]>([
    'Login ke sistem OpticLab Pro Virtual Lab'
  ]);
  const [captainMessage, setCaptainMessage] = useState<string>(
    'Selamat datang di OpticLab Pro v2.0 SMKN 1 EKG! Pastikan identitas peserta sudah sesuai, lalu mulai dari Modul 1 (K3 & Anatomi Kabel).'
  );

  // ============================================================================
  // STATE KONEKSI DATABASE SUPABASE + CACHE LOCALSTORAGE
  // ============================================================================
  const [cloudStatus, setCloudStatus] = useState<CloudStatus>(
    isSupabaseConfigured ? 'connecting' : 'local'
  );
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const [questionBank, setQuestionBank] = useState<Question[]>(() =>
    safeLoadStorage<Question[]>('opticlab_question_bank_v2', DEFAULT_QUESTION_BANK)
  );

  const [participantReports, setParticipantReports] = useState<ParticipantReport[]>(() =>
    safeLoadStorage<ParticipantReport[]>(
      'opticlab_participant_reports_v2',
      INITIAL_PARTICIPANT_REPORTS
    )
  );

  // State Ujian (dideklarasikan sebelum sinkronisasi agar bisa auto-update soal awal)
  const [activeExamQuestions, setActiveExamQuestions] = useState<Question[]>(() =>
    getRandomQuestions(questionBank, 5)
  );
  const [examAnswers, setExamAnswers] = useState<Record<number, number>>({});
  const [examSubmitted, setExamSubmitted] = useState<boolean>(false);
  const [examScore, setExamScore] = useState<number>(0);

  // Fungsi Sinkronisasi Penuh dengan Supabase Cloud Database
  const syncFromCloud = useCallback(async (silent = false) => {
    if (!isSupabaseConfigured) {
      setCloudStatus('local');
      return;
    }

    setIsSyncing(true);
    try {
      const [cloudQuestions, cloudReports] = await Promise.all([
        fetchQuestionsFromCloud(),
        fetchReportsFromCloud()
      ]);

      // Jika tabel questions di Supabase masih kosong, otomatis unggah 15 soal bawaan
      if (cloudQuestions.length === 0) {
        await upsertQuestionsToCloud(DEFAULT_QUESTION_BANK);
        setQuestionBank(DEFAULT_QUESTION_BANK);
      } else {
        setQuestionBank(cloudQuestions);
      }

      setParticipantReports(cloudReports);
      setCloudStatus('online');

      if (!silent) {
        setCaptainMessage(
          `Sinkronisasi Supabase berhasil! Terhubung ke Cloud DB (${
            cloudQuestions.length || DEFAULT_QUESTION_BANK.length
          } soal & ${cloudReports.length} laporan peserta).`
        );
      }
    } catch (err) {
      console.error('Supabase sync error:', err);
      setCloudStatus('error');
      if (!silent) {
        setCaptainMessage(
          'Gagal terhubung ke Supabase Cloud DB. Aplikasi sementara menggunakan penyimpanan lokal browser.'
        );
      }
    } finally {
      setIsSyncing(false);
    }
  }, []);

  // Muat data dari Supabase saat aplikasi pertama kali dibuka
  useEffect(() => {
    void syncFromCloud(true);
  }, [syncFromCloud]);

  // Otomatis refresh data terbaru dari Cloud saat Admin berpindah ke Menu 6 atau Menu 7
  useEffect(() => {
    if (isAdminMode && isSupabaseConfigured && (activeTab === 6 || activeTab === 7)) {
      void syncFromCloud(true);
    }
  }, [activeTab, isAdminMode, syncFromCloud]);

  // Perbarui 5 soal acak jika Bank Soal baru selesai dimuat dari Cloud dan siswa belum mulai menjawab
  useEffect(() => {
    if (Object.keys(examAnswers).length === 0 && !examSubmitted && questionBank.length >= 5) {
      setActiveExamQuestions(getRandomQuestions(questionBank, 5));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionBank.length]);

  // Simpan cache lokal otomatis ke Browser secara aman
  useEffect(() => {
    safeSaveStorage('opticlab_question_bank_v2', questionBank);
  }, [questionBank]);

  useEffect(() => {
    safeSaveStorage('opticlab_participant_reports_v2', participantReports);
  }, [participantReports]);

  useEffect(() => {
    safeSaveStorage('opticlab_active_student', studentProfile);
  }, [studentProfile]);

  // Helper mencatat aktivitas ke riwayat pembelajaran siswa aktif
  const addLog = (text: string) => {
    const timeStr = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
    setLearningHistory((prev) => {
      if (prev.some((item) => item.includes(text))) return prev;
      return [...prev, `[${timeStr}] ${text}`];
    });
  };

  const awardBadgeAndXP = (
    badgeName: string,
    points: number,
    moduleKey?: ModuleKey,
    logText?: string
  ) => {
    if (!badges.includes(badgeName)) {
      setBadges((prev) => [...prev, badgeName]);
      setXp((prev) => prev + points);
    }
    if (moduleKey && !moduleStatus[moduleKey]) {
      setModuleStatus((prev) => ({ ...prev, [moduleKey]: true }));
    }
    if (logText) addLog(logText);
  };

  // ============================================================================
  // STATE MODUL 1: K3 & ANATOMI FIBER OPTIK
  // ============================================================================
  const [k3Items, setK3Items] = useState<K3Items>({
    glasses: false,
    gloves: false,
    bin: false,
    mat: false
  });
  const [selectedLayer, setSelectedLayer] = useState<LayerKey>('core');

  const allK3Ready = Object.values(k3Items).every(Boolean);

  const layerDetails: Record<
    LayerKey,
    { title: string; size: string; desc: string; color: string }
  > = {
    core: {
      title: 'Core (Inti Silika Murni)',
      size: 'Diameter: 9 µm (Single-Mode)',
      desc: 'Jalur utama perambatan sinyal cahaya laser (1310 nm / 1490 nm / 1550 nm). Memiliki indeks bias lebih tinggi (n1 ≈ 1.48) dibanding Cladding.',
      color: 'text-[#00F5D4] border-[#00F5D4]'
    },
    cladding: {
      title: 'Cladding (Selubung Kaca)',
      size: 'Diameter: 125 µm',
      desc: 'Memantulkan kembali cahaya ke dalam Core menggunakan prinsip Total Internal Reflection (indeks bias lebih rendah, n2 ≈ 1.46).',
      color: 'text-[#38BDF8] border-[#38BDF8]'
    },
    coating: {
      title: 'Coating / Primary Buffer (Akrilat)',
      size: 'Diameter: 250 µm',
      desc: 'Lapisan plastik pelindung warna yang wajib dikupas menggunakan Miller Stripper sebelum proses pemotongan (Cleaving).',
      color: 'text-amber-400 border-amber-400'
    },
    jacket: {
      title: 'Outer Jacket LSZH & Strength Member',
      size: 'Dimensi Drop Core: 2.0 x 5.0 mm',
      desc: 'Pelindung luar tahan api (Low Smoke Zero Halogen) dilengkapi 2 kawat FRP/Baja penahan tarikan mekanis antar tiang.',
      color: 'text-purple-400 border-purple-400'
    }
  };

  const k3List: { key: K3Key; name: string; desc: string }[] = [
    {
      key: 'glasses',
      name: 'Safety Glasses (Kacamata Pelindung)',
      desc: 'Melindungi mata dari lentingan potongan serat silika 125 mikron.'
    },
    {
      key: 'gloves',
      name: 'Nitrile Kevlar Gloves (Sarung Tangan)',
      desc: 'Mencegah serpihan kaca mikro menembus pori-pori kulit jari.'
    },
    {
      key: 'bin',
      name: 'Closed Fiber Shard Bin (Kotak Limbah Kaca)',
      desc: 'Wadah khusus tertutup untuk membuang sisa potongan cleaving.'
    },
    {
      key: 'mat',
      name: 'Black Work Mat (Alas Kerja Hitam Kontras)',
      desc: 'Memudahkan mata melihat serat kaca transparan di atas meja.'
    }
  ];

  const layerButtons: { id: LayerKey; label: string }[] = [
    { id: 'core', label: '1. Core (9 µm)' },
    { id: 'cladding', label: '2. Cladding (125 µm)' },
    { id: 'coating', label: '3. Coating (250 µm)' },
    { id: 'jacket', label: '4. Jacket LSZH' }
  ];

  // ============================================================================
  // STATE MODUL 2: FUSION SPLICING WORKBENCH
  // ============================================================================
  const [stripDone, setStripDone] = useState<boolean>(false);
  const [cleanDone, setCleanDone] = useState<boolean>(false);
  const [cleaveLength, setCleaveLength] = useState<number>(16);
  const [cleaveAngle, setCleaveAngle] = useState<number>(0.4);
  const [cleaveDone, setCleaveDone] = useState<boolean>(false);
  const [splicingState, setSplicingState] = useState<SplicingState>('idle');
  const [spliceLoss, setSpliceLoss] = useState<number | null>(null);

  const isSplicingBusy = splicingState === 'aligning' || splicingState === 'arcing';

  const handleRunSplice = () => {
    if (isSplicingBusy) return;
    if (!stripDone || !cleanDone || !cleaveDone) {
      setCaptainMessage(
        'PERINGATAN SOP: Lakukan pengupasan (Strip), pembersihan Alkohol 99%, dan pemotongan (Cleave) terlebih dahulu!'
      );
      return;
    }
    setSplicingState('aligning');
    setCaptainMessage('Motor kamera X dan Y sedang menyelaraskan sumbu inti Core 9 mikron...');
    setTimeout(() => {
      if (cleaveAngle > 1.0 || cleaveLength < 10 || cleaveLength > 20) {
        setSplicingState('error');
        setSpliceLoss(0.45);
        setCaptainMessage(
          `GAGAL SPLICING! Sudut potong ${cleaveAngle}° terlalu miring (wajib ≤ 1.0°) atau panjang kupasan tidak standar. Kalibrasi ulang!`
        );
      } else {
        setSplicingState('arcing');
        setTimeout(() => {
          const calculatedLoss = Number((0.01 + cleaveAngle * 0.04).toFixed(2));
          setSpliceLoss(calculatedLoss);
          setSplicingState('done');
          awardBadgeAndXP(
            'Master Splicer',
            250,
            'm2',
            `Selesai Modul 2: Fusion Splicing berhasil dengan estimasi redaman ${calculatedLoss} dB (Sudut ${cleaveAngle}°)`
          );
          setCaptainMessage(
            `SEMPURNA! Splicing selesai dengan redaman sangat rendah (${calculatedLoss} dB). Lanjutkan ke Modul 3!`
          );
        }, 1200);
      }
    }, 1200);
  };

  // ============================================================================
  // STATE MODUL 3: TOPOLOGI FTTH & TERMINASI ODP (12 WARNA TIA/EIA-598)
  // ============================================================================
  const fiberColors = [
    { num: 1, name: 'Biru', hex: '#2563EB', text: 'text-white' },
    { num: 2, name: 'Oranye', hex: '#F97316', text: 'text-white' },
    { num: 3, name: 'Hijau', hex: '#10B981', text: 'text-slate-950' },
    { num: 4, name: 'Cokelat', hex: '#92400E', text: 'text-white' },
    { num: 5, name: 'Abu-abu', hex: '#64748B', text: 'text-white' },
    { num: 6, name: 'Putih', hex: '#F8FAFC', text: 'text-slate-950' },
    { num: 7, name: 'Merah', hex: '#EF4444', text: 'text-white' },
    { num: 8, name: 'Hitam', hex: '#0F172A', text: 'text-white' },
    { num: 9, name: 'Kuning', hex: '#EAB308', text: 'text-slate-950' },
    { num: 10, name: 'Ungu', hex: '#9333EA', text: 'text-white' },
    { num: 11, name: 'Pink', hex: '#EC4899', text: 'text-white' },
    { num: 12, name: 'Toska', hex: '#06B6D4', text: 'text-slate-950' }
  ];
  const [targetPort, setTargetPort] = useState<number>(3);
  const [selectedColorNum, setSelectedColorNum] = useState<number>(3);
  const [splitterRatio, setSplitterRatio] = useState<SplitterType>('1:8');
  const [odpConnected, setOdpConnected] = useState<boolean>(false);

  const handleVerifyODP = () => {
    if (selectedColorNum === targetPort) {
      setOdpConnected(true);
      const colorName = fiberColors.find((c) => c.num === targetPort)?.name ?? '';
      awardBadgeAndXP(
        'FTTH Architect',
        200,
        'm3',
        `Selesai Modul 3: Terminasi ODP Port #${targetPort} (${colorName}) dengan Splitter ${splitterRatio}`
      );
      setCaptainMessage(
        `TEPAT SEKALI! Port #${targetPort} berhasil dihubungkan dengan Core warna ${colorName} sesuai standar TIA/EIA-598.`
      );
    } else {
      setOdpConnected(false);
      setCaptainMessage(
        `SALAH WARNA CORE! Untuk Port ODP #${targetPort}, Anda harus memilih urutan warna ke-${targetPort} pada tabel TIA/EIA-598.`
      );
    }
  };

  // ============================================================================
  // STATE MODUL 4: PENGUKURAN OPM, VFL & KALKULATOR LINK LOSS BUDGET
  // ============================================================================
  const [txPower, setTxPower] = useState<number>(3.5);
  const [cableKm, setCableKm] = useState<number>(2.5);
  const [connectorCount, setConnectorCount] = useState<number>(4);
  const [spliceCount] = useState<number>(4);
  const [splitterType, setSplitterType] = useState<SplitterType>('1:8');
  const [macrobendFault, setMacrobendFault] = useState<boolean>(false);
  const [vflActive, setVflActive] = useState<boolean>(false);
  const [wavelength, setWavelength] = useState<number>(1490);

  const splitterLossMap: Record<SplitterType, number> = {
    '1:4': 7.2,
    '1:8': 10.5,
    '1:16': 13.8
  };
  const attenuationPerKm = wavelength === 1310 ? 0.35 : wavelength === 1490 ? 0.25 : 0.22;
  const cableLossVal = Number((cableKm * attenuationPerKm).toFixed(2));
  const connectorLossVal = Number((connectorCount * 0.25).toFixed(2));
  const spliceLossVal = Number((spliceCount * 0.05).toFixed(2));
  const totalLinkLoss = Number(
    (
      cableLossVal +
      connectorLossVal +
      spliceLossVal +
      splitterLossMap[splitterType] +
      (macrobendFault ? 11.5 : 0)
    ).toFixed(2)
  );
  const rxPower = Number((txPower - totalLinkLoss).toFixed(2));
  const isSignalPass = rxPower >= -25.0 && rxPower <= -8.0;

  const handleValidateMeasurement = () => {
    if (isSignalPass && !macrobendFault) {
      awardBadgeAndXP(
        'Optical Inspector',
        200,
        'm4',
        `Selesai Modul 4: Kalibrasi Link Budget LULUS dengan daya terima OPM ${rxPower} dBm (@${wavelength}nm)`
      );
      setCaptainMessage(
        `PENGUKURAN LULUS! Daya terima ONT tercatat ${rxPower} dBm (Standar Ideal -8 s/d -25 dBm). Anda siap mengikuti Ujian Sertifikasi!`
      );
    } else {
      setCaptainMessage(
        `PERINGATAN SINYAL! Daya terima saat ini ${rxPower} dBm. Matikan gangguan tekukan (Macrobending) atau sesuaikan redaman jalur agar berada di rentang -8 s/d -25 dBm!`
      );
    }
  };

  // ============================================================================
  // HANDLER MODUL 5: UJIAN SERTIFIKASI RANDOM (TERHUBUNG SUPABASE)
  // ============================================================================
  const handleGenerateRandomExam = () => {
    const newSet = getRandomQuestions(questionBank, 5);
    setActiveExamQuestions(newSet);
    setExamAnswers({});
    setExamSubmitted(false);
    setExamScore(0);
    setCaptainMessage(
      `5 Soal Ujian baru telah diacak secara otomatis dari total ${questionBank.length} soal di Bank Soal!`
    );
  };

  const handleSubmitExam = async () => {
    if (Object.keys(examAnswers).length < activeExamQuestions.length) {
      setCaptainMessage(
        `Harap jawab seluruh ${activeExamQuestions.length} soal ujian sebelum mengirim lembar jawaban!`
      );
      return;
    }
    let correctCount = 0;
    activeExamQuestions.forEach((q, idx) => {
      if (examAnswers[idx] === q.correctAnswer) {
        correctCount++;
      }
    });
    const finalScore = Math.round((correctCount / activeExamQuestions.length) * 100);
    setExamScore(finalScore);
    setExamSubmitted(true);

    const isPassed = finalScore >= 80;
    const statusText =
      finalScore === 100
        ? 'KOMPETEN (Teknisi Ahli FTTH)'
        : finalScore >= 80
        ? 'KOMPETEN (Teknisi Madya FTTH)'
        : 'BELUM KOMPETEN (Remedial)';

    const updatedModules: ModuleStatus = { ...moduleStatus, m5: isPassed };
    setModuleStatus(updatedModules);

    const newXp = isPassed && !badges.includes('Certified FTTH Engineer') ? xp + 300 : xp;
    if (isPassed && !badges.includes('Certified FTTH Engineer')) {
      setBadges((prev) => [...prev, 'Certified FTTH Engineer']);
      setXp(newXp);
    }

    const timeStr = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
    const examLogEntry = `[${timeStr}] Menyelesaikan Ujian Sertifikasi Acak: Skor ${finalScore}/100 (${statusText})`;
    const updatedLogs = [...learningHistory, examLogEntry];
    setLearningHistory(updatedLogs);

    const newReport: ParticipantReport = {
      id: `RPT-${Date.now().toString().slice(-6)}`,
      name: studentProfile.name,
      school: studentProfile.school,
      className: studentProfile.className,
      timestamp: new Date().toLocaleString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      modulesCompleted: updatedModules,
      historyLog: updatedLogs,
      examScore: finalScore,
      totalXP: newXp,
      status: statusText
    };

    // Simpan ke state lokal segera
    setParticipantReports((prev) => [newReport, ...prev]);

    // Kirim ke database pusat Supabase
    let savedToCloud = false;
    if (isSupabaseConfigured) {
      try {
        setIsSyncing(true);
        await insertReportToCloud(newReport);
        setCloudStatus('online');
        savedToCloud = true;
      } catch (err) {
        console.error('Gagal kirim laporan ujian ke Supabase:', err);
        setCloudStatus('error');
      } finally {
        setIsSyncing(false);
      }
    }

    const storageNote = savedToCloud
      ? 'dan telah tersinkron ke Database Pusat (Supabase)!'
      : '(tersimpan di browser lokal).';

    if (isPassed) {
      setCaptainMessage(
        `SELAMAT ${studentProfile.name}! Anda LULUS dengan nilai ${finalScore}/100. Hasil Anda otomatis tercatat di Laporan Peserta ${storageNote}`
      );
    } else {
      setCaptainMessage(
        `Skor Anda ${finalScore}/100 (Batas lulus 80) ${storageNote} Silakan klik "Acak Soal Ujian Baru" untuk mencoba kembali!`
      );
    }
  };

  // ============================================================================
  // STATE & HANDLER MENU 6: MANAJEMEN BANK SOAL TANPA BATAS (CRUD + SUPABASE)
  // ============================================================================
  const [searchQuestion, setSearchQuestion] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('Semua');
  const [newQuestionForm, setNewQuestionForm] = useState<NewQuestionForm>({
    category: 'K3 & Anatomi',
    question: '',
    optA: '',
    optB: '',
    optC: '',
    optD: '',
    correctAnswer: 0,
    explanation: ''
  });

  const optionFields: { key: OptionFieldKey; label: string }[] = [
    { key: 'optA', label: 'Pilihan A' },
    { key: 'optB', label: 'Pilihan B' },
    { key: 'optC', label: 'Pilihan C' },
    { key: 'optD', label: 'Pilihan D' }
  ];

  const handleAddQuestion = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !newQuestionForm.question.trim() ||
      !newQuestionForm.optA.trim() ||
      !newQuestionForm.optB.trim() ||
      !newQuestionForm.optC.trim() ||
      !newQuestionForm.optD.trim()
    ) {
      setCaptainMessage(
        'Mohon lengkapi teks pertanyaan dan keempat pilihan jawaban (A, B, C, D)!'
      );
      return;
    }

    const newItem: Question = {
      id: `Q-${String(questionBank.length + 1).padStart(3, '0')}-${Math.floor(
        Math.random() * 90 + 10
      )}`,
      category: newQuestionForm.category,
      question: newQuestionForm.question.trim(),
      options: [
        newQuestionForm.optA.trim(),
        newQuestionForm.optB.trim(),
        newQuestionForm.optC.trim(),
        newQuestionForm.optD.trim()
      ],
      correctAnswer: Number(newQuestionForm.correctAnswer),
      explanation:
        newQuestionForm.explanation.trim() ||
        'Sesuai dengan standar operasional prosedur instalasi jaringan FTTH.'
    };

    const updatedBank = [newItem, ...questionBank];
    setQuestionBank(updatedBank);
    setNewQuestionForm({
      category: 'K3 & Anatomi',
      question: '',
      optA: '',
      optB: '',
      optC: '',
      optD: '',
      correctAnswer: 0,
      explanation: ''
    });

    if (isSupabaseConfigured) {
      try {
        setIsSyncing(true);
        await insertQuestionToCloud(newItem);
        setCloudStatus('online');
        setCaptainMessage(
          `Soal baru berhasil disimpan ke Cloud Database Supabase! Total kini ${updatedBank.length} soal aktif untuk seluruh siswa.`
        );
      } catch (err) {
        console.error('Gagal menyimpan soal ke Supabase:', err);
        setCloudStatus('error');
        setCaptainMessage(
          'Soal tersimpan di browser lokal, namun gagal dikirim ke Supabase. Periksa koneksi internet.'
        );
      } finally {
        setIsSyncing(false);
      }
    } else {
      setCaptainMessage(
        `Soal baru berhasil ditambahkan! Kini terdapat total ${updatedBank.length} soal di Bank Soal lokal.`
      );
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (questionBank.length <= 5) {
      setCaptainMessage(
        'Minimal harus tersisa 5 soal di dalam Bank Soal agar ujian acak tetap dapat berjalan!'
      );
      return;
    }
    setQuestionBank((prev) => prev.filter((q) => q.id !== id));

    if (isSupabaseConfigured) {
      try {
        setIsSyncing(true);
        await deleteQuestionFromCloud(id);
        setCloudStatus('online');
      } catch (err) {
        console.error('Gagal menghapus soal dari Supabase:', err);
        setCloudStatus('error');
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleExportQuestionBankJSON = () => {
    const blob = new Blob([JSON.stringify(questionBank, null, 2)], {
      type: 'application/json;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = url;
    downloadAnchor.download = 'Bank_Soal_FTTH_SMKN1EKG.json';
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportQuestionBankJSON = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const raw = e.target?.result;
        if (typeof raw !== 'string') return;
        const imported: unknown = JSON.parse(raw);

        if (
          Array.isArray(imported) &&
          imported.length >= 5 &&
          imported.every((item): item is Record<string, unknown> => {
            if (!item || typeof item !== 'object') return false;
            const rec = item as Record<string, unknown>;
            return (
              typeof rec.id === 'string' &&
              typeof rec.question === 'string' &&
              Array.isArray(rec.options) &&
              rec.options.length === 4 &&
              rec.options.every((opt) => typeof opt === 'string') &&
              typeof rec.correctAnswer === 'number' &&
              rec.correctAnswer >= 0 &&
              rec.correctAnswer <= 3
            );
          })
        ) {
          const validQuestions: Question[] = imported.map((item) => ({
            id: String(item.id),
            category:
              typeof item.category === 'string' && item.category.trim()
                ? item.category.trim()
                : 'K3 & Anatomi',
            question: String(item.question),
            options: (item.options as string[]).map((o) => String(o)),
            correctAnswer: Number(item.correctAnswer),
            explanation:
              typeof item.explanation === 'string' && item.explanation.trim()
                ? item.explanation.trim()
                : 'Sesuai standar operasional prosedur instalasi FTTH.'
          }));

          setQuestionBank(validQuestions);
          if (isSupabaseConfigured) {
            setIsSyncing(true);
            try {
              await upsertQuestionsToCloud(validQuestions);
              setCloudStatus('online');
              setCaptainMessage(
                `Berhasil mengimpor & menyinkronkan ${validQuestions.length} soal ke Supabase Cloud DB!`
              );
            } catch (err) {
              console.error('Gagal impor soal ke Supabase:', err);
              setCloudStatus('error');
              setCaptainMessage(
                `Berhasil mengimpor ${validQuestions.length} soal secara lokal, tetapi sinkronisasi Cloud gagal.`
              );
            } finally {
              setIsSyncing(false);
            }
          } else {
            setCaptainMessage(`Berhasil mengimpor ${validQuestions.length} soal ke Bank Soal!`);
          }
        } else {
          alert('Format file JSON tidak valid atau jumlah soal kurang dari 5.');
        }
      } catch {
        alert('Gagal membaca file JSON.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  // ============================================================================
  // STATE & HANDLER MENU 7: LAPORAN PESERTA & REKAPITULASI NILAI (SUPABASE)
  // ============================================================================
  const [searchReport, setSearchReport] = useState<string>('');
  const [selectedReportDetail, setSelectedReportDetail] = useState<ParticipantReport | null>(null);

  const moduleBadgeMeta: { key: ModuleKey; label: string }[] = [
    { key: 'm1', label: 'M1:K3' },
    { key: 'm2', label: 'M2:Splice' },
    { key: 'm3', label: 'M3:ODP' },
    { key: 'm4', label: 'M4:OPM' },
    { key: 'm5', label: 'M5:Ujian' }
  ];

  const handleSaveCurrentSessionToReport = async () => {
    const completedCount = Object.values(moduleStatus).filter(Boolean).length;
    const qualification =
      examSubmitted && examScore >= 80
        ? examScore === 100
          ? 'KOMPETEN (Teknisi Ahli FTTH)'
          : 'KOMPETEN (Teknisi Madya FTTH)'
        : completedCount >= 4
        ? 'PRAKTIKUM SELESAI (Menunggu Ujian)'
        : 'DALAM PROSES PEMBELAJARAN';

    const currentEntry: ParticipantReport = {
      id: `RPT-${Date.now().toString().slice(-6)}`,
      name: studentProfile.name,
      school: studentProfile.school,
      className: studentProfile.className,
      timestamp: new Date().toLocaleString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      modulesCompleted: { ...moduleStatus },
      historyLog: [...learningHistory],
      examScore: examSubmitted ? examScore : 0,
      totalXP: xp,
      status: qualification
    };

    setParticipantReports((prev) => [currentEntry, ...prev]);

    if (isSupabaseConfigured) {
      try {
        setIsSyncing(true);
        await insertReportToCloud(currentEntry);
        setCloudStatus('online');
        setCaptainMessage(
          `Progres pembelajaran ${studentProfile.name} (${studentProfile.school}) berhasil disimpan ke Database Pusat Supabase!`
        );
      } catch (err) {
        console.error('Gagal menyimpan progres ke Supabase:', err);
        setCloudStatus('error');
        setCaptainMessage(
          `Progres ${studentProfile.name} tersimpan lokal, tetapi gagal dikirim ke Cloud DB.`
        );
      } finally {
        setIsSyncing(false);
      }
    } else {
      setCaptainMessage(
        `Data progres pembelajaran ${studentProfile.name} (${studentProfile.school}) telah berhasil disimpan ke tabel Laporan Peserta!`
      );
    }
  };

  const handleDeleteReport = async (id: string) => {
    setParticipantReports((prev) => prev.filter((item) => item.id !== id));
    if (selectedReportDetail?.id === id) {
      setSelectedReportDetail(null);
    }

    if (isSupabaseConfigured) {
      try {
        setIsSyncing(true);
        await deleteReportFromCloud(id);
        setCloudStatus('online');
      } catch (err) {
        console.error('Gagal menghapus laporan dari Supabase:', err);
        setCloudStatus('error');
      } finally {
        setIsSyncing(false);
      }
    }
  };

  const handleExportReportsCSV = () => {
    const escapeCSV = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;

    const headers = [
      'ID Laporan',
      'Nama Peserta',
      'Asal Sekolah',
      'Kelas',
      'Waktu Rekam',
      'M1 (K3)',
      'M2 (Splicing)',
      'M3 (ODP)',
      'M4 (OPM)',
      'M5 (Ujian)',
      'Nilai Ujian',
      'Total XP',
      'Status Kualifikasi',
      'Detail History Pembelajaran'
    ];

    const rows = participantReports.map((r) => [
      escapeCSV(r.id),
      escapeCSV(r.name),
      escapeCSV(r.school),
      escapeCSV(r.className || '-'),
      escapeCSV(r.timestamp),
      escapeCSV(r.modulesCompleted.m1 ? 'Selesai' : 'Belum'),
      escapeCSV(r.modulesCompleted.m2 ? 'Selesai' : 'Belum'),
      escapeCSV(r.modulesCompleted.m3 ? 'Selesai' : 'Belum'),
      escapeCSV(r.modulesCompleted.m4 ? 'Selesai' : 'Belum'),
      escapeCSV(r.modulesCompleted.m5 ? 'Lulus' : 'Belum'),
      r.examScore,
      r.totalXP,
      escapeCSV(r.status),
      escapeCSV((r.historyLog || []).join(' | '))
    ]);

    const csvString = '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Laporan_Peserta_OpticLab_${studentProfile.school.replace(/\s+/g, '_')}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const filteredQuestions = questionBank.filter((q) => {
    const matchCategory = filterCategory === 'Semua' || q.category === filterCategory;
    const matchSearch =
      q.question.toLowerCase().includes(searchQuestion.toLowerCase()) ||
      q.category.toLowerCase().includes(searchQuestion.toLowerCase());
    return matchCategory && matchSearch;
  });

  const filteredReports = participantReports.filter(
    (r) =>
      r.name.toLowerCase().includes(searchReport.toLowerCase()) ||
      r.school.toLowerCase().includes(searchReport.toLowerCase()) ||
      r.status.toLowerCase().includes(searchReport.toLowerCase())
  );

  const passedReportsCount = participantReports.filter((r) => r.examScore >= 80).length;
  const averageExamScore =
    participantReports.length > 0
      ? Math.round(
          participantReports.reduce((acc, item) => acc + item.examScore, 0) /
            participantReports.length
        )
      : 0;

  const navTabs: NavTabItem[] = [
    { id: 1, title: 'M1: K3 & Kabel', icon: Shield, done: moduleStatus.m1 },
    { id: 2, title: 'M2: Splicing', icon: Scissors, done: moduleStatus.m2 },
    { id: 3, title: 'M3: ODP & Warna', icon: Layers, done: moduleStatus.m3 },
    { id: 4, title: 'M4: OPM & VFL', icon: Activity, done: moduleStatus.m4 },
    { id: 5, title: 'M5: Ujian Acak', icon: Award, done: moduleStatus.m5 },
    { id: 6, title: 'Bank Soal ∞', icon: Database, special: 'cyan' },
    { id: 7, title: 'Laporan Peserta', icon: ClipboardList, special: 'amber' }
  ];

  const visibleNavTabs = isAdminMode
    ? navTabs
    : navTabs.filter((tab) => tab.id !== 6 && tab.id !== 7);

  return (
    <div className="min-h-screen bg-[#0B0F19] text-[#F8FAFC] font-sans selection:bg-[#00F5D4] selection:text-slate-950 pb-16">
      {/* ====================================================================
          HEADER UTAMA & STATUS PESERTA AKTIF + STATUS CLOUD DATABASE
      ==================================================================== */}
      <header className="sticky top-0 z-40 bg-[#0B0F19]/90 backdrop-blur-xl border-b border-slate-800/80 px-4 lg:px-8 py-3 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#00F5D4] to-[#38BDF8] p-0.5 shadow-[0_0_20px_rgba(0,245,212,0.35)]">
              <div className="w-full h-full bg-[#0B0F19] rounded-[10px] flex items-center justify-center">
                <Zap className="w-6 h-6 text-[#00F5D4]" />
              </div>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg md:text-xl font-extrabold tracking-tight bg-gradient-to-r from-[#00F5D4] via-[#38BDF8] to-white bg-clip-text text-transparent">
                  OPTICLAB PRO v2.0
                </h1>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#00F5D4]/15 text-[#00F5D4] border border-[#00F5D4]/40">
                  SMKN 1 EKG Edition
                </span>
                {/* Status Koneksi Supabase */}
                <button
                  type="button"
                  onClick={() => void syncFromCloud(false)}
                  title="Klik untuk sinkronisasi ulang dengan Supabase Cloud DB"
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full border flex items-center gap-1 transition ${
                    cloudStatus === 'online'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/25'
                      : cloudStatus === 'connecting'
                      ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                      : cloudStatus === 'error'
                      ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  }`}
                >
                  {cloudStatus === 'online' ? (
                    <Cloud className="w-3 h-3" />
                  ) : (
                    <CloudOff className="w-3 h-3" />
                  )}
                  {isSyncing
                    ? 'Sinkronisasi...'
                    : cloudStatus === 'online'
                    ? 'Cloud DB Online'
                    : cloudStatus === 'connecting'
                    ? 'Menghubungkan...'
                    : cloudStatus === 'error'
                    ? 'Cloud Error (Lokal)'
                    : 'Mode Lokal'}
                </button>
              </div>
              <p className="text-xs text-slate-400">
                Virtual Fiber Optic Laboratory & Unlimited Certification System
              </p>
            </div>
          </div>

          {/* Kartu Identitas Peserta Aktif + Statistik XP */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 bg-[#111827] border border-slate-800 rounded-xl px-3.5 py-1.5">
              <div className="w-8 h-8 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8]">
                <User className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  {studentProfile.name}
                  <span className="text-[10px] font-mono text-[#00F5D4] bg-[#00F5D4]/10 px-1.5 py-0.5 rounded">
                    {studentProfile.className}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                  <School className="w-3 h-3 text-[#38BDF8]" /> {studentProfile.school}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTempProfile(studentProfile);
                  setShowProfileModal(true);
                }}
                className="ml-2 p-1.5 rounded-lg bg-slate-800/80 hover:bg-[#00F5D4]/20 text-slate-300 hover:text-[#00F5D4] transition"
                title="Ganti Identitas Peserta Didik"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Indikator XP & Bank Soal */}
            <div className="flex items-center gap-2 bg-[#111827] border border-slate-800 rounded-xl px-3.5 py-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="font-mono text-sm font-bold text-amber-400">{xp} XP</span>
              {isAdminMode && (
                <>
                  <span className="text-slate-600">|</span>
                  <Database className="w-4 h-4 text-[#00F5D4]" />
                  <span className="font-mono text-xs text-slate-300">
                    {questionBank.length} Soal Aktif
                  </span>
                </>
              )}
            </div>

            {/* Tombol Role Admin / Guru */}
            {isAdminMode ? (
              <div className="flex items-center gap-2 bg-emerald-500/15 border border-emerald-500/40 rounded-xl px-3 py-1.5">
                <Unlock className="w-3.5 h-3.5 text-emerald-300" />
                <span className="text-xs font-bold text-emerald-300">Mode Guru</span>
                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="ml-1 px-2 py-0.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 text-rose-300 text-[11px] font-bold flex items-center gap-1 transition"
                  title="Keluar dari Mode Admin/Guru"
                >
                  <LogOut className="w-3 h-3" /> Keluar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAdminPinInput('');
                  setAdminPinError('');
                  setShowAdminModal(true);
                }}
                className="flex items-center gap-1.5 bg-[#111827] hover:bg-slate-800 border border-amber-500/40 hover:border-amber-400 rounded-xl px-3 py-2 text-xs font-bold text-amber-300 transition"
                title="Login Admin/Guru untuk membuka Bank Soal & Laporan Peserta"
              >
                <Lock className="w-3.5 h-3.5" /> Login Guru
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ====================================================================
          MODAL GANTI IDENTITAS PESERTA DIDIK
      ==================================================================== */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-[#00F5D4]/50 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#00F5D4] flex items-center gap-2">
                <UserCheck className="w-5 h-5" /> Data Peserta Praktikum
              </h3>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Masukkan nama lengkap dan asal sekolah Anda. Data ini akan otomatis dicetak pada
              Sertifikat dan terekam di menu <strong>Laporan Peserta</strong>.
            </p>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-300 block mb-1">
                  Nama Lengkap Peserta Didik
                </label>
                <input
                  type="text"
                  value={tempProfile.name}
                  onChange={(e) => setTempProfile({ ...tempProfile, name: e.target.value })}
                  placeholder="Contoh: Muhammad Rizky"
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#00F5D4] outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-300 block mb-1">
                  Asal Sekolah / Instansi
                </label>
                <input
                  type="text"
                  value={tempProfile.school}
                  onChange={(e) => setTempProfile({ ...tempProfile, school: e.target.value })}
                  placeholder="Contoh: SMKN 1 EKG"
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#00F5D4] outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-300 block mb-1">
                  Kelas / Kompetensi Keahlian
                </label>
                <input
                  type="text"
                  value={tempProfile.className}
                  onChange={(e) => setTempProfile({ ...tempProfile, className: e.target.value })}
                  placeholder="Contoh: XII TJKT 1"
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#00F5D4] outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  if (tempProfile.name.trim() && tempProfile.school.trim()) {
                    setStudentProfile(tempProfile);
                    addLog(
                      `Mengubah profil peserta aktif menjadi: ${tempProfile.name} (${tempProfile.school})`
                    );
                    setShowProfileModal(false);
                    setCaptainMessage(
                      `Halo ${tempProfile.name} dari ${tempProfile.school}! Seluruh progres praktikum Anda kini direkam secara otomatis.`
                    );
                  }
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-[#00F5D4] text-slate-950 hover:bg-[#00F5D4]/90"
              >
                Simpan & Mulai Praktik
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL LOGIN ADMIN / GURU (PROTEKSI PIN)
      ==================================================================== */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAdminLogin}
            className="bg-[#111827] border border-amber-500/50 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                <Lock className="w-5 h-5" /> Login Admin / Guru
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowAdminModal(false);
                  setAdminPinError('');
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Masukkan PIN Guru untuk membuka menu <strong>Bank Soal</strong> dan{' '}
              <strong>Laporan Peserta</strong>.
            </p>

            <div>
              <label className="text-xs text-slate-300 block mb-1.5">PIN Admin / Guru</label>
              <input
                type="password"
                inputMode="numeric"
                autoFocus
                value={adminPinInput}
                onChange={(e) => {
                  setAdminPinInput(e.target.value);
                  if (adminPinError) setAdminPinError('');
                }}
                placeholder="Masukkan PIN..."
                className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono tracking-widest text-white focus:border-amber-400 outline-none"
              />
              {adminPinError && <p className="text-xs text-rose-400 mt-1.5">{adminPinError}</p>}
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAdminModal(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 flex items-center gap-1.5"
              >
                <Unlock className="w-3.5 h-3.5" /> Masuk Mode Guru
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ====================================================================
          MODAL DETAIL RIWAYAT PEMBELAJARAN PESERTA (ADMIN)
      ==================================================================== */}
      {selectedReportDetail && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-amber-500/50 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                <ClipboardList className="w-5 h-5" /> Detail Laporan: {selectedReportDetail.id}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedReportDetail(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#0B0F19] border border-slate-800 rounded-xl p-4 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Nama Peserta:</span>
                <span className="font-bold text-white">{selectedReportDetail.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Sekolah / Kelas:</span>
                <span className="text-slate-200">
                  {selectedReportDetail.school} ({selectedReportDetail.className || '-'})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Waktu Rekam:</span>
                <span className="font-mono text-slate-300">{selectedReportDetail.timestamp}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Skor Ujian / Total XP:</span>
                <span className="font-mono font-bold text-[#00F5D4]">
                  {selectedReportDetail.examScore}/100 ({selectedReportDetail.totalXP} XP)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status Kualifikasi:</span>
                <span className="font-bold text-amber-300">{selectedReportDetail.status}</span>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-300 mb-2">Status Ketuntasan Modul:</div>
              <div className="flex flex-wrap gap-1.5">
                {moduleBadgeMeta.map((m) => (
                  <span
                    key={m.key}
                    className={`text-[11px] font-mono px-2.5 py-1 rounded-lg border ${
                      selectedReportDetail.modulesCompleted[m.key]
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 border-slate-800 text-slate-500'
                    }`}
                  >
                    {m.label}: {selectedReportDetail.modulesCompleted[m.key] ? '✓' : '—'}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-300 mb-2">
                Log Aktivitas Praktikum ({selectedReportDetail.historyLog.length} catatan):
              </div>
              <div className="bg-[#0B0F19] border border-slate-800 rounded-xl p-3 space-y-1.5 max-h-48 overflow-y-auto">
                {selectedReportDetail.historyLog.map((log, idx) => (
                  <div
                    key={idx}
                    className="text-xs text-slate-300 border-b border-slate-800/60 pb-1.5 last:border-0 last:pb-0"
                  >
                    {idx + 1}. {log}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Cetak
              </button>
              <button
                type="button"
                onClick={() => setSelectedReportDetail(null)}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-[#00F5D4] text-slate-950 hover:bg-[#00F5D4]/90"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          CONTAINER UTAMA
      ==================================================================== */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 pt-6 space-y-6">
        {/* BANNER AI MENTOR KAPTEN RAY */}
        <div className="bg-gradient-to-r from-[#111827] via-[#111827]/95 to-[#0B0F19] border border-[#00F5D4]/30 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-[0_0_25px_rgba(0,245,212,0.08)] print:hidden">
          <div className="flex items-start md:items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#00F5D4]/15 border border-[#00F5D4] flex items-center justify-center shrink-0">
              <Radio className="w-6 h-6 text-[#00F5D4] animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-[#00F5D4] font-bold">
                  AI Mentor • Kapten Ray (Senior FTTH Instructor)
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-mono">
                  ONLINE
                </span>
              </div>
              <p className="text-sm text-slate-200 mt-1 leading-relaxed">{captainMessage}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
            <button
              type="button"
              onClick={() => {
                setTempProfile(studentProfile);
                setShowProfileModal(true);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-[#38BDF8] border border-slate-700 flex items-center gap-1.5"
            >
              <User className="w-3.5 h-3.5" /> Ganti Peserta
            </button>
            <button
              type="button"
              onClick={() => {
                void handleSaveCurrentSessionToReport();
                if (isAdminMode) {
                  setActiveTab(7);
                }
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#00F5D4]/15 hover:bg-[#00F5D4]/25 text-[#00F5D4] border border-[#00F5D4]/40 flex items-center gap-1.5"
            >
              <ClipboardList className="w-3.5 h-3.5" />{' '}
              {isAdminMode ? 'Rekam ke Laporan' : 'Kirim Progres ke Guru'}
            </button>
          </div>
        </div>

        {/* NAVIGASI MENU UTAMA (5 MODUL PRAKTIKUM + BANK SOAL & LAPORAN KHUSUS ADMIN) */}
        <div
          className={`grid grid-cols-2 gap-2.5 print:hidden ${
            isAdminMode ? 'sm:grid-cols-4 lg:grid-cols-7' : 'sm:grid-cols-3 lg:grid-cols-5'
          }`}
        >
          {visibleNavTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                  isActive
                    ? 'bg-[#00F5D4]/15 border-[#00F5D4] text-white shadow-[0_0_20px_rgba(0,245,212,0.2)]'
                    : tab.special === 'cyan'
                    ? 'bg-[#111827] border-[#38BDF8]/40 text-slate-300 hover:border-[#38BDF8]'
                    : tab.special === 'amber'
                    ? 'bg-[#111827] border-amber-500/40 text-slate-300 hover:border-amber-400'
                    : 'bg-[#111827]/90 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? 'text-[#00F5D4]'
                        : tab.special === 'cyan'
                        ? 'text-[#38BDF8]'
                        : tab.special === 'amber'
                        ? 'text-amber-400'
                        : 'text-slate-400'
                    }`}
                  />
                  <span className="text-xs font-bold truncate">{tab.title}</span>
                </div>
                {tab.done && <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* ====================================================================
            MODUL 1: K3 & ANATOMI FIBER OPTIK
        ==================================================================== */}
        {activeTab === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Checklist APD K3 */}
            <div className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#00F5D4] flex items-center gap-2">
                  <Shield className="w-5 h-5" /> 1. Prosedur Wajib APD K3 Optik
                </h2>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
                  {Object.values(k3Items).filter(Boolean).length}/4 Aktif
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Aktifkan seluruh perlengkapan keselamatan kerja di bawah ini sebelum membedah
                struktur kabel Drop Core FTTH:
              </p>

              <div className="space-y-2.5">
                {k3List.map((item) => (
                  <div
                    key={item.key}
                    onClick={() => {
                      const updated: K3Items = { ...k3Items, [item.key]: !k3Items[item.key] };
                      setK3Items(updated);
                      if (Object.values(updated).every(Boolean)) {
                        awardBadgeAndXP(
                          'Safety First',
                          100,
                          'm1',
                          'Selesai Modul 1: Checklist K3 Lengkap & Inspeksi Anatomi Kabel Single-Mode'
                        );
                        setCaptainMessage(
                          'APD K3 Lengkap! Anda memperoleh 100 XP. Sekarang amati penampang lapisan kabel di sebelah kanan.'
                        );
                      }
                    }}
                    className={`p-3.5 rounded-xl border cursor-pointer transition flex items-start justify-between gap-3 ${
                      k3Items[item.key]
                        ? 'bg-emerald-950/30 border-emerald-500/60 text-white'
                        : 'bg-[#0B0F19] border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-white">{item.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{item.desc}</div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                        k3Items[item.key]
                          ? 'bg-emerald-500 text-slate-950'
                          : 'border border-slate-600'
                      }`}
                    >
                      {k3Items[item.key] && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Simulator Anatomi Lapisan Serat Optik */}
            <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div>
                <h2 className="text-base font-bold text-[#38BDF8] flex items-center gap-2">
                  <Eye className="w-5 h-5" /> 2. X-Ray Anatomi Kabel Drop Core Single-Mode (G.652D)
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Klik pada masing-masing lapisan silinder di bawah ini untuk menganalisis dimensi
                  mikron dan fungsi optiknya:
                </p>
              </div>

              <div className="bg-[#0B0F19] border border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row items-center justify-around gap-6">
                <div className="relative w-52 h-52 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => setSelectedLayer('jacket')}
                    className={`w-52 h-52 rounded-full border-4 transition-all flex items-center justify-center ${
                      selectedLayer === 'jacket'
                        ? 'border-purple-400 bg-purple-950/30 shadow-[0_0_25px_rgba(192,132,252,0.3)]'
                        : 'border-slate-700 bg-slate-900/60 hover:border-purple-400/50'
                    }`}
                  >
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedLayer('coating');
                      }}
                      className={`w-36 h-36 rounded-full border-4 transition-all flex items-center justify-center ${
                        selectedLayer === 'coating'
                          ? 'border-amber-400 bg-amber-950/30 shadow-[0_0_20px_rgba(251,191,36,0.3)]'
                          : 'border-amber-500/40 bg-slate-950 hover:border-amber-400'
                      }`}
                    >
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedLayer('cladding');
                        }}
                        className={`w-20 h-20 rounded-full border-4 transition-all flex items-center justify-center ${
                          selectedLayer === 'cladding'
                            ? 'border-[#38BDF8] bg-sky-950/40 shadow-[0_0_20px_rgba(56,189,248,0.4)]'
                            : 'border-[#38BDF8]/40 bg-slate-900 hover:border-[#38BDF8]'
                        }`}
                      >
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedLayer('core');
                          }}
                          className={`w-7 h-7 rounded-full transition-all ${
                            selectedLayer === 'core'
                              ? 'bg-[#00F5D4] shadow-[0_0_25px_#00F5D4] scale-125'
                              : 'bg-[#00F5D4]/70 hover:bg-[#00F5D4]'
                          }`}
                        />
                      </div>
                    </div>
                  </button>
                </div>

                <div className="flex-1 space-y-3 w-full">
                  <div className="grid grid-cols-2 gap-2">
                    {layerButtons.map((btn) => (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => setSelectedLayer(btn.id)}
                        className={`px-3 py-2 rounded-lg text-xs font-bold border text-left transition ${
                          selectedLayer === btn.id
                            ? 'bg-[#00F5D4]/15 border-[#00F5D4] text-[#00F5D4]'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>

                  <div
                    className={`p-4 rounded-xl bg-[#111827] border-l-4 ${layerDetails[selectedLayer].color}`}
                  >
                    <div className="text-sm font-bold text-white">
                      {layerDetails[selectedLayer].title}
                    </div>
                    <div className="text-xs font-mono text-[#00F5D4] mt-0.5">
                      {layerDetails[selectedLayer].size}
                    </div>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                      {layerDetails[selectedLayer].desc}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-400">
                  Status Modul 1:{' '}
                  <strong className={allK3Ready ? 'text-emerald-400' : 'text-amber-400'}>
                    {allK3Ready ? 'SELESAI (Siap Lanjut)' : 'Centang keempat APD K3 di kiri'}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab(2)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#00F5D4] text-slate-950 hover:bg-[#00F5D4]/90 flex items-center gap-1.5"
                >
                  Lanjut Modul 2 (Splicing) <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            MODUL 2: SIMULATOR FUSION SPLICING & HIGH-PRECISION CLEAVING
        ==================================================================== */}
        {activeTab === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-5">
              <h2 className="text-base font-bold text-[#00F5D4] flex items-center gap-2">
                <Scissors className="w-5 h-5" /> SOP Preparasi & Kalibrasi Cleaver
              </h2>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setStripDone(true);
                    addLog('Modul 2: Mengupas Coating 250µm dengan Miller Stripper');
                  }}
                  className={`p-3 rounded-xl border text-left transition ${
                    stripDone
                      ? 'bg-emerald-950/30 border-emerald-500 text-emerald-300'
                      : 'bg-[#0B0F19] border-slate-800 text-slate-300 hover:border-[#00F5D4]'
                  }`}
                >
                  <div className="text-xs font-bold">1. Kupas Coating</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {stripDone ? '✓ Coating 250µm Terkupas' : 'Klik gunakan Miller Stripper'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!stripDone) {
                      setCaptainMessage(
                        'Kupas lapisan coating terlebih dahulu sebelum membersihkan dengan Alkohol!'
                      );
                      return;
                    }
                    setCleanDone(true);
                    addLog('Modul 2: Membersihkan silika 125µm dengan Alkohol Isopropil 99%');
                  }}
                  className={`p-3 rounded-xl border text-left transition ${
                    cleanDone
                      ? 'bg-emerald-950/30 border-emerald-500 text-emerald-300'
                      : 'bg-[#0B0F19] border-slate-800 text-slate-300 hover:border-[#00F5D4]'
                  }`}
                >
                  <div className="text-xs font-bold">2. Alkohol IPA 99%</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {cleanDone ? '✓ Core Bebas Debu' : 'Klik bersihkan dengan Kimwipes'}
                  </div>
                </button>
              </div>

              <div className="bg-[#0B0F19] border border-slate-800 rounded-xl p-4 space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">Panjang Kupasan (Cleave Length):</span>
                    <span className="font-mono font-bold text-[#00F5D4]">{cleaveLength} mm</span>
                  </div>
                  <input
                    type="range"
                    min="6"
                    max="24"
                    step="1"
                    value={cleaveLength}
                    onChange={(e) => setCleaveLength(Number(e.target.value))}
                    className="w-full accent-[#00F5D4]"
                  />
                  <div className="text-[10px] text-slate-500 flex justify-between">
                    <span>Min: 6 mm</span>
                    <span className="text-emerald-400">Standar Ideal: 12 - 16 mm</span>
                    <span>Max: 24 mm</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">Sudut Mata Pisau (Cleave Angle):</span>
                    <span
                      className={`font-mono font-bold ${
                        cleaveAngle <= 1.0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {cleaveAngle}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="3.5"
                    step="0.1"
                    value={cleaveAngle}
                    onChange={(e) => setCleaveAngle(Number(e.target.value))}
                    className="w-full accent-[#38BDF8]"
                  />
                  <div className="text-[10px] text-slate-500 flex justify-between">
                    <span className="text-emerald-400">Presisi Tinggi: ≤ 0.5°</span>
                    <span className="text-rose-400">Batas Gagal: &gt; 1.0°</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!cleanDone) {
                      setCaptainMessage(
                        'Bersihkan serat dengan alkohol terlebih dahulu sebelum memotong di Cleaver!'
                      );
                      return;
                    }
                    setCleaveDone(true);
                    setCaptainMessage(
                      `Serat berhasil dipotong pada panjang ${cleaveLength} mm dengan sudut ${cleaveAngle}°. Sekarang tekan tombol Hijau "ARC SPLICE" pada mesin!`
                    );
                  }}
                  className="w-full py-2.5 rounded-lg text-xs font-bold bg-[#38BDF8] text-slate-950 hover:bg-[#38BDF8]/90 transition"
                >
                  3. Potong Serat dengan High-Precision Cleaver
                </button>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={isSplicingBusy}
                  onClick={handleRunSplice}
                  className="flex-1 py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-emerald-500 text-slate-950 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 fill-current" />{' '}
                  {isSplicingBusy ? 'MEMPROSES SPLICING...' : '4. JALANKAN ARC SPLICE'}
                </button>
                <button
                  type="button"
                  disabled={isSplicingBusy}
                  onClick={() => {
                    setStripDone(false);
                    setCleanDone(false);
                    setCleaveDone(false);
                    setCleaveAngle(0.4);
                    setCleaveLength(16);
                    setSplicingState('idle');
                    setSpliceLoss(null);
                  }}
                  className="px-3.5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300"
                  title="Reset Meja Splicing"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#38BDF8] flex items-center gap-2">
                  <Cpu className="w-5 h-5" /> Monitor Mikroskop Dual-Axis (X & Y Camera)
                </h2>
                <span className="font-mono text-xs px-2.5 py-1 rounded bg-[#0B0F19] border border-slate-700 text-[#00F5D4]">
                  MODE: SM G.652D AUTO-CORE
                </span>
              </div>

              <div className="relative h-64 bg-[#060911] border-2 border-slate-800 rounded-xl overflow-hidden flex flex-col justify-center p-6">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-30" />
                <div className="absolute inset-y-0 left-1/2 w-0.5 bg-[#00F5D4]/30 border-r border-dashed border-[#00F5D4]/50" />

                <div className="relative z-10 flex items-center justify-center w-full">
                  <div
                    className={`h-12 bg-gradient-to-b from-slate-600 via-slate-400 to-slate-600 rounded-l-sm flex items-center justify-end transition-all duration-700 ${
                      splicingState === 'done' || splicingState === 'arcing'
                        ? 'w-1/2 mr-0'
                        : 'w-5/12 mr-2'
                    }`}
                  >
                    <div className="w-full h-2.5 bg-[#00F5D4] shadow-[0_0_12px_#00F5D4]" />
                  </div>

                  {splicingState === 'arcing' && (
                    <div className="absolute w-16 h-32 bg-[#00F5D4]/40 blur-md rounded-full animate-ping" />
                  )}
                  {splicingState === 'arcing' && (
                    <div className="z-20 w-6 h-24 bg-white shadow-[0_0_35px_#00F5D4] rounded-full animate-pulse" />
                  )}

                  <div
                    style={{
                      transform:
                        splicingState === 'done'
                          ? 'rotate(0deg)'
                          : `rotate(${cleaveAngle > 1 ? cleaveAngle * 2 : 0}deg)`
                    }}
                    className={`h-12 bg-gradient-to-b from-slate-600 via-slate-400 to-slate-600 rounded-r-sm flex items-center justify-start transition-all duration-700 ${
                      splicingState === 'done' || splicingState === 'arcing'
                        ? 'w-1/2 ml-0'
                        : 'w-5/12 ml-2'
                    }`}
                  >
                    <div className="w-full h-2.5 bg-[#00F5D4] shadow-[0_0_12px_#00F5D4]" />
                  </div>
                </div>

                <div className="absolute bottom-3 inset-x-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <div className="bg-slate-900/90 border border-slate-700 px-3 py-1 rounded text-slate-300">
                    CLEAVE ANGLE: <span className="text-[#00F5D4]">{cleaveAngle}°</span> | LENGTH:{' '}
                    <span className="text-[#38BDF8]">{cleaveLength}mm</span>
                  </div>
                  <div
                    className={`px-3 py-1 rounded font-bold border ${
                      splicingState === 'done'
                        ? 'bg-emerald-950/90 border-emerald-500 text-emerald-300'
                        : splicingState === 'error'
                        ? 'bg-rose-950/90 border-rose-500 text-rose-300'
                        : 'bg-slate-900/90 border-slate-700 text-amber-300'
                    }`}
                  >
                    {splicingState === 'idle' && 'STATUS: READY FOR CLEAVED FIBER'}
                    {splicingState === 'aligning' && 'STATUS: ALIGNING CORE X/Y...'}
                    {splicingState === 'arcing' && 'STATUS: ELECTRIC ARC FUSION!'}
                    {splicingState === 'done' && `ESTIMATED LOSS: ${spliceLoss} dB (PASS)`}
                    {splicingState === 'error' && `SPLICE FAILED: HIGH LOSS ${spliceLoss} dB`}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-xs text-slate-400">
                  Standar Kelulusan Sambungan:{' '}
                  <strong className="text-[#00F5D4]">≤ 0.05 dB</strong>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab(3)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#00F5D4] text-slate-950 hover:bg-[#00F5D4]/90 flex items-center gap-1.5"
                >
                  Lanjut Modul 3 (ODP & Warna) <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            MODUL 3: TOPOLOGI FTTH & TERMINASI 12 WARNA TIA/EIA-598
        ==================================================================== */}
        {activeTab === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#00F5D4] flex items-center gap-2">
                  <Layers className="w-5 h-5" /> Standar 12 Kode Warna Serat Optik (TIA/EIA-598)
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const nextRandom = Math.floor(Math.random() * 12) + 1;
                    setTargetPort(nextRandom);
                    setOdpConnected(false);
                  }}
                  className="text-xs px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[#38BDF8] font-semibold flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Acak Target Port ODP
                </button>
              </div>

              <div className="bg-[#0B0F19] border border-[#38BDF8]/40 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400">Misi Terminasi ODP Saat Ini:</span>
                  <div className="text-sm font-bold text-white mt-0.5">
                    Hubungkan Core yang tepat untuk{' '}
                    <span className="text-[#00F5D4] underline">PORT ODP #{targetPort}</span>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <span className="text-[11px] text-slate-400 block">Splitter Terpasang</span>
                  <span className="text-xs font-bold text-amber-400">
                    Passive Splitter {splitterRatio}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {fiberColors.map((c) => (
                  <button
                    key={c.num}
                    type="button"
                    onClick={() => setSelectedColorNum(c.num)}
                    className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
                      selectedColorNum === c.num
                        ? 'border-[#00F5D4] bg-[#00F5D4]/15 ring-2 ring-[#00F5D4]/40'
                        : 'border-slate-800 bg-[#0B0F19] hover:border-slate-700'
                    }`}
                  >
                    <span
                      style={{ backgroundColor: c.hex }}
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold border border-white/20 shrink-0 ${c.text}`}
                    >
                      {c.num}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{c.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">Core #{c.num}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <h2 className="text-base font-bold text-[#38BDF8]">
                  Konfigurasi Splitter ODP & Verifikasi
                </h2>
                <p className="text-xs text-slate-400">
                  Pilih rasio Passive Splitter di dalam ODP untuk melihat dampaknya terhadap redaman
                  jalur:
                </p>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { ratio: '1:4', loss: '7.2 dB' },
                      { ratio: '1:8', loss: '10.5 dB' },
                      { ratio: '1:16', loss: '13.8 dB' }
                    ] as { ratio: SplitterType; loss: string }[]
                  ).map((sp) => (
                    <button
                      key={sp.ratio}
                      type="button"
                      onClick={() => setSplitterRatio(sp.ratio)}
                      className={`p-3 rounded-xl border text-center transition ${
                        splitterRatio === sp.ratio
                          ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-white'
                          : 'bg-[#0B0F19] border-slate-800 text-slate-400'
                      }`}
                    >
                      <div className="text-sm font-extrabold font-mono">{sp.ratio}</div>
                      <div className="text-[10px] text-amber-400 mt-0.5">Loss ~{sp.loss}</div>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleVerifyODP}
                  className="w-full py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-[#00F5D4] text-slate-950 hover:bg-[#00F5D4]/90 transition shadow-[0_0_20px_rgba(0,245,212,0.25)]"
                >
                  Pasang Konektor SC/UPC ke Port #{targetPort}
                </button>

                {odpConnected && (
                  <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/60 text-xs text-emerald-300 space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4" /> TERMINASI PORT #{targetPort} BERHASIL!
                    </div>
                    <p>
                      Core #{selectedColorNum} (
                      {fiberColors.find((f) => f.num === selectedColorNum)?.name}) telah terhubung ke
                      Adapter SC/UPC Port #{targetPort} dengan Splitter {splitterRatio}.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTab(4)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#38BDF8] text-slate-950 hover:bg-[#38BDF8]/90 flex items-center gap-1.5"
                >
                  Lanjut Modul 4 (OPM & VFL) <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            MODUL 4: SIMULATOR ALAT UKUR OPM, LASER VFL & LINK LOSS BUDGET
        ==================================================================== */}
        {activeTab === 4 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-bold text-[#00F5D4] flex items-center gap-2">
                <Activity className="w-5 h-5" /> Simulator Kalkulator Link Power Budget & Laser VFL
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#0B0F19] border border-slate-800 rounded-xl p-4">
                <div>
                  <label className="text-xs text-slate-300 flex justify-between mb-1">
                    <span>Daya Pancar SFP OLT (Ptx):</span>
                    <span className="font-mono font-bold text-[#00F5D4]">+{txPower} dBm</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="7"
                    step="0.5"
                    value={txPower}
                    onChange={(e) => setTxPower(Number(e.target.value))}
                    className="w-full accent-[#00F5D4]"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-300 flex justify-between mb-1">
                    <span>Panjang Kabel FO (km):</span>
                    <span className="font-mono font-bold text-[#38BDF8]">{cableKm} km</span>
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="15"
                    step="0.5"
                    value={cableKm}
                    onChange={(e) => setCableKm(Number(e.target.value))}
                    className="w-full accent-[#38BDF8]"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-300 flex justify-between mb-1">
                    <span>Jumlah Konektor SC (0.25 dB/bh):</span>
                    <span className="font-mono font-bold text-amber-400">
                      {connectorCount} bh
                    </span>
                  </label>
                  <input
                    type="range"
                    min="2"
                    max="10"
                    step="1"
                    value={connectorCount}
                    onChange={(e) => setConnectorCount(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-300 flex justify-between mb-1">
                    <span>Rasio Splitter ODP:</span>
                    <span className="font-mono font-bold text-purple-400">
                      {splitterType} ({splitterLossMap[splitterType]} dB)
                    </span>
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 mt-1">
                    {(['1:4', '1:8', '1:16'] as SplitterType[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSplitterType(r)}
                        className={`py-1 rounded text-xs font-mono font-bold border ${
                          splitterType === r
                            ? 'bg-purple-500/20 border-purple-400 text-purple-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Panel Inspeksi Visual Fault Locator (VFL) */}
              <div className="bg-[#0B0F19] border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-200">
                    Inspeksi Visual Fault Locator (Laser Merah 650 nm):
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVflActive(!vflActive)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                        vflActive
                          ? 'bg-rose-600 border-rose-400 text-white shadow-[0_0_15px_#EF4444]'
                          : 'bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      {vflActive ? 'LASER VFL: ON (650nm)' : 'Nyalakan VFL'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMacrobendFault(!macrobendFault)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                        macrobendFault
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                          : 'bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      {macrobendFault
                        ? 'Perbaiki Tekukan Kabel'
                        : 'Simulasi Tekukan (Macrobend +11.5 dB)'}
                    </button>
                  </div>
                </div>

                {/* Visualisasi Jalur Serat Optik + Kebocoran Cahaya VFL */}
                <div className="relative h-20 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between px-4 overflow-hidden">
                  <span className="text-[10px] font-mono px-2 py-1 rounded bg-slate-800 text-[#00F5D4] z-10">
                    OLT/VFL
                  </span>
                  <div className="relative flex-1 mx-2 flex items-center">
                    <div
                      className={`w-full h-2 rounded-full transition-all ${
                        vflActive
                          ? 'bg-rose-500 shadow-[0_0_16px_#EF4444]'
                          : 'bg-slate-700'
                      }`}
                    />
                    {macrobendFault && (
                      <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                            vflActive
                              ? 'bg-rose-500 border-rose-200 animate-ping shadow-[0_0_25px_#EF4444]'
                              : 'bg-amber-500/30 border-amber-400'
                          }`}
                        />
                        <span className="mt-1 text-[9px] font-mono font-bold text-rose-400 whitespace-nowrap bg-slate-950/90 px-1.5 rounded">
                          {vflActive ? 'BOCOR LASER! (MACROBEND)' : 'TEKUKAN TAJAM'}
                        </span>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-mono px-2 py-1 rounded bg-slate-800 text-[#38BDF8] z-10">
                    ONT/OPM
                  </span>
                </div>
              </div>

              {/* Rincian Perhitungan Link Loss Budget */}
              <div className="bg-[#0B0F19] border border-slate-800 rounded-xl p-4">
                <div className="text-xs font-bold text-slate-300 mb-2">
                  Rincian Redaman Jalur (Link Loss Budget @ {wavelength} nm):
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                  <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5">
                    <div className="text-[10px] text-slate-400">
                      Kabel ({cableKm}km × {attenuationPerKm})
                    </div>
                    <div className="text-[#38BDF8] font-bold mt-0.5">{cableLossVal} dB</div>
                  </div>
                  <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5">
                    <div className="text-[10px] text-slate-400">
                      Konektor ({connectorCount} × 0.25)
                    </div>
                    <div className="text-amber-400 font-bold mt-0.5">{connectorLossVal} dB</div>
                  </div>
                  <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5">
                    <div className="text-[10px] text-slate-400">
                      Splice ({spliceCount} × 0.05)
                    </div>
                    <div className="text-emerald-400 font-bold mt-0.5">{spliceLossVal} dB</div>
                  </div>
                  <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5">
                    <div className="text-[10px] text-slate-400">Splitter {splitterType}</div>
                    <div className="text-purple-400 font-bold mt-0.5">
                      {splitterLossMap[splitterType]} dB
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Layar Digital Optical Power Meter (OPM) */}
            <div className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#38BDF8]">
                    Optical Power Meter (OPM) Digital
                  </h2>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    GPON CLASS B+
                  </span>
                </div>

                {/* Pilihan Wavelength OPM */}
                <div className="grid grid-cols-3 gap-2">
                  {[1310, 1490, 1550].map((wl) => (
                    <button
                      key={wl}
                      type="button"
                      onClick={() => setWavelength(wl)}
                      className={`py-2 rounded-lg text-xs font-mono font-bold border transition ${
                        wavelength === wl
                          ? 'bg-[#00F5D4]/15 border-[#00F5D4] text-[#00F5D4]'
                          : 'bg-[#0B0F19] border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      λ {wl} nm
                    </button>
                  ))}
                </div>

                {/* Display LCD OPM */}
                <div className="bg-[#060911] border-2 border-slate-700 rounded-2xl p-5 space-y-3 shadow-inner">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>WAVELENGTH: {wavelength} nm</span>
                    <span>TOTAL LOSS: {totalLinkLoss} dB</span>
                  </div>
                  <div className="text-center py-3">
                    <div
                      className={`text-4xl font-mono font-extrabold tracking-tight ${
                        isSignalPass && !macrobendFault ? 'text-[#00F5D4]' : 'text-rose-400'
                      }`}
                    >
                      {rxPower.toFixed(2)}{' '}
                      <span className="text-lg font-semibold text-slate-400">dBm</span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 mt-1">
                      Prx = Ptx (+{txPower} dBm) − Loss ({totalLinkLoss} dB)
                    </div>
                  </div>
                  <div
                    className={`text-center py-2 rounded-lg text-xs font-mono font-bold border ${
                      isSignalPass && !macrobendFault
                        ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300'
                        : 'bg-rose-950/60 border-rose-500/60 text-rose-300'
                    }`}
                  >
                    {macrobendFault
                      ? 'STATUS: FAULT DETECTED (MACROBENDING)'
                      : isSignalPass
                      ? 'STATUS: PASS • SINYAL IDEAL (-8 s/d -25 dBm)'
                      : rxPower < -25
                      ? 'STATUS: LOS / REDAMAN TERLALU BESAR (< -25 dBm)'
                      : 'STATUS: OVERLOAD (> -8 dBm)'}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleValidateMeasurement}
                  className="w-full py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition shadow-[0_0_20px_rgba(16,185,129,0.25)]"
                >
                  Validasi Hasil Pengukuran OPM
                </button>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTab(5)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#00F5D4] text-slate-950 hover:bg-[#00F5D4]/90 flex items-center gap-1.5"
                >
                  Lanjut Modul 5 (Ujian Acak) <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            MODUL 5: UJIAN SERTIFIKASI ACAK & SERTIFIKAT DIGITAL
        ==================================================================== */}
        {activeTab === 5 && (
          <div className="space-y-6">
            <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
              <div>
                <h2 className="text-base font-bold text-[#00F5D4] flex items-center gap-2">
                  <Award className="w-5 h-5" /> Ujian Sertifikasi Kompetensi FTTH (5 Soal Acak)
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Soal dipilih otomatis secara acak dari Bank Soal aktif ({questionBank.length} soal).
                  Nilai minimal kelulusan: <strong className="text-emerald-400">80 / 100</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateRandomExam}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-[#38BDF8] border border-slate-700 flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" /> Acak Soal Ujian Baru
              </button>
            </div>

            {/* Kartu Hasil & Sertifikat Digital setelah Submit */}
            {examSubmitted && (
              <div
                className={`rounded-2xl p-6 border-2 space-y-4 ${
                  examScore >= 80
                    ? 'bg-gradient-to-br from-[#0B172A] via-[#111827] to-[#062221] border-[#00F5D4]'
                    : 'bg-rose-950/20 border-rose-500/60'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span
                      className={`text-[11px] font-mono uppercase px-2.5 py-0.5 rounded-full border ${
                        examScore >= 80
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      }`}
                    >
                      {examScore >= 80 ? 'SERTIFIKAT KOMPETENSI LULUS' : 'BELUM LULUS (REMEDIAL)'}
                    </span>
                    <h3 className="text-xl font-extrabold text-white mt-2">
                      {studentProfile.name}
                    </h3>
                    <p className="text-xs text-slate-300">
                      {studentProfile.school} • {studentProfile.className}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Skor Akhir Ujian</div>
                    <div
                      className={`text-4xl font-mono font-extrabold ${
                        examScore >= 80 ? 'text-[#00F5D4]' : 'text-rose-400'
                      }`}
                    >
                      {examScore}
                      <span className="text-base text-slate-400">/100</span>
                    </div>
                  </div>
                </div>

                {badges.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                    <span className="text-xs text-slate-400">Lencana Diraih:</span>
                    {badges.map((badge) => (
                      <span
                        key={badge}
                        className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/40"
                      >
                        ★ {badge}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 print:hidden">
                  <span className="text-xs text-slate-400">
                    Total Akumulasi Poin: <strong className="text-amber-400">{xp} XP</strong>
                  </span>
                  <div className="flex gap-2">
                    {examScore >= 80 && (
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-[#00F5D4] text-slate-950 hover:bg-[#00F5D4]/90 flex items-center gap-1.5"
                      >
                        <Printer className="w-4 h-4" /> Cetak Sertifikat
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleGenerateRandomExam}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Coba Paket Soal Lain
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Daftar 5 Soal Ujian */}
            <div className="space-y-4 print:hidden">
              {activeExamQuestions.map((q, qIdx) => {
                const selectedIdx = examAnswers[qIdx];
                return (
                  <div
                    key={q.id}
                    className="bg-[#111827] border border-slate-800 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-sm font-bold text-white leading-relaxed">
                        <span className="text-[#00F5D4] font-mono mr-2">#{qIdx + 1}</span>
                        {q.question}
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-[#38BDF8] shrink-0">
                        {q.category}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = selectedIdx === optIdx;
                        const isCorrectOpt = q.correctAnswer === optIdx;
                        let styleClass =
                          'bg-[#0B0F19] border-slate-800 text-slate-300 hover:border-slate-600';

                        if (examSubmitted) {
                          if (isCorrectOpt) {
                            styleClass = 'bg-emerald-950/40 border-emerald-500 text-emerald-200';
                          } else if (isSelected && !isCorrectOpt) {
                            styleClass = 'bg-rose-950/40 border-rose-500 text-rose-200';
                          }
                        } else if (isSelected) {
                          styleClass = 'bg-[#00F5D4]/15 border-[#00F5D4] text-white';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={examSubmitted}
                            onClick={() =>
                              setExamAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                            }
                            className={`p-3 rounded-xl border text-left text-xs transition flex items-start gap-2.5 ${styleClass}`}
                          >
                            <span className="font-mono font-bold text-[#00F5D4] shrink-0">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {examSubmitted && (
                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700 text-xs text-slate-300">
                        <strong className="text-[#38BDF8]">Pembahasan:</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}

              {!examSubmitted && (
                <div className="flex items-center justify-between bg-[#111827] border border-slate-800 rounded-2xl p-4">
                  <span className="text-xs text-slate-400">
                    Terjawab:{' '}
                    <strong className="text-[#00F5D4]">
                      {Object.keys(examAnswers).length} / {activeExamQuestions.length}
                    </strong>{' '}
                    soal
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleSubmitExam()}
                    className="px-6 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-[#00F5D4] text-slate-950 hover:bg-[#00F5D4]/90 shadow-[0_0_20px_rgba(0,245,212,0.25)]"
                  >
                    Kirim Jawaban & Hitung Nilai
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================================
            MENU 6: MANAJEMEN BANK SOAL TANPA BATAS (KHUSUS ADMIN / GURU)
        ==================================================================== */}
        {activeTab === 6 && isAdminMode && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Form Tambah Soal Baru */}
            <form
              onSubmit={(e) => void handleAddQuestion(e)}
              className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4 h-fit"
            >
              <h2 className="text-base font-bold text-[#38BDF8] flex items-center gap-2">
                <Plus className="w-5 h-5" /> Tambah Soal Baru ke Bank Soal
              </h2>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Kategori Materi</label>
                <select
                  value={newQuestionForm.category}
                  onChange={(e) =>
                    setNewQuestionForm({ ...newQuestionForm, category: e.target.value })
                  }
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#38BDF8] outline-none"
                >
                  {QUESTION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Pertanyaan Ujian</label>
                <textarea
                  rows={3}
                  value={newQuestionForm.question}
                  onChange={(e) =>
                    setNewQuestionForm({ ...newQuestionForm, question: e.target.value })
                  }
                  placeholder="Tulis teks soal di sini..."
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#38BDF8] outline-none"
                />
              </div>

              <div className="space-y-2.5">
                {optionFields.map((field) => (
                  <div key={field.key}>
                    <label className="text-[11px] text-slate-400 block mb-1">{field.label}</label>
                    <input
                      type="text"
                      value={newQuestionForm[field.key]}
                      onChange={(e) =>
                        setNewQuestionForm({
                          ...newQuestionForm,
                          [field.key]: e.target.value
                        })
                      }
                      placeholder={`Isi ${field.label}...`}
                      className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:border-[#38BDF8] outline-none"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Kunci Jawaban Benar</label>
                <select
                  value={newQuestionForm.correctAnswer}
                  onChange={(e) =>
                    setNewQuestionForm({
                      ...newQuestionForm,
                      correctAnswer: Number(e.target.value)
                    })
                  }
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#38BDF8] outline-none"
                >
                  <option value={0}>Pilihan A</option>
                  <option value={1}>Pilihan B</option>
                  <option value={2}>Pilihan C</option>
                  <option value={3}>Pilihan D</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">
                  Pembahasan Singkat (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={newQuestionForm.explanation}
                  onChange={(e) =>
                    setNewQuestionForm({ ...newQuestionForm, explanation: e.target.value })
                  }
                  placeholder="Penjelasan teknis kunci jawaban..."
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#38BDF8] outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-[#38BDF8] text-slate-950 hover:bg-[#38BDF8]/90 flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Simpan Soal ke Bank Soal
              </button>
            </form>

            {/* Daftar & Kelola Bank Soal */}
            <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-[#00F5D4] flex items-center gap-2">
                  <Database className="w-5 h-5" /> Daftar Bank Soal ({questionBank.length} Soal)
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportQuestionBankJSON}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-[#00F5D4] border border-slate-700 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Export JSON
                  </button>
                  <label className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-[#38BDF8] border border-slate-700 flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Import JSON
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleImportQuestionBankJSON}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuestion}
                    onChange={(e) => setSearchQuestion(e.target.value)}
                    placeholder="Cari teks pertanyaan atau kategori..."
                    className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:border-[#00F5D4] outline-none"
                  />
                </div>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:border-[#00F5D4] outline-none"
                >
                  <option value="Semua">Semua Kategori</option>
                  {QUESTION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
                {filteredQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="bg-[#0B0F19] border border-slate-800 rounded-xl p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-[#00F5D4]">
                          {q.id}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#38BDF8]/15 text-[#38BDF8]">
                          {q.category}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDeleteQuestion(q.id)}
                        className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-400 transition"
                        title="Hapus soal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-xs font-semibold text-white leading-relaxed">{q.question}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {q.options.map((opt, idx) => (
                        <div
                          key={idx}
                          className={`text-[11px] px-2.5 py-1.5 rounded-lg border ${
                            idx === q.correctAnswer
                              ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300 font-semibold'
                              : 'bg-slate-900/60 border-slate-800 text-slate-400'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}. {opt}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {filteredQuestions.length === 0 && (
                  <div className="text-center py-8 text-xs text-slate-500">
                    Tidak ada soal yang cocok dengan filter pencarian.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            MENU 7: LAPORAN PESERTA & REKAPITULASI NILAI (KHUSUS ADMIN / GURU)
        ==================================================================== */}
        {activeTab === 7 && isAdminMode && (
          <div className="space-y-6">
            {/* Ringkasan Statistik */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
                <div className="text-[11px] text-slate-400">Total Laporan Terekam</div>
                <div className="text-2xl font-mono font-extrabold text-white mt-1">
                  {participantReports.length}
                </div>
              </div>
              <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
                <div className="text-[11px] text-slate-400">Peserta Kompeten (≥ 80)</div>
                <div className="text-2xl font-mono font-extrabold text-emerald-400 mt-1">
                  {passedReportsCount}
                </div>
              </div>
              <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
                <div className="text-[11px] text-slate-400">Rata-rata Skor Ujian</div>
                <div className="text-2xl font-mono font-extrabold text-[#00F5D4] mt-1">
                  {averageExamScore}
                </div>
              </div>
              <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
                <div className="text-[11px] text-slate-400">Bank Soal Aktif</div>
                <div className="text-2xl font-mono font-extrabold text-amber-400 mt-1">
                  {questionBank.length}
                </div>
              </div>
            </div>

            {/* Tabel Rekapitulasi Laporan Peserta */}
            <div className="bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-amber-400 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5" /> Rekapitulasi Hasil Praktikum & Ujian Peserta
                </h2>
                <div className="flex flex-wrap items-center gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={handleExportReportsCSV}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5"
                  >
                    <FileSpreadsheet className="w-4 h-4" /> Export Excel (CSV)
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5"
                  >
                    <Printer className="w-4 h-4" /> Cetak Rekap
                  </button>
                </div>
              </div>

              <div className="relative max-w-md print:hidden">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchReport}
                  onChange={(e) => setSearchReport(e.target.value)}
                  placeholder="Cari nama peserta, sekolah, atau status..."
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:border-amber-400 outline-none"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                      <th className="py-3 px-3">Peserta & Sekolah</th>
                      <th className="py-3 px-3">Waktu Rekam</th>
                      <th className="py-3 px-3">Progres Modul</th>
                      <th className="py-3 px-3">Nilai / XP</th>
                      <th className="py-3 px-3">Kualifikasi</th>
                      <th className="py-3 px-3 text-right print:hidden">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredReports.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-900/50 transition">
                        <td className="py-3 px-3">
                          <div className="font-bold text-white">{r.name}</div>
                          <div className="text-[11px] text-slate-400">
                            {r.school} • {r.className || '-'}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono text-[11px] text-slate-400">
                          {r.timestamp}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex flex-wrap gap-1">
                            {moduleBadgeMeta.map((m) => (
                              <span
                                key={m.key}
                                className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                                  r.modulesCompleted[m.key]
                                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                    : 'bg-slate-900 border-slate-800 text-slate-500'
                                }`}
                              >
                                {m.label}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono">
                          <span
                            className={`font-bold ${
                              r.examScore >= 80 ? 'text-[#00F5D4]' : 'text-amber-300'
                            }`}
                          >
                            {r.examScore}/100
                          </span>
                          <div className="text-[10px] text-slate-400">{r.totalXP} XP</div>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`text-[10px] font-bold px-2 py-1 rounded-full border inline-block ${
                              r.examScore >= 80
                                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right print:hidden">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedReportDetail(r)}
                              className="p-1.5 rounded-lg bg-[#38BDF8]/15 hover:bg-[#38BDF8]/30 text-[#38BDF8] transition"
                              title="Lihat Detail Log Pembelajaran"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteReport(r.id)}
                              className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-400 transition"
                              title="Hapus Laporan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {filteredReports.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-500">
                          Belum ada data laporan peserta yang sesuai pencarian.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}