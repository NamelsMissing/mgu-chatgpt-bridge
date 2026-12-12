# BMW AI – Diagnose, Fahrzeugdaten und Claude für die BMW-MGU (iDrive 7)

Ein privates System für BMW mit iDrive 7 (Headunit MGU): Ein Raspberry Pi in deinem Tailscale-Netz zeigt eine Website mit Diagnose, Dateien, Kilometerstand und Serviceheft. Komponenten auf der MGU liefern dafür die Daten. Claude kann über einen zeitlich begrenzten Zugang Diagnoseaufträge vorschlagen.

**Grundsätze:** Ins Fahrzeug wird nichts geschrieben. Jeder Auftrag aus dem Chat oder von Claude braucht deine Freigabe auf der Website. Die Website ist nur in deinem Tailnet erreichbar.

**Stand:** Pi-Server, Agent und Apps sind lokal gegen simulierte Gegenstellen getestet. Die Werte der App Vehicle Data (Einheiten der Fahrzeugsignale) sind noch nicht am Auto abgeglichen.

## So hängt alles zusammen

```text
Fahrzeug ── SOME/IP und UDS (nur lesen) ──► Vehicle Data (App auf der MGU)
                                          │ bmw-vehicle-data.json (Anfragen zurück über bmw-vehicle-request.json)
                                          ▼
                    BMW AI Companion Agent (Dienst auf der MGU) ◄── BMW AI Bridge (App: Status, Kopplung)
                                          ▲
                                          │ Tailscale (privat)
                                          ▼
                    Raspberry Pi „bmw-ai-pi“: Website, Freigaben, Serviceheft, Bibliothek,
                    Hintergrundabfrage alle 2 Minuten ──► Benachrichtigungen (ntfy) aufs Handy
                                          ▲
                                          │ MCP über Tailscale Funnel, nur im Diagnosemodus
                                          ▼
                                       Claude
```

## Bestandteile

| Bestandteil | Läuft auf | Ordner | Aufgabe |
|---|---|---|---|
| **BMW AI Bridge** (App) | MGU | `apps/mgu_chatgpt_bridge` | Tailscale-Anmeldung und Kopplung mit dem Pi per QR-Code, Verbindungsstatus |
| **BMW AI Companion Agent** (Hintergrunddienst) | MGU | `native/mgu-ai-agent` | Führt freigegebene Leseaufträge aus (Diagnose, Dateien, Lesebefehle) und gibt die Fahrzeugdaten an den Pi weiter |
| **Vehicle Data** (App, startet mit dem Auto) | MGU | `apps/vehicle_data` | Liest Kilometerstand, Servicebedarf, Servicehistorie, Check-Control-Meldungen, Reifendruck, Fehlerspeicher und DPF-Werte aus dem Fahrzeug und zeichnet Fahrten auf (Geschwindigkeit, Motor, Temperaturen), [Details](apps/vehicle_data/README.md) |
| **Pi-Server** | Raspberry Pi | `pi-source/` | Website und API, Claude-Zugang (MCP), signierte Updates (`pi-updates/`) |
| Älterer ChatGPT-Vermittlungsserver | eigener Server | `broker/`, `agent/`, `native/chatgpt-bridge` | Erste Version mit eigenem HTTPS-Server, [Anleitung](docs/CHATGPT-BROKER.md) |

## Die Website

