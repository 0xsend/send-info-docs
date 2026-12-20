# Documentation releases

The manual **Documentation release** workflow runs on protected main. It
stages a fresh production build remotely with automatic domain assignment
skipped for that build. It checks the project, commit, target and readiness
before promoting. It never changes DNS, installs project dependencies on
the privileged runner or downloads production environment variables.

## Publishing a change

[Git deployment settings](https://vercel.com/docs/project-configuration/git-configuration)
in `vercel.json` disable automatic deployments from main. Other branches
keep their existing preview settings. After a merge, confirm the current
production deployment still owns the domain. An authorized operator can
then run **Documentation release** on main with `deploy` and the live
deployment ID in `expected_version`. Check the alias, scripts and search
index after the workflow finishes.

To restore automatic publishing, revert the main branch setting in a
reviewed change. That merge can publish immediately. Avoid a concurrent
workflow run and record the known-good deployment before merging.

## Environment setup

Require review on main and restrict the docs-production environment to
main, excluding tags. Configure the following only in that environment.

- DOCS_TEAM_ID and DOCS_PROJECT_ID identify the existing documentation project.
- DOCS_RELEASE_OPERATORS lists authorized GitHub logins, one per line.
  Both the requester and the person rerunning a job must be listed.
- DOCS_VERCEL_TOKEN must be a [project-scoped token](https://vercel.com/docs/accounts/access-tokens).
  Verify its scope before use. Do not substitute a personal team-wide token.

## Drill

1. Wait for current builds to finish. Confirm access to the recovery controls.
   Avoid concurrent merges, promotions or production builds. Check the
   production alias, record the current deployment ID, and verify its
   rollback eligibility. Record the current domain auto-assignment setting.
2. Run drill with that ID. The workflow first verifies the live page, JS
   references and search index. After staging and promotion it checks the
   alias and public responses against the candidate, then rolls back to the
   original deployment and repeats the checks.
3. Check the deployment history and domain assignment. Vercel's
   [Instant Rollback](https://vercel.com/docs/deployments/rollback-production-deployment)
   pauses automatic domain assignment. After a successful drill, run deploy
   on the same commit with the restored ID to promote a fresh verified
   production build. Confirm that the domain assignment setting matches
   the recorded setting. If a release is postponed, use the project's
   rollback controls to restore the intended publishing behavior.
4. Record the result of each promotion and the restoration. Verify both
   the workflow and the live domain before retiring any recovery access.

## Recovery

A failed check after promotion attempts rollback only if the candidate still
owns the alias. A timed-out promotion can finish after the workflow stops.
Treat failure or cancellation as unverified. Inspect pending operations and
current production first. To restore a known-good deployment without a
build, dispatch rollback with the current ID and the previous production ID
in restore_id. Verify the restored alias, site, scripts and search. If the
workflow is unavailable, use the project's production history and repeat
the same checks. Never displace a concurrent deployment.

## Local checks

Run npm ci --ignore-scripts, npm run build, node --test tests/site-release.test.mjs
and actionlint .github/workflows/site-release.yml. To review the input files
without uploading, run vercel deploy --prod --skip-domain --dry --json in a
clean checkout. The workflow verifies the native CLI against its published
package integrity digest before use.
