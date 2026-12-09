import React, { useState, useEffect } from 'react';
import {
  Shield, Zap, Cpu, Activity, Award, CheckCircle, AlertTriangle,
  RefreshCw, Play, Scissors, Eye, Radio, Terminal, BookOpen,
  UserCheck, Plus, Trash2, Download, Upload, FileSpreadsheet,
  Printer, Search, Check, X, HelpCircle, Layers, Settings,
  ChevronRight, Lock, Unlock, Database, ClipboardList, Sparkles,
  LogOut, Edit3, BarChart3, Clock, School, User
} from 'lucide-react';

// ============================================================================
// DATABASE SOAL BAWAAN (15 SOAL STANDAR INDUSTRI FTTH - DAPAT DITAMBAH TANPA BATAS)
// ============================================================================
const DEFAULT_QUESTION_BANK = [
  {
    id: 'Q-001',
    category: 'K3 & Anatomi',
    question: 'Berapakah diameter standar Core (inti) dan Cladding (selubung) pada serat optik Single-Mode (G.652D) yang digunakan pada jaringan FTTH?',
    options: [
      '50 mikron (Core) dan 125 mikron (Cladding)',
      '9 mikron (Core) dan 125 mikron (Cladding)',
      '62.5 mikron (Core) dan 250 mikron (Cladding)',
      '9 mikron (Core) dan 900 mikron (Cladding)'
    ],
    correctAnswer: 1,
    explanation: 'Serat optik Single-Mode memiliki diameter Core 9 µm dan Cladding 125 µm untuk merambatkan satu mode cahaya laser dengan redaman sangat rendah.'
  },
  {
    id: 'Q-002',
    category: 'K3 & Anatomi',
    question: 'Mengapa teknisi fiber optik wajib menggunakan kacamata pelindung (Safety Glasses) dan wadah khusus (Fiber Bin) saat melakukan pengupasan serta pemotongan serat kaca?',
    options: [
      'Agar mata tidak silau terkena lampu layar Fusion Splicer',
      'Potongan serat silika berukuran mikron sangat tajam, transparan, dan berbahaya jika menembus kulit atau kornea mata',
      'Untuk memperbesar tampilan serat optik saat dikupas dengan Miller Stripper',
      'Mencegah kabel Drop Core terkena debu ruangan laboratorium'
    ],
    correctAnswer: 1,
    explanation: 'Pecahan serat kaca silika berdiameter 125 mikron nyaris tak terlihat mata telanjang dan tidak bisa terurai secara biologis jika masuk ke pembuluh darah atau mata.'
  },
  {
    id: 'Q-003',
    category: 'Splicing & Cleaving',
    question: 'Berapakah batas toleransi maksimal sudut potong (Cleave Angle) yang baik pada High-Precision Fiber Cleaver agar hasil penyambungan Fusion Splicer optimal?',
    options: [
      'Di bawah 0.5° hingga maksimal 1.0°',
      'Antara 5.0° hingga 10.0°',
      'Tepat 45.0° miring',
      'Bebas asalkan panjang kupasan 16 mm'
    ],
    correctAnswer: 0,
    explanation: 'Sudut permukaan potong (end-face angle) wajib rata mendekati 90 derajat tegak lurus, dengan deviasi kemiringan di bawah 1.0° (ideal ≤ 0.5°) untuk mencegah gelembung (bubble) saat busur api menyala.'
  },
  {
    id: 'Q-004',
    category: 'Splicing & Cleaving',
    question: 'Berapakah standar nilai redaman (Splice Loss) maksimal yang diizinkan untuk satu titik sambungan Fusion Splicing menurut standar industri telekomunikasi?',
    options: [
      'Maksimal 2.50 dB',
      'Maksimal 1.00 dB',
      'Maksimal 0.05 dB (toleransi hingga 0.10 dB)',
      'Maksimal 10.5 dB'
    ],
    correctAnswer: 2,
    explanation: 'Fusion splicing yang baik menghasilkan estimasi redaman ≤ 0.05 dB (maksimal 0.10 dB). Nilai di atas itu menandakan kotoran atau ketidakselarasan sumbu (misalignment).'
  },
  {
    id: 'Q-005',
    category: 'Topologi FTTH',
    question: 'Berdasarkan standar TIA/EIA-598, apakah urutan warna tube/core ke-1 hingga ke-4 pada kabel serat optik?',
    options: [
      'Merah, Kuning, Hijau, Biru',
      'Biru, Oranye, Hijau, Cokelat',
      'Putih, Abu-abu, Hitam, Ungu',
      'Oranye, Putih, Hijau, Biru'
    ],
    correctAnswer: 1,
    explanation: 'Urutan 12 warna standar fiber optik dimulai dari: 1-Biru, 2-Oranye, 3-Hijau, 4-Cokelat, 5-Abu-abu, 6-Putih, 7-Merah, 8-Hitam, 9-Kuning, 10-Ungu, 11-Pink, 12-Toska.'
  },
  {
    id: 'Q-006',
    category: 'Topologi FTTH',
    question: 'Berapakah perkiraan redaman (Insertion Loss) standar yang dihasilkan oleh sebuah Passive Splitter rasio 1:8 pada perangkat ODC atau ODP?',
    options: [
      'Sekitar 3.5 dB',
      'Sekitar 7.2 dB',
      'Sekitar 10.5 dB',
      'Sekitar 17.5 dB'
    ],
    correctAnswer: 2,
    explanation: 'Setiap pembagian daya optik 1:2 menambah redaman ~3.5 dB. Maka splitter 1:8 (2 pangkat 3) memiliki redaman sekitar 3 x 3.5 dB = 10.5 dB.'
  },
  {
    id: 'Q-007',
    category: 'Alat Ukur & Loss Budget',
    question: 'Berapakah rentang daya terima (Receive Optical Power) yang ideal dan memenuhi standar di sisi ONT pelanggan pada jaringan GPON FTTH?',
    options: [
      'Antara +5 dBm sampai +15 dBm',
      'Antara -15 dBm sampai -25 dBm (Batas kritis -27 dBm)',
      'Antara -35 dBm sampai -50 dBm',
      'Harus tepat 0.00 dBm'
    ],
    correctAnswer: 1,
    explanation: 'Sensitivitas optik ONT GPON Kelas B+ bekerja optimal pada rentang -8 dBm hingga -25 dBm, dengan ambang batas LOS (Loss of Signal) sekitar -27 dBm s/d -28 dBm.'
  },
  {
    id: 'Q-008',
    category: 'Alat Ukur & Loss Budget',
    question: 'Panjang gelombang (Wavelength) berapakah yang digunakan pada jaringan GPON untuk mengirimkan sinyal Downstream (dari OLT ke ONT) dan Upstream (dari ONT ke OLT)?',
    options: [
      'Downstream 850 nm dan Upstream 1300 nm',
      'Downstream 1490 nm dan Upstream 1310 nm',
      'Downstream 1550 nm dan Upstream 1625 nm',
      'Downstream 650 nm dan Upstream 1490 nm'
    ],
    correctAnswer: 1,
    explanation: 'Pada teknologi GPON, sinyal Downstream ditransmisikan pada panjang gelombang 1490 nm, sedangkan Upstream dari pelanggan menggunakan 1310 nm.'
  },
  {
    id: 'Q-009',
    category: 'Alat Ukur & Loss Budget',
    question: 'Alat apakah yang memancarkan sinar laser merah tampak (650 nm) untuk mendeteksi patahan atau tekukan tajam (macrobending) pada jarak dekat/patchcord?',
    options: [
      'Optical Power Meter (OPM)',
      'Optical Time Domain Reflectometer (OTDR)',
      'Visual Fault Locator (VFL)',
      'Fusion Splicer Arc Calibrator'
    ],
    correctAnswer: 2,
    explanation: 'Visual Fault Locator (VFL) menggunakan laser merah 650 nm yang akan berpendar keluar dari jaket pelindung jika terjadi patahan atau tekukan ekstrem.'
  },
  {
    id: 'Q-010',
    category: 'Splicing & Cleaving',
    question: 'Cairan apakah yang wajib digunakan pada tisu bebas serat (Kimwipes) untuk membersihkan core serat optik setelah lapisan coating dikupas?',
    options: [
      'Air mineral murni',
      'Alkohol Isopropil (IPA) kadar ≥ 99%',
      'Cairan pembersih kaca rumah tangga',
      'Minyak pelumas silikon'
    ],
    correctAnswer: 1,
    explanation: 'Alkohol Isopropil 99% menguap dengan cepat tanpa meninggalkan residu air atau minyak pada permukaan kaca silika.'
  },
  {
    id: 'Q-011',
    category: 'K3 & Anatomi',
    question: 'Pada struktur kabel Drop Core FTTH, apakah fungsi utama dari kawat baja (FRP / Messenger Wire) yang berada di sisi kabel?',
    options: [
      'Menghantarkan arus listrik DC ke modem ONT pelanggan',
      'Sebagai penopang beban tarikan mekanis (Strength Member) saat kabel dibentangkan di udara antar tiang',
      'Memantulkan cahaya laser agar tidak keluar dari cladding',
      'Menurunkan nilai redaman sambungan konektor SC'
    ],
    correctAnswer: 1,
    explanation: 'Strength member (kawat baja/FRP) berfungsi menahan tegangan tarik agar serat kaca di bagian tengah tidak putus saat instalasi udara (aerial).'
  },
  {
    id: 'Q-012',
    category: 'Topologi FTTH',
    question: 'Apakah perbedaan utama antara konektor SC/UPC (warna Biru) dan konektor SC/APC (warna Hijau)?',
    options: [
      'SC/UPC untuk kabel multimode, sedangkan SC/APC untuk kabel tembaga',
      'Permukaan ferule SC/UPC rata (0°), sedangkan SC/APC dipoles miring 8° untuk meredam pantulan balik (Return Loss)',
      'SC/UPC memiliki redaman 10 dB, sedangkan SC/APC 0 dB',
      'Tidak ada perbedaan teknis selain warna plastik pelindungnya'
    ],
    correctAnswer: 1,
    explanation: 'APC (Angled Physical Contact) memiliki sudut kemiringan ujung ferule 8 derajat sehingga pantulan cahaya kembali ke sumber laser (ORL) sangat kecil.'
  },
  {
    id: 'Q-013',
    category: 'Alat Ukur & Loss Budget',
    question: 'Jika daya pancar SFP OLT adalah +4 dBm, dan total redaman sepanjang jalur (kabel, splitter, konektor, splice) adalah 22.5 dB, berapakah daya terima yang terukur di OPM pada sisi ONT?',
    options: [
      '+26.5 dBm',
      '-18.5 dBm',
      '-22.5 dBm',
      '-14.0 dBm'
    ],
    correctAnswer: 1,
    explanation: 'Rumus Link Power Budget: Prx = Ptx - Total Loss = (+4 dBm) - 22.5 dB = -18.5 dBm (Memenuhi standar ideal).'
  },
  {
    id: 'Q-014',
    category: 'Splicing & Cleaving',
    question: 'Apa fungsi dari Protection Sleeve yang dipanaskan di dalam Heater Oven mesin Fusion Splicer setelah proses penyambungan selesai?',
    options: [
      'Menambah kecepatan rambat cahaya di dalam core',
      'Melindungi titik sambungan kaca yang telanjang dengan batang penguat stainless steel dan plastik热缩 (heat-shrink) agar tidak patah',
      'Mengubah panjang gelombang cahaya dari 1310 nm ke 1550 nm',
      'Membersihkan sisa alkohol pada serat optik'
    ],
    correctAnswer: 1,
    explanation: 'Titik leburan kaca hasil splicing sangat rapuh karena tidak lagi memiliki lapisan coating, sehingga wajib dilindungi dengan Protection Sleeve.'
  },
  {
    id: 'Q-015',
    category: 'Topologi FTTH',
    question: 'Perangkat pasif jaringan FTTH yang dipasang di tiang dekat rumah pelanggan untuk membagi jalur kabel distribusi ke kabel Drop Core disebut...',
    options: [
      'OLT (Optical Line Terminal)',
      'ODF (Optical Distribution Frame)',
      'ODP (Optical Distribution Point)',
      'SFP Transceiver Module'
    ],
    correctAnswer: 2,
    explanation: 'ODP (Optical Distribution Point) merupakan titik terminasi kabel distribusi tempat dipasangnya splitter tahap akhir menuju kabel drop ke rumah pelanggan.'
  }
];

