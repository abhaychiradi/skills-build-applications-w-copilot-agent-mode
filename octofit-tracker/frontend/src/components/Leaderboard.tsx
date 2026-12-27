import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { _id?: string; teamName: string; totalPoints: number; rank: number };

const loadLeaderboard = (path: string) => getJson<{ leaderboard: LeaderboardEntry[] }>(path);

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardEntry>
      title="Leaderboard"
      description="Compare team point totals."
      endpoint="/api/leaderboard"
      dataKey="leaderboard"
      load={loadLeaderboard}
      emptyMessage="No leaderboard scores yet."
      renderItem={(entry) => <>Rank {entry.rank}: {entry.teamName} - {entry.totalPoints} points</>}
    />
  );
}
