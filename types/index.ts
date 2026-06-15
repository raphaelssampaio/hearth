export type Child = {
  id: string;
  name: string;
  birth_date: string;
  photo_url?: string;
  created_at: string;
};

export type CurriculumPlan = {
  id: string;
  child_id: string;
  grade: number;
  school_year: number;
  phase: "infantil" | "fundamental" | "medio";
  created_at: string;
};

export type Subject = {
  id: string;
  plan_id: string;
  name: string;
  color: string;
  materials?: string;
  notes?: string;
};

export type WeeklySession = {
  id: string;
  plan_id: string;
  subject_id: string;
  day_of_week: number;
  time_slot: string;
  duration_min: number;
  subject?: Subject;
};

export type DailyLog = {
  id: string;
  child_id: string;
  session_id: string;
  date: string;
  status: "done" | "skipped" | "modified";
  notes?: string;
};

export type Assessment = {
  id: string;
  child_id: string;
  subject_id: string;
  type: "annual" | "quarterly" | "informal";
  date: string;
  grade?: number;
  notes?: string;
  subject?: Subject;
};

export type Material = {
  id: string;
  child_id: string;
  name: string;
  provider?: string;
  type?: "subscription" | "book" | "free";
  cost_usd?: number;
  renewal_date?: string;
  status: "planned" | "active" | "completed";
  url?: string;
  notes?: string;
};

export type BookRead = {
  id: string;
  child_id: string;
  title: string;
  author?: string;
  date_finished?: string;
  rating?: number;
  notes?: string;
};

export type Competition = {
  id: string;
  child_id: string;
  name: string;
  date?: string;
  result?: string;
  notes?: string;
};

export type JournalEntry = {
  id: string;
  child_id: string;
  date: string;
  content: string;
  created_at: string;
};

export type ParsedSession = {
  day_of_week: number;
  time_slot: string;
  duration_min: number;
};

export type ParsedSubject = {
  name: string;
  color: string;
  materials: string;
  sessions: ParsedSession[];
};

export type ParsedPlan = {
  grade: number;
  school_year: number;
  phase: "infantil" | "fundamental" | "medio";
  subjects: ParsedSubject[];
};

export type WeeklySessionWithSubject = WeeklySession & {
  subject: Subject;
};

export type SubjectWithSessions = Subject & {
  weekly_sessions: WeeklySession[];
};

export type CurriculumPlanWithSubjects = CurriculumPlan & {
  subjects: SubjectWithSessions[];
};
