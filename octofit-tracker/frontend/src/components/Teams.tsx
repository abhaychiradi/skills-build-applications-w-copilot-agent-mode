import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { _id?: string; name: string; mascot?: string; members: string[] };

const loadTeams = (path: string) => getJson<{ teams: Team[] }>(path);

export default function Teams() {
  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      endpoint="/api/teams"
      dataKey="teams"
      load={loadTeams}
      emptyMessage="No teams yet."
      renderItem={(team) => (
        <>
          <strong>{team.name}</strong>
          {team.mascot && <> - Mascot: {team.mascot}</>}
          <div>Members: {team.members.length ? team.members.join(', ') : 'None yet'}</div>
        </>
      )}
    />
  );
}
