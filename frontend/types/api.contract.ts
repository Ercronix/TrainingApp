/**
 * Compile-time check that the hand-written API types match the backend's DTOs, as described by
 * docs/openapi.json (regenerate api.generated.ts with `npm run api:types`). `npx tsc --noEmit`
 * then fails, naming the field, when a backend change renames, removes or retypes a field the
 * client uses, or when a client type has a field the backend doesn't know.
 *
 * Only field names and their value types are compared. The spec can't say which fields may be
 * null (the DTOs are all boxed types) and the client types mark fields optional for data cached
 * by older versions, so optionality and null are left out on both sides. A backend field the
 * client type doesn't have yet is fine: the client just doesn't use it.
 *
 * A failing line reports `Type '"someField"' does not satisfy the constraint 'never'`: fix the
 * client type (or the backend) for that field. Add a line here for each new client type that
 * mirrors a DTO.
 */
import type { components } from './api.generated';
import type * as T from './index';

type S = components['schemas'];

// Strips null, undefined and optionality, recursively, so only names and value types remain
type Shape<V> = V extends readonly (infer E)[]
  ? Shape<E>[]
  : V extends object
    ? { [K in keyof V]-?: Shape<NonNullable<V[K]>> }
    : V;

type Same<A, B> = (<X>() => X extends A ? 1 : 2) extends <X>() => X extends B ? 1 : 2 ? true : false;

/** The fields of the client type `Client` that the DTO `Dto` lacks or types differently. */
type Mismatches<Client, Dto> = {
  [K in keyof Client]-?: K extends keyof Dto
    ? Same<Shape<NonNullable<Client[K]>>, Shape<NonNullable<Dto[K]>>> extends true
      ? never
      : K
    : K;
}[keyof Client];

type Matches<M extends never> = M;

export type ApiContract = [
  // Auth
  Matches<Mismatches<T.LoginRequest, S['LoginRequest']>>,
  Matches<Mismatches<T.RegisterRequest, S['RegisterRequest']>>,
  Matches<Mismatches<T.AuthResponse, S['AuthResponse']>>,
  // Splits and workouts
  Matches<Mismatches<T.TrainingSplit, S['SplitResponse']>>,
  Matches<Mismatches<T.CreateSplitRequest, S['CreateSplitRequest']>>,
  Matches<Mismatches<T.UpdateSplitRequest, S['UpdateSplitRequest']>>,
  Matches<Mismatches<T.Workout, S['WorkoutResponse']>>,
  // Exercises and the library
  Matches<Mismatches<T.Exercise, S['ExerciseResponse']>>,
  Matches<Mismatches<T.CreateExerciseRequest, S['CreateExerciseRequest']>>,
  Matches<Mismatches<T.UpdateExerciseRequest, S['UpdateExerciseRequest']>>,
  Matches<Mismatches<T.MuscleTarget, S['MuscleTargetDto']>>,
  Matches<Mismatches<T.CatalogExercise, S['CatalogExerciseResponse']>>,
  Matches<Mismatches<T.LibraryExercise, S['LibraryExerciseResponse']>>,
  Matches<Mismatches<T.UpdateLibraryExerciseRequest, S['UpdateLibraryExerciseRequest']>>,
  Matches<Mismatches<T.ExerciseProgress, S['ExerciseProgressResponse']>>,
  Matches<Mismatches<T.ExerciseProgressEntry, S['ProgressEntry']>>,
  // Sessions
  Matches<Mismatches<T.TrainingLog, S['TrainingLogResponse']>>,
  Matches<Mismatches<T.ExerciseLog, S['ExerciseLogResponse']>>,
  Matches<Mismatches<T.SetLog, S['SetLogResponse']>>,
  Matches<Mismatches<T.SetLog, S['SetLogRequest']>>,
  Matches<Mismatches<T.UpdateExerciseLogRequest, S['UpdateExerciseLogRequest']>>,
  Matches<Mismatches<T.TrainingReview, S['UpdateTrainingReviewRequest']>>,
  // Stats
  Matches<Mismatches<T.DashboardStats, S['StatsResponse']>>,
  Matches<Mismatches<T.RangeValues, S['RangeValues']>>,
  // Stretching
  Matches<Mismatches<T.StretchRoutine, S['StretchRoutineResponse']>>,
  Matches<Mismatches<T.StretchItem, S['StretchItemResponse']>>,
  Matches<Mismatches<T.StretchItemRequest, S['StretchItemRequest']>>,
  Matches<Mismatches<T.StretchReminder, S['StretchReminderResponse']>>,
  Matches<Mismatches<T.StretchReminderRequest, S['UpdateStretchReminderRequest']>>,
  // Body weight
  Matches<Mismatches<T.BodyWeightEntry, S['BodyWeightResponse']>>,
  Matches<Mismatches<T.BodyWeightRequest, S['BodyWeightRequest']>>,
];
