
- ChatGPT integration lives under `/api/gpt/*` (token in server `.env` `CHATGPT_API_TOKENS`, read-only, whitelist in `ResourceRegistry`) — kept separate from `/api/ai` which is the session-based internal assistant.
- The MCP server is a separate Node service in `mcp-logistiga/` that only calls Laravel `/api/gpt/*` through one whitelisted client — keeps MySQL and the Laravel token off the MCP surface; deployed on the prod host via cloudlinux-selector/Passenger.
- Invoice statuses and paid/locked rules go through `App\Support\FactureStatut` — avoids string variants like 'Annulée' vs 'annulee'.
- GET/consultation endpoints never write (no recalculation, sync or repair on read) — historical documents must not change silently.
- Money operations (payments, credit notes, cancellations, invoicing an OT) lock rows with `lockForUpdate` inside `DB::transaction` and re-check balances under lock — prevents concurrent duplicates and overpayment.
- `PreventDuplicateSubmission` middleware rejects identical write requests within a few seconds server-side — complements the frontend dedupe.
- DB-touching tests run only on a dedicated test database (`TestCase::exigerBaseDeTest`) — never against production.
- n8n/Mora automation lives under `/api/automation/*` (keys in server `.env` `AUTOMATION_API_KEYS`, per-route permissions via `AutomationAuth`) — its only write is a draft quote with mandatory `X-Idempotency-Key`; never send, convert, invoice, pay or delete, so a human always validates.
- OPS container sync runs only through `App\Services\Ops\ConteneursSyncService` under the global `SyncConteneursLock` (MySQL GET_LOCK), incremental and write-on-change, with sync routes throttled (`ops-sync`) — protects the shared production database from overload.
- Expense disbursement forms share `ExpenseBankField` and the API expense-payment helpers to send a bank only for bank-funded modes, matching the existing Laravel guard.
- Debit-note details load lines explicitly and display saved designations and receipt references through dedicated screen and PDF partials, keeping rendering read-only and files bounded.
- Debit-note PDFs show saved line designations in an explicit column for every note type, with wrapped text and a separate receipt-reference column for Divers, so descriptions remain legible without changing historical data.
- Divers debit notes are edited through their own designation/reference/amount form, and line updates keep text fields the request omits, so an edit screen never erases saved designations.
- OT and invoice category filters use DocumentCategory aliases on the server and reset pagination on selection, so historical categories remain searchable without rewriting documents.
- Successful treasury writes refresh all cash/bank query aliases through the shared API response observer, and cash monthly totals read every API page; this prevents stale balances and pagination undercounts without rewriting history.
- MCP access keys created in the app (`mcp_access_keys`, SHA-256 hash only, `lgmcp_` prefix) are verified by the MCP server through `POST /api/gpt/mcp-keys/verify` with a 60 s cache, alongside `.env` keys — admins can issue/revoke keys without touching the server.
- International currency (USD/EUR) is an equivalent only: `devise_conversion` + `taux_conversion` frozen per devis/OT/facture, copied on conversion, shown via `src/lib/devise-conversion.ts` and the `pdf.partials.devise-conversion` Blade partial — official amounts and taxes stay in FCFA.
- Self-hosted releases must strip hosting-injected promotional markup, preserve production Apache rules, include service-worker dependencies and refresh the index precache revision after HTML changes — prevents copied badges and stale offline pages.
- Document detail reads use a fresh cache key through `src/services/api/document-read.ts`, and currency totals share `DeviseConversionSummary` — avoids stale PDF inputs and inconsistent form/detail equivalents.

- Client statement exports and printable views share one escaped HTML renderer and typed row preparation under the client module; invoice and payment totals stay separate to prevent double counting.
- Payment modal logic and fields live in the bounded `paiement` module; payment exemption calculations only subtract newly exempt taxes and never resend unchanged exemptions, preserving the saved TTC and tax history.

- Cancellation credit logic is centralized in AnnulationCredit, using a nullable receipt snapshot on new cancellations; all cancellation routes share AnnulationService and refunds consume remaining credit, preventing duplicate payouts without reconstructing history.

- User logins and bearer refreshes serialize on a locked User row; browser cookie sessions carry their personal-token ID and protected routes verify it after Sanctum authentication, so replacing a login also invalidates old cookie sessions without affecting MCP keys.
- Auth session timers, permission checks and forced-session notifications live in separate bounded hooks; the provider composes them so security changes stay reviewable.

- Refused pending-cash items are recovered through one permission-protected local endpoint, under a refusal-row transaction; recovery audits the removal and never writes source data or treasury movements.
- Pending garage purchase and mechanic-prime tables live in separate modules to keep recovery actions and screens bounded.
