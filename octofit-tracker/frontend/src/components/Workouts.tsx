import { CapabilityCard } from './CapabilityCard.js';

type Workout = {
  _id?: string;
  title: string;
  reason: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
};

export default function Workouts() {
  const email = 'mona@example.com';
  return (
    <CapabilityCard<Workout>
      title="Workout suggestions"
      description={`Recommendations for ${email} based on activity patterns.`}
      endpoint={`/api/workouts/suggestions/${encodeURIComponent(email)}`}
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
