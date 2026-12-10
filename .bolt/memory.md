# Project memory

## Product intent & audience

- Project includes a weekly email feature tied to a recurring published "message" (Sunday publication cycle).
- Emails are scheduled for Wednesdays and depend on the latest Sunday message being available.
- Has an admin/staff capability to manually send ("Send to everyone now").
- Has a sign-up flow with confirmation messaging about email timing.

## Brand personality & voice

- Confirmation copy is plain and accurate; avoids over-promising specifics (e.g., dropped "Wednesday mornings" in favor of just "Wednesdays").

## Visual design & UX direction

- No distinct visual/UX context inferred yet.

## Decisions, constraints & rationale

- Weekly email must wait for Sunday's message to be published before sending on Wednesday; checks hourly and sends as soon as the message is up.
- Fallback: if the message isn't published by 5pm Eastern on Wednesday, the email sends anyway with the newest available message — a week is never skipped.
- Manual "Send to everyone now" for staff remains unchanged.
- Schema changes are managed via SQL migrations (e.g., `20261217120000_weekly_email_waits_for_the_message.sql`), applied explicitly on request.

## Open questions & assumptions

- Assumes message publication is expected on Sundays; exact publish workflow is not yet documented in memory.
- Timezone handling assumed to be Eastern for the 5pm fallback deadline.