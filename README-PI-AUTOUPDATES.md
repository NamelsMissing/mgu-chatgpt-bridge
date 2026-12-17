# Signed BMW AI Raspberry Pi updates

The [BMW AI Pi server](docs/PI-SERVER.md) receives updates through the [stable channel](pi-updates/stable.json) in this repository. [Pi source](pi-source/) is published separately from the MGU Store app packages.

## Which installation do you have?

| Situation | What to do |
| --- | --- |
| New Pi without the website | Follow the [source installation guide](docs/PI-SERVER.md#1-prepare-the-raspberry-pi). It starts the website without the privileged updater. |
| Existing Pi with a functioning signed updater | Use System → Updates in the private dashboard. |
| Source-only Pi | Back up the private data, then update the Git checkout as described in the [installation guide](docs/PI-SERVER.md#3-open-the-website-on-a-phone-or-computer). |
| New Pi that needs the signed updater | A trusted, separately provisioned root updater is required. The current public tree does not include a complete fresh-install bootstrap for it. Do not treat the signed ZIP as a full installer. |

A regular user never needs the private signing key, GitHub Actions settings or a GitHub access token to download public updates.

## For Pi owners

Install the Pi server and provision the trusted signed updater separately before enabling automatic updates in the BMW AI dashboard. A source checkout alone does not provide that updater. Existing installations with the updater configured can use **System → Updates** to check manually or enable periodic checks. The Pi checks shortly after startup and then about every 30 minutes while automatic updates are enabled. The root updater verifies the signature and checksums, backs up the current installation, checks that the new server starts and rolls back if that check fails.

The Pi reaches GitHub over an outbound HTTPS connection. Tailscale Serve provides the private dashboard separately.

### Update an existing signed installation

1. Open the private website and sign in.
2. Open **System → Updates** (System → Updates in German as well).
3. Click **Check now / Jetzt prüfen** and read the available version and result.
4. If the updater is ready, use the offered signed update or enable automatic installation. You can also use the manual ZIP option with an official signed archive from [pi-updates](pi-updates/).
5. Wait for the health check and refresh the browser. Confirm the installed version. If the update fails, read the displayed status; do not bypass signature verification.

If the updater is unavailable, installing a ZIP through the website cannot create a missing root service. Keep the existing deployment intact.

## For maintainers

Update `pi-source/VERSION` and the server and UI files for the intended version. The [release workflow](.github/workflows/bmw-ai-pi-release.yml) runs syntax checks and tests, builds the update ZIP, signs it and writes `pi-updates/stable.json`. Its packaging uses the retained 0.8.0 baseline archive. The installed root updater rejects any package file above 2 MiB, more than 3 MiB unpacked and ZIPs above 3 MiB; the workflow checks these limits before signing. The DTC catalog (`pi-source/dtc.json.xz`) is therefore not packaged: the workflow publishes it as `pi-updates/BMW_AI_DTC_Catalog_<hash>.json.xz` and pins its SHA-256 in the signed `server.js`, and the Pi downloads and verifies it after start. The private Ed25519 key belongs in the GitHub Actions secret `BMW_AI_UPDATE_SIGNING_KEY_B64`. The workflow checks that it matches [the tracked public key](pi-source/release-public.pem).

New Pi installations need a trusted updater and its verification key. The [historical maintainer bootstrap notes](https://github.com/NamelsMissing/mgu-chatgpt-bridge/blob/f2caaf0121352397b4a078b8936ad02f4ffce5c2/README-PI-AUTOUPDATES.md) describe the original 0.4.0 release setup, not a complete installation procedure for a new Pi. Local credentials and update signing material belong outside the source tree.
