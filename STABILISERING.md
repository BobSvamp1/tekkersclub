# Tekkers Club stabilization

This branch is for testing. The production configuration is unchanged. The Git branch alone does not isolate a database.

## Run locally

Run `node --test stabilisering.test.mjs` with Node 24. Tests exercise the game script in a VM and the Worker against a disposable in-memory SQLite database. Network, login and browser UI are simulated.

For an interactive smoke test with Wrangler installed, run `npx wrangler dev --local --config wrangler.test.jsonc --persist-to .wrangler/tekkers-test` in a disposable checkout. Use synthetic accounts. The test Worker has its own name, no custom domains and no remote database binding. Keep production credentials and real player exports out of this checkout. Do not deploy the test configuration.

## Before releasing

- Verify the production Worker, deployment filters and database binding in Cloudflare. Verify a restorable backup separately. A commit only preserves code.
- Test on two real devices, including a signed-in legacy club, sign-out, account switching, lost connectivity during a result, and a double tap on a pack. Use a fresh browser profile for notification enrollment. Test changing a lineup during a slow save and handling a conflict between tabs.
- Ship the client and Worker together. Old tabs without transaction IDs cannot submit matches or open packs with this Worker. Plan a client refresh or a compatibility rollout before enabling the change in production. Check that offline queues from the previous release have been processed. Legacy operations without prior receipts cannot be deduplicated retroactively.
- The new receipt table is created on first Store initialization. Receipts stay until account deletion. Monitor database growth and define a retention policy before scaling. The weekly bonus now requires five claims recorded in the wallet. Verify the transition with existing weekly progress.
- Match outcomes and individual weekly objective completion are still simulated or tracked by clients. Server checks cover transaction identity, allowed result values, wallet rules and league fixture consistency. They do not prove that the match was played.
- The old local club remains at `primexi-v2`. When the first upgraded session is signed in, it is copied to the account-specific key. An unowned legacy club remains untouched. League match reports display the saved result instead of running a new simulation.

## Recovery rehearsal

On a disposable copy, save the previous version's browser storage and SQLite state before running the new version. Stop the local Worker before copying its persistence directory. After testing, restore the snapshot in a separate test directory and verify team, balance, packs and season against the original. Never rewind a live database just to revert the interface. An older client reads the previous local key and lacks the new transaction handling. Reconcile pending operations and newer saves before a rollback.
