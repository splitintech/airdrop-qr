# airdrop-qr functional readiness audit

30 December 2026 · Reviewed `main` at [c855b785b4](https://github.com/splitintech/airdrop-qr/commit/c855b785b4cd2aa3d87409bbe4b45025fdf6897e).

**Offline card generation and package build verified locally.**

The Node CLI and browser library generate standalone HTML cards containing the QR image. The recipient opens a file. Only the destination behind the encoded link may need a network connection.

## User workflows and backend coverage

| Workflow | Evidence at this revision | Remaining boundary |
| --- | --- | --- |
| Generate a kit | The catalogue and card-generation tests exercised the offline artifacts and the bundle built from source. | Open one generated card separately on each supported browser and scan the displayed code on the recipient device. |
| Share a card | The CLI writes an index and individual cards. AirDrop or another file transfer is supplied by the operating system. | Actual device-to-device transfer, scan and destination behavior were outside this run. |

## Verification record

| Check | Entry point | Observed result |
| --- | --- | --- |
| build | `npm run build` | Passed |
| tests | `npm test` | Passed · 12 passed (12) |

GitHub reported **success** on the reviewed commit.

- [check (22)](https://github.com/splitintech/airdrop-qr/actions/runs/51585187271/job/159436743086) — success.
- [check (24)](https://github.com/splitintech/airdrop-qr/actions/runs/51585187271/job/159436743465) — success.

## Distribution and hosted evidence

GitHub listed no published release for this repository at the time of review. The source revision is identified above.

| Exact package checked | Registry response |
| --- | --- |
| [@splitin/airdrop-qr@0.2.0](https://registry.npmjs.org/@splitin%2Fairdrop-qr/0.2.0) | HTTP 404 · version unavailable from the public registry |

The [public engineering page](https://www.splitin.net/engineering/open-internal-tools/airdrop-qr) returned HTTP 200 with Vercel’s `react-request-ssr` response header and a heading in the original HTML. This checks the product page. The workflow results above describe the executable itself.

## Acceptance still open

Use two physical devices to record a transferred standalone card opening offline and resolving the intended link after reconnecting.

## Reviewed source

- [src/cli.ts](https://github.com/splitintech/airdrop-qr/blob/c855b785b4cd2aa3d87409bbe4b45025fdf6897e/src/cli.ts)
- [src/generate.ts](https://github.com/splitintech/airdrop-qr/blob/c855b785b4cd2aa3d87409bbe4b45025fdf6897e/src/generate.ts)
- [src/browser.ts](https://github.com/splitintech/airdrop-qr/blob/c855b785b4cd2aa3d87409bbe4b45025fdf6897e/src/browser.ts)
- [tests/generate.test.ts](https://github.com/splitintech/airdrop-qr/blob/c855b785b4cd2aa3d87409bbe4b45025fdf6897e/tests/generate.test.ts)
- [tests/browser.test.ts](https://github.com/splitintech/airdrop-qr/blob/c855b785b4cd2aa3d87409bbe4b45025fdf6897e/tests/browser.test.ts)