| Reiter | Inhalt |
|---|---|
| Chat | Fragen zum Fahrzeug und zu Diagnoseergebnissen, Import und Export von Chats |
| Freigaben | Aufträge aus dem Chat und von Claude einzeln bestätigen oder ablehnen, mit Verlauf |
| Fahrzeug | Kilometerstand mit Verlauf, BMW-CBS und Wartungsplan, gemeinsame Servicehistorie, Reifendruck und Dieselpartikelfilter |
| Statistiken | Automatisches Fahrtenbuch: Strecke, Dauer, Bewegungs- und Leerlaufzeit, Geschwindigkeiten, Drehzahl, Warmlauf von Öl und Kühlmittel, Datenqualität; Name und Kategorie je Fahrt; Aufbewahrung und Speicherlimit |
| Fehler | Aktive Check-Control-Meldungen mit Fahrzeugtext und Verlauf, Fehlerspeicher aller Steuergeräte (Codes, Status, neu seit dem letzten Auslesen) |
| Diagnose | Diagnosemodus für Claude, MGU-Status, Systemdiagnosen, Berichte |
| Konsole | Einzelne Lesebefehle auf der MGU, jeweils mit Freigabe |
| Dateien | MGU-Ordner durchsuchen und herunterladen, gefundene Logs, Bibliothek auf dem Pi |
| System | Benachrichtigungen aufs Handy (ntfy: Check-Control, Service fällig, neue Fehlercodes, Reifendruck), Updates des Pi-Servers, Serverprotokoll |

Erreichbar ist sie im Tailnet unter `https://bmw-ai-pi.<tailnet>.ts.net/` oder, falls der Name gerade öffentlich auflöst, unter `http://<Tailnet-IP des Pi>:8790/` (siehe [README-CLAUDE-MCP.md](README-CLAUDE-MCP.md)).

## Einrichtung

1. **Raspberry Pi:** Pi-Server installieren und automatische Updates einrichten, siehe [README-PI-AUTOUPDATES.md](README-PI-AUTOUPDATES.md). Neue Versionen kommen danach als signierte Pakete von selbst.
2. **MGU Store:** Dieses Repository als Quelle hinzufügen (`https://github.com/NamelsMissing/mgu-chatgpt-bridge`, Branch `main`) und installieren:
   - **BMW AI Companion Agent**
   - **MGU Analysis Bridge / BMW AI**
   - **Vehicle Data**
3. **Koppeln:** In der App BMW AI Bridge Tailscale verbinden und mit dem Pi koppeln, siehe [README-INTEGRATED-TAILSCALE.md](README-INTEGRATED-TAILSCALE.md) (Stand 0.2.1; Tailscale Funnel ist inzwischen nur im Diagnosemodus und nur für den MCP-Zugang erlaubt).
4. **Benachrichtigungen (optional):** Die App ntfy (iOS/Android) installieren, das auf der Website unter System angezeigte Thema abonnieren, Benachrichtigungen einschalten und „Test senden“.
5. **Claude (optional):** Diagnosemodus auf der Website starten und den Connector in Claude hinzufügen, siehe [README-CLAUDE-MCP.md](README-CLAUDE-MCP.md).

## Sicherheit

- **Freigaben:** Claude und der Chat können Aufträge nur vorschlagen. Ausgeführt wird erst nach deiner Bestätigung auf der Website; Claude hat dafür kein Werkzeug.
- **Nur lesen:** Agent und Vehicle Data schreiben nichts ins Fahrzeug und setzen keinen Service zurück. Vehicle Data sendet an Steuergeräte ausschließlich die Lesedienste UDS 0x19 02 (Fehlerspeicher lesen) und 0x22 (Messwerte lesen); alles andere, auch Fehlerspeicher löschen (0x14), wird im Code abgelehnt und ist getestet. Fahrzeugfunktionen sind gesperrt.
- **Privat:** Die Website ist nur im Tailnet erreichbar. Über Funnel kommen ausschließlich MCP und die zugehörige Anmeldung an, und nur solange der Diagnosemodus läuft.
- **Dateibrowser:** Lesen und Herunterladen in den freigegebenen MGU-Ordnern (`/etc/cinemo`, `/etc/oap`, `/usr/lib/oap-mainapp`, `/var/log`) löst du selbst aus; dafür ist keine Freigabe nötig. Der Inhalt geht dabei nicht an Claude.

## Entwickeln und prüfen

Pi-Server und Tests brauchen Node 20 oder neuer, keine npm-Abhängigkeiten. Code auf der MGU (`native/`, `apps/`) bleibt kompatibel zu Node 8.7.

