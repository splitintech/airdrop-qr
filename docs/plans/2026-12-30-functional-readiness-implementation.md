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
| 1. Build and inspect a clean kit | **Software acceptance passed.** The installed `airdrop-qr` command previously exited 0 without generating files; the executable now invokes the CLI through npm's installed link. The packed sample generates `hosts.html`, `renters.html` and `index.html`. Catalogue validation rejects the reserved slug `index` before writing output. The hosted viewer job independently decoded both detached cards in all five browser profiles: **10/10 readbacks**. Each card was moved into its own directory without the index or sibling assets; the request assertion permitted only the opened `file:` URL and HTTP(S) traffic was blocked. |
| 2. Verify real transfer | **Operator acceptance pending.** No physical AirDrop, iOS/Android file-preview or camera receipt is claimed. The user selected local/hosted software checks and reserved real AirDrop for the operator. Follow the README's two-card procedure and record the device/OS pair, file viewer, camera, filenames, exact scanned destinations and destination behavior after reconnecting. |
| 3. Handle viewer differences | **Software acceptance passed; physical viewer acceptance pending.** [Hosted job 163534380011](https://github.com/splitintech/airdrop-qr/actions/runs/52829235873/job/163534380011), against [`b746aa18511abd5d84980bab45edf49eb9e7093b`](https://github.com/splitintech/airdrop-qr/commit/b746aa18511abd5d84980bab45edf49eb9e7093b), passed at 20:03 UTC on Ubuntu 24.04: Chromium **147.0.7727.15**, Firefox **148.0.2**, WebKit **26.4**, Chromium Pixel 7 layout and WebKit iPhone 13 layout. `jsQR` decoded rendered screenshots independently of the encoder. Each printed link and its `href` equaled the original catalogue URL; each scan equaled the URL with configured UTM fields, with the long URL's original query and fragment preserved. Mobile layout emulation is distinct from physical device qualification. |
| 4. Qualify distribution | **Source-tarball acceptance passed.** [Node 22 job](https://github.com/splitintech/airdrop-qr/actions/runs/52829235873/job/163534388689) and [Node 24 job](https://github.com/splitintech/airdrop-qr/actions/runs/52829235873/job/163534380456) passed 13 tests, build, clean packed installation and the 23-file migration inventory. After the final README changes, a fresh local consumer check under Node **24.13.1** passed both ESM and CommonJS imports of the root and browser entry points, and the installed `npm exec --offline -- airdrop-qr` generated the sample kit. The public [0.2.0 registry URL](https://registry.npmjs.org/@splitin%2Fairdrop-qr/0.2.0) again returned **HTTP 404** on 30 December; the README documents the tested tarball route and installed CLI commands. No package publication was performed. |

Run `npm ci`, `npm test`, `npm run build` and `npm run check:packed` from the repository. The [browser workflow](../../.github/workflows/ci.yml) runs `npm run check:viewers` on Linux with Chromium, Firefox and WebKit. Physical transfer evidence belongs to the tested device pair.

### Printed and scanned URL receipts

The hosted matrix used `utm_source=share`, `utm_medium=qr` and the card slug as `utm_campaign`. The short card printed `https://example.com/` and decoded to `https://example.com/?utm_source=share&utm_medium=qr&utm_campaign=welcome` (**72 UTF-8 bytes**). The long card printed the original `event` query (eight repetitions of `reception-directions-`), `room=12` and `#entrance`; its **267-byte** decoded destination preserved those fields and inserted `utm_source=share&utm_medium=qr&utm_campaign=directions` before `#entrance`. The assertions compare full strings, including parameter order and fragment. The CLI intentionally prints a clean link while encoding the configured UTM destination; the browser API's encoded-link default and clean-link option are now explained separately in the README.

### Final artifact receipt

After the final README edits, `PACK_OFFLINE=1 npm run check:packed` passed. A second `npm pack` produced the same integrity. The source-built `splitin-airdrop-qr-0.2.0.tgz` contains 22 files and is 39,856 bytes. The plan is excluded from the tarball.

- SHA-256: `611643c268b1e6a23705a156e0f801c70eaaf1bd5fad43634f734d1b8bb4fab3`
- npm integrity: `sha512-ANAM5tnRgMRtAO6ZYIuV/gv2ePDhuvgkMPT0pe9ySM9v0/dtAYsbInCSHz94XvcRKaJxXnQBzL7lNWId25/KPA==`

The [separate dependency-review run](https://github.com/splitintech/airdrop-qr/actions/runs/52829235937) failed because GitHub reports that Dependency graph is unavailable for this repository. This is a repository-setting blocker, distinct from the passing test/build/packed/browser checks. No repository security setting was changed.
