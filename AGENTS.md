# Instructions for coding agents

Every new feature must update its relevant API/usage documentation, examples
where helpful, and CHANGELOG.md in the same PR. Keep pending changes under
Unreleased until preparing their release.
Do not describe unpublished exports or Cloud integrations as available.

Use the existing TypeScript exports, error conventions and dependency-free
provider helpers. Preserve exact signed bytes, verify before parsing, and test
tampering, timestamps and retry/idempotency behavior for provider adapters.
Use isolated Redis/PostgreSQL fixtures only. Never publish npm versions, merge
or change production configuration without owner authorization.

## Release preparation

CI must cover Node.js 22, 24 and 26 LTS with isolated Redis and PostgreSQL
services on each version. Keep the matrix aligned with supported LTS releases;
check dependency engine requirements before adding or dropping a line.

The owner expects agents to handle release versioning rather than delegate it back.
For publishable package changes, including npm-facing README or metadata updates,
prepare an appropriate SemVer bump in package.json and both root version fields in
package-lock.json, and a matching dated CHANGELOG.md entry in the same PR. Check
master and the published npm version first; preserve dependency resolutions and
avoid bumping again when an unreleased version already covers the change. Provide
the matching release tag/title and notes, and verify package/lock/tag consistency.
Use a patch for documentation/metadata-only releases. This standing instruction
covers release preparation; merging, tagging and npm publication still require
owner authorization. Do not claim publication from a merged version bump alone.

## Documentation architecture

Maintain the complete library guides under `docs/` in the same PR as API,
provider, framework, security or behavior changes. The public website reference
is live at https://www.webhook-safe.com/docs/library; keep it synchronized from
reviewed library commits through the Cloud documentation snapshot process.
Keep the npm README concise with a working quick start, stable section links,
and prominent links to the website and independent GitHub docs. Library and
hosted Cloud support must be distinguished, and version requirements explicit.

Maintain `docs/zh-CN/` as Simplified Chinese starter guides. Preserve code and API identifiers, link to the canonical English reference for full details, and update translations when affected behavior changes. Do not treat translated files as English routes in the website snapshot.
