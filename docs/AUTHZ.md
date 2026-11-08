# Authorization matrix

The route policy is defined once in `apps/api-nestjs/src/common/authorization.ts` as `ROLE_ROUTE_POLICY`. The API roles guard and the web session guard consume that table. Role access follows `pre-dev/09-canonical-spec.md` §10. An unlisted route is denied to authenticated roles; login, health and public routes remain governed by their own public-route handling.

| Route | Action | NURSE | NEPHROLOGIST | INTERN | ADMIN |
|---|---|---:|---:|---:|---:|
| `/capture` | Capture patient measurement | Allow | Deny | Deny | Deny |
| `/dashboard` | View queue and clinical summary | Allow | Allow | Deny | Deny |
| `/patients` and `/patients/:idPseudo` | Read patient and session data | Allow | Allow | Deny | Deny |
| `/notes` | Read and manage notes, follow-up intents, and re-baselines | Deny | Allow | Deny | Deny |
| `/baseline-history` | Read and manage baseline history | Deny | Allow | Deny | Deny |
| `/training-bench` | Train on the phantom bench | Deny | Deny | Allow | Deny |
| `/bench-history` | Read bench results | Deny | Allow | Allow | Deny |
| `/devices` | View devices; only admin calibrates | Allow | Allow | Deny | Allow |
| `/settings/clinical` | Publish config; admin may save drafts only | Deny | Allow | Deny | Allow |
| `/admin/audit` | Read audit events | Deny | Allow | Deny | Allow |
| `/admin/users` | Read role and account status | Deny | Deny | Deny | Allow |

API route action metadata is still declared on controllers with `@Roles(...)`; its role values are checked against the same policy before access. Action-level differences such as device viewing versus calibration and config publishing versus drafts remain enforced by API route permissions. Role scope is enforced by the server for every data request. The web policy only controls page navigation and is not an authorization boundary.

| Role | Home |
|---|---|
| NURSE | `/capture` |
| NEPHROLOGIST | `/dashboard` |
| INTERN | `/training-bench` |
| ADMIN | `/devices` |
