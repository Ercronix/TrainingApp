import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { exercisesApi } from '@/services/api';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { alert } from '@/utils/confirm';
import { getErrorMessage } from '@/utils/errorHandler';
import { repRangeError, repsMaxOf } from '@/utils/plan';
import type { RepUnit } from '@/types';

export interface EditExerciseForm {
  name: string;
  sets: string;
  reps: string;
  // The top of a rep range; empty for a fixed rep count
  repsMax: string;
  plannedWeight: string;
}

export function useEditExercise(workoutId: string, exerciseId: string) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: ({ form, repUnit }: { form: EditExerciseForm; repUnit?: RepUnit }) =>
      exercisesApi.update(Number(workoutId), Number(exerciseId), {
        name: form.name.trim(),
        sets: form.sets ? parseInt(form.sets) : null,
        reps: form.reps ? parseInt(form.reps) : null,
        // 0 clears a range that was emptied
        repsMax: repsMaxOf(form.repsMax, 0),
        repUnit,
        plannedWeight: form.plannedWeight ? parseFloat(form.plannedWeight) : null,
      }),
    onSuccess: () => {
      // Renaming can relink the exercise, and the rep unit is shared with other workouts
      void queryClient.invalidateQueries({ queryKey: ['exercises'] });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.library });
      router.back();
    },
    onError: (error: unknown) => {
      alert('Error', getErrorMessage(error));
    },
  });

  const save = (form: EditExerciseForm, repUnit?: RepUnit) => {
    if (!form.name.trim()) {
      alert('Error', 'Please enter an exercise name');
      return;
    }
    const rangeError = repRangeError(form.reps, form.repsMax);
    if (rangeError) {
      alert('Error', rangeError);
      return;
    }
    mutation.mutate({ form, repUnit });
  };

  return { save, isPending: mutation.isPending };
}