// Data Contoh Riwayat Peserta Awal
const INITIAL_PARTICIPANT_REPORTS = [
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
function getRandomQuestions(bank, count = 5) {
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
  const [studentProfile, setStudentProfile] = useState(() => {
    const saved = localStorage.getItem('opticlab_active_student');
    return saved ? JSON.parse(saved) : {
      name: 'Siswa Praktikan TJKT',
      school: 'SMKN 1 EKG',
      className: 'XII TJKT 1'
    };
  });
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [tempProfile, setTempProfile] = useState(studentProfile);

  // Navigasi Menu Utama (7 Tab: 5 Modul Praktikum + Bank Soal + Laporan Peserta)
  const [activeTab, setActiveTab] = useState(1);
  const [xp, setXp] = useState(0);
  const [badges, setBadges] = useState([]);
  const [moduleStatus, setModuleStatus] = useState({
    m1: false,
    m2: false,
    m3: false,
    m4: false,
    m5: false
  });
  const [learningHistory, setLearningHistory] = useState([
    'Login ke sistem OpticLab Pro Virtual Lab'
  ]);
  const [captainMessage, setCaptainMessage] = useState(
    'Selamat datang di OpticLab Pro v2.0 SMKN 1 EKG! Pastikan identitas peserta sudah sesuai, lalu mulai dari Modul 1 (K3 & Anatomi Kabel).'
  );

  // ============================================================================
  // STATE BANK SOAL UNLIMITED & LAPORAN PESERTA (LOCALSTORAGE PERSISTENT)
  // ============================================================================
  const [questionBank, setQuestionBank] = useState(() => {
    const saved = localStorage.getItem('opticlab_question_bank_v2');
    return saved ? JSON.parse(saved) : DEFAULT_QUESTION_BANK;
  });

  const [participantReports, setParticipantReports] = useState(() => {
    const saved = localStorage.getItem('opticlab_participant_reports_v2');
    return saved ? JSON.parse(saved) : INITIAL_PARTICIPANT_REPORTS;
  });

  // Simpan perubahan Bank Soal & Laporan Peserta otomatis ke Browser
  useEffect(() => {
    localStorage.setItem('opticlab_question_bank_v2', JSON.stringify(questionBank));
  }, [questionBank]);

  useEffect(() => {
    localStorage.setItem('opticlab_participant_reports_v2', JSON.stringify(participantReports));
  }, [participantReports]);

  useEffect(() => {
    localStorage.setItem('opticlab_active_student', JSON.stringify(studentProfile));
  }, [studentProfile]);

  // Helper mencatat aktivitas ke riwayat pembelajaran siswa aktif
  const addLog = (text) => {
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setLearningHistory((prev) => {
      if (prev.some((item) => item.includes(text))) return prev;
      return [...prev, `[${timeStr}] ${text}`];
    });
  };

  const awardBadgeAndXP = (badgeName, points, moduleKey, logText) => {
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
  const [k3Items, setK3Items] = useState({
    glasses: false,
    gloves: false,
    bin: false,
    mat: false
  });
  const [selectedLayer, setSelectedLayer] = useState('core');

  const allK3Ready = Object.values(k3Items).every(Boolean);

  const layerDetails = {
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

  // ============================================================================
  // STATE MODUL 2: FUSION SPLICING WORKBENCH
  // ============================================================================
  const [stripDone, setStripDone] = useState(false);
  const [cleanDone, setCleanDone] = useState(false);
  const [cleaveLength, setCleaveLength] = useState(16);
  const [cleaveAngle, setCleaveAngle] = useState(0.4);
  const [cleaveDone, setCleaveDone] = useState(false);
  const [splicingState, setSplicingState] = useState('idle'); // idle, aligning, arcing, done, error
  const [spliceLoss, setSpliceLoss] = useState(null);

  const handleRunSplice = () => {
    if (!stripDone || !cleanDone || !cleaveDone) {
      setCaptainMessage('PERINGATAN SOP: Lakukan pengupasan (Strip), pembersihan Alkohol 99%, dan pemotongan (Cleave) terlebih dahulu!');
      return;
    }
    setSplicingState('aligning');
    setCaptainMessage('Motor kamera X dan Y sedang menyelaraskan sumbu inti Core 9 mikron...');
    setTimeout(() => {
      if (cleaveAngle > 1.0 || cleaveLength < 10 || cleaveLength > 20) {
        setSplicingState('error');
        setSpliceLoss(0.45);
        setCaptainMessage(`GAGAL SPLICING! Sudut potong ${cleaveAngle}° terlalu miring (wajib ≤ 1.0°) atau panjang kupasan tidak standar. Kalibrasi ulang!`);
      } else {
        setSplicingState('arcing');
        setTimeout(() => {
          const calculatedLoss = Number((0.01 + (cleaveAngle * 0.04)).toFixed(2));
          setSpliceLoss(calculatedLoss);
          setSplicingState('done');
          awardBadgeAndXP(
            'Master Splicer',
            250,
            'm2',
            `Selesai Modul 2: Fusion Splicing berhasil dengan estimasi redaman ${calculatedLoss} dB (Sudut ${cleaveAngle}°)`
          );
          setCaptainMessage(`SEMPURNA! Splicing selesai dengan redaman sangat rendah (${calculatedLoss} dB). Lanjutkan ke Modul 3!`);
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
  const [targetPort, setTargetPort] = useState(3);
  const [selectedColorNum, setSelectedColorNum] = useState(3);
  const [splitterRatio, setSplitterRatio] = useState('1:8');
  const [odpConnected, setOdpConnected] = useState(false);

  const handleVerifyODP = () => {
    if (selectedColorNum === targetPort) {
      setOdpConnected(true);
      const colorName = fiberColors.find((c) => c.num === targetPort)?.name;
      awardBadgeAndXP(
        'FTTH Architect',
        200,
        'm3',
        `Selesai Modul 3: Terminasi ODP Port #${targetPort} (${colorName}) dengan Splitter ${splitterRatio}`
      );
      setCaptainMessage(`TEPAT SEKALI! Port #${targetPort} berhasil dihubungkan dengan Core warna ${colorName} sesuai standar TIA/EIA-598.`);
    } else {
      setOdpConnected(false);
      setCaptainMessage(`SALAH WARNA CORE! Untuk Port ODP #${targetPort}, Anda harus memilih urutan warna ke-${targetPort} pada tabel TIA/EIA-598.`);
    }
  };

  // ============================================================================
  // STATE MODUL 4: PENGUKURAN OPM, VFL & KALKULATOR LINK LOSS BUDGET
  // ============================================================================
  const [txPower, setTxPower] = useState(3.5);
  const [cableKm, setCableKm] = useState(2.5);
  const [connectorCount, setConnectorCount] = useState(4);
  const [spliceCount, setSpliceCount] = useState(4);
  const [splitterType, setSplitterType] = useState('1:8'); // 1:4 (7.2dB), 1:8 (10.5dB), 1:16 (13.8dB)
  const [macrobendFault, setMacrobendFault] = useState(false);
  const [vflActive, setVflActive] = useState(false);
  const [wavelength, setWavelength] = useState(1490);

  const splitterLossMap = { '1:4': 7.2, '1:8': 10.5, '1:16': 13.8 };
  const attenuationPerKm = wavelength === 1310 ? 0.35 : 0.25;
  const totalLinkLoss = Number(
    (
      cableKm * attenuationPerKm +
      connectorCount * 0.25 +
      spliceCount * 0.05 +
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
      setCaptainMessage(`PENGUKURAN LULUS! Daya terima ONT tercatat ${rxPower} dBm (Standar Ideal -8 s/d -25 dBm). Anda siap mengikuti Ujian Sertifikasi!`);
    } else {
      setCaptainMessage(`PERINGATAN SINYAL! Daya terima saat ini ${rxPower} dBm. Matikan gangguan tekukan (Macrobending) atau sesuaikan redaman jalur agar di atas -25 dBm!`);
    }
  };

  // ============================================================================
  // STATE MODUL 5: UJIAN SERTIFIKASI RANDOM (5 SOAL ACAK DARI BANK SOAL)
  // ============================================================================
  const [activeExamQuestions, setActiveExamQuestions] = useState(() =>
    getRandomQuestions(questionBank, 5)
  );
  const [examAnswers, setExamAnswers] = useState({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examScore, setExamScore] = useState(0);

  // Fungsi mengacak 5 soal baru dari Bank Soal kapan saja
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

  const handleSubmitExam = () => {
    if (Object.keys(examAnswers).length < activeExamQuestions.length) {
      setCaptainMessage('Harap jawab seluruh 5 soal ujian sebelum mengirim lembar jawaban!');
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

    const updatedModules = { ...moduleStatus, m5: isPassed };
    setModuleStatus(updatedModules);

    const newXp = isPassed && !badges.includes('Certified FTTH Engineer') ? xp + 300 : xp;
    if (isPassed && !badges.includes('Certified FTTH Engineer')) {
      setBadges((prev) => [...prev, 'Certified FTTH Engineer']);
      setXp(newXp);
    }

    const examLogEntry = `Menyelesaikan Ujian Sertifikasi Acak: Skor ${finalScore}/100 (${statusText})`;
    const updatedLogs = [...learningHistory, examLogEntry];
    setLearningHistory(updatedLogs);

    // Otomatis rekam ke dalam Tabel Laporan Peserta
    const newReport = {
      id: `RPT-${Date.now().toString().slice(-4)}`,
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

    setParticipantReports((prev) => [newReport, ...prev]);

    if (isPassed) {
      setCaptainMessage(
        `SELAMAT ${studentProfile.name}! Anda LULUS dengan nilai ${finalScore}/100. Hasil Anda telah otomatis tercatat di menu Laporan Peserta!`
      );
    } else {
      setCaptainMessage(
        `Skor Anda ${finalScore}/100 (Batas lulus 80). Silakan klik "Acak Soal Ujian Baru" untuk mencoba kembali dengan kombinasi soal berbeda!`
      );
    }
  };

  // ============================================================================
  // STATE MENU 6: MANAJEMEN BANK SOAL TANPA BATAS (CRUD)
  // ============================================================================
  const [searchQuestion, setSearchQuestion] = useState('');
  const [filterCategory, setFilterCategory] = useState('Semua');
  const [newQuestionForm, setNewQuestionForm] = useState({
    category: 'K3 & Anatomi',
    question: '',
    optA: '',
    optB: '',
    optC: '',
    optD: '',
    correctAnswer: 0,
    explanation: ''
  });

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (
      !newQuestionForm.question.trim() ||
      !newQuestionForm.optA.trim() ||
      !newQuestionForm.optB.trim() ||
      !newQuestionForm.optC.trim() ||
      !newQuestionForm.optD.trim()
    ) {
      setCaptainMessage('Mohon lengkapi teks pertanyaan dan keempat pilihan jawaban (A, B, C, D)!');
      return;
    }

    const newItem = {
      id: `Q-${String(questionBank.length + 1).padStart(3, '0')}-${Math.floor(Math.random() * 90 + 10)}`,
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
    setCaptainMessage(
      `Soal baru berhasil ditambahkan! Kini terdapat total ${updatedBank.length} soal di Bank Soal yang siap diacak pada ujian.`
    );
  };

  const handleDeleteQuestion = (id) => {
    if (questionBank.length <= 5) {
      setCaptainMessage('Minimal harus tersisa 5 soal di dalam Bank Soal agar ujian acak tetap dapat berjalan!');
      return;
    }
    setQuestionBank((prev) => prev.filter((q) => q.id !== id));
  };

  const handleExportQuestionBankJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(questionBank, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'Bank_Soal_FTTH_SMKN1EKG.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportQuestionBankJSON = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        if (Array.isArray(imported) && imported.length >= 5) {
          setQuestionBank(imported);
          setCaptainMessage(`Berhasil mengimpor ${imported.length} soal ke dalam Bank Soal!`);
        } else {
          alert('Format file JSON tidak valid atau jumlah soal kurang dari 5.');
        }
      } catch (err) {
        alert('Gagal membaca file JSON.');
      }
    };
    reader.readAsText(file);
  };

  // ============================================================================
  // STATE MENU 7: LAPORAN PESERTA & REKAPITULASI NILAI
  // ============================================================================
  const [searchReport, setSearchReport] = useState('');
  const [selectedReportDetail, setSelectedReportDetail] = useState(null);

  // Simpan progres sesi peserta aktif secara manual ke Laporan Peserta
  const handleSaveCurrentSessionToReport = () => {
    const completedCount = Object.values(moduleStatus).filter(Boolean).length;
    const qualification =
      examSubmitted && examScore >= 80
        ? examScore === 100
          ? 'KOMPETEN (Teknisi Ahli FTTH)'
          : 'KOMPETEN (Teknisi Madya FTTH)'
        : completedCount >= 4
        ? 'PRAKTIKUM SELESAI (Menunggu Ujian)'
        : 'DALAM PROSES PEMBELAJARAN';

    const currentEntry = {
      id: `RPT-${Date.now().toString().slice(-4)}`,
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
    setCaptainMessage(
      `Data progres pembelajaran ${studentProfile.name} (${studentProfile.school}) telah berhasil disimpan ke tabel Laporan Peserta!`
    );
  };

  // Ekspor Tabel Laporan Peserta ke CSV (Bisa dibuka di Microsoft Excel / Google Sheets)
  const handleExportReportsCSV = () => {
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
      r.id,
      `"${r.name}"`,
      `"${r.school}"`,
      `"${r.className || '-'}"`,
      `"${r.timestamp}"`,
      r.modulesCompleted.m1 ? 'Selesai' : 'Belum',
      r.modulesCompleted.m2 ? 'Selesai' : 'Belum',
      r.modulesCompleted.m3 ? 'Selesai' : 'Belum',
      r.modulesCompleted.m4 ? 'Selesai' : 'Belum',
      r.modulesCompleted.m5 ? 'Lulus' : 'Belum',
      r.examScore,
      r.totalXP,
      `"${r.status}"`,
      `"${(r.historyLog || []).join(' | ')}"`
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Peserta_OpticLab_${studentProfile.school.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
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

  return (
    <div className="min-h-screen bg-[#0B0F19] text-[#F8FAFC] font-sans selection:bg-[#00F5D4] selection:text-slate-950 pb-16">
      {/* ====================================================================
          HEADER UTAMA & STATUS PESERTA AKTIF
      ==================================================================== */}
      <header className="sticky top-0 z-40 bg-[#0B0F19]/90 backdrop-blur-xl border-b border-slate-800/80 px-4 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#00F5D4] to-[#38BDF8] p-0.5 shadow-[0_0_20px_rgba(0,245,212,0.35)]">
              <div className="w-full h-full bg-[#0B0F19] rounded-[10px] flex items-center justify-center">
                <Zap className="w-6 h-6 text-[#00F5D4]" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg md:text-xl font-extrabold tracking-tight bg-gradient-to-r from-[#00F5D4] via-[#38BDF8] to-white bg-clip-text text-transparent">
                  OPTICLAB PRO v2.0
                </h1>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#00F5D4]/15 text-[#00F5D4] border border-[#00F5D4]/40">
                  SMKN 1 EKG Edition
                </span>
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
                  <span className="text-[10px] font-mono text-[#00F5D4] bg-[#00F5D4]/10 px-1.5 py-0.2 rounded">
                    {studentProfile.className}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                  <School className="w-3 h-3 text-[#38BDF8]" /> {studentProfile.school}
                </div>
              </div>
              <button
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
              <span className="text-slate-600">|</span>
              <Database className="w-4 h-4 text-[#00F5D4]" />
              <span className="font-mono text-xs text-slate-300">
                {questionBank.length} Soal Aktif
              </span>
            </div>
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
                onClick={() => setShowProfileModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Masukkan nama lengkap dan asal sekolah Anda. Data ini akan otomatis dicetak pada Sertifikat dan terekam di menu <strong>Laporan Peserta</strong>.
            </p>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-300 block mb-1">Nama Lengkap Peserta Didik</label>
                <input
                  type="text"
                  value={tempProfile.name}
                  onChange={(e) => setTempProfile({ ...tempProfile, name: e.target.value })}
                  placeholder="Contoh: Muhammad Rizky"
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#00F5D4] outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-300 block mb-1">Asal Sekolah / Instansi</label>
                <input
                  type="text"
                  value={tempProfile.school}
                  onChange={(e) => setTempProfile({ ...tempProfile, school: e.target.value })}
                  placeholder="Contoh: SMKN 1 EKG"
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-[#00F5D4] outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-300 block mb-1">Kelas / Kompetensi Keahlian</label>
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
                onClick={() => setShowProfileModal(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  if (tempProfile.name.trim() && tempProfile.school.trim()) {
                    setStudentProfile(tempProfile);
                    addLog(`Mengubah profil peserta aktif menjadi: ${tempProfile.name} (${tempProfile.school})`);
                    setShowProfileModal(false);
                    setCaptainMessage(`Halo ${tempProfile.name} dari ${tempProfile.school}! Seluruh progres praktikum Anda kini direkam secara otomatis.`);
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
          CONTAINER UTAMA
      ==================================================================== */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 pt-6 space-y-6">
        {/* BANNER AI MENTOR KAPTEN RAY */}
        <div className="bg-gradient-to-r from-[#111827] via-[#111827]/95 to-[#0B0F19] border border-[#00F5D4]/30 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-[0_0_25px_rgba(0,245,212,0.08)]">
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
              onClick={() => {
                setTempProfile(studentProfile);
                setShowProfileModal(true);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-[#38BDF8] border border-slate-700 flex items-center gap-1.5"
            >
              <User className="w-3.5 h-3.5" /> Ganti Peserta
            </button>
            <button
              onClick={() => {
                handleSaveCurrentSessionToReport();
                setActiveTab(7);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#00F5D4]/15 hover:bg-[#00F5D4]/25 text-[#00F5D4] border border-[#00F5D4]/40 flex items-center gap-1.5"
            >
              <ClipboardList className="w-3.5 h-3.5" /> Rekam ke Laporan
            </button>
          </div>
        </div>

        {/* NAVIGASI 7 MENU UTAMA (5 MODUL PRAKTIKUM + BANK SOAL + LAPORAN PESERTA) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {[
            { id: 1, title: 'M1: K3 & Kabel', icon: Shield, done: moduleStatus.m1 },
            { id: 2, title: 'M2: Splicing', icon: Scissors, done: moduleStatus.m2 },
            { id: 3, title: 'M3: ODP & Warna', icon: Layers, done: moduleStatus.m3 },
            { id: 4, title: 'M4: OPM & VFL', icon: Activity, done: moduleStatus.m4 },
            { id: 5, title: 'M5: Ujian Acak', icon: Award, done: moduleStatus.m5 },
            { id: 6, title: 'Bank Soal ∞', icon: Database, special: 'cyan' },
            { id: 7, title: 'Laporan Peserta', icon: ClipboardList, special: 'amber' }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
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
                {tab.done && (
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                )}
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
                  <Shield className="w-5 h-5" /> 1. Prosedur Wajib APD K3Optik
                </h2>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
                  {Object.values(k3Items).filter(Boolean).length}/4 Aktif
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Aktifkan seluruh perlengkapan keselamatan kerja di bawah ini sebelum membedah struktur kabel Drop Core FTTH:
              </p>

              <div className="space-y-2.5">
                {[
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
                ].map((item) => (
                  <div
                    key={item.key}
                    onClick={() => {
                      const updated = { ...k3Items, [item.key]: !k3Items[item.key] };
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
                  Klik pada masing-masing lapisan silinder di bawah ini untuk menganalisis dimensi mikron dan fungsi optiknya:
                </p>
              </div>

              {/* Visualisasi Silinder Concentric Interaktif */}
              <div className="bg-[#0B0F19] border border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row items-center justify-around gap-6">
                <div className="relative w-52 h-52 flex items-center justify-center">
                  {/* Outer Jacket */}
                  <button
                    onClick={() => setSelectedLayer('jacket')}
                    className={`w-52 h-52 rounded-full border-4 transition-all flex items-center justify-center ${
                      selectedLayer === 'jacket'
                        ? 'border-purple-400 bg-purple-950/30 shadow-[0_0_25px_rgba(192,132,252,0.3)]'
                        : 'border-slate-700 bg-slate-900/60 hover:border-purple-400/50'
                    }`}
                  >
                    {/* Coating */}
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
                      {/* Cladding */}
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
                        {/* Core */}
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

                {/* Tombol Pilihan Lapisan & Detail Spesifikasi */}
                <div className="flex-1 space-y-3 w-full">
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'core', label: '1. Core (9 µm)' },
                      { id: 'cladding', label: '2. Cladding (125 µm)' },
                      { id: 'coating', label: '3. Coating (250 µm)' },
                      { id: 'jacket', label: '4. Jacket LSZH' }
                    ].map((btn) => (
                      <button
                        key={btn.id}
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
            {/* Panel Kontrol Tahapan Preparasi & Splicing */}
            <div className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-5">
              <h2 className="text-base font-bold text-[#00F5D4] flex items-center gap-2">
                <Scissors className="w-5 h-5" /> SOP Preparasi & Kalibrasi Cleaver
              </h2>

              <div className="grid grid-cols-2 gap-2.5">
                <button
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
                  onClick={() => {
                    if (!stripDone) {
                      setCaptainMessage('Kupas lapisan coating terlebih dahulu sebelum membersihkan dengan Alkohol!');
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

              {/* Slider Kalibrasi Cleaver */}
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
                  onClick={() => {
                    if (!cleanDone) {
                      setCaptainMessage('Bersihkan serat dengan alkohol terlebih dahulu sebelum memotong di Cleaver!');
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

              {/* Tombol Eksekusi Fusion Splicer */}
              <div className="flex gap-2.5">
                <button
                  onClick={handleRunSplice}
                  className="flex-1 py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 fill-current" /> 4. JALANKAN ARC SPLICE
                </button>
                <button
                  onClick={() => {
                    setStripDone(false);
                    setCleanDone(false);
                    setCleaveDone(false);
                    setCleaveAngle(0.4);
                    setCleaveLength(16);
                    setSplicingState('idle');
                    setSpliceLoss(null);
                  }}
                  className="px-3.5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                  title="Reset Meja Splicing"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Layar Mikroskop Kamera X/Y Fusion Splicer */}
            <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#38BDF8] flex items-center gap-2">
                  <Cpu className="w-5 h-5" /> Monitor Mikroskop Dual-Axis (X & Y Camera)
                </h2>
                <span className="font-mono text-xs px-2.5 py-1 rounded bg-[#0B0F19] border border-slate-700 text-[#00F5D4]">
                  MODE: SM G.652D AUTO-CORE
                </span>
              </div>

              {/* Layar Simulasi Serat Kiri & Kanan */}
              <div className="relative h-64 bg-[#060911] border-2 border-slate-800 rounded-xl overflow-hidden flex flex-col justify-center p-6">
                {/* Garis Grid Mikroskop */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-30" />
                <div className="absolute inset-y-0 left-1/2 w-0.5 bg-[#00F5D4]/30 border-r border-dashed border-[#00F5D4]/50" />

                <div className="relative z-10 flex items-center justify-center w-full">
                  {/* Serat Kiri */}
                  <div
                    className={`h-12 bg-gradient-to-b from-slate-600 via-slate-400 to-slate-600 rounded-l-sm flex items-center justify-end transition-all duration-700 ${
                      splicingState === 'done' || splicingState === 'arcing'
                        ? 'w-1/2 mr-0'
                        : 'w-5/12 mr-2'
                    }`}
                  >
                    <div className="w-full h-2.5 bg-[#00F5D4] shadow-[0_0_12px_#00F5D4]" />
                  </div>

                  {/* Kilatan Busur Api Elektrik (Arc Discharge) */}
                  {splicingState === 'arcing' && (
                    <div className="absolute w-16 h-32 bg-[#00F5D4]/40 blur-md rounded-full animate-ping" />
                  )}
                  {splicingState === 'arcing' && (
                    <div className="z-20 w-6 h-24 bg-white shadow-[0_0_35px_#00F5D4] rounded-full animate-pulse" />
                  )}

                  {/* Serat Kanan */}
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

                {/* Overlay Telemetri di Layar Splicer */}
                <div className="absolute bottom-3 inset-x-4 flex items-center justify-between text-xs font-mono">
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
                  Standar Kelulusan Sambungan: <strong className="text-[#00F5D4]">≤ 0.05 dB</strong>
                </div>
                <button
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

              {/* Grid 12 Warna */}
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {fiberColors.map((c) => (
                  <button
                    key={c.num}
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
                  Pilih rasio Passive Splitter di dalam ODP untuk melihat dampaknya terhadap redaman jalur:
                </p>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { ratio: '1:4', loss: '7.2 dB' },
                    { ratio: '1:8', loss: '10.5 dB' },
                    { ratio: '1:16', loss: '13.8 dB' }
                  ].map((sp) => (
                    <button
                      key={sp.ratio}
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
                      Core #{selectedColorNum} ({fiberColors.find((f) => f.num === selectedColorNum)?.name}) telah terhubung ke Adapter SC/UPC Port #{targetPort} dengan Splitter {splitterRatio}.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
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
            {/* Parameter Link Loss Budget */}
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
                    <span className="font-mono font-bold text-amber-400">{connectorCount} bh</span>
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
                    {['1:4', '1:8', '1:16'].map((r) => (
                      <button
                        key={r}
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

              {/* Simulasi Sinar Laser VFL & Gangguan Tekukan Kabel */}
              <div className="bg-[#0B0F19] border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-200">
                    Inspeksi Visual Fault Locator (Laser Merah 650 nm):
                  </span>
                  <div className="flex gap-2">
                    <button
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
                      onClick={() => setMacrobendFault(!macrobendFault)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                        macrobendFault
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                          : 'bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      {macrobendFault ? 'Perbaiki Tekukan Kabel' : 'Simulasikan Tekukan (Macrobend)'}
                    </button>
                  </div>
                </div>

                {/* Visualisasi Kabel dengan Bocoran Sinar Merah VFL */}
                <div className="relative h-14 bg-slate-950 rounded-lg border border-slate-800 flex items-center px-6 overflow-hidden">
                  <div className="w-full h-2 bg-slate-700 rounded-full relative flex items-center">
                    {vflActive && (
                      <div className="w-full h-full bg-rose-500 shadow-[0_0_15px_#EF4444] animate-pulse" />
                    )}
                    {macrobendFault && (
                      <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            vflActive
                              ? 'bg-rose-500/50 shadow-[0_0_30px_#EF4444] animate-ping'
                              : 'bg-amber-500/30'
                          }`}
                        />
                        <span className="text-[10px] font-mono font-bold text-rose-400 bg-slate-950 px-1.5 rounded border border-rose-500/40 -mt-2">
                          MACROBEND (-11.5 dB)!
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Layar Digital Optical Power Meter (OPM) */}
            <div className="lg:col-span-5 bg-[#111827] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#38BDF8]">
                    Optical Power Meter (OPM)
                  </h2>
                  <div className="flex gap-1">
                    {[1310, 1490, 1550].map((wl) => (
                      <button
                        key={wl}
                        onClick={() => setWavelength(wl)}
                        className={`px-2 py-1 rounded text-[11px] font-mono font-bold ${
                          wavelength === wl
                            ? 'bg-[#00F5D4] text-slate-950'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {wl}nm
                      </button>
                    ))}
                  </div>
                </div>

                {/* Layar LCD OPM */}
                <div className="bg-[#060B14] border-4 border-slate-700 rounded-2xl p-5 font-mono space-y-3 shadow-inner">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>λ: {wavelength} nm</span>
                    <span>TOTAL LOSS: {totalLinkLoss} dB</span>
                  </div>
                  <div
                    className={`text-4xl font-extrabold text-center py-3 rounded-xl border ${
                      isSignalPass
                        ? 'text-[#00F5D4] border-[#00F5D4]/30 bg-[#00F5D4]/5'
                        : 'text-rose-400 border-rose-500/30 bg-rose-950/20'
                    }`}
                  >
                    {rxPower} <span className="text-xl">dBm</span>
                  </div>
                  <div className="text-center text-xs font-bold">
                    {isSignalPass ? (
                      <span className="text-emerald-400">
                        ✓ STATUS ONT: LINK PASS (STANDAR -8 s/d -25 dBm)
                      </span>
                    ) : (
                      <span className="text-rose-400">
                        ✕ STATUS ONT: LOS / REDAMAN TINGGI (DI BAWAH -25 dBm)
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={handleValidateMeasurement}
                  className="w-full py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-[#00F5D4] text-slate-950 hover:bg-[#00F5D4]/90 transition"
                >
                  Simpan Hasil Kalibrasi OPM
                </button>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setActiveTab(5)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#38BDF8] text-slate-950 hover:bg-[#38BDF8]/90 flex items-center gap-1.5"
                >
                  Masuk Modul 5 (Ujian Sertifikasi Acak) <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            MODUL 5: UJIAN SERTIFIKASI KOMPETENSI (5 SOAL ACAK DARI BANK SOAL)
        ==================================================================== */}
        {activeTab === 5 && (
          <div className="space-y-6">
            {/* Header Panel Ujian Sertifikasi Random */}
            <div className="bg-[#111827] border border-[#00F5D4]/40 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Award className="w-6 h-6 text-[#00F5D4]" />
                  <h2 className="text-lg font-extrabold text-white">
                    Ujian Sertifikasi Kompetensi Teknik Jaringan Fiber Optik (FTTH)
                  </h2>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  Sistem menampilkan <strong>5 Soal Acak (Random)</strong> dari total{' '}
                  <strong className="text-[#00F5D4]">{questionBank.length} soal</strong> di dalam Bank Soal. Nilai kelulusan minimal: <strong>80 / 100</strong>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={handleGenerateRandomExam}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 text-[#38BDF8] border border-[#38BDF8]/50 flex items-center gap-2 transition"
                >
                  <RefreshCw className="w-4 h-4" /> Acak 5 Soal Ujian Baru
                </button>
                <button
                  onClick={() => setActiveTab(6)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition"
                >
                  <Database className="w-4 h-4 text-[#00F5D4]" /> Kelola Bank Soal ({questionBank.length})
                </button>
              </div>
            </div>

            {/* Daftar 5 Soal yang Terpilih Secara Acak */}
            <div className="space-y-4">
              {activeExamQuestions.map((q, qIndex) => (
                <div
                  key={q.id}
                  className="bg-[#111827] border border-slate-800 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#00F5D4] bg-[#00F5D4]/10 px-2.5 py-0.5 rounded-full border border-[#00F5D4]/30">
                      SOAL ACAK #{qIndex + 1} • Kode: {q.id}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2.5 py-0.5 rounded">
                      Kategori: {q.category}
                    </span>
                  </div>

                  <p className="text-sm font-bold text-white leading-relaxed">{q.question}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                    {q.options.map((opt, optIndex) => {
                      const isSelected = examAnswers[qIndex] === optIndex;
                      const isCorrect = q.correctAnswer === optIndex;
                      let optionStyle =
                        'bg-[#0B0F19] border-slate-800 text-slate-300 hover:border-slate-600';

                      if (examSubmitted) {
                        if (isCorrect) {
                          optionStyle =
                            'bg-emerald-950/40 border-emerald-500 text-emerald-200 font-bold';
                        } else if (isSelected && !isCorrect) {
                          optionStyle = 'bg-rose-950/40 border-rose-500 text-rose-300';
                        }
                      } else if (isSelected) {
                        optionStyle =
                          'bg-[#00F5D4]/15 border-[#00F5D4] text-white font-semibold';
                      }

                      return (
                        <button
                          key={optIndex}
                          disabled={examSubmitted}
                          onClick={() =>
                            setExamAnswers((prev) => ({ ...prev, [qIndex]: optIndex }))
                          }
                          className={`p-3 rounded-xl border text-left text-xs transition flex items-start gap-2.5 ${optionStyle}`}
                        >
                          <span className="font-mono font-bold text-[#00F5D4]">
                            {String.fromCharCode(65 + optIndex)}.
                          </span>
                          <span className="flex-1">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {examSubmitted && (
                    <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-700 text-xs text-slate-300 mt-2">
                      <strong className="text-[#38BDF8]">Pembahasan Teknis:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Tombol Kumpulkan Jawaban atau Hasil Sertifikasi */}
            {!examSubmitted ? (
              <div className="flex justify-end">
                <button
                  onClick={handleSubmitExam}
                  className="px-6 py-3.5 rounded-xl text-sm font-extrabold uppercase tracking-wider bg-gradient-to-r from-[#00F5D4] to-[#38BDF8] text-slate-950 hover:opacity-95 shadow-[0_0_25px_rgba(0,245,212,0.3)] flex items-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" /> Kirim Jawaban & Rekam ke Laporan Peserta
                </button>
              </div>
            ) : (
              <div className="bg-gradient-to-br from-[#111827] to-[#0B0F19] border-2 border-[#00F5D4] rounded-2xl p-6 space-y-4 shadow-[0_0_35px_rgba(0,245,212,0.2)]">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono uppercase text-[#00F5D4]">
                      HASIL UJIAN SERTIFIKASI KOMPETENSI FTTH
                    </span>
                    <h3 className="text-2xl font-extrabold text-white mt-1">
                      {studentProfile.name} — Skor Akhir: {examScore} / 100
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Asal Sekolah: <strong>{studentProfile.school}</strong> ({studentProfile.className}) | Status:{' '}
                      <strong className={examScore >= 80 ? 'text-emerald-400' : 'text-rose-400'}>
                        {examScore === 100
                          ? 'KOMPETEN (Teknisi Ahli FTTH)'
                          : examScore >= 80
                          ? 'KOMPETEN (Teknisi Madya FTTH)'
                          : 'BELUM KOMPETEN (Remedial)'}
                      </strong>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      onClick={handleGenerateRandomExam}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-4 h-4" /> Ujian Ulang (Acak 5 Soal Baru)
                    </button>
                    <button
                      onClick={() => setActiveTab(7)}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#00F5D4] text-slate-950 hover:bg-[#00F5D4]/90 flex items-center gap-1.5"
                    >
                      <ClipboardList className="w-4 h-4" /> Lihat di Menu Laporan Peserta
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ====================================================================
            MENU 6: BANK SOAL TANPA BATAS (UNLIMITED QUESTION BANK MANAGER)
        ==================================================================== */}
        {activeTab === 6 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Form Tambah Soal Baru Tanpa Batas */}
            <div className="lg:col-span-5 bg-[#111827] border border-[#38BDF8]/40 rounded-2xl p-6 space-y-4 h-fit">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#00F5D4] flex items-center gap-2">
                  <Plus className="w-5 h-5" /> Tambah Soal Baru (Tanpa Batas)
                </h2>
                <span className="text-xs font-mono bg-[#00F5D4]/15 text-[#00F5D4] px-2.5 py-0.5 rounded-full">
                  Total: {questionBank.length} Soal
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Setiap soal yang Anda tambahkan di sini akan langsung masuk ke dalam <strong>Bank Soal</strong> dan otomatis ikut diacak saat siswa membuka <strong>Ujian Sertifikasi (Modul 5)</strong>.
              </p>

              <form onSubmit={handleAddQuestion} className="space-y-3">
                <div>
                  <label className="text-xs text-slate-300 block mb-1">Kategori Kompetensi</label>
                  <select
                    value={newQuestionForm.category}
                    onChange={(e) =>
                      setNewQuestionForm({ ...newQuestionForm, category: e.target.value })
                    }
                    className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#00F5D4]"
                  >
                    <option value="K3 & Anatomi">K3 & Anatomi Fiber Optik</option>
                    <option value="Splicing & Cleaving">Fusion Splicing & Cleaving</option>
                    <option value="Topologi FTTH">Topologi FTTH & Kode Warna ODP</option>
                    <option value="Alat Ukur & Loss Budget">Alat Ukur OPM, VFL & Loss Budget</option>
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
                    placeholder="Tulis soal pilihan ganda terkait jaringan fiber optik..."
                    className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#00F5D4]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {[
                    { key: 'optA', label: 'Pilihan A' },
                    { key: 'optB', label: 'Pilihan B' },
                    { key: 'optC', label: 'Pilihan C' },
                    { key: 'optD', label: 'Pilihan D' }
                  ].map((opt, idx) => (
                    <div key={opt.key} className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#00F5D4] w-6">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <input
                        type="text"
                        value={newQuestionForm[opt.key]}
                        onChange={(e) =>
                          setNewQuestionForm({
                            ...newQuestionForm,
                            [opt.key]: e.target.value
                          })
                        }
                        placeholder={`Isi teks ${opt.label}...`}
                        className="flex-1 bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-[#00F5D4]"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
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
                      className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-2 text-xs text-[#00F5D4] font-bold outline-none"
                    >
                      <option value={0}>Pilihan A</option>
                      <option value={1}>Pilihan B</option>
                      <option value={2}>Pilihan C</option>
                      <option value={3}>Pilihan D</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 block mb-1">Pembahasan Singkat</label>
                    <input
                      type="text"
                      value={newQuestionForm.explanation}
                      onChange={(e) =>
                        setNewQuestionForm({ ...newQuestionForm, explanation: e.target.value })
                      }
                      placeholder="Penjelasan jawaban benar..."
                      className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-[#00F5D4] text-slate-950 hover:bg-[#00F5D4]/90 transition flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(0,245,212,0.2)]"
                >
                  <Plus className="w-4 h-4 stroke-[3]" /> Simpan ke Bank Soal
                </button>
              </form>

              {/* Utilitas Ekspor / Impor JSON Bank Soal */}
              <div className="pt-3 border-t border-slate-800 flex flex-wrap gap-2">
                <button
                  onClick={handleExportQuestionBankJSON}
                  className="flex-1 py-2 px-3 rounded-lg text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-[#38BDF8]" /> Backup Soal (.JSON)
                </button>
                <label className="flex-1 py-2 px-3 rounded-lg text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-emerald-400" /> Impor Soal (.JSON)
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportQuestionBankJSON}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Daftar Semua Soal di Bank Soal */}
            <div className="lg:col-span-7 bg-[#111827] border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-[#38BDF8] flex items-center gap-2">
                  <Database className="w-5 h-5" /> Daftar Bank Soal Aktif ({filteredQuestions.length} Soal)
                </h2>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuestion}
                      onChange={(e) => setSearchQuestion(e.target.value)}
                      placeholder="Cari kata kunci soal..."
                      className="bg-[#0B0F19] border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white outline-none focus:border-[#00F5D4]"
                    />
                  </div>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="bg-[#0B0F19] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none"
                  >
                    <option value="Semua">Semua Kategori</option>
                    <option value="K3 & Anatomi">K3 & Anatomi</option>
                    <option value="Splicing & Cleaving">Splicing & Cleaving</option>
                    <option value="Topologi FTTH">Topologi FTTH</option>
                    <option value="Alat Ukur & Loss Budget">Alat Ukur & Loss Budget</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                {filteredQuestions.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-[#0B0F19] border border-slate-800 hover:border-slate-700 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono font-bold text-[#00F5D4]">
                          #{idx + 1} ({item.id})
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-[#38BDF8] font-mono">
                          {item.category}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteQuestion(item.id)}
                        className="text-slate-500 hover:text-rose-400 p-1"
                        title="Hapus soal ini"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs font-bold text-white">{item.question}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                      {item.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`px-2.5 py-1 rounded border ${
                            item.correctAnswer === oIdx
                              ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-300 font-semibold'
                              : 'bg-slate-900/60 border-slate-800 text-slate-400'
                          }`}
                        >
                          {String.fromCharCode(65 + oIdx)}. {opt}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
            MENU 7: LAPORAN PESERTA (NAMA, ASAL SEKOLAH, HISTORY, NILAI, STATUS)
        ==================================================================== */}
        {activeTab === 7 && (
          <div className="space-y-6">
            {/* Ringkasan Statistik & Tombol Aksi Laporan */}
            <div className="bg-[#111827] border border-amber-500/40 rounded-2xl p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-6 h-6 text-amber-400" />
                  <h2 className="text-lg font-extrabold text-white">
                    Laporan Peserta Didik & Riwayat Pembelajaran Virtual Lab
                  </h2>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  Rekapitulasi lengkap identitas peserta, asal sekolah, tahapan modul yang diselesaikan, nilai ujian sertifikasi, serta kualifikasi akhir.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={handleSaveCurrentSessionToReport}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#00F5D4]/15 hover:bg-[#00F5D4]/25 text-[#00F5D4] border border-[#00F5D4]/40 flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Simpan Progres Sesi Saat Ini
                </button>
                <button
                  onClick={handleExportReportsCSV}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-4 h-4" /> Unduh Excel (.CSV)
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> Cetak Laporan (PDF)
                </button>
              </div>
            </div>

            {/* Bar Pencarian Peserta */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#111827] border border-slate-800 rounded-xl p-4">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchReport}
                  onChange={(e) => setSearchReport(e.target.value)}
                  placeholder="Cari berdasarkan Nama Peserta, Asal Sekolah, atau Status Kualifikasi..."
                  className="w-full bg-[#0B0F19] border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-xs text-white outline-none focus:border-[#00F5D4]"
                />
              </div>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="text-slate-400">
                  Total Peserta Terekam:{' '}
                  <strong className="text-[#00F5D4]">{participantReports.length} Siswa</strong>
                </span>
              </div>
            </div>

            {/* Tabel Utama Laporan Peserta */}
            <div className="bg-[#111827] border border-slate-800 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0B0F19] border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                      <th className="py-3.5 px-4">No / Waktu</th>
                      <th className="py-3.5 px-4">Nama Peserta</th>
                      <th className="py-3.5 px-4">Asal Sekolah</th>
                      <th className="py-3.5 px-4">History Pembelajaran di Virtual Lab</th>
                      <th className="py-3.5 px-4 text-center">Nilai</th>
                      <th className="py-3.5 px-4">Status / Kualifikasi</th>
                      <th className="py-3.5 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-xs">
                    {filteredReports.map((rpt, idx) => (
                      <tr
                        key={rpt.id}
                        className="hover:bg-slate-900/60 transition"
                      >
                        <td className="py-3.5 px-4 font-mono text-[11px] text-slate-400">
                          <div className="font-bold text-slate-200">#{idx + 1} ({rpt.id})</div>
                          <div>{rpt.timestamp}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">{rpt.name}</div>
                          <div className="text-[11px] text-[#38BDF8] font-mono">
                            {rpt.className || 'TJKT / TKJ'} • {rpt.totalXP} XP
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-200 font-semibold text-[11px]">
                            {rpt.school}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {/* Lencana Progress Modul M1 s/d M5 */}
                          <div className="flex flex-wrap gap-1.5 mb-1.5">
                            {[
                              { key: 'm1', label: 'M1:K3' },
                              { key: 'm2', label: 'M2:Splice' },
                              { key: 'm3', label: 'M3:ODP' },
                              { key: 'm4', label: 'M4:OPM' },
                              { key: 'm5', label: 'M5:Ujian' }
                            ].map((m) => (
                              <span
                                key={m.key}
                                className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                                  rpt.modulesCompleted?.[m.key]
                                    ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-300'
                                    : 'bg-slate-900 border-slate-800 text-slate-500'
                                }`}
                              >
                                {m.label} {rpt.modulesCompleted?.[m.key] ? '✓' : '•'}
                              </span>
                            ))}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate max-w-xs">
                            {rpt.historyLog?.[rpt.historyLog.length - 1] ||
                              'Praktikum Virtual Lab Fiber Optik'}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`text-base font-extrabold font-mono px-3 py-1 rounded-lg border ${
                              rpt.examScore >= 80
                                ? 'bg-[#00F5D4]/10 border-[#00F5D4]/40 text-[#00F5D4]'
                                : 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                            }`}
                          >
                            {rpt.examScore}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              rpt.status.includes('KOMPETEN') && !rpt.status.includes('BELUM')
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                                : 'bg-amber-500/15 text-amber-300 border border-amber-500/40'
                            }`}
                          >
                            <Award className="w-3.5 h-3.5" /> {rpt.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-1.5">
                          <button
                            onClick={() => setSelectedReportDetail(rpt)}
                            className="px-2.5 py-1 rounded-lg bg-[#38BDF8]/15 hover:bg-[#38BDF8]/30 text-[#38BDF8] text-[11px] font-bold"
                          >
                            Detail Log
                          </button>
                          <button
                            onClick={() =>
                              setParticipantReports((prev) =>
                                prev.filter((item) => item.id !== rpt.id)
                              )
                            }
                            className="p-1 text-slate-500 hover:text-rose-400"
                            title="Hapus Data"
                          >
                            <Trash2 className="w-4 h-4 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Detail Riwayat Pembelajaran Peserta & Sertifikat */}
            {selectedReportDetail && (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-[#111827] border-2 border-[#00F5D4] rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-[#00F5D4]">
                        TRANSKRIP RIWAYAT PEMBELAJARAN VIRTUAL LAB
                      </span>
                      <h3 className="text-lg font-extrabold text-white">
                        {selectedReportDetail.name} — {selectedReportDetail.school}
                      </h3>
                    </div>
                    <button
                      onClick={() => setSelectedReportDetail(null)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-xs bg-[#0B0F19] p-3.5 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-slate-400 block">Kelas / Jurusan</span>
                      <strong className="text-white">{selectedReportDetail.className}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Skor Ujian & XP</span>
                      <strong className="text-[#00F5D4] font-mono">
                        {selectedReportDetail.examScore}/100 ({selectedReportDetail.totalXP} XP)
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Kualifikasi</span>
                      <strong className="text-emerald-400">{selectedReportDetail.status}</strong>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-[#38BDF8] uppercase tracking-wider mb-2">
                      Log History Aktivitas di Virtual Lab:
                    </h4>
                    <ul className="space-y-1.5 bg-[#0B0F19] border border-slate-800 rounded-xl p-3.5 text-xs text-slate-300 font-mono max-h-48 overflow-y-auto">
                      {(selectedReportDetail.historyLog || []).map((log, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-[#00F5D4]">▸</span>
                          <span>{log}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      onClick={() => window.print()}
                      className="px-4 py-2 rounded-lg text-xs font-bold bg-[#00F5D4] text-slate-950 flex items-center gap-1.5"
                    >
                      <Printer className="w-4 h-4" /> Cetak Sertifikat & Transkrip
                    </button>
                    <button
                      onClick={() => setSelectedReportDetail(null)}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}