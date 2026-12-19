# BMW AI Raspberry Pi server

The [Pi server source](../pi-source/) is part of the public [BMW AI Bridge repository](https://github.com/NamelsMissing/mgu-chatgpt-bridge). The server runs on your own Pi, hosts the login-protected dashboard, keeps vehicle records and files locally, and talks to the paired MGU through Tailscale. It also provides an optional [Claude MCP connector](../README-CLAUDE-MCP.md) during Diagnostic Mode.

## 1. Prepare the Raspberry Pi

**For a fresh installation only.** If the website already works, skip to [using the dashboard](#5-use-the-dashboard) or [signed updates](../README-PI-AUTOUPDATES.md). Do not overwrite an existing deployment or its data.

You need a Pi running a supported Raspberry Pi OS/Linux release, internet access, a terminal (directly on the Pi or through SSH), and a Tailscale account. Run the following on the **Pi**, as your normal Linux user, not on the MGU:

```sh
sudo apt update
sudo apt install git python3 curl
node --version
python3 --version
```

Install Node.js 20 or newer if it is missing or older, using a supported package for your OS and CPU architecture ([Node.js downloads](https://nodejs.org/en/download)). Old Raspberry Pi OS releases may need an OS upgrade first. Confirm that `node --version` now reports 20 or higher. Python 3 must include its standard SQLite and LZMA modules:

```sh
python3 -c 'import sqlite3, lzma; print("Python ready")'
```

Install Tailscale for your distribution using the [official Linux instructions](https://tailscale.com/kb/1031/install-linux). Join your private Tailnet and give this Pi the hostname expected by the Companion Agent:

```sh
sudo tailscale up
sudo tailscale set --hostname=bmw-ai-pi
tailscale status
```

Complete the sign-in link if prompted. Turn on MagicDNS and, for the HTTPS Serve option, HTTPS certificates in your Tailnet settings if needed. Install Tailscale on the phone or computer you will use for the dashboard and sign in to the same Tailnet.

## 2. Install and start the website

The source installation below is a normal unprivileged Node.js deployment. It does **not** install the separate root-owned signed updater. No npm dependencies or MGU SDK are required for the website.

```sh
cd "$HOME"
git clone --branch main --single-branch https://github.com/NamelsMissing/mgu-chatgpt-bridge.git bmw-ai-pi
cd bmw-ai-pi/pi-source
cat VERSION
umask 077
nano .env
```

For a new installation, put the following in `.env`. Replace the password with a unique, private password of at least 16 characters; do not use the example. Values are literal text after the equals sign, without surrounding quotes.

```dotenv
LOGIN_PASSWORD=choose-your-own-long-password
HOST=127.0.0.1
PORT=8790
```

Save the file (in nano: Ctrl+O, Enter, Ctrl+X), then run:

```sh
chmod 600 .env
node server.js
```

Leave this terminal open for the first check. From a second terminal **on the Pi** run:

```sh
curl -fsS http://127.0.0.1:8790/health
```

You should receive JSON containing `"ok":true` and the installed version. If not, read the first terminal's error before continuing. The bundled fault catalog is already in the source; do not upload another database just to start the dashboard.

## 3. Open the website on a phone or computer

On the Pi, use the HTTPS Serve option (no router port forwarding):

```sh
sudo tailscale serve --bg 8790
tailscale serve status
```

Open the HTTPS address printed by Tailscale in a browser on a device inside the same Tailnet. Sign in with the password you set in `.env`. The website selects German or English from browser preferences, with English as fallback. If HTTPS Serve is not available, see the [private TCP Serve alternative](../README-CLAUDE-MCP.md#dashboard-access-while-funnel-is-active). Never change HOST to a public or LAN-wide address: the server intentionally permits loopback only.

### Optional: start automatically after reboot

This example uses a **user** systemd service for a new source installation. Stop the foreground server with Ctrl+C before starting this service. The commands assume the clone path above and an ordinary systemd-based Pi OS. Do not use these commands to replace an existing signed-updater-managed installation.

```sh
mkdir -p "$HOME/.config/systemd/user"
NODE_BIN="$(command -v node)"
cat > "$HOME/.config/systemd/user/bmw-ai-source.service" <<EOF
[Unit]
Description=BMW AI Pi dashboard (source install)

[Service]
WorkingDirectory=$HOME/bmw-ai-pi/pi-source
ExecStart=$NODE_BIN $HOME/bmw-ai-pi/pi-source/server.js
Restart=on-failure
UMask=0077

[Install]
WantedBy=default.target
EOF
systemctl --user daemon-reload
systemctl --user enable --now bmw-ai-source.service
sudo loginctl enable-linger "$(id -un)"
systemctl --user status bmw-ai-source.service --no-pager
```

This keeps the dashboard running as your Linux user, including after logout and reboot. View logs using `journalctl --user -u bmw-ai-source.service -n 50 --no-pager`. Stop it with `systemctl --user stop bmw-ai-source.service`.

For this source-only installation, update manually: back up `.env` and `.private/` to private storage, stop the service, review upstream changes, use `git pull --ff-only origin main` from the clone, and start the service again. Verify `/health`. Do not mix this procedure with the signed updater. The repository currently does not contain a complete fresh-install bootstrap for that privileged updater; see [update options](../README-PI-AUTOUPDATES.md).

## 4. Connect your BMW

Once the website opens and you can sign in, follow the [MGU installation and QR pairing guide](../README-INTEGRATED-TAILSCALE.md). The car needs the Bridge, Companion Agent and Tailscale tool for Pi pairing. Vehicle Data is needed for vehicle readings and trips. The car and Pi must use the same Tailnet. Do not enter a pairing token manually unless you are troubleshooting an existing deployment.

## 5. Use the dashboard

| Page (English / German) | What to do there |
| --- | --- |
| Console / Konsole | Owner-only administrator shell on the paired MGU. Commands can modify the head unit. Do not share access. |
| Vehicle / Fahrzeug | View mileage, Check Control, CBS, service records, tyres and DPF data. Add maintenance records or set custom service intervals. Values appear only when supplied by the car or entered by the owner. |
| Statistics / Statistik | Review recorded trips, consumption, speed, engine speed and warm-up. It takes actual driving and data collection to populate this page. If the head unit goes to sleep before it reports the end of a trip, the Pi closes the trip at its last data after the idle time plus 5 minutes; a later packet of the same trip opens it again. Consumption comes from the engine control unit's fuel flow (idling included), read by Vehicle Data 0.2.23 or later during trips; the transmission oil temperature comes from the gearbox control unit. Without consumption values, the page shows what the MGU receives. The warm-up, speed and engine speed charts can show either the time since the start of the trip or the distance driven in km (the Zeit / km switch); the distance is calculated from the recorded speed. The x-axis shows evenly spaced values (for example every 5 km or 10 min), as many as fit the screen width. |
| Faults / Fehler | Review Check Control and stored ECU fault codes; search by code or text. The built-in catalog uses ECU identity and available variant evidence to match texts. Unresolved or ambiguous codes are not proof of a specific failure. |
| Approvals / Freigaben | Review pending requests, approve or reject individual jobs and see their results. Keep auto-approval off by default. |
| Diagnostics / Diagnose | View ECU and MGU-app diagnostics, system reports, and optionally connect Claude. Use diagnostic control features only when parked safely and you understand their effect. |
| Chat / Chat | Ask questions and import or export chats. The built-in AI chat needs an optional OpenAI API key. The dashboard itself works without it. |
| Files / Dateien | Document browser for the MGU: open text, logs, JSON, CSV, images, PDFs, audio and video; save files and folders as favourites; add a file or a folder's files to the logs; download, and upload into the open folder (16 MiB over SSH, 2 MiB through the Companion Agent). Deleting asks twice and unlocks only after 10 seconds; the root folder, top-level system folders and /proc, /sys and /dev stay blocked. The local Pi library lists collected logs and uploads. |
| System / System | Check connections, versions, update status, notification settings, fault-text status and optional private GitHub diagnostic reporting. Under “Menüleiste anpassen” you set the order of the tabs and which ones sit in the bar or under “Mehr”; the first tab opens after signing in. The order is stored on the Pi and applies to all devices. |

For the optional built-in AI chat, add `OPENAI_API_KEY=your-own-key` to the private Pi `.env` file and restart the server. API calls may incur charges and can send relevant chat data to OpenAI. Claude uses a different, optional [MCP setup](../README-CLAUDE-MCP.md). Neither is required for basic vehicle-data display.

## 6. Troubleshooting

| Symptom | Check first |
| --- | --- |
| Server does not start | Node version, Python modules, password length, port conflict and the terminal or service logs. |
| Health check works but website is unreachable | Tailscale is connected on both devices; check `tailscale serve status` and open the exact address shown. |
| Pairing QR fails | Same Tailnet, MagicDNS name `bmw-ai-pi`, running Companion Agent and accessible website; create a fresh QR code. |
| No vehicle readings | Vehicle Data installed and running, ignition on, MGU paired; check System → Connections and wait for actual readings. |
| No fault text | Check the fault-text status and ECU identity; do not guess an unknown or ambiguous code. |
| Update control unavailable | Source-only installation has no root updater. Do not run random scripts or grant web-server root permissions. |

Keep a private backup of the configured data directory and `.env`. Do not publish these files, logs or credentials.

## MGU dependencies

| Component | Role |
| --- | --- |
| [BMW AI Bridge](../apps/mgu_chatgpt_bridge/README.md) | Pairs the Pi and the MGU and displays the QR link to the mobile console. |
| [BMW AI Companion Agent](../native/mgu-ai-agent/component.json) | MGU background service used by the Pi for status, supported diagnostics, console and file access, and vehicle data transfers. |
| [Vehicle Data](../apps/vehicle_data/README.md) | Collects BMW service history, mileage, CBS, faults, tyres, DPF data and trip samples. The Companion Agent forwards them to the Pi. |
| [Tailscale background tool](https://github.com/IterioDev/car-apps) | Provides the MGU-side Tailnet connection. The Pi must also be on the Tailnet. |

The [MGU Apps catalog](https://github.com/NamelsMissing/mgu-apps#apps-moved-to-other-repositories) links to the BMW AI Store source. See [pairing and setup](../README.md#setup).

## Runtime and updates

The Pi source requires Node.js 20 or newer for the server and Python 3's standard-library SQLite module for persistent telemetry and reference data. The default HTTP listener is on loopback port `8790`. Use Tailscale Serve for dashboard access and a local login password. The source-install commands above are derived from the tracked server entry point and configuration; they have not been exercised on a physical Pi in this documentation revision. The MGU Store installs head-unit components. Pi deployments and updates use a separate path.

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
