import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Workout = {
  _id?: string;
  title: string;
  reason: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
};

const email = 'mona@example.com';
const loadWorkouts = () => getJson<{ suggestions: Workout[] }>(`/api/workouts/suggestions/${encodeURIComponent(email)}`);

export default function Workouts() {
  return (
    <CapabilityCard<Workout>
      title="Workout suggestions"
      description={`Recommendations for ${email} based on activity patterns.`}
      load={loadWorkouts}
      dataKey="suggestions"
      emptyMessage="No workout suggestions yet."
      renderItem={(workout) => (
        <>
          <strong>{workout.title}</strong>
          {workout.focus && <> - {workout.focus}</>}
          {workout.minutes !== undefined && <> - {workout.minutes} minutes</>}
          {workout.difficulty && <> - {workout.difficulty}</>}
          <div>{workout.reason}</div>
        </>
      )}
    />
  );
}
