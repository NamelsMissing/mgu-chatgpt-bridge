# BMW AI Raspberry Pi server

The [Pi server source](../pi-source/) is part of the public [BMW AI Bridge repository](https://github.com/NamelsMissing/mgu-chatgpt-bridge). The server runs on your own Pi, hosts the login-protected dashboard, keeps vehicle records and files locally, and talks to the paired MGU through Tailscale. It also provides an optional [Claude MCP connector](../README-CLAUDE-MCP.md) during Diagnostic Mode.

## MGU dependencies

| Component | Role |
| --- | --- |
| [BMW AI Bridge](../apps/mgu_chatgpt_bridge/README.md) | Pairs the Pi and the MGU and displays the QR link to the mobile console. |
| [BMW AI Companion Agent](../native/mgu-ai-agent/component.json) | MGU background service used by the Pi for status, supported diagnostics, console and file access, and vehicle data transfers. |
| [Vehicle Data](../apps/vehicle_data/README.md) | Collects BMW service history, mileage, CBS, faults, tyres, DPF data and trip samples. The Companion Agent forwards them to the Pi. |
| [Tailscale background tool](https://github.com/IterioDev/car-apps) | Provides the MGU-side Tailnet connection. The Pi must also be on the Tailnet. |

The [MGU Apps catalog](https://github.com/NamelsMissing/mgu-apps#apps-moved-to-other-repositories) links to the BMW AI Store source. See [pairing and setup](../README.md#setup).

## Runtime and updates

The Pi source uses Node.js for the server and Python 3's standard-library SQLite module for persistent telemetry and reference data. The default HTTP listener is on loopback port `8790`. Use Tailscale Serve for dashboard access and a local login password. The MGU Store installs head-unit components. Pi deployments and updates use a separate path.

The [signed update workflow](../.github/workflows/bmw-ai-pi-release.yml) packages the Pi source. Existing installations read the [stable channel](../pi-updates/stable.json) in this repository. The public Ed25519 verification key can ship with the source. The private signing key lives in the GitHub Actions secret used by the workflow. See [Pi update setup](../README-PI-AUTOUPDATES.md).

## Source and deployment data

A review of the tracked Pi source, modules, web assets, tests and release configuration found no live credentials in those files. The scan identified sample credentials and network names in tests, and a VIN-shaped test value used to verify redaction. The bundled signing key is public.

| Data | Where it belongs |
| --- | --- |
| Login password, OpenAI API key, MGU pairing token and private Tailnet addresses | Local `.env` and device configuration. |
| Vehicle records, telemetry databases, uploaded files, service history, chats and exports | The configured Pi data directory, which defaults to `pi-source/.private/` when launched from the source directory. |
| Private update signing key | The GitHub Actions signing secret or the owner's private signing environment. |
| Private MGU SSH keys, support archives and server logs | The owner’s local deployment or private storage. The optional GitHub diagnostic exporter is designed for a private destination. |

The reviewed source can be separated into a fresh public repository using an explicit file list and retaining the relevant GPL license and notices. A source split would need its own packaging and tests. The bundled service reference credits BMW catalog and PRG material and external projects. Its provenance and redistribution terms would need their own review before republishing that dataset. The current workflow uses a baseline update archive and existing Pi installations poll this repository's stable channel, so a future update-channel migration would need to account for both. The source and release channel currently live together here.

The review covered tracked source files on the current branch. It did not inspect a live Pi, private credentials, old Git history or the contents of historical update archives.

## ECU function catalog

The ECU interface (read values with UDS 0x22, propose 0x2E/0x2F/0x31 commands) decodes and searches values with a
function list per control unit. A built-in list (`pi-source/ecu-functions.json.xz`, SG_FUNKTIONEN of 462 identifiable
SGBDs, built with `tools/build_ecu_functions.py`) is fetched from the signed update channel like the DTC catalog; the Pi
uses the entries of the control units it identified with 22 F150 at the last fault memory read. Optionally, an owner's
own `03_Diagnosefunktionen.csv` takes precedence for the SGBDs it contains. Create it from your own BMW SGBD files with
`python3 -I tools/extract_diag_functions.py 03_Diagnosefunktionen.csv /path/to/Ecu` and import it in the dashboard
under Diagnose → Steuergeräte. The tool reads the table `SG_FUNKTIONEN` of every `*.prg`; the diagnostic address of each
SGBD comes from `pi-source/sgbd-index.json`. SGBD files and the CSV stay with the owner; they are not part of this
repository. `tools/extract_sgbd_index.py` regenerates `sgbd-index.json` from a newer EDIABAS `T_GRTB.PRG`.
