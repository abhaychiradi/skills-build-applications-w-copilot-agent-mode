import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { _id?: string; teamName: string; totalPoints: number; rank: number };
const loadLeaderboard = () => getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard');

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardEntry>
      title="Leaderboard"
      description="Compare team point totals."
      load={loadLeaderboard}
      dataKey="leaderboard"
      emptyMessage="No leaderboard scores yet."
      renderItem={(entry) => <>Rank {entry.rank}: {entry.teamName} - {entry.totalPoints} points</>}
    />
  );
}
