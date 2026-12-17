# BMW AI Raspberry Pi – website source

This directory contains the Node.js website, diagnostic and telemetry modules, static browser files, the bundled fault-code catalog, tests and a **public** update-verification key. It is not an MGU Store app.

## Install or use the website

- [Fresh Pi installation, private browser access and automatic startup](../docs/PI-SERVER.md).
- [Install the MGU components and pair the car](../README-INTEGRATED-TAILSCALE.md).
- [Dashboard pages and troubleshooting](../docs/PI-SERVER.md#5-use-the-dashboard).
- [Optional Claude connection](../README-CLAUDE-MCP.md).
- [Signed updates and the distinction from a source install](../README-PI-AUTOUPDATES.md).

From the repository root, `node pi-source/server.js` starts the server after you have created its private `pi-source/.env` (see the installation guide). Node.js 20+ and Python 3 are required; there are no npm dependencies for the Pi server. The default listener is `127.0.0.1:8790`. Use Tailscale Serve to open the website from another device.

## What is stored where?

| Path | Contents |
| --- | --- |
| `server.js` and the other JS/JSON modules | Server logic, vehicle telemetry, service references, fault resolution and diagnostic connections. |
| `public/` | Browser interface, with automatic German/English language selection. |
| `dtc.json.xz` | Bundled fault-text catalog; no manual DTC import needed for normal lookup. |
| `VERSION` | Pi server version, not an MGU app version. |
| `release-public.pem` | Public key used for signed updates. |
| `.env`, `.private/` (local only) | Credentials, sessions, vehicle data, databases, files and chats. Never commit or share these. |

The default data directory is `.private/` relative to the server, or the path configured in `DATA_DIR`. Back it up privately before updating.

## Develop and publish

Run `npm run test:pi` from the repository root. The [release workflow](../.github/workflows/bmw-ai-pi-release.yml) performs additional checks, packages the necessary modules and data, signs the update archive and publishes the stable channel. Only maintainers need the private signing secret; end users do not. Do not change VERSION for documentation-only edits. See the [release guide](../README-PI-AUTOUPDATES.md).
