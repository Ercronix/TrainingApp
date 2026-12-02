export interface LoginRequest {
    username: string;
    password: string;
}

export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
}

export interface AuthResponse {
    token: string;
    refreshToken?: string;
    type: string;
    userId: number;
    username: string;
    email: string;
}

// User Type
export interface User {
    id: number;
    username: string;
    email: string;
}

// Training Split Types
export interface TrainingSplit {
    id: number;
    name: string;
    isActive: boolean;
    currentBlock: number;
    /** Planned mesocycle (the last week a deload): both null when off, missing in older cached data. */
    mesocycleWeeks?: number | null;
    /** YYYY-MM-DD, the device's local date week 1 started on. */
    mesocycleStartDate?: string | null;
    workoutCount: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateSplitRequest {
    name: string;
}

export interface UpdateSplitRequest {
    name: string;
    currentBlock?: number;
    /** 0 turns the mesocycle off; left out, it stays as it is. */
    mesocycleWeeks?: number;
    /** YYYY-MM-DD; left out, it stays as it is (today when a mesocycle is turned on). */
    mesocycleStartDate?: string;
}

export interface TrainingLog {
  id: number;
  splitId: number;
  splitName: string;
  workoutId: number;      
  workoutName: string;    
  startedAt: string;
  completedAt: string | null;
  /** Last input in the session (logged sets, added or removed exercises). Missing from data cached by older versions. */
  lastActivityAt?: string;
  durationSeconds: number | null;
  notes: string | null;
  /** Started in a deload week; the planned values come lowered from the server. Missing in older cached data. */
  deload?: boolean;
  /** The user's 1–5 ratings: how it felt, their energy, and their sleep the night before. Missing from data cached by older versions. */
  rating?: number | null;
  energy?: number | null;
  sleep?: number | null;
  exercises: ExerciseLog[];
  isCompleted: boolean;
}

/** A session's ratings (1–5, null when not given) and note; saving one replaces all four. */
export interface TrainingReview {
  rating: number | null;
  energy: number | null;
  sleep: number | null;
  notes: string | null;
}

export interface ExerciseLog {
  id: number;
  exerciseId: number;
  libraryExerciseId: number;
  exerciseName: string;
  workoutId: number;
  workoutName: string;
  plannedSets: number | null;
  // The bottom of the planned rep range, or the fixed rep count when plannedRepsMax is null
  plannedReps: number | null;
  // Optional: missing in data cached before rep ranges existed
  plannedRepsMax?: number | null;
  plannedWeight: number | null;
  // Summary of the working sets: their count, and the reps and weight of the heaviest
  setsCompleted: number;
  repsCompleted: number;
  weightUsed: number | null;
  // Optional: sessions cached before per-set logging don't have them
  sets?: SetLog[];
  completed: boolean;
  notes: string | null;
  repUnit: 'reps' | 'seconds' | null;
  // Of the library entry, e.g. 'barbell'; missing in data cached before it existed
  equipment?: string | null;
  // Of the library entry: kg a suggested next target adds, null for the default
  weightIncrement?: number | null;
  // Most recent completed session for this exercise (null if never trained)
  previousSets: number | null;
  previousReps: number | null;
  previousWeight: number | null;
  previousSetLogs?: SetLog[] | null;
  // The completed session before that one (null if none)
  earlierSetLogs?: SetLog[] | null;
  // Best working set weight and estimated 1RM of sessions completed before this one (null if
  // none). Optional: sessions cached before records were added don't have them.
  bestWeight?: number | null;
  bestOneRepMax?: number | null;
  // Adjacent logs with the same group form a superset or circuit; null (or missing in data cached
  // before supersets) when not grouped
  supersetGroup?: number | null;
}

// One performed set. `reps` holds seconds for exercises timed in seconds.
export interface SetLog {
  reps: number;
  weight: number | null;
  rpe: number | null;
  warmup: boolean;
}

export interface Workout {
  id: number;
  name: string;
  exerciseCount?: number;
}

export interface Exercise {
  id: number;
  libraryExerciseId: number;
  name: string;
  description?: string | null;
  videoUrl?: string | null;
  videoId?: string | null;
  sets?: number | null;
  // The bottom of the rep range, or the fixed rep count when repsMax is null
  reps?: number | null;
  repsMax?: number | null;
  repUnit?: 'reps' | 'seconds' | null;
  plannedWeight?: number | null;
  orderIndex: number;
  lastUsedWeight?: number | null;
  // Adjacent exercises with the same group form a superset or circuit; null when not grouped
  supersetGroup?: number | null;
}

export interface UpdateExerciseLogRequest {
  // Replaces every logged set; the summary fields are derived from it on the server
  sets?: SetLog[];
  setsCompleted?: number;
  repsCompleted?: number;
  weightUsed?: number | null;
  completed?: boolean;
  notes?: string;
}

// Shoulders are split into the three delt heads
export type Muscle =
  | 'CHEST' | 'LATS' | 'MIDDLE_BACK' | 'TRAPS' | 'LOWER_BACK'
  | 'FRONT_DELTS' | 'SIDE_DELTS' | 'REAR_DELTS'
  | 'BICEPS' | 'TRICEPS' | 'FOREARMS'
  | 'QUADRICEPS' | 'HAMSTRINGS' | 'GLUTES' | 'CALVES' | 'ADDUCTORS' | 'ABDUCTORS'
  | 'ABDOMINALS' | 'NECK';

// A set counts fully for a primary muscle and half for a secondary one
export type MuscleRole = 'PRIMARY' | 'SECONDARY';

export interface MuscleTarget {
  muscle: Muscle;
  role: MuscleRole;
}

// A common exercise from the shared, read-only catalog
export interface CatalogExercise {
  id: number;
  name: string;
  equipment: string | null;
  category: string;
  muscles: MuscleTarget[];
  // Whether there is a drawing of the start and end pose
  hasIllustration?: boolean;
}

// An exercise in the user's library. Workout exercises link to one and add their own plan
// (sets/reps/weight), so name, notes, video and rep unit are shared by every workout using it.
export interface LibraryExercise {
  id: number;
  name: string;
  description: string | null;
  videoUrl: string | null;
  videoId: string | null;
  repUnit: 'reps' | 'seconds';
  // In the catalog's vocabulary ('barbell', 'dumbbell', ...); null when unknown
  equipment?: string | null;
  // Primary muscles first, empty until assigned. Missing in data cached before muscles existed.
  muscles?: MuscleTarget[];
  // The catalog exercise it was picked from, whose drawing shows how it's done
  catalogExerciseId?: number | null;
  // Kg a suggested next target adds; null for the default (DEFAULT_WEIGHT_INCREMENT)
  weightIncrement?: number | null;
  workoutCount: number;
  lastTrainedAt: string | null;
}

export interface UpdateLibraryExerciseRequest {
  name?: string;
  description?: string | null;
  videoUrl?: string | null;
  repUnit?: 'reps' | 'seconds';
  // An empty string clears it
  equipment?: string;
  // Replaces the muscles; an empty list clears them
  muscles?: MuscleTarget[];
  // Links a catalog exercise for its drawing; 0 removes the link
  catalogExerciseId?: number;
  // 0 goes back to the default
  weightIncrement?: number;
}

// Whether an exercise counts repetitions or holds for seconds
export type RepUnit = 'reps' | 'seconds';

export interface CreateExerciseRequest {
  // Either an existing library entry, or a name that is matched against the library
  // (ignoring case) and added to it when new
  libraryExerciseId?: number;
  name?: string;
  description?: string | null;
  videoUrl?: string | null;
  videoId?: string | null;
  sets?: number | null;
  reps?: number | null;
  // The top of the rep range; null or 0 for a fixed rep count (on update null leaves it, 0 clears it)
  repsMax?: number | null;
  repUnit?: RepUnit;
  plannedWeight?: number | null;
  equipment?: string;
  // Replaces the library entry's muscles when sent
  muscles?: MuscleTarget[];
  // Links a catalog exercise for its drawing
  catalogExerciseId?: number;
}

// Null fields are left unchanged. Name, description, video and rep unit edit the linked library
// entry (renaming can link another one), so they apply to every workout using it.
export interface UpdateExerciseRequest {
  libraryExerciseId?: number;
  name?: string;
  description?: string | null;
  videoUrl?: string | null;
  videoId?: string | null;
  sets?: number | null;
  reps?: number | null;
  // The top of the rep range; 0 makes the rep count fixed again
  repsMax?: number | null;
  repUnit?: RepUnit;
  plannedWeight?: number | null;
  orderIndex?: number;
}

export interface ExerciseProgressEntry {
  date: string;
  weightUsed: number | null;
  setsCompleted: number;
  repsCompleted: number;
  sets?: SetLog[];
  trainingLogId: number;
  workoutName: string;
  /** From a deload session: left out of the progression trend. Missing in older cached data. */
  deload?: boolean;
}

// Covers every workout that uses the same library exercise
export interface ExerciseProgress {
  exerciseId: number | null;
  libraryExerciseId: number;
  exerciseName: string;
  entries: ExerciseProgressEntry[];
}

// Rolling windows of the last 7, 30 and 365 days
export interface RangeValues {
  week: number;
  month: number;
  year: number;
}

export type Weekday = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';

// Computed by the backend over completed sessions. Volume is in kg and skips timed exercises.
export interface DashboardStats {
  sessions: RangeValues;
  volume: RangeValues;
  durationSeconds: RangeValues;
  averageVolume: RangeValues;
  streak: {
    current: number;
    longest: number;
    // Oldest first, ending today; dates are yyyy-MM-dd in the requested time zone
    last7Days: { date: string; trained: boolean }[];
  };
  mostActiveDay: Weekday | null;
  mostActiveDaySessions: number;
  lastSession: {
    id: number;
    workoutName: string;
    splitName: string;
    startedAt: string;
    exerciseCount: number;
  } | null;
}



// A stretch of the daily stretch routine, kept apart from the training data
export type StretchKind = 'hold' | 'reps';

export interface StretchItem {
  id: number;
  name: string;
  // 'hold': amount is seconds; 'reps': amount is repetitions
  kind: StretchKind;
  amount: number;
  // Done once on each side, left then right
  perSide: boolean;
  note: string | null;
  orderIndex: number;
}

export interface StretchRoutine {
  id: number;
  name: string;
  items: StretchItem[];
}

// On update, missing fields stay unchanged and an empty note clears it
export interface StretchItemRequest {
  name?: string;
  kind?: StretchKind;
  amount?: number;
  perSide?: boolean;
  note?: string;
}

/** The daily ntfy push, skipped on days already stretched. */
export interface StretchReminder {
  enabled: boolean;
  time: string; // HH:mm in timeZone
  timeZone: string;
  available: boolean; // false when the server has no ntfy server set up
  topic: string;
  topicUrl: string | null;
  doneButton: boolean;
}

export interface StretchReminderRequest {
  enabled: boolean;
  time: string;
  timeZone: string;
}

/** The body weight logged for a day (the device's local date), at most one per day. */
export interface BodyWeightEntry {
  // Missing on an entry logged offline that hasn't reached the server yet
  id?: number;
  date: string; // YYYY-MM-DD
  weight: number; // kg
  note: string | null;
}

// Replaces the day's entry; a missing or empty note clears it
export interface BodyWeightRequest {
  weight: number;
  note?: string;
}
