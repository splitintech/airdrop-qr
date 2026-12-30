# @splitin/airdrop-qr

**Hand someone a scannable link even when the phone displaying it is offline.**

![An Acme Hosts card with a QR code and a readable destination](docs/screenshots/overview.png)

*Generated from the included sample catalogue. The code points to example.com.*

[Build from source](#build-your-first-kit) · [Command line](#cli) · [JavaScript API](#library) · [Card fields](#catalog-schema)

## Build your first kit

A host at a busy reception desk can keep directions, registration and feedback links in one folder. An event organizer can send a single card to a volunteer without giving them access to the rest of the catalogue.

1. Clone and build using the commands below. Run `node dist/cli.js --out ./cards --catalog ./examples/sample-catalog.json`.
2. Open `cards/index.html`, then open `hosts.html` on its own. The QR image travels inside the HTML file. Check the printed destination before sharing it.
3. Scan with another phone. The displaying device can stay offline. The scanning device needs access to the destination.
4. Copy the [example catalogue](examples/sample-catalog.json), give each destination its own slug and rebuild. Send a replacement card when an encoded URL changes.

Anyone with the file can read the URL. Use ordinary public links and leave invitation tokens and private credentials out of the catalogue.

### Source checkout

Turn any URL catalog into **offline self-contained HTML cards** with embedded SVG QR codes. Open a file on a phone, AirDrop it, and someone else scans into the live URL.

No CDN. No network needed to *display* the card — only the scanned destination hits the internet.

```sh
# Requires Node.js 20 or newer
git clone https://github.com/splitintech/airdrop-qr.git
cd airdrop-qr
npm ci
npm test
npm run build
```

## Install the CLI in another project

Build from the source checkout above. Pack the built files and install that tarball in your consumer project. This is the tested distribution for version 0.2.0. Its public npm version URL returned 404 on 30 December 2026.

```bash
# In the built airdrop-qr checkout
npm pack
# In the consumer project, replace the path with the tarball just created
npm install /path/to/splitin-airdrop-qr-0.2.0.tgz
npm exec --offline -- airdrop-qr --out ./cards --catalog ./node_modules/@splitin/airdrop-qr/examples/sample-catalog.json
```

## CLI

After installing the tarball in your project, generate from a JSON catalog:

```bash
npm exec --offline -- airdrop-qr --out ./cards --catalog ./node_modules/@splitin/airdrop-qr/examples/sample-catalog.json
```

Or flags:

```bash
npm exec --offline -- airdrop-qr --out ./cards --brand "Acme" \
  --url https://example.com/hosts --label "Hosts" --slug hosts \
  --url https://example.com/renters --label "Renters" --slug renters \
  --utm-source airdrop --utm-medium qr
```

## Library

```ts
import { generateKit } from "@splitin/airdrop-qr";

await generateKit({
  brand: "Acme",
  outDir: "./cards",
  utm: { source: "airdrop", medium: "qr" },
  entries: [
    {
      slug: "hosts",
      label: "Hosts",
      url: "https://example.com/hosts",
      blurb: "Scan to join",
    },
  ],
});
```

## Catalog schema

See [`examples/sample-catalog.json`](examples/sample-catalog.json).

| Field | Required | Notes |
| --- | --- | --- |
| `brand` | yes | Wordmark on every card |
| `entries[]` | yes | Non-empty |
| `entries[].slug` | yes | Unique kebab-case filename. `index` is reserved for the kit index. |
| `entries[].label` | yes | Card title |
| `entries[].url` | yes | Absolute `https://` URL |
| `entries[].blurb` | no | Defaults to “Scan to open the link” |
| `utm.source` / `utm.medium` | no | When set, QR encodes UTM; visible link stays clean |
| `accent` / `background` / `ink` | no | Theme colors |

Each QR destination is the entry URL plus optional UTM (`utm_campaign` defaults to the slug). CLI-generated cards keep the tappable link under the QR at the clean URL. The browser API displays the encoded destination by default; pass `{ displayEncodedDestination: false }` as the second argument to `generateAssets` to use the clean URL there too.

## AirDrop

1. Generate the kit. For a single card, send its named HTML file, such as `hosts.html`. For a whole kit, send the folder together with its index.
2. On the receiving device, open the saved file while offline. If the file preview only shows source text or omits the code, use a browser or file viewer that can render standalone HTML with inline SVG.
3. Scan the displayed card with a second camera and inspect the URL before opening it. The printed link on CLI-generated cards is the clean catalogue URL. A configured UTM suffix appears in the scanned URL. Reconnect the scanning device to visit the destination.

`index.html` lists every card when you share the folder.

To reproduce the software checks, run `npm run check:packed` after building. For a rendered scan, install the test browsers with `npx playwright install chromium firefox webkit` and run `npm run check:viewers`. The latter moves two cards out of their kit, blocks network requests and decodes the on-screen pixels at desktop and mobile sizes. For physical acceptance, record the sending and receiving device/OS, file viewer and camera, the filenames, the two scanned destinations and the result after reconnecting.

On 30 December 2026, detached cards passed these software checks in Chromium 147.0.7727.15, Firefox 148.0.2 and WebKit 26.4 on Ubuntu 24.04, including Pixel 7 and iPhone 13 layout profiles. Those profiles exercise rendering at mobile sizes; physical iOS/Android file viewers, AirDrop and camera scanning still need the device procedure above.

## License

MIT — see [LICENSE](LICENSE).


## SplitIn Dev tools integration

Hosted route: `https://www.splitin.net/dev-tools/qr-generator` (deployment qualification tracked by the host application). Build with Node 24, `npm ci`, `npm run build`, then `npm test`. Consumers install reviewed versioned tarballs; no sibling-source imports are required.

The hosted playground is isolated from customer verification, onboarding and payment eligibility. Public demonstrations keep state in memory and suppress recording. Provider credentials and launch secrets must never be persisted by a browser client. Test keyboard controls, 320/390/768px layouts and reduced motion as well as physical iOS Safari and Android Chrome.

### Browser exports (0.2)

Import `parseCatalogText`, `catalogErrors`, `generateAssets` and `svgToPng` from `@splitin/airdrop-qr/browser`. JSON uses the existing catalog format. CSV requires `slug,label,url` and optional `blurb`, with UTF-8, quoted commas and quoted newlines supported. Limits: 5 MB input, 250 entries, HTTPS destinations without credentials. Theme values accept only #RGB/#RRGGBB. QR pixels stay dark on white; PNG is 1024px. Pass `signal` and `onProgress(completed,total)` to generation. All assets remain in memory; the CLI retains its filesystem output and 320px SVG markup. HTML works offline and contains no scripts or remote fonts.


## Standalone repository

This product is maintained at [airdrop-qr](https://github.com/splitintech/airdrop-qr). Clone this repository and run the documented setup from its root. The npm/package and API identities are preserved. See [migration provenance](docs/migration.md) and [contributing](CONTRIBUTING.md). See [release setup](docs/repository-release.md); publishing starts disabled pending external configuration.
