import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// ============================================================================
// DEFINISI TIPE DATA BERSAMA (FRONTEND & SUPABASE)
// ============================================================================
export interface Question {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface ModuleStatus {
  m1: boolean;
  m2: boolean;
  m3: boolean;
  m4: boolean;
  m5: boolean;
}

export interface ParticipantReport {
  id: string;
  name: string;
  school: string;
  className: string;
  timestamp: string;
  modulesCompleted: ModuleStatus;
  historyLog: string[];
  examScore: number;
  totalXP: number;
  status: string;
}

// Struktur baris mentah pada tabel PostgreSQL Supabase (snake_case)
interface QuestionRow {
  id: string;
  category: string;
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
}

interface ParticipantReportRow {
  id: string;
  name: string;
  school: string;
  class_name: string;
  timestamp: string;
  modules_completed: ModuleStatus;
  history_log: string[];
  exam_score: number;
  total_xp: number;
  status: string;
}

// ============================================================================
// INISIALISASI CLIENT SUPABASE (AMAN JIKA .env BELUM DIISI)
// ============================================================================
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

export const isSupabaseConfigured: boolean = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('https://') &&
    !supabaseUrl.includes('MASUKKAN_')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

// ============================================================================
// KONVERSI DATA (DB ROW <-> MODEL FRONTEND)
// ============================================================================
function mapRowToQuestion(row: QuestionRow): Question {
  return {
    id: row.id,
    category: row.category,
    question: row.question,
    options: Array.isArray(row.options) ? row.options : [],
    correctAnswer: Number(row.correct_answer),
    explanation: row.explanation || ''
  };
}

function mapQuestionToRow(q: Question): QuestionRow {
  return {
    id: q.id,
    category: q.category,
    question: q.question,
    options: q.options,
    correct_answer: q.correctAnswer,
    explanation: q.explanation
  };
}

function mapRowToReport(row: ParticipantReportRow): ParticipantReport {
  return {
    id: row.id,
    name: row.name,
    school: row.school,
    className: row.class_name || '',
    timestamp: row.timestamp,
    modulesCompleted: row.modules_completed || {
      m1: false,
      m2: false,
      m3: false,
      m4: false,
      m5: false
    },
    historyLog: Array.isArray(row.history_log) ? row.history_log : [],
    examScore: Number(row.exam_score) || 0,
    totalXP: Number(row.total_xp) || 0,
    status: row.status
  };
}

function mapReportToRow(r: ParticipantReport): ParticipantReportRow {
  return {
    id: r.id,
    name: r.name,
    school: r.school,
    class_name: r.className,
    timestamp: r.timestamp,
    modules_completed: r.modulesCompleted,
    history_log: r.historyLog,
    exam_score: r.examScore,
    total_xp: r.totalXP,
    status: r.status
  };
}

// ============================================================================
// OPERASI CRUD BANK SOAL (SUPABASE)
// ============================================================================
export async function fetchQuestionsFromCloud(): Promise<Question[]> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi');
  const { data, error } = await supabase
    .from('questions')
    .select('id, category, question, options, correct_answer, explanation')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return ((data as QuestionRow[]) || []).map(mapRowToQuestion);
}

export async function insertQuestionToCloud(question: Question): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('questions')
    .upsert(mapQuestionToRow(question), { onConflict: 'id' });
  if (error) throw error;
}

export async function upsertQuestionsToCloud(questions: Question[]): Promise<void> {
  if (!supabase || questions.length === 0) return;
  const { error } = await supabase
    .from('questions')
    .upsert(questions.map(mapQuestionToRow), { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteQuestionFromCloud(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('questions').delete().eq('id', id);
  if (error) throw error;
}

// ============================================================================
// OPERASI CRUD LAPORAN PESERTA (SUPABASE)
// ============================================================================
export async function fetchReportsFromCloud(): Promise<ParticipantReport[]> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi');
  const { data, error } = await supabase
    .from('participant_reports')
    .select(
      'id, name, school, class_name, timestamp, modules_completed, history_log, exam_score, total_xp, status'
    )
    .order('created_at', { ascending: false });

  if (error) throw error;
  return ((data as ParticipantReportRow[]) || []).map(mapRowToReport);
}

export async function insertReportToCloud(report: ParticipantReport): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('participant_reports')
    .upsert(mapReportToRow(report), { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteReportFromCloud(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('participant_reports').delete().eq('id', id);
  if (error) throw error;
}
