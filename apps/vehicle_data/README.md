# Vehicle Data for iDrive 7

Vehicle Data starts with iDrive and reads mileage, BMW Condition Based Service (CBS), stored service history, Check Control, tyre data, fault codes and DPF readings. It displays the readings on four iDrive pages and records trip data for the [BMW AI Raspberry Pi dashboard](../../docs/PI-SERVER.md).

The app writes its snapshot to `bmw-vehicle-data.json` in the app data directory (`/var/opt/public/oap/oap_<uid>/data/`). The [BMW AI Companion Agent](../../native/mgu-ai-agent/component.json) reads the file and forwards data to the Pi. The [BMW AI Bridge app](../mgu_chatgpt_bridge/README.md) handles Pi pairing and displays the MotorScope pairing code. MotorScope can read the stored service history through the Companion Agent over the vehicle hotspot.

## Install and see the readings

1. Add this repository (`https://github.com/NamelsMissing/mgu-chatgpt-bridge`, branch `main`) to your working MGU Store.
2. Install **Vehicle Data**. For the Pi dashboard, install the Bridge and Companion Agent as well, then [pair the car with the Pi](../../README-INTEGRATED-TAILSCALE.md).
3. With the car awake, open the app in iDrive to inspect its readings. On the [Pi website](../../docs/PI-SERVER.md#5-use-the-dashboard), open Vehicle, Statistics or Faults. Initial readings can take time; trip statistics need recorded trips.
4. If data is missing, check the Companion Agent connection, whether Vehicle Data is running and whether the corresponding equipment exists in the car. A missing measurement is not a zero value.

For MotorScope service history, use the Bridge's MotorScope code and the car hotspot. The Pi and Tailscale are not required for that separate connection.

## Sources and refresh intervals

| Reading | Source | Refresh |
| --- | --- | --- |
| Mileage | SOME/IP `SecureMileage.mileage.currentMileage`, with `MileageSupreme.mileageSupreme` as a fallback. The app interprets these values as kilometres. KOMBI, BDC and DDE provide diagnostic fallback sources. | On updates and every five minutes. |
| CBS | SOME/IP `ConditionBasedServicesLegacy` for engine oil, front and rear brakes, transmission oil, particulate filter and spark plugs. | On vehicle events. |
| Stored service history | SOME/IP `ServiceHistory.readServiceHistory` and `serviceHistoryUpdated`. Entries carry dates, mileage, dealer identifiers and service work. | Eight seconds after start, every six hours, on change and on manual request. |
| Check Control | `CheckControlMaster.basicList` and message text from `KombiInterface_2`. | On updates and every minute. |
| Tyres | `TPMSInternalData.tpmsInternalLastValues`, with RDC diagnostic wheel readings as a fallback. | Every minute for SOME/IP data. |
| Fault memory | UDS read of diagnostic trouble codes and status. | About 90 seconds after start and on request from the Pi. |
| DPF | DDE measurements. [DPF Monitor](https://github.com/NamelsMissing/mgu-apps/tree/main/apps/dpf_monitor) offers a separate iDrive view. | Main readings every five minutes. Secondary readings every 30 minutes. |

The Companion Agent passes Pi requests, such as a fault scan, through `bmw-vehicle-request.json`. Vehicle Data checks the request file every three seconds. The app replaces its data snapshot atomically and updates its heartbeat separately from measurement timestamps. The app reports fault codes and status. The Pi includes a fault-text catalog and uses ECU identity and variant evidence for lookup. A manual fault-text database import is not required for normal use.

Routine polling uses read services. Since 0.2.20, after each fault memory read it also reads the SGBD index (UDS 0x22 0xF150) of every answering control unit, as EDIABAS does to identify a unit; the Pi uses it to pick the exact variant's fault texts. Vehicle Data 0.2.19 also participates in the separate ECU control flow introduced with Pi 0.15.0. That flow requires explicit approval and a stationary vehicle. MotorScope's service-history interface reads or refreshes the stored history.

The signal catalog does not specify every unit. The project marks unconfirmed vehicle readings as `unverified` until the expected units and values can be checked against the cluster and iDrive on the target vehicle. See the [mileage and tyre validation report](../../docs/PRUEFBERICHT-KILOMETERSTAND-REIFEN-0.10.6.md) and [instrument-cluster mileage report](../../docs/PRUEFBERICHT-KOMBI-KILOMETERSTAND-0.10.10.md).

## Trips

Vehicle Data records speed, engine speed and torque, acceleration, coolant and oil temperatures, gear and drive state, cluster mileage and selected environmental and range values. It aggregates samples into short time windows and buffers up to 20 MB under `data/telemetry/` until the Pi collects the files. Trip detection uses vehicle state so that start-stop and coasting do not end a trip. Since 0.2.21, a trip ends as soon as the car reports that it was switched off, because the head unit often sleeps before a longer confirmation finishes. The current consumption is also accepted when the on-board computer reports the factory unit (DEFAULT, l/100 km), and the app reports why it discards consumption values. The G21 head unit sends neither the board-computer consumption nor the transmission oil temperature, so since 0.2.22 Vehicle Data reads both by diagnosis during a trip, only when the diagnostic transport is idle: the fuel flow of the engine control unit (DDE 0x12, UDS 0x22 0x4456, every 5 s) and the transmission oil temperature of the gearbox control unit (EGS 0x18, 0x6000 or 0xDA12, every 30 s). A unit that does not answer five times in a row is asked again only every 10 minutes. See the [telemetry design](../../docs/telemetry.md) for the packet format and trip detection.

## Build and test

```sh
python3 tools/build_store_app.py vehicle_data
node tests/vehicle-data-app.js
```

The Store packaging command sets autostart. See the [catalog-specific package validation](../../docs/PRUEFBERICHT-VEHICLE-DATA-0.2.3.md) for SOME/IP permissions and the [main MGU Apps catalog](https://github.com/NamelsMissing/mgu-apps#apps-moved-to-other-repositories) for the current Store source. [Earlier Vehicle Data notes](https://github.com/NamelsMissing/mgu-chatgpt-bridge/blob/f2caaf0121352397b4a078b8936ad02f4ffce5c2/apps/vehicle_data/README.md) preserve version-specific signal identifiers and polling details.
