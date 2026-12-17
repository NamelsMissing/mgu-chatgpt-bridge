# BMW AI Bridge for iDrive 7

MGU Store lists the app as **MGU Analysis Bridge / BMW AI** with the ID `mgu_chatgpt_bridge`.

The Bridge is the iDrive setup and status screen for BMW AI. The [Companion Agent](../../native/mgu-ai-agent/component.json) runs in the background on the head unit. The [BMW AI Pi server](../../docs/PI-SERVER.md) hosts the browser dashboard and mobile terminal. [Vehicle Data](../vehicle_data/README.md) supplies the vehicle readings, service history and trips that appear in the dashboard.

## Install and use

1. On a working MGU Store, add `https://github.com/NamelsMissing/mgu-chatgpt-bridge` on branch `main`.
2. Install **MGU Analysis Bridge / BMW AI** and **BMW AI Companion Agent**. Install Vehicle Data if you want live vehicle information, and install the external Tailscale tool plus uplink for Pi access.
3. Start the [Pi website](../../docs/PI-SERVER.md), connect the car and Pi to the same Tailnet, and follow the [QR pairing steps](../../README-INTEGRATED-TAILSCALE.md).
4. Open the Bridge in iDrive; refresh the status, then check the private dashboard under System → Connections.

The Bridge screen itself is not the Pi website. For phone access, scan the mobile terminal QR or open your Pi's private Tailscale address in the browser.

## Controls

| iDrive control | What happens |
| --- | --- |
| **Netzwerk verbinden** | Starts sign-in using the installed [Tailscale background tool](https://github.com/IterioDev/car-apps) and displays its QR code. Authorise the head unit from a phone in the same Tailnet as the Pi. |
| **Mit Raspberry Pi koppeln** | Opens the Pi pairing flow. Scan the QR code and confirm the pairing in the private BMW AI dashboard. |
| **Aktualisieren** | Reads the Companion Agent's current state and shows connection and pairing status. |
| **Systemtest** | Requests a local MGU system check and shows the latest check on the Bridge screen. |
| **Handy-Terminal QR** | Shows a link to the Pi's mobile console after pairing. The phone must reach the Pi through the Tailnet and sign in to the dashboard. The console provides administrator access to the paired head unit. |
| **Neuer MotorScope-Code** | Generates a new service-history pairing code and revokes existing MotorScope pairings. Connect the phone to the vehicle hotspot for this feature. MotorScope reads the history stored by Vehicle Data directly through the Companion Agent. |

See the [BMW AI setup guide](../../README.md#setup) and [MGU Apps catalog](https://github.com/NamelsMissing/mgu-apps#apps-moved-to-other-repositories).
