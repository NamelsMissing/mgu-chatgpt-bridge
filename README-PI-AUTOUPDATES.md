# Signed BMW AI Raspberry Pi updates

The [BMW AI Pi server](docs/PI-SERVER.md) receives updates through the [stable channel](pi-updates/stable.json) in this repository. [Pi source](pi-source/) is published separately from the MGU Store app packages.

## For Pi owners

Install the Pi server and initialise its signed updater before enabling automatic updates in the BMW AI dashboard. Existing installations with the updater configured can use **System → Updates** to check manually or enable periodic checks. The Pi checks shortly after startup and then about every 30 minutes while automatic updates are enabled. The root updater verifies the signature and checksums, backs up the current installation, checks that the new server starts and rolls back if that check fails.

The Pi reaches GitHub over an outbound HTTPS connection. Tailscale Serve provides the private dashboard separately.

## For maintainers

Update `pi-source/VERSION` and the server and UI files for the intended version. The [release workflow](.github/workflows/bmw-ai-pi-release.yml) runs syntax checks and tests, builds the update ZIP, signs it and writes `pi-updates/stable.json`. Its packaging uses the retained 0.8.0 baseline archive. The installed root updater rejects any package file above 2 MiB, more than 3 MiB unpacked and ZIPs above 3 MiB; the workflow checks these limits before signing. The DTC catalog (`pi-source/dtc.json.xz`) is therefore not packaged: the workflow publishes it as `pi-updates/BMW_AI_DTC_Catalog_<hash>.json.xz` and pins its SHA-256 in the signed `server.js`, and the Pi downloads and verifies it after start. The private Ed25519 key belongs in the GitHub Actions secret `BMW_AI_UPDATE_SIGNING_KEY_B64`. The workflow checks that it matches [the tracked public key](pi-source/release-public.pem).

New Pi installations need a trusted updater and its verification key. The [historical bootstrap notes](https://github.com/NamelsMissing/mgu-chatgpt-bridge/blob/f2caaf0121352397b4a078b8936ad02f4ffce5c2/README-PI-AUTOUPDATES.md) describe the original 0.4.0 setup. Local credentials and update signing material belong outside the source tree.
