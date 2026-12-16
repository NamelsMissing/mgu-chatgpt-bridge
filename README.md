# BMW AI for BMW iDrive 7

BMW AI connects the MGU head unit to a Raspberry Pi on your private Tailscale network. The MGU apps handle setup and collect vehicle data. The Pi hosts the browser dashboard for diagnostics, service history, trip statistics, files and approvals. An optional MCP connector lets Claude submit diagnostic requests while Diagnostic Mode is active.

## MGU apps and dependencies

| Component | Runs on | What it does |
| --- | --- | --- |
| [BMW AI Bridge](apps/mgu_chatgpt_bridge/README.md) | iDrive 7 MGU | Store title **MGU Analysis Bridge / BMW AI**. Shows network and pairing status, starts Tailscale sign-in, pairs the Pi by QR code, runs a head-unit system check and opens the Pi's login-protected mobile terminal by QR. It also generates a MotorScope pairing code for service history over the car hotspot. |
| [BMW AI Companion Agent](native/mgu-ai-agent/component.json) | iDrive 7 MGU | Required background service for the Bridge. Handles network sign-in and pairing, relays vehicle snapshots and buffered trip data from Vehicle Data, and runs supported MGU requests from the paired Pi. The Bridge's Store manifest declares this dependency. |
| [Vehicle Data](apps/vehicle_data/README.md) | iDrive 7 MGU | Starts with iDrive and supplies mileage, BMW Condition Based Service (CBS), stored service history, Check Control, tyre data, fault codes, DPF readings and trip telemetry. It shows data in iDrive and passes it to the Companion Agent for the Pi. Install it for the dashboard's vehicle data and for MotorScope service history. |
| [Tailscale background tool](https://github.com/IterioDev/car-apps) | iDrive 7 MGU | Required for the Pi connection. Install `iteriodev-tailscale` and its `mgu-uplink` dependency from the external catalog. The Bridge provides the sign-in interface. |
| [BMW AI Pi server](docs/PI-SERVER.md) | Raspberry Pi | Hosts the dashboard, stores records and files locally, manages approvals and accepts optional Claude requests. Install it on the Pi separately from the MGU Store apps. |

The [main MGU Apps catalog](https://github.com/NamelsMissing/mgu-apps#apps-moved-to-other-repositories) links to the BMW AI apps. It also hosts the separate [Phone Terminal](https://github.com/NamelsMissing/mgu-apps/tree/main/apps/mgu_phone_terminal) for direct phone-to-MGU use and [DPF Monitor](https://github.com/NamelsMissing/mgu-apps/tree/main/apps/dpf_monitor) for standalone DPF viewing in iDrive. Both are optional and have independent installations.

MotorScope is a phone-side client. It pairs with the Companion Agent directly over the car hotspot and reads the service history supplied by Vehicle Data. The Pi and Tailscale are optional for that connection.

## Setup

1. Set up the [Raspberry Pi server](docs/PI-SERVER.md) in your private Tailnet and make its web interface reachable through Tailscale Serve.
2. Add [this repository](https://github.com/NamelsMissing/mgu-chatgpt-bridge) on branch `main` to MGU Store. Install **MGU Analysis Bridge / BMW AI**, **BMW AI Companion Agent**, and **Vehicle Data**. Install the external Tailscale background tool for the Pi connection.
3. In BMW AI Bridge, choose **Netzwerk verbinden** (Connect network) and scan the Tailscale sign-in QR code with a phone. Authorise the head unit in the same Tailnet as the Pi.
4. Choose **Mit Raspberry Pi koppeln** (Pair with Raspberry Pi). Scan the pairing QR code and confirm in the Pi dashboard. The Companion Agent looks for a Pi named `bmw-ai-pi` via MagicDNS.
5. For optional features, see [Claude MCP](README-CLAUDE-MCP.md) and [signed Pi updates](README-PI-AUTOUPDATES.md). To receive phone notifications, configure ntfy under **System** in the dashboard and subscribe to the displayed topic.

## Pi dashboard

| Area | Features |
| --- | --- |
| Chat and approvals | Vehicle questions, diagnostic proposals, approval history, and chat import and export. |
| Vehicle and statistics | Mileage history, BMW CBS, maintenance schedules, service history, tyres, DPF and trip statistics including speeds, engine speed and warm-up. |
| Faults and diagnostics | Check Control messages, fault memory, MGU system checks, installed-app diagnostics and optional Claude diagnostic mode. |
| Console and files | Authenticated owner console for the paired head unit, file browsing, log downloads and the Pi's local library. |
| System | Notifications, signed updates and server logs. |

The Pi dashboard runs inside your Tailnet. Tailscale Funnel exposes only the MCP and related sign-in routes while Diagnostic Mode is enabled. The ordinary Vehicle Data polling and MotorScope service-history access are read-only with respect to the vehicle. Pi 0.15.0 also supports separate ECU control requests, which require manual confirmation and a stationary vehicle. Eligible requests can run automatically when the owner enables auto-approval. The authenticated owner console has root-level access to the paired MGU.

## Development

The Pi server and its tests use Node.js 20 or newer. The MGU components target Node.js 8.7. Building the Store app packages requires an SDK extracted from your own head unit under `oap-sdk/`. For changes to Vehicle Data interfaces, the catalog check also uses the local signal catalog.

```sh
npm run test:pi
python3 kit/tools/build.py mgu_chatgpt_bridge
python3 tools/build_store_app.py vehicle_data
python3 tools/check_manifest_catalog.py vehicle_data
```

See the [technical reports](docs/) and the [historical release notes](https://github.com/NamelsMissing/mgu-chatgpt-bridge/blob/f2caaf0121352397b4a078b8936ad02f4ffce5c2/README.md#lizenz) for version-specific details and test coverage. The [legacy ChatGPT HTTPS broker](docs/CHATGPT-BROKER.md) is a separate setup.

## License

Project code is licensed under [GPL-3.0-only](LICENSE), except for components with their own licenses. See [Third-party notices](THIRD_PARTY_NOTICES.md) for the MIT-licensed app kit and QR generator. This is an independent project for BMW iDrive 7.
