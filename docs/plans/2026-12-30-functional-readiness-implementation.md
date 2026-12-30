# airdrop-qr implementation and acceptance plan

30 December 2026 · Proposed work · [Functional readiness audit](https://github.com/splitintech/airdrop-qr/blob/8c68a5eae07267da671b09c5c0f93abcf96deccc/docs/audits/2026-12-30-functional-readiness.md) · [Planning baseline](https://github.com/splitintech/airdrop-qr/commit/8c68a5eae07267da671b09c5c0f93abcf96deccc).

**Starting point.** Offline card generation and package build verified locally.

**Accountable roles.** Package maintainer for generation. A device tester owns transfer and camera acceptance.

**Prepare before starting.** Use the included sample catalog and two consenting test devices, with AirDrop enabled for the transfer and a known, benign destination for the scan.

## Remaining audit items

| Audited workflow | Open work recorded in the audit | Steps |
| --- | --- | --- |
| Generate a kit | Open one generated card separately on each supported browser and scan the displayed code on the recipient device. | 1, 3, 4 |
| Share a card | Actual device-to-device transfer, scan and destination behavior were outside this run. | 2, 3, 4 |

The public version queries returned [@splitin/airdrop-qr@0.2.0](https://registry.npmjs.org/@splitin%2Fairdrop-qr/0.2.0) (HTTP 404). The release steps below use those results as the starting point.

## Implementation sequence

### 1. Build and inspect a clean kit

Build the package, generate an index and individual cards into an empty directory, and record the catalog entries and destination for each. Open an individual HTML file after moving it away from the index and disabling the network.

**Acceptance.** The file still contains a scannable QR image and the shown destination matches the catalog. Opening it does not require an adjacent asset.

### 2. Verify real transfer

Send one generated HTML card by AirDrop between the supported device types. Open it from the receiving device’s file viewer while offline, then scan from a second camera or swap devices. Repeat for a long URL and a visibly distinct second card.

**Acceptance.** The received file is self-contained, scan results match the source URLs exactly, and reconnecting reaches the intended destination.

### 3. Handle viewer differences

If a supported preview strips the image or changes the link, capture the viewer/version and fix the template or document the supported open-in-browser route. Add a regression in the generator or browser suite for any HTML change.

**Acceptance.** The updated fixture reproduces the original issue and the supported path passes on the devices that exposed it.

### 4. Qualify the distribution path

Build and install the packed artifact outside the repository and generate the same kit. Decide whether source installation or the declared npm version is offered. Verify the registry record and perform a new empty-directory install if publishing.

**Acceptance.** The README names a tested install command and supported viewers. The release evidence includes artifact identity and the transfer/scan results.

## Verification

- Run card and browser fixtures. `npm test`.
- Compile CLI and library. `npm run build`.
- Generate the documented sample using an unused output directory. `node dist/cli.js --out ./cards --catalog ./examples/sample-catalog.json`.

## Recovery and handoff

Keep the prior standalone files usable. If a release fails on a device, point installation to the last verified source or package revision and keep the failing viewer in the support table.

## Source and test references

- [src/cli.ts](https://github.com/splitintech/airdrop-qr/blob/8c68a5eae07267da671b09c5c0f93abcf96deccc/src/cli.ts)
- [src/generate.ts](https://github.com/splitintech/airdrop-qr/blob/8c68a5eae07267da671b09c5c0f93abcf96deccc/src/generate.ts)
- [src/browser.ts](https://github.com/splitintech/airdrop-qr/blob/8c68a5eae07267da671b09c5c0f93abcf96deccc/src/browser.ts)
- [tests/generate.test.ts](https://github.com/splitintech/airdrop-qr/blob/8c68a5eae07267da671b09c5c0f93abcf96deccc/tests/generate.test.ts)
- [tests/browser.test.ts](https://github.com/splitintech/airdrop-qr/blob/8c68a5eae07267da671b09c5c0f93abcf96deccc/tests/browser.test.ts)

## Implementation results, 30 December 2026

| Plan step | Result |
| --- | --- |
| 1. Build and inspect a clean kit | The installed `airdrop-qr` command previously exited 0 without generating any files. The executable now invokes the CLI after npm links it into a consumer. The sample produces two standalone card files and the kit index. Catalogue validation also rejects the reserved slug `index` before writing any output. |
| 2. Verify real transfer | Physical AirDrop and a recipient-camera scan require an operator with two consenting devices. The README includes the two-card procedure and what to record. |
| 3. Handle viewer differences | The viewer check moves a short and a long URL card to separate directories, blocks external traffic, checks the visible link and independently decodes the rendered QR pixels including the UTM query and fragment. The check runs on desktop browsers and mobile viewport profiles. |
| 4. Qualify distribution | The packed package installs in a clean external project. ESM and CommonJS import both entry points, and invoking its installed CLI generates the sample kit. The public npm version URL returned 404. The README documents the source-built tarball route. |

Run `npm ci`, `npm test`, `npm run build` and `npm run check:packed` from the repository. The [browser workflow](../../.github/workflows/ci.yml) runs `npm run check:viewers` on Linux with Chromium, Firefox and WebKit. Physical transfer evidence belongs to the tested device pair.
