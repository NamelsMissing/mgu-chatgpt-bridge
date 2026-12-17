# BMW AI Bridge pairing on iDrive 7

The [BMW AI Bridge app](apps/mgu_chatgpt_bridge/README.md) provides the iDrive controls for Tailscale sign-in and pairing with your [BMW AI Pi server](docs/PI-SERVER.md). The [BMW AI Companion Agent](native/mgu-ai-agent/component.json) handles these operations in the background.

## Before you start

The [Pi website](docs/PI-SERVER.md) must already be running. Test that you can open it and sign in from your phone over Tailscale. On your BMW, MGU Store must already work. This guide does not install or unlock MGU Store itself. Park the vehicle for setup.

In MGU Store, add two separate sources (branch `main` where applicable):

- `https://github.com/NamelsMissing/mgu-chatgpt-bridge` — BMW AI apps and Companion Agent.
- `https://github.com/IterioDev/car-apps` — Tailscale tool and uplink.

Refresh the Store sources. If dependencies are not installed automatically, install the required background tools before opening the Bridge.

## Pair the car and Pi

1. Install **MGU Analysis Bridge / BMW AI** and **BMW AI Companion Agent** from the BMW AI Store source. Install **Vehicle Data** for the dashboard's vehicle readings and service history.
2. Install the `iteriodev-tailscale` background tool and its `mgu-uplink` dependency from [IterioDev/car-apps](https://github.com/IterioDev/car-apps). The head unit needs internet access to sign in.
3. In BMW AI Bridge, choose **Netzwerk verbinden** (Connect network) and scan the sign-in QR code. Authorise the head unit in the same private Tailnet as your Pi.
4. Choose **Mit Raspberry Pi koppeln** (Pair with Raspberry Pi). The Companion Agent looks for `bmw-ai-pi` via MagicDNS. Scan the pairing QR code from a phone that can reach the Pi dashboard, then sign in and confirm the pairing.
5. For the phone console, choose **Handy-Terminal QR** and sign in to the dashboard from the phone.

Use Tailscale Serve for the dashboard. The [optional Claude connector](README-CLAUDE-MCP.md) uses Funnel only for its public MCP and OAuth routes during Diagnostic Mode.

## Check that pairing worked

Open System → Connections on the website. Check the MGU connection, then open Vehicle and wait for readings while the car is awake. The Bridge's Refresh and System test buttons can also help. If a QR expires, generate another one. Do not post QR codes or pairing credentials publicly.

## Checking the installation

The following optional commands run on the **MGU**, through an existing authorized shell, not on the Pi. Normal pairing does not require them.

```sh
systemctl is-active mgu-ai-agent.service
systemctl is-active iteriodev-tailscale.service
/var/opt/iteriodev-tailscale/current/ts status
```

If the Pi is absent from the peer list, check the Tailnet membership and MagicDNS hostname. If the Tailscale service is missing, check that the background tool was installed from its Store source. Treat device keys, pairing tokens and logs as local deployment data.
