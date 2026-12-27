# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Keep route components in `octofit-tracker/frontend/src/components`, use the shared `getJson` API client for relative `/api` requests, and let `VITE_API_BASE_URL` override the API base only when configured. Each capability page will render an accessible loading status, a meaningful empty state, an accessible error alert, and the returned data.
- Logic tier decision: Keep Express route plumbing in `src/routes/api.ts` thin and implement validation and capability behavior in `src/services/octofitService.ts`. Deliberate client/not-found cases will throw errors with a `status` of `400` or `404`; the existing app error middleware will serialize them rather than returning a cast-error or other `500`.
- Data tier decision: Add required Mongoose fields and reference relationships in `src/models`. Teams will default `members` to an empty array; users, teams, activities, and workouts will expose valid ObjectId references and required scalar fields. Seeding remains additive and idempotent: preserve sentinel/application records, upsert only demo fixtures, and update existing demo team membership.
- Activity tracking approach: `POST /api/activities` will accept `userId`, `teamId`, `type`, and `minutes`; validate that both IDs are well-formed ObjectIds and refer to existing records, validate required/minimum value constraints, set `points` to the submitted minutes, and set `occurredAt` when the activity is created. `GET /api/activities` will return the stored records.
- Team management approach: `POST /api/teams` will require a non-empty `name`, preserve the submitted `mascot`, and default/normalize `members` to an array of valid user ObjectIds. Missing names and invalid references will return deliberate `4xx` responses. `GET /api/teams` will return the teams with member IDs.
- Leaderboard approach: Aggregate `Activity.points` by team, join each total to its team name, sort descending, and assign a 1-based rank in the returned order. Teams with no activities may remain absent or may appear with a zero total if the seed/test contract requires them; the current contract requires the tested scored teams.
- Workout suggestions approach: Resolve the URL-decoded user email to a seeded user and return `404` when it does not exist. Prefer the user's recent activity type or `fitnessGoal` as the focus, find workouts for that focus, and return a reason that explains the activity/goal match. Preserve a deterministic fallback only when no matching workout exists.

## Test plan

Run the smallest tier contract before implementation and after completing that tier. Do not proceed past a failing tier until its contract is green.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Initial result: 4 model/seed-contract failures and 1 passing seed test. Failures mean `User`, `Team`, `Activity`, or `Workout` fields lack required validation/default behavior.
  - Success means all Mongoose contracts and additive, idempotent seeding pass.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Initial result: 4 failures. Invalid activity/team input, leaderboard aggregation, and workout selection were incomplete; invalid activity/team requests returned `501` instead of deliberate `4xx` responses.
  - Success means activity and team validation, leaderboard ranking, and email-based workout suggestions satisfy the API contract.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Initial result: all 15 presentation contract tests failed because capability pages still render only the implementation-pending placeholder.
  - Success means the four routes load API data and render loading, empty, error, and returned-content states accessibly.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Run after the API contract passes. It should complete with no TypeScript or build errors.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Run after the presentation contract passes. It should complete with no TypeScript or Vite build errors.
