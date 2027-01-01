# Gateway preview

- Only `approve` in `workspace.mjs` may write to a user's repository, and only to a new branch. Keep approval tied to the reviewed content hash and base commit.
- When adding MCP, expose reading and proposing. Approval stays with a person in the CLI or dashboard.
- `trustedSample` in `runner.mjs` skips isolation, so pass it only when every file matches bundled sample content.
- Report `compare` results as measured. Keep the sample tasks fixed when tuning retrieval, and add new tasks separately.
- Escape all repository text in HTML. The dashboard has no scripts and its CSP forbids them.
- Keep this folder free of runtime dependencies and compatible with Node 18.
