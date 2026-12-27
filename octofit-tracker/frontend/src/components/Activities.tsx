import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { _id?: string; type: string; minutes: number; points: number };

const loadActivities = (path: string) => getJson<{ activities: Activity[] }>(path);

export default function Activities() {
  return (
    <CapabilityCard<Activity>
      title="Activities"
      description="Track student activity minutes and points."
      endpoint="/api/activities"
      dataKey="activities"
      load={loadActivities}
      emptyMessage="No activities yet."
      renderItem={(activity) => <>{activity.type}: {activity.minutes} minutes, {activity.points} points</>}
    />
  );
}
