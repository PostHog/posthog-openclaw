# Releasing

This repository uses [Changesets](https://github.com/changesets/changesets) for version management and an automated GitHub Actions workflow for releases.

## How to Release

### 1. Add a Changeset

When making a change that should be released, add a changeset:

```bash
pnpm changeset
```

This prompts you to select the version bump (`patch`, `minor`, or `major`) and write a short release summary. Commit the generated file in `.changeset/` with your pull request.

### 2. Merge the Pull Request

After review, merge the PR to `main`. No GitHub release label is required.

A push to `main` that includes `.changeset/*.md` changes automatically starts the release workflow. The workflow then:

1. Checks for pending changesets
2. Without any release credentials, applies Changesets and runs the checks, then uploads the result as a `release-patch-<attempt>` artifact, and shows the version and changelog changes in the `Prepare release` job summary
3. Notifies the client libraries team in Slack for approval
4. Waits for approval of the `Publish to NPM` job via the GitHub `Release` environment
5. Applies the approved patch, commits the version bump to `main`, publishes the npm package, tags the release, and creates a GitHub Release, all in that one approved job
6. Notifies Slack when the release completes or fails

Review the `Prepare release` job summary before approving. Each release needs one approval.

If the release fails after approval, re-run the failed jobs. If `main` already contains the version bump, the rerun skips the commit and publishes from that commit. If the patch no longer applies to `main`, the rerun fails; use the latest release run for `main` instead.

npm trusted publishing for this package should require the `Release` environment, so only the approved job can publish.

### Manual Trigger

You can also manually trigger the release workflow from the Actions tab with `workflow_dispatch`. Manual runs still require pending changesets.

## Version Bumping

Changesets determines the next version from the committed changeset files:

- **patch**: bug fixes, documentation updates, and internal changes
- **minor**: backwards-compatible features
- **major**: breaking changes

## Troubleshooting

### No changesets found

If the release workflow reports that no changesets were found, make sure your PR includes at least one releasable `.changeset/*.md` file.

### Unfinished releases

The version bump is committed to `main` before the package is published. If a later step fails, `main` holds a version that never fully shipped. Until that version has a tag, every new `Release` run fails at `Check for an unfinished release`, even with no pending changesets, so the next release can't bump past it.

1. Open the `Release` run that failed and use **Re-run failed jobs**, not **Re-run all jobs**. After approval, it publishes from the version bump commit that is already on `main`, and skips whatever is already done.
2. Re-run the blocked `Release` run, if there is one.

If the run can't be re-run, for example because it is more than 30 days old, check npm. If the version is there, create the missing `X.Y.Z` tag on the version bump commit by hand, then its GitHub Release. `node scripts/release-state.cjs notes --package <name> --version <version>` prints the notes.

As a last resort, abandon a version that was never published. Merge a changeset for each package named in the error, then run `Release` from the Actions tab with `allow_untagged` selected. The run fails before approval if an abandoned version would stay on `main`. The next GitHub Release includes the abandoned version's changelog entry.

### Failed or cancelled release

The independent [release failure notification workflow](.github/workflows/release-failure-notification.yml) checks every completed `main` release attempt and alerts if a job failed, timed out, or was cancelled. This includes runner startup failures and cancellations with job records. It also alerts when the run did not succeed, no job failed, and the `Publish to NPM` job was never created, for example when GitHub Actions stops a run before the publish job starts. Once the publish job succeeds, alerts describe follow-up problems rather than claiming the release failed, and the workflow alerts if the released Slack notification was skipped. It only acts on runs that a push or a manual dispatch started in this repository.

Cancelled runs with no jobs are ignored, including superseded queued runs and manual cancellations before any job is created. A `Publish to NPM` failure before any steps ran is also ignored when the rejection-reply step confirms an explicit rejection in the same attempt and no other job failed.

Job inspection retries transient GitHub API failures up to three times. If inspection still fails, it logs the HTTP status or error type and message, then posts a fallback alert with the overall run status and logs link so the release can be checked manually. Error diagnostics stay in the run log, not in the Slack message.

Alerts reply to the approval thread in the release approvals Slack channel. The release workflow preserves the thread timestamp in a run artifact for 30 days, independently of release approval. Failed-job reruns reuse the latest available thread from the same or an earlier attempt. If the timestamp is missing, invalid, or unavailable, the alert falls back to a new channel message, so it does not depend on the approval notification succeeding. The failure message surfaces Slack API errors rather than silently ignoring them. The notification workflow must be present on the default branch to run.
