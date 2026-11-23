# Panel development

Use Node.js 24 and the pinned pnpm version from `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev:preview
pnpm build
```

Open `/preview.html#/overview` for the overview or `/preview.html#/core/operators`
for the operator workflow. The sidebar opens Core, Shop, VPN, Network, Dealers
and Telegram. The preview uses an in-memory operator API and simulated network
observations. The production entrypoint is `index.html`. Live operator sign-in
depends on the Core API browser-session contract.

## Add a capability

1. Find the owning app under `src/features`. Its `section.ts` declares the pages,
   their stable slugs and both language versions of the directory copy.
2. Keep the existing slug and add a capability-owned Vue route component and
   translations. Pass the route component to `sectionRoutes` from
   `src/app/mount.ts`, keyed by the generated route name. Core operators is
   the first example. The section shell and navigation stay shared.
3. Render page titles and actions through
   `src/shared/workspace/WorkspaceHeading.vue`. The operators capability shows
   a paginated list with filters, request states, and a record detail page.
4. Use the revision-pinned OpenAPI snapshots in `contracts/` as API inputs.
   Generate declarations with `pnpm contract:generate`. Validate HTTP
   responses in the feature adapter and keep synthetic records in
   `src/preview`.
5. Verify both directions and themes, the responsive layout, and the real
   states of the new operation through its entrypoint.

The favicon in `public/favicon.ico` is derived from the panel's PapilioVPN
mark. Both HTML entrypoints use it.