```sh
npm run test:pi                                # Pi-Server, Agent, Vehicle Data
python3 tools/build_store_app.py vehicle_data  # App-Paket bauen (wie der MGU Store)
python3 tools/check_manifest_catalog.py vehicle_data   # SOME/IP-Anforderungen gegen den G21-Katalogauszug
```

Für App-Builds wird ein lokal aus dem eigenen Fahrzeug extrahiertes BMW-SDK unter `oap-sdk/` benötigt. Für Änderungen an Vehicle Data zusätzlich der Signalkatalog unter `reference/someip-interfaces.json`. Beides wird nicht veröffentlicht und steht in `.gitignore`.

## Lizenz

Copyright (C) 2026 NamelsMissing

Der eigene Code dieses Repositorys steht unter der **GNU General Public License v3.0 only** (`GPL-3.0-only`), soweit nicht ausdrücklich anders angegeben. Die vollständigen Bedingungen stehen in [LICENSE](LICENSE). Bei Weitergabe müssen die Urheber- und Lizenzhinweise erhalten bleiben.

Bestandteile von Dritten behalten ihre Lizenzen: das App-Kit in `kit/` aus [idrive7-apps](https://github.com/cauliflowermossgrape/idrive7-apps) (MIT) und der QR-Code-Generator (MIT). Siehe [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Inoffizielles Projekt, nicht von BMW hergestellt oder unterstützt.

Der [Prüfbericht für BMW AI 0.9.0](docs/PRUEFBERICHT-BMW-AI-0.9.0.md) beschreibt die Fahrzeugdatenkette, die SSH-Einrichtung und die noch offenen Fahrzeugtests.

Fahrzeugdaten und private DTC-Textzuordnungen ab Pi 0.10.0 sind im [technischen Prüfbericht](docs/PRUEFBERICHT-FAHRZEUGDATEN-0.10.0.md) dokumentiert.

Der [Prüfbericht zu 0.10.1](docs/PRUEFBERICHT-FAHRZEUGDIAGNOSE-0.10.1.md) beschreibt den privaten MotorScope-Import und den stufenweisen Fahrzeugdaten-Diagnoseexport.

Der [Prüfbericht zu 0.10.2](docs/PRUEFBERICHT-FAHRZEUGDIAGNOSE-0.10.2.md) beschreibt die Diagnosewarteschlange, den privaten MGU-Katalogexport und die ECU-Zuordnungsvorlage.

Der [Prüfbericht zu 0.10.3](docs/PRUEFBERICHT-FAHRZEUGDATEN-0.10.3.md) dokumentiert Datenübernahme, Wiederverbindung und den privaten MotorScope-Import in der Fehleransicht.

**0.10.5:** Kompakte Fahrzeugübersicht, gemeinsame Servicehistorie und Wartungsprofil für den G21 Diesel. Aktivierung unter **Fahrzeug → Wartungsplan bearbeiten**. Fahrzeugdaten-Diagnose und JSON-Export liegen unter **Diagnose → Fahrzeugdaten**. [Prüfbericht](docs/PRUEFBERICHT-FAHRZEUG-0.10.5.md).

**0.10.4:** Private, fahrzeugübergreifende SQLite-Fehlertexte mit Offline-Auflösung und Upload im System-Reiter. [Installation, Schema und Prüfbericht](docs/PRUEFBERICHT-DTC-0.10.4.md).

**0.10.6:** Vehicle Data 0.2.7 ergänzt lesende UDS-Ersatzquellen für Kilometerstand und vier RDC-Räder. Für Quellenanzeige und Diagnose den Companion Agent auf 0.2.11 und den Pi auf 0.10.6 aktualisieren. [Prüfbericht und Fahrzeugabnahme](docs/PRUEFBERICHT-KILOMETERSTAND-REIFEN-0.10.6.md).

**0.10.7:** Unter **System → Diagnoseberichte auf GitHub** lässt sich die automatische Übertragung technischer Zustandswechsel in ein privates Repository freigeben. [Einrichtung und Inhalt des Diagnoseberichts](docs/PI-GITHUB-DIAGNOSE.md).

**0.10.8:** Der Pi ergänzt beim Update fehlende Wartungsarten in bestehenden Öl-Wartungsplänen und verknüpft eindeutig zuordenbare BMW-Serviceimporte mit ihrem Original. [Prüfbericht zur Datenmigration](docs/PRUEFBERICHT-WARTUNG-0.10.8.md).

**0.10.9:** Die Wartungsplanung wertet vorhandene BMW-Servicehistorie und lokale Wartungstexte beim Öffnen neu aus. Filtertermine aus dem BMW-Ölservicezyklus und Schätzungen ab Erstzulassung sind in den Details gekennzeichnet. [Prüfbericht](docs/PRUEFBERICHT-WARTUNG-0.10.9.md).

**0.10.10:** Vehicle Data liest den Kilometerstand bei Bedarf über KOMBI oder BDC. **Vehicle Data 0.2.8**, **Companion Agent 0.2.12** und **Pi 0.10.10** ergänzen Quelle, Messzeit und Diagnose. [PRG-Befunde und Prüfbericht](docs/PRUEFBERICHT-KOMBI-KILOMETERSTAND-0.10.10.md).

**0.10.11:** Die SQLite-Servicecode-Referenz trennt SOME/IP-, KOMBI-CBS- und ServiceHistory-Codes. Vehicle Data 0.2.9 überträgt ServiceHistory-Rohcodes zur lokalen Auflösung auf dem Pi. [Prüfbericht und Importformat](docs/PRUEFBERICHT-SERVICE-REFERENZ-0.10.11.md).

**0.10.12:** Der Pi-Wartungsplan ergänzt individuell änderbare Vorsorgeintervalle für Automatik- und Hinterachsgetriebeöl. Die Fahrzeugausstattung lässt sich im Wartungsplan hinterlegen. [Referenzprüfung und Wartungsregeln](docs/PRUEFBERICHT-GETRIEBEOEL-0.10.12.md).

**0.10.13:** Der Pi wertet numerische ServiceHistory-Einträge mit dokumentierten Klartexten aus. Die mitgelieferte Referenz bleibt auch ohne SQLite-Import nutzbar. [Quellen und Regressionstests](docs/PRUEFBERICHT-SERVICEHISTORY-0.10.13.md).

**0.10.14:** Check-Control verarbeitet vollständige `basicList`-Antworten und Einzelereignisse, zeigt verfügbare BMW-Texte und Warnfarben und erhält den Verlauf bei Verbindungsunterbrechungen. Dazu Vehicle Data 0.2.10 und Companion Agent 0.2.13 im MGU Store aktualisieren. [Prüfbericht und Fahrzeugabnahme](docs/PRUEFBERICHT-CHECK-CONTROL-0.10.14.md).


**Vehicle Data 0.2.11:** Ein leeres oder unbrauchbares Check-Control-Event verwirft keine parallel eingehende Getter-Antwort mehr. Der private Fahrzeugdiagnoseexport enthält jetzt unter `poll.stages` den klassifizierten Getter-Fehler. [Zielgerätbezogene Prüfung für `ccList`](docs/PRUEFBERICHT-CHECK-CONTROL-0.10.14.md#fahrzeugnachtest-vom-27112026).

**Pi 0.10.15 und Vehicle Data 0.2.12:** Empfangene Check-Control-Meldungen erscheinen mit Originaltext und Zeit im Verlauf, auch wenn der Aktivstatus noch offen ist. [Fahrzeugbefund und Prüfbericht](docs/PRUEFBERICHT-CHECK-CONTROL-0.10.15.md).

**Pi 0.11.0, Vehicle Data 0.2.13 und Companion Agent 0.2.14:** Neuer Reiter „Statistiken“ mit automatischem Fahrtenbuch. Vehicle Data abonniert dafür Geschwindigkeit, Drehzahl, Drehmoment, Beschleunigung, Öl- und Kühlmitteltemperatur, Gang, Fahrzeugzustand und Segeln, nur als Notifier und ohne neue Getter. Jedes Feld ist gegen den G21-Katalog geprüft. Die Werte werden auf der MGU verdichtet und gepuffert, über den Agenten abgeholt und in einer eigenen Datenbank auf dem Pi gespeichert. Es gibt kein GPS, und die Daten gehen nicht an GitHub. Alle drei Komponenten aktualisieren. [Technik](docs/telemetry.md) · [Prüfbericht und Checkliste für den ersten Fahrtest](docs/PRUEFBERICHT-STATISTIK-0.11.0.md).

**Pi 0.12.0 und Vehicle Data 0.2.14:** Statistikseite mit Zeitfilter, Kennzahlen, Strecke je Tag, Woche oder Monat, Warmlaufverlauf, Zeit nach Geschwindigkeit sowie Geschwindigkeits- und Drehzahlverlauf je Fahrt, mit Fingerbedienung. Korrigiert die Abdeckung im Stillstand: Die MGU meldet eine unveränderte Geschwindigkeit nicht erneut, deshalb galten Ampelhalte als Lücke. Vehicle Data 0.2.14 hält den Wert während der Fahrt bis zu 10 min, der Pi korrigiert bereits gespeicherte Fahrten. Vehicle Data im MGU Store aktualisieren. [Prüfbericht](docs/PRUEFBERICHT-STATISTIK-0.12.0.md).

**Pi 0.12.1:** Website überarbeitet. Einheitliches dunkles Design wie auf der Statistikseite. Am iPhone sitzt die Reiterleiste unten (Chat, Fahrzeug, Statistik, Fehler, Freigaben); Diagnose, Konsole, Dateien und System liegen unter „Mehr“. Selbsterklärende Hinweistexte sind entfernt oder gekürzt. Fehlertext-Import, ECU-Vorlage und ChatGPT-Status sind nach System verschoben, Referenzdaten und Protokolle dort zusammengefasst.

**Pi 0.15.0, Companion Agent 0.2.18 und Vehicle Data 0.2.19:** Steuergeräte lesen und steuern.
- **PRG-Liste:** Unter Diagnose → Steuergeräte lässt sich `03_Diagnosefunktionen.csv` aus der eigenen PRG-Offline-Analyse importieren. Sie bleibt auf dem Pi (`DATA_DIR/ecu-functions.json`), nicht im Repository, und liefert zu jeder Kennung Name, Einheit, Datentyp, Umrechnung und Diagnoseadresse (laut SVT des G21). Claude sucht darin mit `search_ecu_functions`.
- **Lesen:** UDS 0x22, eine Kennung an ein Steuergerät (`request_ecu_read`, Chat `read_ecu_value`, Website-Knopf „Lesen“). Das Ergebnis enthält die Rohantwort und, wenn die Kennung in der PRG-Liste steht, den umgerechneten Wert. Lesen folgt wie bisher der automatischen Freigabe.
- **Steuern:** 0x2E schreiben, 0x2F ansteuern, 0x31 Routine, optional in der Extended Session (`request_ecu_control`, Chat `control_ecu`, Website-Formular mit Bestätigungshaken). Diese Aufträge werden **nie automatisch freigegeben**, auch nicht mit „Alles automatisch freigeben“, und laufen nur im Stand. Ebenso nie automatisch: Shell-Befehle, die den Diagnosekanal direkt ansprechen (TASU, Request-Datei von Vehicle Data). Nicht möglich: Steuergeräte-Reset (0x11), Fehlerspeicher löschen (0x14), Security Access (0x27), Kommunikationssteuerung (0x28), Flashen (0x34–0x37), Programmiersitzung, Ansprechen aller Steuergeräte. Vehicle Data öffnet den Diagnosekanal für Steuerdienste nur für genau einen freigegebenen Auftrag; jeder Steuerbefehl steht im Auditprotokoll.

**Pi 0.14.7:** Fehlercodes: Oben stehen alle Codes, die beim letzten Auslesen im Fehlerspeicher standen, egal ob aktuell vorhanden oder nur gespeichert. Im Verlauf stehen nur Codes, die nicht mehr im Fehlerspeicher sind. Der Statusfilter „Nur aktuell vorhanden“ kürzt die Liste auf Fehler, die gerade anliegen.

**Pi 0.14.6:** Der Reiter „Fehler“ zeigt nur noch Aktuelles: die Check-Control-Meldungen der letzten Liste vom Fahrzeug (bei ausgeschaltetem Auto die letzte bekannte Liste) und die im letzten Scan aktuell vorhandenen Fehlercodes. Einzeln empfangene Meldungen mit unbekanntem Status, erloschene Meldungen und nur gespeicherte oder frühere Fehlercodes stehen im jeweiligen „Verlauf“.

**Pi 0.14.5:** „Gesamter Zeitraum“ unter Statistiken funktioniert wieder. Die Seite fragt dafür ab dem Jahr 1970 an; der Pi lehnte alles über 20 Jahre als „Ungültiger Zeitraum“ ab und begrenzt den Zeitraum jetzt stattdessen.

**Vehicle Data 0.2.18:** Die Servicehistorie enthält je Eintrag zusätzlich die Händlerkennung der MGU (`dealerType`, Rohwert von `dealerInfo.whichDealer`). MotorScope übernimmt damit Händlernummer und BMW-Händler-Kennung beim Neuschreiben.

**Companion Agent 0.2.17, Vehicle Data 0.2.17, BMW AI Bridge 0.2.3: MotorScope-Zugang über den Fahrzeug-Hotspot.** MotorScope (eigene Diagnose-App) liest die Servicehistorie der MGU ohne Pi und ohne Tailscale: Der Agent lauscht nur auf der Hotspot-Adresse (`wlan_bridge`, Port 18767), nimmt nur Geräte aus dem Hotspot-Netz an und öffnet dafür genau eine markierte Firewallregel. Kopplung mit dem 6-stelligen Code aus der BMW-AI-Bridge-App (Taste „Neuer MotorScope-Code“ entfernt alle Kopplungen); gespeichert wird nur der Hash des Tokens, nach 5 Fehlversuchen 5 Minuten Pause. Nur lesen: `GET /motorscope/v1/service-history` liefert den Stand von Vehicle Data (inkl. Restweg/Restzeit je Position), `POST …/refresh` lässt Vehicle Data die Historie neu lesen. Geschrieben wird über diesen Weg nichts.

**Pi 0.14.4 und Vehicle Data 0.2.16:** Fahrten enden zuverlässig, und der Verbrauch wird erfasst. Bisher hielt ein zuletzt gemeldetes „FAHREN“ die Fahrt offen, wenn das Auto ausging, ohne vorher „PARKEN“ zu senden; nach dem Aufwachen lief dieselbe Fahrt weiter. Jetzt beendet die MGU die Fahrt beim letzten Lebenszeichen, sobald der Fahrzeugbus 3 Minuten schweigt oder die MGU geschlafen hat, und hält keine Werte über den Schlaf. Der Pi zeigt eine offene Fahrt ohne neue Daten nur bis zu ihren letzten Daten („Ende ausstehend“). Der Verbrauch kommt aus dem Bordcomputer-Momentanverbrauch (`ResetLogic.currentConsumption`, nur l/100 km, Notifier-Abo, Katalogprüfung bestanden, neuer Manifest-Hash), streckengewichtet je Fahrt, ohne Standverbrauch, als vorläufig markiert. Statistikseite: Ø Verbrauch, Verbrauchsverlauf je Fahrt und Liter pro Fahrt.

**Pi 0.14.3 und Vehicle Data 0.2.15:** Getriebeöltemperatur. Sie kommt aus `de.bmw.infrastructure.analytics.BasicDataSet` (Feld `basicDataSet`, Member `valueTemperatureTransmissionOil`), das nur als Notifier abonniert wird (Katalogprüfung bestanden, Manifest-Hash neu festgelegt). Die Skalierung (1 °C je Bit, -48 °C wie Kühlmittel und Motoröl) ist noch nicht am Fahrzeug bestätigt und im Katalog als `unverified` geführt. Warmlaufverlauf, „Max. Getriebeöl“ und Fahrtdetails zeigen den Wert, sobald das Steuergerät ihn sendet.

**Pi 0.14.2:** Claude bleibt mit der Bridge verbunden, auch wenn die Portfreigabe (Funnel) zwischendurch zu ist. Das Zugangstoken gilt jetzt 14 Tage statt 1 Stunde, das Erneuerungstoken 90 Tage. Vorher lief das Zugangstoken nach einer Stunde ab; bei geschlossenem Port konnte Claude es nicht erneuern und verlangte danach eine neue Kopplung. Geht die Antwort einer Erneuerung verloren, gilt das alte Erneuerungstoken noch einmal für 10 Minuten. Zugriff gibt es weiterhin nur bei eingeschaltetem Diagnosemodus, und „Trennen“ auf der Website widerruft sofort.

**Pi 0.14.1:** Automatische Updates funktionieren jetzt zuverlässig. Bisher wurde jede Version nur über „Jetzt prüfen“ installiert. Der Pi-Server prüft bei eingeschalteten automatischen Updates selbst 2 Minuten nach dem Start und dann alle 30 Minuten `pi-updates/stable.json` und merkt eine neue signierte Version für den Root-Updater vor (Signaturprüfung, Backup, Health-Test, Rollback wie bisher). Wartet schon ein Auftrag, wird keiner doppelt angelegt; dieselbe Version wird höchstens alle 6 Stunden erneut versucht. Die letzte Prüfung steht unter System → Updates und in `get_bridge_status`.

**Pi 0.14.0 und Companion Agent 0.2.16:** Logs und Fehlerspeicher der MGU-Apps. Der Agent listet alle installierten Apps unter `/var/opt/public/oap` mit Version, Laufstatus (PID, Speicher) und Zählern für Fehler, Abstürze (FATAL) und Warnungen aus `data/<app-id>.log` und `.log.1`. Pro App liefert er Log-Ende, alle ERROR/FATAL/WARN-Zeilen, Diagnose- und Berichtsdateien (bis 256 KiB) und passende Zeilen aus dem Systemjournal. Dateien, die nach Zugangsdaten aussehen (Token, Auth, Uplink), werden nur genannt, nie ausgelesen. Claude nutzt dafür `request_app_list` und `request_app_logs`, der Chat `list_mgu_apps` und `read_mgu_app_logs`, beides mit Freigabe. Auf der Website steht unter Diagnose das Feld „MGU-Apps“ mit Fehleransicht, Log, Berichten, Systemjournal und Speichern als Textdatei.

**Pi 0.13.0 und Companion Agent 0.2.15:** Volle Shell auf der MGU wie per SSH. Die Konsole der Website führt eigene Eingaben sofort als `/bin/sh -c` mit root aus (Pipes, Umleitungen, Schleifen, mehrzeilige Skripte, Schreibbefehle; Zeitlimit wählbar bis 15 min, Ausgabe bis 1 MiB). Freigegebene Aufträge von Claude und aus dem Chat laufen über dieselbe Shell; Dateiliste und Download erreichen das ganze Dateisystem (bis 64 MiB). Unter „Freigaben“ gibt es „Alles automatisch freigeben“ (unbegrenzt oder 1, 8, 24 Stunden). Damit laufen auch Schreibbefehle von Claude ohne Rückfrage als root; im Auditprotokoll steht jeder automatisch freigegebene Auftrag. Companion Agent im MGU Store aktualisieren, sonst meldet der Pi „Companion Agent ab 0.2.15 nötig“.

