'use strict';
// BMW AI Weboberfläche.
// Abschnitte: Grundlagen · Anmeldung · Reiter · Chat · Freigaben · Diagnose (Diagnosemodus für
// Claude, MGU, Berichte) · Konsole · Fahrzeug · Dateien · Chat-Import/-Export · System · Auto-Reload.

// Resolve the first supported browser preference. No language is stored on the Pi.
const uiLanguage=(navigator.languages||[]).concat(navigator.language||'').map(s=>s.toLowerCase().split('-')[0]).find(s=>s==='de'||s==='en')||'en';
const uiLocale=uiLanguage==='de'?'de-DE':'en-GB';
const english={
  "Diagnosemodus aktiv": "Diagnostic mode active",
  "Privater Raspberry-Pi-Server": "Private Raspberry Pi server",
  "Abmelden": "Sign out",
  "Neue BMW-AI-Version verfügbar.": "BMW AI update available.",
  "Jetzt aktualisieren": "Update now",
  "Anmelden": "Sign in",
  "Privater Zugang über dein Tailscale-Netz.": "Private access through your Tailscale network.",
  "Serverpasswort": "Server password",
  "30 Tage angemeldet bleiben": "Stay signed in for 30 days",
  "Fahrzeug": "Vehicle",
  "Statistik": "Statistics",
  "Fehler": "Faults",
  "Freigaben": "Approvals",
  "Mehr": "More",
  "Diagnose": "Diagnostics",
  "Konsole": "Console",
  "Dateien": "Files",
  "Unterhaltung wählen": "Select conversation",
  "Neuer Chat": "New chat",
  "+ Neu": "+ New",
  "Datei anhängen": "Attach file",
  "Ohne Datei": "No file",
  "Frage zu deinem BMW …": "Ask about your BMW …",
  "Senden": "Send",
  "ChatGPT-Chats importieren": "Import ChatGPT chats",
  "Chats exportieren": "Export chats",
  "ChatGPT-Projektchats importieren": "Import ChatGPT project chats",
  "ChatGPT → Einstellungen → Datenkontrollen → Daten exportieren, ZIP entpacken und": "ChatGPT → Settings → Data controls → Export data. Extract the ZIP and select",
  "wählen. Ausgewertet wird im Browser; nur die angehakten Chats gehen an den Pi.": ". Processing happens in your browser. Only selected chats are sent to the Pi.",
  "Chat-Titel suchen, z. B. MGU, DSP, Ambient": "Search chat titles, e.g. MGU, DSP, Ambient",
  "Ausgewählte Chats importieren": "Import selected chats",
  "Schließen": "Close",
  "BMW-AI-Chats exportieren": "Export BMW AI chats",
  "Chats durchsuchen": "Search chats",
  "Alle markieren (max. 25)": "Select all (max. 25)",
  "Auswahl aufheben": "Clear selection",
  "Nur neue BMW-AI-Nachrichten seit dem ChatGPT-Import": "Only new BMW AI messages since the ChatGPT import",
  "JSON (.json) – Archiv": "JSON (.json) – archive",
  "Ausgewählte Chats herunterladen": "Download selected chats",
  "Auf iPhone/iPad teilen": "Share on iPhone/iPad",
  "Automatische lokale Exportkopie": "Automatic local export",
  "Eine aktuelle Exportkopie automatisch auf meinem Raspberry Pi bereithalten": "Keep an up-to-date export on my Raspberry Pi",
  "Letzten lokalen Export herunterladen": "Download latest local export",
  "Aktualisieren": "Refresh",
  "Alles automatisch freigeben": "Automatically approve everything",
  "Dauer": "Duration",
  "bis ich es ausschalte": "until I turn it off",
  "für 1 Stunde": "for 1 hour",
  "für 8 Stunden": "for 8 hours",
  "für 24 Stunden": "for 24 hours",
  "Aus: Aufträge von Claude und aus dem Chat warten auf deine Freigabe.": "Off: Requests from Claude and chat wait for your approval.",
  "Verlauf": "History",
  "Fahrzeugübersicht": "Vehicle overview",
  "Noch kein Kilometerstand": "No mileage yet",
  "Kilometerstand bearbeiten": "Edit mileage",
  "Stand in km": "Odometer (km)",
  "Datum": "Date",
  "Speichern": "Save",
  "Fahrzeugdaten-Diagnose": "Vehicle data diagnostics",
  "Check-Control-Meldungen": "Check Control messages",
  "Gesamter Verlauf": "Full history",
  "Service und Wartung": "Service and maintenance",
  "Wartungsplan bearbeiten": "Edit maintenance schedule",
  "Wartungsprofil": "Maintenance profile",
  "Individuell": "Custom",
  "Übernommener Wartungsplan": "Imported maintenance schedule",
  "BMW G21 Diesel · Standardwerte ergänzen": "BMW G21 diesel · add defaults",
  "Erstzulassung": "First registration",
  "Warnschwelle Tage": "Warning threshold (days)",
  "Warnschwelle km": "Warning threshold (km)",
  "Fahrzeugausstattung für den Wartungsplan": "Vehicle equipment for maintenance",
  "Automatikgetriebe": "Automatic transmission",
  "Hinterachsgetriebe": "Rear differential",
  "Verteilergetriebe vorhanden": "Transfer case fitted",
  "Profil speichern": "Save profile",
  "Wartungsart": "Maintenance type",
  "Verteilergetriebeöl hinzufügen": "Add transfer case oil",
  "z. B. Bremsflüssigkeit": "e.g. brake fluid",
  "Intervall Monate": "Interval (months)",
  "0 = keins": "0 = none",
  "Intervall km": "Interval (km)",
  "Nächste Fälligkeit (Datum)": "Next due date",
  "Nächste Fälligkeit (km)": "Next due mileage (km)",
  "Eine feste Fälligkeit ersetzt das Intervall bis zum nächsten Eintrag.": "A fixed due date overrides the interval until the next entry.",
  "Neu": "New",
  "Löschen": "Delete",
  "Servicehistorie": "Service history",
  "Eintrag hinzufügen": "Add entry",
  "Kilometerstand": "Mileage",
  "Erledigt": "Completed",
  "Beschreibung": "Description",
  "z. B. Inspektion, Bremsen vorne": "e.g. inspection, front brakes",
  "Werkstatt": "Workshop",
  "Kosten (€)": "Cost (€)",
  "Notizen": "Notes",
  "Abbrechen": "Cancel",
  "Gesamte Servicehistorie anzeigen": "Show full service history",
  "Reifen": "Tyres",
  "Dieselpartikelfilter": "Diesel particulate filter",
  "Regenerationen": "Regenerations",
  "Fahrzeugstatistiken": "Vehicle statistics",
  "Zeitraum": "Period",
  "Heute": "Today",
  "7 Tage": "7 days",
  "30 Tage": "30 days",
  "Gesamt": "Total",
  "Zurückgelegte Strecke": "Distance travelled",
  "Kraftstoffverbrauch": "Fuel consumption",
  "Warmlaufverlauf": "Warm-up curve",
  "Letzte Fahrt · Temperaturen in °C": "Last trip · temperatures in °C",
  "Zeit nach Geschwindigkeit": "Time by speed",
  "Gewählter Zeitraum · nur in Bewegung": "Selected period · moving only",
  "Fahrten": "Trips",
  "Noch nicht geladen.": "Not loaded yet.",
  "Ältere Fahrten": "Older trips",
  "Fahrt": "Trip",
  "Geschwindigkeit": "Speed",
  "Motordrehzahl": "Engine speed",
  "Name der Fahrt": "Trip name",
  "Kategorie": "Category",
  "Keine Kategorie": "No category",
  "Fahrt löschen": "Delete trip",
  "Einstellungen und Speicher": "Settings and storage",
  "Fahrten automatisch aufzeichnen": "Automatically record trips",
  "Fahrzeugname (Überschrift)": "Vehicle name (heading)",
  "z. B. BMW 318d": "e.g. BMW 318d",
  "Stillstand bis Fahrtende (Minuten)": "Idle time before trip ends (minutes)",
  "Puffer auf der MGU (MB)": "MGU buffer (MB)",
  "Rohdaten aufbewahren (Tage)": "Keep raw data (days)",
  "Minutenwerte aufbewahren (Monate)": "Keep minute samples (months)",
  "Speicherlimit Datenbank (MB)": "Database limit (MB)",
  "Motoröl-Schwelle Warmlauf (°C)": "Engine oil warm-up threshold (°C)",
  "Kühlmittel-Schwelle Warmlauf (°C)": "Coolant warm-up threshold (°C)",
  "Einstellungen speichern": "Save settings",
  "Messwerte und Prüfstatus": "Measurements and verification",
  "Statistikdaten zurücksetzen": "Reset statistics",
  "Wartung und Fehlerspeicher bleiben erhalten.": "Maintenance and fault memory will be kept.",
  "Zurücksetzen": "Reset",
  "Fehlerspeicher der Steuergeräte": "Control unit fault memory",
  "Jetzt auslesen": "Read now",
  "Wird bei jedem Fahrzeugstart einmal ausgelesen.": "Read once every time the vehicle starts.",
  "Steuergerät": "Control unit",
  "Alle": "All",
  "Nur aktuell vorhanden": "Currently present only",
  "Vorläufig": "Pending",
  "Bestätigt": "Confirmed",
  "Suche": "Search",
  "Code oder Fehlertext": "Code or fault text",
  "Aktuelle Kopplung": "Current pairing",
  "Nur lesend, es wird nichts gelöscht.": "Read only. No codes will be cleared.",
  "Steuergeräte": "Control units",
  "PRG-Liste nicht geladen.": "PRG list not loaded.",
  "PRG-Liste importieren": "Import PRG list",
  "Optional, die eingebaute Liste deckt die identifizierten Steuergeräte schon ab: eigene 03_Diagnosefunktionen.csv aus SGBD-Dateien (tools/extract_diag_functions.py). Bleibt auf dem Pi.": "Optional, the built-in list already covers the identified control units: your own 03_Diagnosefunktionen.csv from SGBD files (tools/extract_diag_functions.py). Stays on the Pi.",
  "Importieren": "Import",
  "z. B. getriebeoel temperatur oder 0x6000": "e.g. transmission oil temperature or 0x6000",
  "Adresse": "Address",
  "Dienst": "Service",
  "22 Lesen": "22 Read",
  "2E Schreiben": "2E Write",
  "2F Ansteuern": "2F Control",
  "Suchen": "Search",
  "Steuern (verändert das Auto)": "Control (changes the vehicle)",
  "0x2E schreiben, 0x2F ansteuern, 0x31 Routine. Nur im Stand. Kein Reset, kein Fehlerspeicher löschen, kein Flashen.": "0x2E write, 0x2F control, 0x31 routine. Only when stationary. No resets, fault clearing or flashing.",
  "Daten": "Data",
  "Sitzung": "Session",
  "Standard": "Default",
  "Ich weiß, was dieser Befehl im Auto bewirkt.": "I understand what this command does to the vehicle.",
  "Befehl senden": "Send command",
  "MGU-Apps": "MGU apps",
  "Laden": "Load",
  "Logs und Fehler der installierten Apps.": "Logs and errors from installed apps.",
  "Berichte": "Reports",
  "Diagnosemodus für Claude": "Diagnostic mode for Claude",
  "Aus": "Off",
  "Claude kann zeitlich begrenzt Aufträge vorschlagen. Ausgeführt wird nur, was du unter „Freigaben“ bestätigst.": "Claude can propose tasks for a limited time. Only tasks you confirm under Approvals will run.",
  "Dauer:": "Duration:",
  "30 Minuten": "30 minutes",
  "2 Stunden": "2 hours",
  "8 Stunden": "8 hours",
  "Diagnosemodus starten": "Start diagnostic mode",
  "Adresse für Claude": "Address for Claude",
  "MCP-Adresse": "MCP address",
  "Kopieren": "Copy",
  "Verbindungsanfragen": "Connection requests",
  "Nur erlauben, wenn der Code mit der Claude-Seite übereinstimmt.": "Allow only if the code matches the one on Claude’s page.",
  "Verbundene Clients": "Connected clients",
  "Öffentlicher Zugang (Tailscale Funnel)": "Public access (Tailscale Funnel)",
  "Port 443 automatisch mit dem Diagnosemodus öffnen und danach wieder schließen": "Automatically open port 443 during diagnostic mode and close it afterwards",
  "Einstellung wird geladen ...": "Loading settings ...",
  "Funnel bei Tailscale freischalten": "Enable Funnel in Tailscale",
  "So verbindest du Claude": "Connecting Claude",
  "Diagnosemodus starten und die Adresse oben kopieren.": "Start diagnostic mode and copy the address above.",
  "In Claude unter „Connectors“ einen benutzerdefinierten Connector mit dieser Adresse hinzufügen (Anmeldung: OAuth, Client automatisch registrieren).": "In Claude, add a custom connector with this address under Connectors (OAuth, automatic client registration).",
  "Claude öffnet eine Seite mit einem Code. Hier unter „Verbindungsanfragen“ denselben Code erlauben.": "Claude opens a page with a code. Approve the matching code under Connection requests.",
  "Claude schlägt Aufträge vor. Jeden einzelnen unter „Freigaben“ prüfen und bestätigen.": "Review each task Claude proposes under Approvals before confirming it.",
  "Die Claude-App und claude.ai erreichen den Pi nur über das öffentliche Internet; dafür muss Port 443 per Tailscale Funnel offen sein (Schalter oben oder von Hand). Claude Code auf einem Gerät in deinem Tailnet funktioniert ohne Funnel. Website, Login und Freigaben sind über Funnel nie erreichbar.": "The Claude app and claude.ai require public internet access to the Pi via port 443 using Tailscale Funnel. Claude Code inside your Tailnet works without Funnel. The dashboard, login and approvals remain private.",
  "Solange Funnel offen ist, kann der Name dieser Website auf deinen Geräten zur öffentlichen Adresse auflösen; dann erscheint hier nur „Not found“. Für diesen Fall einmalig einen privaten Zugang über die Tailnet-IP einrichten (README-CLAUDE-MCP.md, Abschnitt „Privater Zugang“) und die Website unter": "While Funnel is active, the site may resolve to the public address and show “Not found”. Set up private access using your Tailnet IP (README-CLAUDE-MCP.md) and open",
  "öffnen.": "instead.",
  "QR-Verbindung erkannt": "QR connection detected",
  "MGU einmalig koppeln": "Pair MGU once",
  "Noch keine Abfrage": "No queries yet",
  "Rohdaten": "Raw data",
  "Systemdiagnose": "System diagnostics",
  "Diagnose wählen": "Select diagnostic test",
  "Netzwerk": "Network",
  "Dienste": "Services",
  "Speicher": "Storage",
  "Bisherige Bridge": "Previous bridge",
  "MGU-Dienstlogs": "MGU service logs",
  "Fahrzeugdaten (nur bei geprüftem Adapter)": "Vehicle data (verified adapter only)",
  "Freigabe anfordern": "Request approval",
  "Fahrzeugdaten": "Vehicle data",
  "Bereinigten Mitschnitt als JSON speichern": "Save sanitised recording as JSON",
  "MGU prüfen ...": "Check MGU ...",
  "Verbindung erneut prüfen": "Check connection again",
  "root-Shell": "root shell",
  "MGU-Terminalausgabe": "MGU terminal output",
  "BEFEHL EINGEBEN": "ENTER COMMAND",
  "z. B. ls -la /dev/shm | grep -i media": "e.g. ls -la /dev/shm | grep -i media",
  "MGU-Befehl eingeben": "Enter MGU command",
  "Ausführen": "Run",
  "Strg / ⌘ + Enter zum Ausführen · Alt + ↑ / ↓ für den Verlauf": "Ctrl / ⌘ + Enter to run · Alt + ↑ / ↓ for history",
  "Zeitlimit": "Timeout",
  "Befehl kopieren": "Copy command",
  "Schnellbefehle": "Quick commands",
  "Prozesse": "Processes",
  "OAP-Apps": "OAP apps",
  "Systemlog": "System log",
  "Was geht hier?": "What can I do here?",
  "Eine echte Shell auf der MGU als": "A real shell on the MGU running as",
  ", wie per SSH: Pipes, Umleitungen, Schleifen, mehrzeilige Skripte und Schreibbefehle. Jeder Befehl läuft in einer neuen Shell; Verzeichniswechsel mit": ", just like SSH. Pipes, redirects, loops, multiline scripts and writes are supported. Each command runs in a new shell. Directory changes with",
  "gelten nur innerhalb des Befehls. Interaktive Programme (z. B.": "apply only to the current command. Interactive programs (e.g.",
  ") gehen nicht,": ") will not work, but",
  "schon.": "will.",
  "TXT speichern": "Save TXT",
  "Verlauf leeren": "Clear history",
  "MGU durchsuchen": "Browse MGU",
  "Absoluter MGU-Pfad": "Absolute MGU path",
  "Pfad öffnen": "Open path",
  "Übergeordneter Ordner": "Parent folder",
  "Pfadfavoriten": "Favourite paths",
  "Favoriten": "Favourites",
  "Umbenennen": "Rename",
  "Dateiname enthält …": "File name contains …",
  "Rekursiv": "Recursive",
  "Sortieren": "Sort",
  "Größe": "Size",
  "Änderungsdatum": "Modified",
  "Typ": "Type",
  "Ordner oben wählen.": "Select a folder above.",
  "Gefundene Logs": "Discovered logs",
  "Von Claude gefundene Logs automatisch auf den Pi holen": "Automatically retrieve logs found by Claude on the Pi",
  "Bibliothek": "Library",
  "Von der MGU": "From MGU",
  "Hochgeladen": "Uploaded",
  "Bibliothek durchsuchen": "Search library",
  "Vom Gerät hochladen": "Upload from device",
  "Datei hochladen": "Upload file",
  "Jetzt prüfen": "Check now",
  "Signierte Updates automatisch installieren": "Automatically install signed updates",
  "Technische Details": "Technical details",
  "Installiert werden nur signierte Pakete. Vorher entsteht ein Backup, bei fehlgeschlagenem Health-Test folgt ein Rollback. Anmeldedaten, Chats und Kopplung bleiben.": "Only signed packages are installed. A backup is created first. A failed health check triggers rollback. Credentials, chats and pairing are preserved.",
  "Noch nicht abgefragt": "Not checked yet",
  "Menüleiste anpassen": "Customise menu bar",
  "Reihenfolge mit ↑ und ↓ ändern, mit „Leiste“ oder „Mehr“ festlegen, ob ein Reiter direkt in der Leiste oder im Menü „Mehr“ steht. Auf dem Handy passen höchstens 5 Reiter in die Leiste. Der erste Reiter öffnet sich nach dem Anmelden. Gespeichert wird auf dem Pi, also für alle Geräte.": "Change the order with ↑ and ↓ and choose whether a tab sits directly in the bar or in the “More” menu. On a phone at most 5 tabs fit into the bar. The first tab opens after signing in. The order is stored on the Pi, so it applies to all devices.",
  "Standard wiederherstellen": "Restore default",
  "in der Leiste": "in the bar",
  "unter „Mehr“": "under “More”",
  "Nach „Mehr“": "Move to “More”",
  "In die Leiste": "Move to bar",
  "Nach oben": "Move up",
  "Nach unten": "Move down",
  "Standardreihenfolge wiederhergestellt.": "Default order restored.",
  "Dokumenten-Browser (MGU)": "Document browser (MGU)",
  "Öffnen zeigt Texte, Logs, JSON, CSV, Bilder, PDFs, Audio und Video direkt an. ☆ speichert Dateien und Ordner als Favorit, „Zu Logs“ holt Dateien oder den Inhalt eines Ordners in die Bibliothek. Löschen fragt zweimal nach und wartet 10 Sekunden.": "Open shows text, logs, JSON, CSV, images, PDFs, audio and video directly. ☆ saves files and folders as favourites, “Add to logs” copies files or a folder's contents to the library. Delete asks twice and waits 10 seconds.",
  "☆ Ordner als Favorit": "☆ Folder as favourite",
  "Ordnerinhalt zu Logs": "Add folder contents to logs",
  "In diesen Ordner hochladen": "Upload to this folder",
  "Vorhandene Datei ersetzen": "Replace existing file",
  "Hochladen": "Upload",
  "Über SSH bis 16 MiB, über den Companion Agent bis 2 MiB.": "Up to 16 MiB over SSH, up to 2 MiB through the Companion Agent.",
  "Inhalt zu Logs": "Contents to logs",
  "Zu Logs": "Add to logs",
  "Favorit entfernen": "Remove favourite",
  "Als Favorit speichern": "Save as favourite",
  "Favorit entfernt.": "Favourite removed.",
  "Als Favorit gespeichert.": "Saved as favourite.",
  "Dateien zu den Logs hinzugefügt": "files added to the logs",
  "unverändert": "unchanged",
  "Schon in den Logs, unverändert.": "Already in the logs, unchanged.",
  "Zu den Logs hinzugefügt.": "Added to the logs.",
  "Ordner „": "Folder “",
  "“ mit allem Inhalt": "” with all its contents",
  "Datei „": "File “",
  "endgültig von der MGU löschen? Es gibt keinen Papierkorb.": "permanently from the MGU? There is no recycle bin.",
  "Endgültig löschen": "Delete permanently",
  "Gelöscht:": "Deleted:",
  "Zuerst einen Ordner öffnen.": "Open a folder first.",
  "Hochgeladen nach": "Uploaded to",
  "Zu groß für die Vorschau (über 32 MiB). Bitte herunterladen.": "Too large for the preview (over 32 MiB). Please download it.",
  "· entpackt": "· unpacked",
  "Binärdatei: die ersten 64 KB als Hex-Ansicht.": "Binary file: the first 64 KB as a hex view.",
  "Nur die ersten 2 MB angezeigt. Für alles bitte herunterladen.": "Only the first 2 MB are shown. Download for the full file.",
  "Datei wird noch geladen.": "File is still loading.",
  "MGU aus": "MGU off",
  "MGU nicht erreichbar (Fahrzeug aus)": "MGU not reachable (vehicle off)",
  "Update-ZIP von Hand installieren": "Install ZIP update manually",
  "ZIP prüfen & hochladen": "Check and upload ZIP",
  "Diese Installation muss ausdrücklich bestätigt werden:": "This installation requires explicit confirmation:",
  "Jetzt signiertes Update installieren": "Install signed update now",
  "Verbindungen": "Connections",
  "SSH prüfen": "Check SSH",
  "Live-Diagnoselog": "Live diagnostic log",
  "Leeren": "Clear",
  "Automatisch scrollen": "Auto-scroll",
  "Benachrichtigungen": "Notifications",
  "Benachrichtigungen aufs Handy senden": "Send notifications to phone",
  "Thema": "Topic",
  "Zugriffstoken (nur für eigenen, geschützten Server)": "Access token (private protected server only)",
  "leer lassen für ntfy.sh": "leave blank for ntfy.sh",
  "Melden bei": "Notify me about",
  "Test senden": "Send test",
  "So richtest du es ein": "Setup instructions",
  "Die App „ntfy“ auf dem iPhone installieren.": "Install the ntfy app on your iPhone.",
  "Dort „Thema abonnieren“ wählen und das Thema von oben eintragen (Server ntfy.sh).": "Select Subscribe to topic and enter the topic above (server ntfy.sh).",
  "Hier „Benachrichtigungen aufs Handy senden“ einschalten, speichern und „Test senden“ drücken.": "Enable phone notifications here, save and select Send test.",
  "Bei ntfy.sh laufen die Meldungen über einen öffentlichen Dienst. Wer das Thema kennt, kann mitlesen; deshalb ist es zufällig erzeugt. Ein eigener ntfy-Server mit Zugriffstoken geht ebenso.": "ntfy.sh is public. Anyone who knows the random topic can read messages. You can also use your own ntfy server with an access token.",
  "Zuletzt gesendet": "Last sent",
  "Status wird geladen …": "Loading status …",
  "Referenzdaten": "Reference data",
  "Fehlertexte": "Fault descriptions",
  "BMW-Servicecode-Referenz": "BMW service code reference",
  "Code, Name oder Namensraum": "Code, name or namespace",
  "Servicecodes suchen": "Search service codes",
  "Nach Referenzstatus filtern": "Filter by reference status",
  "Extern dokumentiert": "Externally documented",
  "Unbekannt": "Unknown",
  "Mehrdeutig": "Ambiguous",
  "Reserviert": "Reserved",
  "Ungeprüft": "Unverified",
  "Unbekannte Codes exportieren": "Export unknown codes",
  "Referenz importieren": "Import reference",
  "Protokolle": "Logs",
  "Diagnoseberichte auf GitHub": "Diagnostic reports on GitHub",
  "Technischer Diagnosezustand (Status, Zeiten, Versionen) in ein privates Repository.": "Technical diagnostic state (status, times and versions) in a private repository.",
  "Privates Repository": "Private repository",
  "Konto/Repository": "Account/repository",
  "Fine-grained GitHub-Token": "Fine-grained GitHub token",
  "Automatische Übertragung freigeben": "Enable automatic transfer",
  "Serverprotokoll": "Server log",
  "Herunterladen": "Download",
  "Neue BMW-MGU mit Tailscale-Adresse": "Pair a new BMW MGU at Tailscale address",
  "koppeln? Die Kopplung erfolgt nur nach deiner ausdrücklichen Bestätigung.": "? Pairing requires your explicit confirmation.",
  "Erfolgreich gekoppelt:": "Paired successfully:",
  "Dein Browser hat das dauerhafte Login nicht angenommen. Du bist für diesen Tab angemeldet.": "Your browser did not accept persistent sign-in. You are signed in for this tab.",
  "Veraltet": "Outdated",
  "keine Daten": "no data",
  "Keine Reifendaten empfangen.": "No tyre data received.",
  "vorne links": "front left",
  "vorne rechts": "front right",
  "hinten links": "rear left",
  "hinten rechts": "rear right",
  "Druckhinweis": "Pressure warning",
  "Soll": "Target",
  "Abweichung": "Deviation",
  "bar in 7 Tagen": "bar over 7 days",
  "Veraltet ·": "Outdated ·",
  "Gelesen ·": "Read ·",
  "Noch keine Werte.": "No readings yet.",
  "Ruß": "Soot",
  "Asche": "Ash",
  "Seit Regeneration": "Since regeneration",
  "Ø Abstand": "Average interval",
  "Temperatur": "Temperature",
  "Noch keine Regeneration erkannt.": "No regeneration detected yet.",
  "Ruß vorher": "Previous soot load",
  "aktuell vorhanden": "currently present",
  "Warnanzeige angefordert": "Warning lamp requested",
  "vorläufig": "pending",
  "bestätigt": "confirmed",
  "Historie": "History",
  "aktuelle Check-Control-Meldungen ·": "active Check Control messages ·",
  "Fehlercodes im Fehlerspeicher": "stored fault codes",
  "Fehlerbeschreibung nicht verfügbar": "Fault description unavailable",
  "Lokale Fehlertextdatenbank fehlt": "Local fault catalog missing",
  "Lokale Fehlertextdatenbank konnte nicht geladen werden": "Could not load local fault catalog",
  "Geprüfte ECU-/SGBD-Identität fehlt": "Verified ECU/SGBD identity missing",
  "Fehlertextzuordnung nicht eindeutig": "No unique fault description for this ECU",
  "Code für diese ECU-Identität nicht im Katalog": "Code not listed for this ECU",
  "Steuergerätespezifisch zugeordnet": "Exact ECU match",
  "Übereinstimmung in der ECU-Familie": "ECU family consensus",
  "Über die gemeldeten Fehlercodes zugeordnet": "Matched by the reported fault codes",
  "Übereinstimmung an der Diagnoseadresse": "Diagnostic address consensus",
  "Allgemeiner Referenztext – ECU-Zuordnung nicht bestätigt": "General reference text – ECU not confirmed",
  "Kein Referenztext verfügbar": "No reference text available",
  "Keine Zusatzdaten": "No additional data",
  "Vom Fahrzeug gemeldet, vollständige Liste steht noch aus.": "Reported by vehicle. Waiting for the full list.",
  "Noch keine vollständige Meldungsliste vom Fahrzeug.": "No complete message list from vehicle yet.",
  "Stand": "As of",
  "(Auto aus, letzte Liste)": "(vehicle off, last list)",
  "Keine aktiven Meldungen · Stand": "No active messages · as of",
  "Kritisch": "Critical",
  "Warnung": "Warning",
  "Meldung": "Message",
  "Seit": "Since",
  "Beschreibung und technische Details": "Description and technical details",
  "× erfasst seit": "× recorded since",
  "Technischer Abfragestatus": "Technical query status",
  "Listenabruf fehlgeschlagen.": "Failed to retrieve list.",
  "Provider bzw. Listenquelle nicht verfügbar.": "Provider or list source unavailable.",
  "Letzte vollständige Liste ist veraltet.": "Last complete list is outdated.",
  "Vollständige Liste noch nicht empfangen.": "Complete list not yet received.",
  "MGU erreichbar": "MGU reachable",
  "MGU-Status:": "MGU status:",
  "Diagnosedienst erreichbar": "Diagnostic service reachable",
  "Diagnosedienst nicht verfügbar": "Diagnostic service unavailable",
  "Keine Rückmeldung vom Diagnosedienst": "No response from diagnostic service",
  "Abfrage läuft": "Query in progress",
  "Noch kein Verlauf.": "No history yet.",
  "empfangen · Aktivstatus unbekannt": "received · active state unknown",
  "bestätigt aktiv": "confirmed active",
  "bestätigt erloschen": "confirmed cleared",
  "Archiv": "Archive",
  "fest integrierte Diagnosecodes": "built-in diagnostic codes",
  "Katalog nicht verfügbar": "Catalog unavailable",
  "Fehlercodes im Fehlerspeicher · davon": "stored fault codes ·",
  "Noch kein DTC-Scan": "No DTC scan yet",
  "Letzter Versuch": "Last attempt",
  "fehlgeschlagen:": "failed:",
  "Noch nicht ausgelesen. Das passiert bei jedem Fahrzeugstart einmal automatisch.": "No scan yet. The vehicle is scanned automatically at each start.",
  "Ausgelesen": "Read",
  "Codes aus": "codes from",
  "Steuergeräten": "control units",
  "· letzter Versuch fehlgeschlagen:": "· last attempt failed:",
  "Keine passenden Fehlercodes.": "No matching fault codes.",
  "Fehlerspeicher leer.": "Fault memory empty.",
  "Ohne Antwort oder abgelehnt:": "No response or rejected:",
  "Keine.": "None.",
  "· zuletzt": "· last seen",
  "· seit": "· since",
  "im Scan nicht mehr gemeldet": "no longer reported in scans",
  "· im letzten Scan nicht beobachtet": "· not seen in last scan",
  "Liest … (bis 90 s)": "Reading … (up to 90 s)",
  "Fehlerspeicher ausgelesen.": "Fault memory read.",
  "gespeichert (leer lassen = behalten)": "saved (leave blank to keep)",
  "Noch nichts gesendet.": "Nothing sent yet.",
  "Fehler:": "Error:",
  "Hintergrundabfrage zuletzt erfolgreich": "Last successful background query",
  "Zuletzt erreichbar": "Last reachable",
  "Gespeichert.": "Saved.",
  "Test gesendet. Kommt er auf dem Handy an?": "Test sent. Did it arrive on your phone?",
  "[ChatGPT-Import]": "[ChatGPT import]",
  "Du": "You",
  "Assistent": "Assistant",
  "ChatGPT-Plus-Anmeldung aktiv": "ChatGPT Plus signed in",
  "– Nutzung über das Abo, kein zusätzlicher API-Schlüssel.": "– using your subscription without an extra API key.",
  "ChatGPT-Konto angemeldet, Planfreigabe fehlt. OAuth-Anmeldung erneut durchführen.": "Signed in but plan access is missing. Repeat OAuth sign-in.",
  "ChatGPT-Plan nicht verbunden. OAuth-Anmeldung auf dem Raspberry Pi über Termius starten.": "No ChatGPT plan connected. Start OAuth sign-in on your Pi via Termius.",
  "Planstatus unbekannt:": "Plan status unknown:",
  "OpenAI wird angefragt ...": "Contacting OpenAI ...",
  "Freigabe im Reiter „Freigaben“ erforderlich.": "Approval required in the Approvals tab.",
  "Antwort erhalten": "Reply received",
  "MGU-Status abfragen": "Query MGU status",
  "Verzeichnis auflisten": "List directory",
  "Datei abrufen": "Retrieve file",
  "Shell-Befehl (root)": "Shell command (root)",
  "Fahrzeugfunktion": "Vehicle function",
  "Fehlerspeicher auslesen": "Read fault memory",
  "MGU-Apps auflisten": "List MGU apps",
  "App-Logs und Fehler lesen": "Read app logs and errors",
  "Steuergerät lesen": "Read ECU",
  "Steuergerät steuern (verändert das Auto)": "Control ECU (changes vehicle)",
  "· Kennung": "· identifier",
  "Wartet auf Freigabe": "Waiting for approval",
  "Läuft": "Running",
  "Fehlgeschlagen": "Failed",
  "Abgelehnt": "Rejected",
  "Abgelaufen": "Expired",
  "Zeilen": "lines",
  "Vorschlag von Claude. Nach deiner Freigabe wird das Ergebnis an Claude übermittelt.": "Proposed by Claude. Once approved, the result is sent to Claude.",
  "⚠ Verändert ein Steuergerät. Wird nie automatisch freigegeben und nur im Stand ausgeführt. Prüfe Befehl und Begründung.": "⚠ Changes an ECU. Never automatically approved. Only run when stationary. Check the command and reason.",
  "⚠ Spricht den Diagnosekanal direkt an. Wird nie automatisch freigegeben.": "⚠ Directly accesses the diagnostic channel. Never automatically approved.",
  "Einmalig freigeben": "Approve once",
  "Ablehnen": "Reject",
  "Auftrag ausgeführt.": "Task completed.",
  "Auftrag abgelehnt.": "Task rejected.",
  "Ergebnis anzeigen": "Show result",
  "Fehler anzeigen": "Show error",
  "Keine offenen Freigaben.": "No pending approvals.",
  "Auftrag erstellt. Bitte prüfen und freigeben.": "Task created. Review and approve it.",
  "Diagnosemodus bis": "Diagnostic mode until",
  "Aktiv bis": "Active until",
  "Uhr": "local time",
  "Diagnosemodus beenden": "Stop diagnostic mode",
  "Adresse unbekannt: https://<name>.ts.net/mcp": "Unknown address: https://<name>.ts.net/mcp",
  "Keine offene Verbindungsanfrage.": "No pending connection requests.",
  "Rückleitung an": "Redirect to",
  "· gültig bis": "· valid until",
  "Verbindung erlauben": "Allow connection",
  "Verbindung erlaubt. Claude übernimmt in wenigen Sekunden.": "Connection allowed. Claude will connect in a few seconds.",
  "Verbindung abgelehnt.": "Connection rejected.",
  "Noch kein Client verbunden.": "No clients connected yet.",
  "verbunden seit": "connected since",
  "· zuletzt aktiv": "· last active",
  "Zugang widerrufen": "Revoke access",
  "Zugang widerrufen.": "Access revoked.",
  "Tailscale meldet:": "Tailscale reports:",
  "– Der Zustand von Port 443 ist unbekannt. Häufige Ursachen: fehlende Operator-Rechte des Dienstes oder Funnel ist im Tailnet noch nicht freigeschaltet (siehe README-CLAUDE-MCP.md).": "– Port 443 status unknown. Check service operator permissions and Funnel availability in your Tailnet (README-CLAUDE-MCP.md).",
  "Port 443 ist bis zum Ende des Diagnosemodus öffentlich erreichbar. Öffentliche Anfragen kommen nur an die MCP-Adresse, nie an Website oder Login.": "Port 443 is public until diagnostic mode ends. Public requests only reach MCP, never the dashboard or login.",
  "Port 443 ist nur in deinem Tailnet erreichbar. Mit dem Start des Diagnosemodus wird er geöffnet.": "Port 443 is currently private. Starting diagnostic mode opens it publicly.",
  "Aus: Dieser Server ändert nichts an Tailscale. Ohne Funnel erreicht nur ein Client in deinem Tailnet (z. B. Claude Code) die Adresse.": "Off: This server will not change Tailscale. Without Funnel, only Tailnet clients such as Claude Code can connect.",
  "Claude bittet um eine Freigabe.": "Claude requests approval.",
  "Neue Freigabe wartet.": "New approval pending.",
  "Diagnosemodus beendet. Der MCP-Zugang ist geschlossen.": "Diagnostic mode stopped. MCP access closed.",
  "Diagnosemodus gestartet.": "Diagnostic mode started.",
  "Tailscale wird eingestellt ...": "Configuring Tailscale ...",
  "Adresse kopiert.": "Address copied.",
  "Kopieren nicht möglich – Adresse ist markiert.": "Copy unavailable – address selected.",
  "MGU verbunden": "MGU connected",
  "Manuelle Diagnose": "Manual diagnostics",
  "Noch keine Berichte.": "No reports yet.",
  "JSON herunterladen": "Download JSON",
  "Der Befehl ist zu lang (maximal 16000 Zeichen).": "Command too long (maximum 16000 characters).",
  "Unbekannter Fehler": "Unknown error",
  "MGU-Kopplung ungültig. Bitte erneut verbinden.": "Invalid MGU pairing. Reconnect.",
  "MGU nicht erreichbar oder Anfrage abgelehnt:": "MGU unreachable or request rejected:",
  "Prüfen …": "Checking …",
  "Verbindung:": "Connection:",
  "Verbindung unklar": "Connection uncertain",
  "Gib zuerst einen Befehl ein.": "Enter a command first.",
  "Nicht ausgeführt:": "Not executed:",
  "Läuft …": "Running …",
  "(keine Ausgabe)": "(no output)",
  "Zeitlimit erreicht": "Timed out",
  "Beendet durch": "Terminated by",
  "Exit-Code": "Exit code",
  "· Ausgabe gekürzt": "· output truncated",
  "FEHLER:": "ERROR:",
  "Befehl eingetragen.": "Command inserted.",
  "Terminalverlauf geleert.": "Terminal history cleared.",
  "Kopieren fehlgeschlagen:": "Copy failed:",
  "Terminalverlauf als TXT gespeichert.": "Terminal history saved as TXT.",
  "eigene Angabe": "manual entry",
  "vom Fahrzeug": "from vehicle",
  "aus Serviceeintrag": "from service record",
  "Überfällig": "Overdue",
  "Bald fällig": "Due soon",
  "In Ordnung": "OK",
  "Tag": "day",
  "Tagen": "days",
  "drüber)": "overdue)",
  "(in": "(in",
  "(noch": "(remaining",
  "Fahrzeug · veraltet": "Vehicle · outdated",
  "Fahrzeug ·": "Vehicle ·",
  "Quelle unbekannt": "Source unknown",
  "Eigene Angabe:": "Manual entry:",
  "Wartungsplan: eigene Angabe": "Maintenance schedule: manual entry",
  "Fahrzeugdaten verbunden": "Vehicle data connected",
  "Fahrzeug nicht erreichbar": "Vehicle unreachable",
  "Letzter Empfang": "Last received",
  "Noch keine Einträge.": "No entries yet.",
  "Neue Wartungsart": "New maintenance type",
  "Noch": "Remaining",
  "überfällig": "overdue",
  "Bei": "At",
  "Nächster fälliger Service": "Next service due",
  "· veraltet": "· outdated",
  "· Wartungsplan": "· schedule",
  "fällig": "due",
  "mit unbekannter Fälligkeit": "with unknown due date",
  "Wartungsprofil auswählen, um Standardintervalle anzulegen.": "Select a maintenance profile to create default intervals.",
  "Monate": "months",
  "Letzter Wechsel unbekannt": "Last change unknown",
  "Fälligkeit unbekannt": "Due date unknown",
  "Fällig": "Due",
  "Durch BMW-Servicehistorie bestätigt": "Confirmed by BMW service history",
  "Durch eigene Wartung bestätigt": "Confirmed by manual maintenance record",
  "Aus Servicehistorie abgeleitet": "Based on service history",
  "Aus Erstzulassung geschätzt": "Estimated from first registration",
  "Manuell festgelegt": "Set manually",
  "Regulärer BMW-Service am": "Regular BMW service on",
  "Zuletzt": "Last",
  "Eigene Wartung": "Personal maintenance",
  "Vorsorgeintervall": "Preventive interval",
  "Intervall": "Interval",
  "Geschätzte km-Grenze": "Estimated mileage limit",
  "Keine Serviceeinträge vorhanden.": "No service records available.",
  "Gelöschte Wartungsart": "Deleted maintenance type",
  "BMW + lokal": "BMW + local",
  "Händler": "Dealer",
  "Enthält extern dokumentierte ServiceHistory-Zuordnungen": "Includes externally documented service history mappings",
  "Lokale Ergänzung ·": "Local addition ·",
  "Bearbeiten": "Edit",
  "Letzte fünf Serviceeinträge anzeigen": "Show last five service records",
  "Verteilergetriebeöl": "Transfer case oil",
  "Wartungsprofil gespeichert.": "Maintenance profile saved.",
  "BMW-Servicebedarf": "BMW service requirements",
  "Fehlerspeicher": "Fault memory",
  "Fahrtenbuch (Notifier-Abos)": "Trip log (notifier subscriptions)",
  "MGU derzeit nicht erreichbar. Fahrzeug möglicherweise ausgeschaltet oder im Standby.": "MGU unreachable. Vehicle may be off or on standby.",
  "MGU-Verbindung nicht eingerichtet.": "MGU connection not configured.",
  "Agent hat mit einem HTTP-Fehler geantwortet.": "Agent returned an HTTP error.",
  "Agent-Antwort konnte nicht verarbeitet werden.": "Could not process agent response.",
  "MGU-Agent erreichbar": "MGU agent reachable",
  "MGU-Verbindung noch nicht geprüft.": "MGU connection not checked yet.",
  "Datenstruktur oder Datentyp nicht erkannt": "Unknown data structure or type",
  "BMW-Qualifier meldet keinen gültigen Wert": "BMW qualifier indicates invalid value",
  "Messwert ungültig": "Invalid measurement",
  "Antwort nicht auswertbar": "Unreadable response",
  "Getter nicht im Manifest freigegeben": "Getter not allowed by manifest",
  "Wartet auf den SOME/IP-Provider": "Waiting for SOME/IP provider",
  "Getter in der installierten Proxy-Konfiguration fehlt": "Getter missing from installed proxy configuration",
  "Getter antwortet nicht erfolgreich": "Getter request failed",
  "Provider nicht erreichbar": "Provider unreachable",
  "Subscription fehlgeschlagen": "Subscription failed",
  "Snapshot empfangen ·": "Snapshot received ·",
  "Übertragung unterbrochen oder noch ungeprüft": "Transfer interrupted or unchecked",
  "Vehicle Data installiert": "Vehicle Data installed",
  "unbestätigt": "unconfirmed",
  "Snapshot-Version": "Snapshot version",
  "Snapshot geschrieben": "Snapshot written",
  "Snapshotzeit fehlt": "Missing snapshot time",
  "Agent übertragen": "Agent sent",
  "Agent-Zeit fehlt": "Missing agent timestamp",
  "Pi empfangen": "Pi received",
  "Pi Diagnose gespeichert": "Pi diagnostics saved",
  "Pi Speicherung nicht bestätigt": "Pi storage unconfirmed",
  "Letzte vollständige Liste": "Last complete list",
  "Elemente": "items",
  "gültig": "valid",
  "vollständig übernommen": "fully applied",
  "kein vollständiger Abgleich": "incomplete synchronisation",
  "Konfiguration fehlt oder ist ungültig": "Configuration missing or invalid",
  "Konfiguration geladen": "Configuration loaded",
  "SOME/IP-Bibliothek fehlt": "SOME/IP library missing",
  "Getter fehlt": "Getter missing",
  "entfällt": "not applicable",
  "läuft": "running",
  "nach 3 Fehlern pausiert": "paused after 3 errors",
  "wartet auf Provider": "waiting for provider",
  "Manifest Lesen": "Read manifest",
  "Methode im Manifest": "Method in manifest",
  "Initialabruf": "Initial query",
  "Letzter Abruf": "Last query",
  "Getter-Fehler": "Getter error",
  "Provider beim Fehler": "Provider at failure",
  "Dekodierung:": "Decoding:",
  "Abo": "Subscription",
  "Antwort": "Response",
  "Dekodiert": "Decoded",
  "Nutzbytes": "Payload bytes",
  "RAM/EEPROM weichen ab": "RAM/EEPROM mismatch",
  "Nur FEPM-Historie": "FEPM history only",
  "Fehler in Folge": "Consecutive errors",
  "Letzter Erfolg": "Last success",
  "Schnittstelle verfügbar": "Interface available",
  "Schnittstelle nicht bestätigt": "Interface unconfirmed",
  "Empfangen": "Received",
  "Gültig": "Valid",
  "Datensätze": "Records",
  "Letzte Antwort nicht auswertbar": "Last response unreadable",
  "Letzter Fehler ·": "Last error ·",
  "Noch keine Rückmeldung": "No response yet",
  "Live-Daten nicht abrufbar:": "Live data unavailable:",
  "Bitte den Kilometerstand als ganze Zahl eingeben.": "Enter mileage as a whole number.",
  "Kilometerstand gespeichert.": "Mileage saved.",
  "Wartungsart gespeichert.": "Maintenance type saved.",
  "Serviceeintrag gespeichert.": "Service record saved.",
  "Wirklich löschen?": "Really delete?",
  "Schon in der Bibliothek, unverändert.": "Already in library, unchanged.",
  "Als Log gespeichert.": "Saved as log.",
  "In die Bibliothek geholt.": "Added to library.",
  "Öffnen": "Open",
  "Übertragung an den Download-Manager übergeben.": "Transfer passed to download manager.",
  "Download wurde unvollständig übertragen": "Incomplete download",
  "Datei vollständig an den Browser übertragen.": "File delivered to browser.",
  "Auf Pi speichern": "Save on Pi",
  "Keine passenden Einträge.": "No matching entries.",
  "Einträge konnten nicht gelesen werden.": "Could not read entries.",
  "Nächste Seite": "Next page",
  "Suchgrenze erreicht. Gib einen genaueren Suchbegriff ein.": "Search limit reached. Use a more specific term.",
  "Lade": "Loading",
  "Name des Favoriten": "Favourite name",
  "Wähle einen Favoriten.": "Select a favourite.",
  "Neuer Name": "New name",
  "Favorit „": "Delete favourite “",
  "“ löschen?": "”?",
  "Wird geholt": "Retrieving",
  "Gespeichert": "Saved",
  "Ignoriert": "Ignored",
  "Noch keine gefundenen Logs.": "No logs discovered yet.",
  "gefunden von": "found by",
  "Neu holen": "Fetch again",
  "Hinzufügen": "Add",
  "Ignorieren": "Ignore",
  "Gefundene Logs werden automatisch geholt.": "Discovered logs are retrieved automatically.",
  "Gefundene Logs holst du per Klick.": "Click to retrieve discovered logs.",
  "Keine Treffer.": "No results.",
  "Noch keine Dateien.": "No files yet.",
  "Datei analysieren:": "Analyse file:",
  "Datei auswählen": "Select file",
  "Maximal 8 MiB": "Maximum 8 MiB",
  "Datei hochgeladen": "File uploaded",
  "Öffne die Datei conversations.json aus deinem ChatGPT-Datenexport.": "Open conversations.json from your ChatGPT export.",
  "Ohne Titel": "Untitled",
  "Textnachrichten": "text messages",
  "passende Chats. ChatGPT-Projektzuordnung ist im Export nicht garantiert; bitte nur deine gewünschten MGU-Chats auswählen.": "matching chats. Project assignments may be missing. Select only your desired MGU chats.",
  "Export zu groß (>120 MiB). Bitte auf einem Computer einen kleineren JSON-Auszug erstellen.": "Export too large (>120 MiB). Create a smaller JSON extract on a computer.",
  "Keine conversations.json erkannt": "No conversations.json detected",
  "Importfehler:": "Import error:",
  "Bitte zunächst gewünschte Chats markieren.": "Select chats first.",
  "ChatGPT-Import": "ChatGPT import",
  "Chats importiert.": "chats imported.",
  "Du kannst sie im Auswahlfeld öffnen und lokal weiterführen.": "Open them in the selector to continue locally.",
  "Chat(s) ausgewählt. Ein Export darf höchstens 25 Chats enthalten.": "chats selected. Maximum 25 per export.",
  "Lokale Kopie zuletzt erstellt:": "Last local copy:",
  "Noch keine lokale Exportkopie vorhanden.": "No local export yet.",
  "Auto-Export:": "Auto export:",
  "Chats konnten nicht geladen werden:": "Could not load chats:",
  "Bitte 1 bis 25 Chats markieren.": "Select 1 to 25 chats.",
  "Export wird zusammengestellt ...": "Preparing export ...",
  "BMW AI Chats für ChatGPT": "BMW AI chats for ChatGPT",
  "Datei geteilt. Du kannst sie im gewünschten ChatGPT-Projekt als Kontext hochladen.": "File shared. Upload it to your ChatGPT project for context.",
  "Teilen abgebrochen. Keine Daten an ChatGPT übermittelt.": "Sharing cancelled. No data sent to ChatGPT.",
  "Datei heruntergeladen. Öffne dein ChatGPT-Projekt und füge sie dem gewünschten Chat als Anhang hinzu.": "File downloaded. Attach it to the desired chat in your ChatGPT project.",
  "Export fehlgeschlagen:": "Export failed:",
  "Lokale automatische Exportkopie aktiviert (keine Cloud-Übertragung).": "Local automatic export enabled (no cloud transfer).",
  "Lokale Exportkopie wird nicht mehr automatisch aktualisiert.": "Local export will no longer update automatically.",
  "Lokalen Chat-Snapshot heruntergeladen.": "Local chat snapshot downloaded.",
  "Gespeicherte Auto-Update-Einstellung wird geladen ...": "Loading saved auto-update preference ...",
  "Einstellung konnte nicht gelesen werden. Bitte Dateirechte auf dem Pi prüfen.": "Could not read settings. Check file permissions on the Pi.",
  "Automatische Updates sind auf dem Pi gespeichert und aktiviert.": "Automatic updates saved and enabled on the Pi.",
  "Automatische Updates sind auf dem Pi gespeichert und deaktiviert.": "Automatic updates saved and disabled on the Pi.",
  "Letzte Prüfung": "Last check",
  "Nächste": "Next",
  "Erste Prüfung etwa 2 Minuten nach dem Start des Pi-Servers.": "First check about 2 minutes after Pi server startup.",
  "Automatische Updates: Zustand konnte nicht geladen werden (": "Automatic updates: Could not load state (",
  "GitHub wird jetzt geprüft ...": "Checking GitHub now ...",
  "Updateprüfung fehlgeschlagen:": "Update check failed:",
  "Bitte ein Update-ZIP auswählen.": "Select an update ZIP.",
  "Update-ZIP darf maximal 3 MiB groß sein.": "Maximum ZIP size is 3 MiB.",
  "Upload fehlgeschlagen": "Upload failed",
  "ZIP hochgeladen, noch nicht installiert.": "ZIP uploaded, not installed yet.",
  "Update-Upload:": "Update upload:",
  "Update zur Signaturprüfung und Installation vorgemerkt. Status danach aktualisieren.": "Update queued for signature verification and installation. Refresh status afterwards.",
  "Update nicht beauftragt.": "No update requested.",
  "Einstellung wird dauerhaft auf dem Pi gespeichert ...": "Saving setting on Pi ...",
  "Automatische Updates dauerhaft aktiviert.": "Automatic updates enabled permanently.",
  "Automatische Updates dauerhaft deaktiviert.": "Automatic updates disabled permanently.",
  "Automatische signierte Updates aktiviert.": "Automatic signed updates enabled.",
  "Automatische Updates deaktiviert.": "Automatic updates disabled.",
  "Automatische Updates:": "Automatic updates:",
  "Speichern fehlgeschlagen. Der bisherige Zustand wird erneut abgefragt.": "Failed to save. Reloading previous state.",
  "Vehicle Data aktiv": "Vehicle Data active",
  "Vehicle Data · Heartbeat veraltet": "Vehicle Data · stale heartbeat",
  "Vehicle Data nicht gefunden": "Vehicle Data not found",
  "Vehicle Data installiert · Snapshot fehlt": "Vehicle Data installed · missing snapshot",
  "Vehicle Data · Snapshot fehlerhaft": "Vehicle Data · invalid snapshot",
  "OAP-Speicher nicht erreichbar": "OAP storage unreachable",
  "Vehicle Data · Startstatus unbekannt": "Vehicle Data · startup status unknown",
  "Vehicle Data · Status unbekannt": "Vehicle Data · status unknown",
  "Wartet auf Fahrzeugwerte": "Waiting for vehicle readings",
  "Raspberry Pi online · Web-API erreichbar": "Raspberry Pi online · web API reachable",
  "MGU-Agent": "MGU agent",
  "nicht erreichbar": "unreachable",
  "ungeprüft": "unchecked",
  "Verbindungs- oder Anmeldefehler": "Connection or login error",
  "Zeitüberschreitung": "Timeout",
  "nicht konfiguriert": "not configured",
  "Letzter Snapshot mit Fahrzeugwerten ·": "Last snapshot with vehicle data ·",
  "Diagnose ·": "Diagnostics ·",
  "nicht verfügbar": "unavailable",
  "Letzter erfolgreicher Fehlerscan ·": "Last successful fault scan ·",
  "Web-API nicht erreichbar ·": "Web API unreachable ·",
  "GitHub bestätigt kein privates Ziel-Repository.": "GitHub did not confirm a private destination repository.",
  "GitHub hat einen unerwarteten Dateityp gemeldet.": "GitHub returned an unexpected file type.",
  "Die Verbindung oder das Speichern auf dem Pi ist fehlgeschlagen.": "Connection or storage on Pi failed.",
  "Automatik aktiv": "Automatic mode on",
  "Automatik aus": "Automatic mode off",
  "Übertragung läuft": "Transfer in progress",
  "Letzter bestätigter Bericht": "Last confirmed report",
  "GitHub antwortet mit HTTP": "GitHub responded with HTTP",
  "Auf dem Pi gespeichert": "Saved on Pi",
  "Token eingeben": "Enter token",
  "Datenbank": "Database",
  "Datenbank nicht geladen": "Database not loaded",
  "Mitgelieferte ServiceHistory-Referenz aktiv": "Built-in service history reference active",
  "Referenzeinträge": "reference entries",
  "extern dokumentiert": "externally documented",
  "Aktualisiert": "Updated",
  "Abfragen": "Queries",
  "80 von": "80 of",
  "Treffern. Suche oder Filter eingrenzen.": "matches. Narrow your search or filters.",
  "Bitte eine JSON-Datei bis 2 MiB auswählen.": "Select a JSON file up to 2 MiB.",
  "Referenzdaten aktualisiert.": "Reference updated.",
  "installiert. Neue Webseite verfügbar.": "installed. New dashboard available.",
  "Es gibt noch ungespeicherte Eingaben. Jetzt trotzdem neu laden?": "Unsaved changes. Reload anyway?",
  "Geschwindigkeit integriert": "Integrated speed",
  "Geschwindigkeit, lückenhaft": "Speed with gaps",
  "vollständig": "complete",
  "lückenhaft": "incomplete",
  "· läuft": "· running",
  "Noch keine Messwerte.": "No readings yet.",
  "Keine Fahrten in diesem Zeitraum.": "No trips during this period.",
  "Heute, je Fahrt": "Today, by trip",
  "Letzte sieben Tage": "Last seven days",
  "KW": "Week",
  "Letzte 30 Tage, je Kalenderwoche": "Last 30 days, by calendar week",
  "Gesamter Zeitraum, je Monat": "All time, by month",
  "Fahrstrecke": "Distance",
  "Ø Verbrauch": "Avg. consumption",
  "Fahrzeit": "Driving time",
  "Höchstgeschwindigkeit": "Top speed",
  "Verbrauch": "Consumption",
  "0 Uhr": "Midnight",
  "Uhrzeit": "Time",
  "Monat": "Month",
  "Noch keine Verbrauchswerte": "No consumption data yet",
  "Zeit": "Time",
  "· Temperaturen in °C": "· temperatures in °C",
  "· Getriebeöl vorläufig skaliert": "· transmission oil scaling provisional",
  "· keine Geschwindigkeitswerte, daher über die Zeit": "· no speed values, so shown over time",
  "Minute": "Minute",
  "· die MGU liest den Kraftstoffdurchfluss des Motorsteuergeräts (": "· the MGU reads the engine control unit's fuel flow (",
  "Werte), der Verbrauch erscheint nach der nächsten Fahrt": "values), consumption appears after the next trip",
  "· das Motorsteuergerät hat": "· the engine control unit did not answer the fuel flow request",
  "-mal nicht auf die Abfrage des Kraftstoffdurchflusses geantwortet": " times",
  "· Verbrauch aus dem Kraftstoffdurchfluss des Motorsteuergeräts (mit Standverbrauch)": "· consumption from the engine control unit's fuel flow (idling included)",
  "· der Bordcomputer hat der MGU noch keinen Momentanverbrauch gemeldet": "· the on-board computer has not sent a current consumption to the MGU yet",
  "· die MGU empfängt Verbrauchswerte (": "· the MGU receives consumption values (",
  "gültig), sie erscheinen nach der nächsten Fahrt": "valid), they appear after the next trip",
  "Einheit nicht l/100 km": "unit is not l/100 km",
  "ungültige Nachkommastellen": "invalid decimal places",
  "Wert ungültig": "invalid value",
  "außerhalb 0–99,9 l/100 km": "outside 0–99.9 l/100 km",
  "unbekanntes Format": "unknown format",
  "Meldungen verworfen:": "messages discarded:",
  "über 130 km/h": "above 130 km/h",
  "Noch keine Fahrt aufgezeichnet.": "No trips recorded yet.",
  "· Temperaturen in °C · Getriebeöl vorläufig skaliert": "· temperatures in °C · transmission oil scaling provisional",
  "Kühlmittel": "Coolant",
  "Motoröl": "Engine oil",
  "Getriebeöl": "Transmission oil",
  "Max. Motoröl": "Max. engine oil",
  "Max. Kühlmittel": "Max. coolant",
  "Max. Getriebeöl": "Max. transmission oil",
  "Für diese Fahrt liegen keine Temperaturwerte vor.": "No temperature data for this trip.",
  "Keine Geschwindigkeitswerte.": "No speed data.",
  "Keine Drehzahlwerte.": "No engine speed data.",
  "· Stand": "· as of",
  "Aufzeichnung aus": "Recording off",
  "Fahrt läuft": "Trip in progress",
  "Bereit": "Ready",
  "MGU wartet": "Waiting for MGU",
  "Daten aktuell": "Data current",
  "Abruf fehlgeschlagen": "Query failed",
  "Companion Agent ab 0.2.14 nötig": "Companion Agent 0.2.14 or newer required",
  "Vehicle Data ab 0.2.13 nötig": "Vehicle Data 0.2.13 or newer required",
  "Vehicle Data meldet sich noch nicht": "Vehicle Data has not responded yet",
  "zuletzt gespeichert": "last saved",
  "Pakete warten auf der MGU": "packets waiting on MGU",
  "Pakete wegen Pufferlimit gekürzt": "packets truncated due to buffer limit",
  "Datenbank:": "Database:",
  "MB von": "MB of",
  "Messwerte ·": "readings ·",
  "· Rohdaten seit": "· raw data since",
  "Skalierung belegt, am Fahrzeug noch nicht bestätigt": "Scaling documented, vehicle confirmation pending",
  "Rohwert, Skalierung unbekannt": "Raw value, unknown scaling",
  "am Fahrzeug bestätigt": "confirmed on vehicle",
  "Noch keine Fahrten aufgezeichnet. Die erste Fahrt erscheint, sobald Vehicle Data und der Companion Agent laufen und das Auto gefahren ist.": "No trips recorded yet. Trips appear after driving with Vehicle Data and Companion Agent running.",
  "Öl max.": "Max. oil",
  "Ende ausstehend": "End pending",
  "· Ende aus den letzten Daten (die MGU hat beim Abstellen kein Fahrtende mehr gemeldet)": "· end taken from the last data (the MGU sent no trip end when the car was switched off)",
  "Letzte Fahrt (außerhalb des Zeitraums) · Temperaturen in °C": "Last trip (outside selected period) · temperatures in °C",
  "Statistiken nicht verfügbar:": "Statistics unavailable:",
  "· läuft noch": "· still running",
  "· Start": "· start",
  "· Ende": "· end",
  "· Anfang nachträglich rekonstruiert": "· start reconstructed",
  "Strecke": "Distance",
  "In Bewegung": "Moving",
  "Stillstand": "Stationary",
  "Motorlaufzeit": "Engine runtime",
  "Leerlauf": "Idle",
  "Ø in Bewegung": "Moving average",
  "Ø gesamt": "Overall average",
  "Max. Drehzahl": "Max. engine speed",
  "°C nach": "°C after",
  "nicht erreicht": "not reached",
  "Datenqualität:": "Data quality:",
  "· Abdeckung Geschwindigkeit": "· speed coverage",
  "%, Drehzahl": "%, engine speed",
  "%, Temperaturen": "%, temperatures",
  "(davon": "(including",
  "Stillstand ohne neue Meldung fortgeführt)": "stationary time continued without new readings)",
  "· Strecke aus": "· distance from",
  "· Verbrauch vom Bordcomputer, vorläufig (ohne Standverbrauch)": "· provisional onboard fuel consumption (excludes idling)",
  "· Ende vom Auto noch nicht gemeldet, angezeigt bis zu den letzten Daten": "· vehicle has not reported trip end, showing latest data",
  "Diese Fahrt und ihre Messwerte endgültig löschen?": "Permanently delete this trip and its readings?",
  "Fahrt gelöscht.": "Trip deleted.",
  "Gespeichert. Die MGU übernimmt die Aufzeichnungseinstellungen bei der nächsten Verbindung.": "Saved. MGU will apply recording settings on the next connection.",
  "Alle Fahrten und Messwerte dieses Fahrzeugs löschen? Wartung und Fehlerspeicher bleiben erhalten.": "Delete all trips and readings for this vehicle? Maintenance and fault memory will be kept.",
  "Statistik zurückgesetzt.": "Statistics reset.",
  "An": "On",
  ": Jeder neue Auftrag von Claude oder aus dem Chat läuft sofort, auch Schreibbefehle als root.": ": Each new Claude or chat task runs immediately, including write commands as root.",
  "Lade …": "Loading …",
  "mit Fehlern im Log": "with log errors",
  "keine Fehler in den Logs": "no log errors",
  "ohne Zeit": "no timestamp",
  "kein Log": "no log",
  "Abstürze ·": "crashes ·",
  "Warnungen": "Warnings",
  "läuft (PID": "running (PID",
  "läuft nicht": "not running",
  "Abstürze": "Crashes",
  ") · gelesen": ") · read",
  "Kennungen aus": "identifiers from",
  "PRG-Dateien · importiert": "PRG files · imported",
  "Steuergeräten": "control units",
  "Steuergeräte aus der eingebauten Liste": "control units from the built-in list",
  "eigene PRG-Liste importiert": "own PRG list imported",
  "Eingebaute Funktionsliste wird geladen …": "Loading the built-in function list …",
  "Steuergeräte noch nicht identifiziert: Fehlerspeicher einmal auslesen. Bis dahin Lesen nur als Rohbytes.": "Control units not identified yet: read the fault memory once. Until then reading returns raw bytes only.",
  "PRG-Liste nicht geladen. Lesen geht trotzdem mit Adresse und Kennung, dann nur als Rohbytes.": "PRG list missing. Reading by address and identifier still works, returning raw bytes only.",
  "Antwort:": "Response:",
  "Abgelehnt: NRC 0x": "Rejected: NRC 0x",
  "keine Antwort": "no response",
  "Rohbytes:": "Raw bytes:",
  "(roh": "(raw",
  "Extended Session abgelehnt": "Extended session rejected",
  "Lese": "Reading",
  "Suche …": "Searching …",
  "Nichts gefunden.": "Nothing found.",
  "(Adresse unbekannt)": "(unknown address)",
  "mehrere Felder": "multiple fields",
  "Lesen": "Read",
  "Steuern …": "Controlling …",
  "Bitte zuerst die CSV wählen.": "Select a CSV first.",
  "Importiere …": "Importing …",
  "Kennungen importiert.": "identifiers imported.",
  "Bitte bestätigen, dass du weißt, was der Befehl bewirkt.": "Confirm that you understand what this command does.",
  "Sende": "Sending",
  "Steuerbefehl": "Control command",
  "neu": "new",
  "nach": "after",
  "zuletzt": "last seen",
  "erstmals": "first seen",
  "erreichbar": "reachable",
  "ja": "yes",
  "nein": "no",
  "seit": "since",
  "heute": "today",
  "jetzt": "now",
  "aus": "off",
  "fehlgeschlagen": "failed",
  "zugestellt": "delivered",
  "unbekannt": "unknown",
  "bis": "until",
  "von": "of",
  "vor": "before",
  "STATISTIK LÖSCHEN": "DELETE STATISTICS"
};
function tr(value){
 const key=value.trim();
 return uiLanguage==='en'&&Object.hasOwn(english,key)?value.replace(key,()=>english[key]):value;
}
// Only translate the original HTML and explicit UI literals, never user or vehicle content.
document.documentElement.lang=uiLanguage;
if(uiLanguage==='en'){
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode())walker.currentNode.nodeValue=tr(walker.currentNode.nodeValue);
 for(const attr of ['title','placeholder','aria-label','alt']){
  for(const node of document.querySelectorAll('['+attr+']'))node.setAttribute(attr,tr(node.getAttribute(attr)));
 }
}

// ----- Grundlagen -----
let token=sessionStorage.getItem('bmw-ai-token')||'',conversationId='',currentTab='chat';
function authHeaders(){return token==='cookie'?{'x-bmw-ai-client':'1'}:{authorization:'Bearer '+token,'x-bmw-ai-client':'1'};}
const $=s=>document.getElementById(s);
const txt=(tag,value,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=String(value);return e;};
let noticeTimer=null;
function notice(s){
 const n=$('notice');n.textContent=s;n.classList.toggle('is-visible',!!s);
 clearTimeout(noticeTimer);if(s)noticeTimer=setTimeout(()=>n.classList.remove('is-visible'),7000);
}
async function api(endpoint,method='GET',data,raw){
 const headers=authHeaders();headers['x-ui-language']=uiLanguage;if(data&&!raw)headers['content-type']='application/json';
 const res=await fetch('/api/v1'+endpoint,{method,headers,body:raw?data:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(endpoint==='/faults/read'?110000:60000)});
 const result=await res.json().catch(()=>({error:'Invalid response'}));
 if(!res.ok)throw Error(result.error||'HTTP '+res.status);
 return result;
}
const clock=iso=>new Date(iso).toLocaleTimeString(uiLocale,{hour:'2-digit',minute:'2-digit'});
const stamp=iso=>iso?new Date(iso).toLocaleString(uiLocale,{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
function triggerFileDownload(blob,filename){
 const u=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(u),30000);
}
async function authenticatedDownload(path,name){
 try{const r=await fetch('/api/v1'+path,{headers:authHeaders()});if(!r.ok)throw Error('HTTP '+r.status);triggerFileDownload(await r.blob(),name);}
 catch(e){notice(e.message);}
}

// ----- MGU-Kopplung per QR-Link (/pair?ip=…&code=…) -----
const pairParams=new URLSearchParams(location.search);
const pendingPair=(location.pathname==='/pair'&&/^[0-9a-f]{32}$/.test(pairParams.get('code')||'')&&/^100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.(?:\d{1,3}\.)\d{1,3}$/.test(pairParams.get('ip')||''))?{ip:pairParams.get('ip'),code:pairParams.get('code')}:null;
if(location.pathname==='/pair')history.replaceState(null,'','/');
function renderPair(){const panel=$('pairPanel');panel.hidden=!pendingPair;if(pendingPair){$('pairDescription').textContent=tr('Neue BMW-MGU mit Tailscale-Adresse ')+pendingPair.ip+tr(' koppeln? Die Kopplung erfolgt nur nach deiner ausdrücklichen Bestätigung.');}}
$('pairButton').onclick=async()=>{if(!pendingPair||!token)return;const btn=$('pairButton');btn.disabled=true;try{const d=await api('/pair','POST',pendingPair);$('pairDescription').textContent=tr('Erfolgreich gekoppelt: ')+d.host;$('pairError').textContent='';btn.hidden=true;await refreshStatus();}catch(e){$('pairError').textContent=e.message;btn.disabled=false;}};

// ----- Anmeldung -----
let pollTimer=null;
function show(){
 $('login').hidden=!!token;$('shell').hidden=!token;$('logout').hidden=!token;
 if(!token){clearInterval(pollTimer);pollTimer=null;$('diagPill').hidden=true;return;}
 const resumeConvo=sessionStorage.getItem('bmw-ai-resume-conversation');
 const resumeTab=sessionStorage.getItem('bmw-ai-resume-tab')||(/^#[a-z-]+$/.test(location.hash)?location.hash.slice(1):'');
 if(resumeConvo)conversationId=resumeConvo;
 refreshConvos();refreshJobs();refreshPlanStatus();refreshDiagMode();refreshFiles();
 // Der erste Reiter der Leiste ist die Startseite.
 if(!resumeTab&&!pendingPair)api('/ui/tabs').then(o=>{applyTabOrder(o);if(currentTab==='chat'&&o.main[0])openTab(o.main[0]);}).catch(()=>{});
 // Hält Freigabe-Zähler und Diagnosemodus aktuell, auch wenn Claude im Hintergrund etwas vorschlägt.
 if(!pollTimer)pollTimer=setInterval(()=>{if(!document.hidden)refreshDiagMode();},5000);
 if(resumeTab){
  openTab(resumeTab);
  sessionStorage.removeItem('bmw-ai-resume-tab');
  sessionStorage.removeItem('bmw-ai-resume-conversation');
 }
 if(pendingPair){openTab('diag');renderPair();}
}
async function postLogin(remember){
 const r=await fetch('/api/v1/login',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json','x-bmw-ai-client':'1'},body:JSON.stringify({password:$('password').value,remember,plainHttp:location.protocol==='http:'})});
 const d=await r.json();if(!r.ok)throw Error(d.error);return d;
}
$('loginButton').onclick=async()=>{
 const button=$('loginButton');button.disabled=true;
 try{
  let d=await postLogin($('rememberMe').checked),hint='';
  if(d.remembered){
   // Das dauerhafte Login ist ein Cookie (über http://<Tailnet-IP> eine eigene Variante ohne
   // Secure). Prüfen, ob der Browser es angenommen hat; sonst normal für diesen Tab anmelden.
   const kept=await fetch('/api/v1/session',{credentials:'same-origin',headers:{'x-bmw-ai-client':'1'}}).then(r=>r.ok).catch(()=>false);
   if(!kept){d=await postLogin(false);hint=tr('Dein Browser hat das dauerhafte Login nicht angenommen. Du bist für diesen Tab angemeldet.');}
  }
  token=d.remembered?'cookie':d.token;
  if(d.remembered)sessionStorage.removeItem('bmw-ai-token');else sessionStorage.setItem('bmw-ai-token',token);
  $('password').value='';$('loginError').textContent='';show();if(hint)notice(hint);
 }catch(e){$('loginError').textContent=e.message;}
 finally{button.disabled=false;}
};
$('password').onkeydown=e=>{if(e.key==='Enter')$('loginButton').click();};
$('logout').onclick=async()=>{try{await api('/logout','POST');}catch(e){}token='';sessionStorage.removeItem('bmw-ai-token');show();};
async function restoreSession(){
 if(token){try{await api('/session');show();return;}catch(e){token='';sessionStorage.removeItem('bmw-ai-token');}}
 try{const r=await fetch('/api/v1/session',{credentials:'same-origin',headers:{'x-bmw-ai-client':'1'}});if(r.ok){token='cookie';show();return;}}catch(e){}
 show();
}

// ----- Fahrzeug: Reifen und Dieselpartikelfilter -----
const barText=v=>v===null||v===undefined?'–':v.toFixed(2).replace('.',',')+' bar';
const num1=v=>v===null||v===undefined?'–':(Math.round(v*10)/10).toLocaleString(uiLocale);
function renderTyres(t){
 const box=$('tyreList');box.replaceChildren();
 $('tyreAge').textContent=t?[t.stale?tr('Veraltet'):null,t.source||'TPMSInternalData',stamp(t.at)].filter(Boolean).join(' · '):tr('keine Daten');
 $('tyreAge').className='pill '+(t&&!t.stale?'pill-live':'pill-off');
 if(!t){box.appendChild(txt('p',tr('Keine Reifendaten empfangen.'),'hint'));return;}
 const entries=new Map(t.wheels.map(w=>[w.position,w]));
 const wheelLabels={FRONT_LEFT:tr('vorne links'),FRONT_RIGHT:tr('vorne rechts'),REAR_LEFT:tr('hinten links'),REAR_RIGHT:tr('hinten rechts')};
 const wheels=Object.entries(wheelLabels).map(([position,name])=>entries.get(position)||{name,p:null,target:null,temp:null,change7d:null});
 if(entries.has('SPARE_TYRE'))wheels.push(entries.get('SPARE_TYRE'));
 for(const w of wheels){
  const card=txt('div','','tyre'+(w.low?' tyre-low':''));
  card.appendChild(txt('span',w.name,'hint'));
  card.appendChild(txt('strong',barText(w.p)));
  if(w.low)card.appendChild(txt('span',tr('Druckhinweis'),'hint error'));
  card.appendChild(txt('span',[w.target?tr('Soll ')+barText(w.target):'',w.temp!==null?w.temp+' °C':''].filter(Boolean).join(' · ')||'–','hint'));
  if(Number.isFinite(w.p)&&Number.isFinite(w.target))card.appendChild(txt('span',tr('Abweichung ')+(w.p>w.target?'+':'')+barText(w.p-w.target),'hint'));
  if(w.change7d!==null)card.appendChild(txt('span',(w.change7d>0?'+':'')+w.change7d.toFixed(2).replace('.',',')+tr(' bar in 7 Tagen'),Math.abs(w.change7d)>=0.15?'error':'hint'));
  box.appendChild(card);
 }
}
function renderDpf(d){
 const vals=$('dpfValues'),regs=$('dpfRegens');vals.replaceChildren();regs.replaceChildren();
 $('dpfAge').textContent=d?(d.stale?tr('Veraltet · '):tr('Gelesen · '))+stamp(d.latest.at):tr('keine Daten');
 $('dpfAge').className='pill '+(d&&!d.stale?'pill-live':'pill-off');
 if(!d){vals.appendChild(txt('p',tr('Noch keine Werte.'),'hint'));return;}
 const l=d.latest;
 for(const [label,key,unit] of [[tr('Ruß'),'soot',' g'],[tr('Asche'),'ash',' g'],[tr('Seit Regeneration'),'distance',' km'],[tr('Regenerationen'),'regenCount',''],[tr('Ø Abstand'),'regenAverage',' km'],[tr('Temperatur'),'temperature',' °C']]){
  const value=l[key];
  if(value===null||value===undefined)continue;
  const c=txt('div','','stat');c.appendChild(txt('span',label,'hint'));c.appendChild(txt('strong',num1(value)+unit));vals.appendChild(c);
 }
 if(!d.regens.length)regs.appendChild(txt('p',tr('Noch keine Regeneration erkannt.'),'hint'));
 for(const r of d.regens){
  const row=txt('div','','list-row');row.appendChild(txt('strong',stamp(r.at)));
  row.appendChild(txt('span',[r.km!==null?kmText(r.km):'',r.distanceBefore!==null?tr('nach ')+num1(r.distanceBefore)+' km':'',r.sootBefore!==null?tr('Ruß vorher ')+num1(r.sootBefore)+' g':''].filter(Boolean).join(' · '),'hint'));
  regs.appendChild(row);
 }
}

// ----- Fehler: Check-Control und Fehlerspeicher -----
const DTC_LABELS={ACTIVE:tr('aktuell vorhanden'),'WARNING LAMP':tr('Warnanzeige angefordert'),PENDING:tr('vorläufig'),STORED:tr('bestätigt'),HISTORY:tr('Historie')};
let displayedFaults=null;
for(const id of ['faultEcu','faultState','faultQuery'])$(id).oninput=()=>{if(displayedFaults)renderFaults(displayedFaults);};
function setFaultBadge(f){
 const active=f.checkControl.active.length;
 const dtcs=f.faultMemory.latest?f.faultMemory.latest.dtcs.length:0;
 const n=active+dtcs;
 $('faultBadge').title=active+tr(' aktuelle Check-Control-Meldungen · ')+dtcs+tr(' Fehlercodes im Fehlerspeicher');
 $('faultBadge').textContent=String(n);$('faultBadge').hidden=!n;
}
function dtcRow(d,extra){
 const row=txt('div','','list-row'),info=txt('div','','request-info');
 const head=txt('span','');head.appendChild(txt('strong',d.code));
 head.appendChild(txt('span',DTC_LABELS[d.label]||d.label||'','pill '+(d.active?'due-pill-overdue':'pill-off')));
 if(d.isNew)head.appendChild(txt('span',tr('neu'),'pill due-pill-soon'));
 info.appendChild(head);

 const reason={database_missing:tr('Lokale Fehlertextdatenbank fehlt'),database_invalid:tr('Lokale Fehlertextdatenbank konnte nicht geladen werden'),
  identity_missing:tr('Geprüfte ECU-/SGBD-Identität fehlt'),ambiguous:tr('Fehlertextzuordnung nicht eindeutig'),unknown_code:tr('Code für diese ECU-Identität nicht im Katalog')};
 const fallback=Object.hasOwn(reason,d.textReason)?reason[d.textReason]:tr('Fehlerbeschreibung nicht verfügbar');
 info.appendChild(txt('strong',d.title&&d.title!=='Fehlerbeschreibung nicht verfügbar'?d.title:fallback));
 const quality={exact_variant:tr('Steuergerätespezifisch zugeordnet'),family_consensus:tr('Übereinstimmung in der ECU-Familie'),
  address_consensus:tr('Übereinstimmung an der Diagnoseadresse'),code_set_consensus:tr('Über die gemeldeten Fehlercodes zugeordnet'),global_consensus:tr('Allgemeiner Referenztext – ECU-Zuordnung nicht bestätigt'),
  unknown_code:tr('Kein Referenztext verfügbar')};
 if(!d.textReason&&quality[d.referenceQuality])info.appendChild(txt('span',quality[d.referenceQuality],'hint'));

 if(d.description)info.appendChild(txt('p',d.description,'notes'));
 info.appendChild(txt('span',extra,'hint'));
 const detail=txt('details','','');
 detail.append(txt('summary',tr('Technische Details')),txt('p',[d.statusHex,(d.bits||[]).join(', '),d.sgbd||d.referenceVariant,d.textSource].filter(Boolean).join(' · ')||tr('Keine Zusatzdaten'),'hint'));
 info.appendChild(detail);row.appendChild(info);return row;
}
function renderCheckControl(act,cc,poll){
 act.replaceChildren();
 // Nur die aktuellste vollständige Liste. Einzeln empfangene oder erloschene Meldungen stehen im Verlauf.
 const current=cc.active;
 if(!cc.listAt)act.appendChild(txt('p',current.length?tr('Vom Fahrzeug gemeldet, vollständige Liste steht noch aus.'):tr('Noch keine vollständige Meldungsliste vom Fahrzeug.'),'hint'));
 else act.appendChild(txt('p',current.length?tr('Stand ')+stamp(cc.listAt)+(cc.status==='stale'?tr(' (Auto aus, letzte Liste)'):''):tr('Keine aktiven Meldungen · Stand ')+stamp(cc.listAt),'hint'));
 const ccStyle={RED:['critical','⚠',tr('Kritisch')],YELLOW:['warning','⚠',tr('Warnung')],ORANGE:['warning','⚠',tr('Warnung')],
  GREEN:['ok','ⓘ',null],WHITE:['neutral','ⓘ',null],DEFAULT:['neutral','ⓘ',null]};
 for(const c of current){
  const [style,icon,severity]=ccStyle[c.color]||ccStyle.DEFAULT;
  const card=txt('div','','service-entry cc-message cc-'+style);
  card.appendChild(txt('strong',icon+' '+(c.text||tr('Meldung ')+c.id)));
  card.appendChild(txt('p',[severity,tr('Seit ')+stamp(c.since)].filter(Boolean).join(' · '),'hint'));
  const details=document.createElement('details');
  details.appendChild(txt('summary',c.description?tr('Beschreibung und technische Details'):tr('Technische Details')));
  if(c.description)details.appendChild(txt('p',c.description,'notes'));
  details.appendChild(txt('p',['ID '+c.id,c.ecu!=null?c.ecuName+' (0x'+c.ecu.toString(16).toUpperCase().padStart(2,'0')+')':null,
   c.color,c.symbolId!=null?'Symbol '+c.symbolId:null,c.riskClass,c.type,c.source,c.textSource,c.descriptionSource,c.occurrences?
   c.occurrences+tr('× erfasst seit ')+stamp(c.firstSeen):null].filter(Boolean).join(' · '),'hint'));
  card.appendChild(details);
  act.appendChild(card);
 }
 if(cc.status!=='read'&&cc.status!=='stale'){
  const tech=txt('details','');
  tech.appendChild(txt('summary',tr('Technischer Abfragestatus')));
  const causes={failed:tr('Listenabruf fehlgeschlagen.'),unavailable:tr('Provider bzw. Listenquelle nicht verfügbar.'),
   stale:tr('Letzte vollständige Liste ist veraltet.'),unknown:tr('Vollständige Liste noch nicht empfangen.')};
  tech.appendChild(txt('p',[causes[cc.status],missingSignal(poll,['CheckControlMaster.basicList','KombiInterface_2.ccList','KombiInterface_2.ccListRiskClass'])]
   .filter(Boolean).join(' · '),'hint'));
  act.appendChild(tech);
 }
}
function renderFaults(f){
 displayedFaults=f;
 setFaultBadge(f);
 const diagnosis=f.diagnosis||{},poll=diagnosis.poll||{},ecu=poll.signals&&poll.signals.Diagnostics;
 $('faultConnection').textContent=[poll.ok?tr('MGU erreichbar'):tr('MGU-Status: ')+(poll.error||tr('unbekannt')),vehicleState(poll),ecu?(ecu.available?tr('Diagnosedienst erreichbar'):ecu.error||tr('Diagnosedienst nicht verfügbar')):tr('Keine Rückmeldung vom Diagnosedienst'),diagnosis.running?tr('Abfrage läuft'):''].filter(Boolean).join(' · ');
 const cc=f.checkControl,received=cc.received||[];
 renderCheckControl($('ccActive'),cc,poll);
 const ev=$('ccEvents');ev.replaceChildren();
 if(!f.checkControl.events.length)ev.appendChild(txt('p',tr('Noch kein Verlauf.'),'hint'));
 for(const e of f.checkControl.events){
  const row=txt('div','','list-row');row.appendChild(txt('span',stamp(e.at),'hint'));
  row.appendChild(txt('strong',(e.text||tr('Meldung ')+e.id)));row.appendChild(txt('span',e.active===null?tr('empfangen · Aktivstatus unbekannt'):e.active?tr('bestätigt aktiv'):tr('bestätigt erloschen'),'pill '+(e.active?'due-pill-soon':'pill-off')));
  ev.appendChild(row);
 }
 const fm=f.faultMemory,list=$('faultList');list.replaceChildren();
 const archive=$('faultArchive');
 archive.replaceChildren(new Option(tr('Aktuelle Kopplung'),''),...(f.archives||[]).map((a,i)=>new Option(tr('Archiv ')+(i+1)+' · '+stamp(a.lastAt),a.key)));
 archive.value=f.archiveKey||'';
 const texts=f.texts;
 const sqlite=texts?.reference;
 $('faultTextCatalog').textContent=sqlite?.state==='ready'?sqlite.meta.counts.codes.toLocaleString(uiLocale)+tr(' fest integrierte Diagnosecodes'):tr('Katalog nicht verfügbar');
 const latest=fm.latest,last=fm.lastAttempt,filter=$('faultEcu'),selected=filter.value;
 const available=new Map([...(latest?.dtcs||[]),...fm.earlier].map(d=>[String(d.ecu),d.ecuName]));
 filter.replaceChildren(new Option(tr('Alle'),''),...Array.from(available,([id,name])=>new Option(name,id)));
 if(available.has(selected))filter.value=selected;
 const query=$('faultQuery').value.trim().toLowerCase(),status=$('faultState').value;
 const matches=d=>(!filter.value||filter.value===String(d.ecu))&&(!status||(d.bits||[]).includes(status))&&
  (!query||[d.code,d.title,d.description,d.ecuName,d.referenceVariant].some(x=>String(x||'').toLowerCase().includes(query)));
 $('faultCounts').textContent=latest?latest.dtcs.length+tr(' Fehlercodes im Fehlerspeicher · davon ')+latest.dtcs.filter(d=>d.active).length+tr(' aktuell vorhanden'):tr('Noch kein DTC-Scan');
 $('faultInfo').textContent=!latest?(last&&last.error?tr('Letzter Versuch ')+stamp(last.readAt)+tr(' fehlgeschlagen: ')+last.error:tr('Noch nicht ausgelesen. Das passiert bei jedem Fahrzeugstart einmal automatisch.'))
  :tr('Ausgelesen ')+stamp(latest.readAt)+': '+latest.dtcs.length+tr(' Codes aus ')+latest.ecus.length+tr(' Steuergeräten')+(last&&last.error&&last.readAt!==latest.readAt?tr(' · letzter Versuch fehlgeschlagen: ')+last.error:'');
 if(latest){
  const byEcu=new Map();for(const d of latest.dtcs.filter(matches)){if(!byEcu.has(d.ecu))byEcu.set(d.ecu,[]);byEcu.get(d.ecu).push(d);}
  if(!byEcu.size)list.appendChild(txt('p',latest.dtcs.length?tr('Keine passenden Fehlercodes.'):tr('Fehlerspeicher leer.'),'hint'));
  for(const [ecu,codes] of byEcu){
   const box=txt('div','','service-entry');box.appendChild(txt('strong',codes[0].ecuName+' (0x'+ecu.toString(16).toUpperCase().padStart(2,'0')+')'));
   for(const d of codes)box.appendChild(dtcRow(d,[d.statusHex,d.firstSeen?tr('erstmals ')+stamp(d.firstSeen):'',d.lastSeen?tr('zuletzt ')+stamp(d.lastSeen):''].filter(Boolean).join(' · ')));
   list.appendChild(box);
  }
  const refused=latest.ecus.filter(e=>!e.ok);
  if(refused.length)list.appendChild(txt('p',tr('Ohne Antwort oder abgelehnt: ')+refused.map(e=>e.ecuName+(e.nrc?' ('+e.nrc+')':'')).join(', '),'hint'));
 }
 const earlier=$('faultEarlier');earlier.replaceChildren();
 // Verlauf: nur Codes, die nicht mehr im aktuellen Fehlerspeicher stehen.
 if(!fm.earlier.length)earlier.appendChild(txt('p',tr('Keine.'),'hint'));
 for(const k of fm.earlier.filter(matches))earlier.appendChild(dtcRow(k,k.ecuName+tr(' · zuletzt ')+stamp(k.lastSeen)+
  (k.noLongerReportedAt?tr(' · seit ')+stamp(k.noLongerReportedAt)+tr(' im Scan nicht mehr gemeldet'):tr(' · im letzten Scan nicht beobachtet'))));
}

async function refreshFaults(){if(!token)return;try{renderFaults(await api('/faults'+($('faultArchive').value?'?archive='+encodeURIComponent($('faultArchive').value):'')));}catch(e){notice(e.message);}}
$('refreshFaults').onclick=refreshFaults;
$('faultArchive').onchange=refreshFaults;
$('vehicleCheckControlDetails').onclick=()=>openTab('faults');
$('faultRead').onclick=async()=>{
 const b=$('faultRead');$('faultArchive').value='';b.disabled=true;b.textContent=tr('Liest … (bis 90 s)');
 try{renderFaults(await api('/faults/read','POST'));notice(tr('Fehlerspeicher ausgelesen.'));}
 catch(e){notice(e.message);refreshFaults();}
 finally{b.disabled=false;b.textContent=tr('Jetzt auslesen');}
};

// ----- System: Benachrichtigungen -----
function renderNotify(n){
 $('notifyEnabled').checked=n.enabled;$('notifyServer').value=n.server;$('notifyTopic').value=n.topic;
 $('notifyToken').placeholder=n.hasToken?tr('gespeichert (leer lassen = behalten)'):tr('leer lassen für ntfy.sh');
 const cats=$('notifyCategories');cats.replaceChildren();
 for(const [k,label] of Object.entries(n.labels)){const l=document.createElement('label');l.className='check';const c=document.createElement('input');c.type='checkbox';c.dataset.cat=k;c.checked=n.categories[k]!==false;l.append(c,document.createTextNode(' '+label));cats.appendChild(l);}
 const log=$('notifyLog');log.replaceChildren();
 if(!n.log.length)log.appendChild(txt('p',tr('Noch nichts gesendet.'),'hint'));
 for(const e of n.log){const row=txt('div','','list-row');row.appendChild(txt('span',stamp(e.at),'hint'));row.appendChild(txt('strong',e.title));row.appendChild(txt('span',e.ok?tr('zugestellt'):tr('Fehler: ')+(e.error||'?'),e.ok?'hint':'error'));log.appendChild(row);}
 const p=n.poll||{};
 $('pollInfo').textContent=p.ok?tr('Hintergrundabfrage zuletzt erfolgreich ')+stamp(p.lastOk):
  mguConnectionText(p)+(p.lastOk?tr(' Zuletzt erreichbar ')+stamp(p.lastOk)+'.':'');
}
async function refreshNotify(){try{renderNotify(await api('/notify'));}catch(e){notice(e.message);}}
$('notifySave').onclick=async()=>{
 const d={enabled:$('notifyEnabled').checked,server:$('notifyServer').value,topic:$('notifyTopic').value,categories:{}};
 if($('notifyToken').value)d.token=$('notifyToken').value;
 $('notifyCategories').querySelectorAll('input').forEach(c=>d.categories[c.dataset.cat]=c.checked);
 try{renderNotify(await api('/notify','POST',d));$('notifyToken').value='';notice(tr('Gespeichert.'));}catch(e){notice(e.message);}
};
$('notifyTest').onclick=async()=>{const b=$('notifyTest');b.disabled=true;try{renderNotify(await api('/notify/test','POST'));notice(tr('Test gesendet. Kommt er auf dem Handy an?'));}catch(e){notice(e.message);refreshNotify();}finally{b.disabled=false;}};

// ----- Reiter -----
// Frühere Reiternamen (Lesezeichen, QR-Links, gespeicherte Ansicht) führen zum neuen Ort.
const TAB_ALIASES={status:'diag',reports:'diag',actions:'diag',logs:'system',updates:'system',service:'vehicle'};
function openTab(name){
 name=TAB_ALIASES[name]||name;
 const button=document.querySelector('#tabs [data-tab="'+name+'"]');if(!button)return;
 currentTab=name;
 if(name==='console')history.replaceState(null,'',location.pathname+location.search+'#console');
 document.querySelectorAll('section.tab').forEach(s=>s.hidden=s.id!==name);
 $('tabs').querySelectorAll('button[data-tab]').forEach(t=>t.classList.toggle('active',t===button));
 $('tabsMoreToggle').classList.toggle('active',!!button.closest('#tabsExtra'));
 setMoreTabs(false);
 ({jobs:refreshJobs,vehicle:refreshVehicle,stats:refreshStats,faults:refreshFaults,diag:refreshDiag,files:refreshFilesTab,system:refreshSystem,console:refreshConsoleConnection}[name]||(()=>{}))();
}
$('tabs').querySelectorAll('button[data-tab]').forEach(b=>b.onclick=()=>openTab(b.dataset.tab));
// iPhone: seltene Reiter liegen unter „Mehr“.
// ----- Anpassbare Menüleiste -----
const TAB_NAMES={console:'Konsole',vehicle:'Fahrzeug',stats:'Statistik',faults:'Fehler',jobs:'Freigaben',diag:'Diagnose',chat:'Chat',files:'Dateien',system:'System'};
let tabOrder=null;
function applyTabOrder(order){
 if(!order||!Array.isArray(order.main)||!Array.isArray(order.extra))return;
 const main=document.querySelector('#tabs .tabs-main'),more=$('tabsMoreToggle'),extra=$('tabsExtra');
 const button=t=>document.querySelector('#tabs [data-tab="'+t+'"]');
 for(const t of order.main){const b=button(t);if(b)main.insertBefore(b,more);}
 for(const t of order.extra){const b=button(t);if(b)extra.appendChild(b);}
 $('tabs').classList.toggle('no-extra',!order.extra.length);
 const active=document.querySelector('#tabs button[data-tab].active');
 more.classList.toggle('active',!!active?.closest('#tabsExtra'));
 tabOrder=order;
 try{localStorage.setItem('bmw-ai-tab-order',JSON.stringify({main:order.main,extra:order.extra}));}catch(e){}
}
try{applyTabOrder(JSON.parse(localStorage.getItem('bmw-ai-tab-order')||'null'));}catch(e){}
async function loadTabOrder(){try{applyTabOrder(await api('/ui/tabs'));renderTabOrder();}catch(e){}}
async function saveTabOrder(main,extra){
 try{applyTabOrder(await api('/ui/tabs','POST',{main,extra}));}catch(e){notice(e.message);}
 renderTabOrder();
}
function renderTabOrder(){
 const box=$('tabOrderList');if(!box||!tabOrder)return;
 box.replaceChildren();
 const list=[...tabOrder.main.map(t=>({t,main:true})),...tabOrder.extra.map(t=>({t,main:false}))];
 const commit=items=>saveTabOrder(items.filter(i=>i.main).map(i=>i.t),items.filter(i=>!i.main).map(i=>i.t));
 list.forEach((item,i)=>{
  const row=txt('div','','list-row tab-order-row'),info=txt('div','','request-info');
  info.appendChild(txt('strong',tr(TAB_NAMES[item.t]||item.t)));
  info.appendChild(txt('span',item.main?tr('in der Leiste'):tr('unter „Mehr“'),'hint'));
  row.appendChild(info);
  const up=txt('button','↑','secondary'),down=txt('button','↓','secondary'),place=txt('button',item.main?tr('Nach „Mehr“'):tr('In die Leiste'),'textbutton');
  up.setAttribute('aria-label',tr('Nach oben'));down.setAttribute('aria-label',tr('Nach unten'));
  up.disabled=i===0;down.disabled=i===list.length-1;
  // Über die Grenze zwischen Leiste und „Mehr“ verschieben wechselt den Platz.
  up.onclick=()=>{const items=list.map(x=>({...x}));if(items[i-1].main!==items[i].main)items[i].main=items[i-1].main;else[items[i-1],items[i]]=[items[i],items[i-1]];commit(items);};
  down.onclick=()=>{const items=list.map(x=>({...x}));if(items[i+1].main!==items[i].main)items[i].main=items[i+1].main;else[items[i],items[i+1]]=[items[i+1],items[i]];commit(items);};
  place.onclick=()=>{
   const items=list.map(x=>({...x}));items[i].main=!items[i].main;
   const moved=items.splice(i,1)[0],lastMain=items.map(x=>x.main).lastIndexOf(true);
   items.splice(moved.main?lastMain+1:lastMain+1,0,moved);
   commit(items);
  };
  place.disabled=item.main&&tabOrder.main.length===1;
  row.append(up,down,place);box.appendChild(row);
 });
}
$('tabOrderReset').onclick=async()=>{try{applyTabOrder(await api('/ui/tabs','POST',{reset:true}));renderTabOrder();notice(tr('Standardreihenfolge wiederhergestellt.'));}catch(e){notice(e.message);}};
function setMoreTabs(open){$('tabs').classList.toggle('more-open',open);$('tabsMoreToggle').setAttribute('aria-expanded',String(open));}
$('tabsMoreToggle').onclick=e=>{e.stopPropagation();setMoreTabs(!$('tabs').classList.contains('more-open'));};
document.addEventListener('click',e=>{if(!e.target.closest('#tabs'))setMoreTabs(false);});

// ----- Chat -----
async function refreshConvos(){try{const data=await api('/conversations'),sel=$('convos');sel.replaceChildren();sel.appendChild(new Option(tr('Neuer Chat'),''));data.conversations.forEach(c=>sel.appendChild(new Option((c.importSource==='ChatGPT'?tr('[ChatGPT-Import] '):'')+c.title,c.id)));sel.value=conversationId;if(conversationId)await loadMessages();}catch(e){notice(e.message);}}
function addMessage(m){const node=txt('div',m.content,'message '+m.role);node.prepend(txt('span',m.role==='user'?tr('Du'):tr('Assistent'),'meta'));$('messages').appendChild(node);$('messages').scrollTop=$('messages').scrollHeight;}
async function loadMessages(){$('messages').replaceChildren();if(!conversationId)return;const d=await api('/conversations/'+conversationId+'/messages');d.messages.forEach(addMessage);}
async function refreshPlanStatus(){try{const c=await api('/config');const p=c.chatgptPlan||{};$('chatgptPlanStatus').textContent=p.permission?tr('ChatGPT-Plus-Anmeldung aktiv')+(p.email?' ('+p.email+')':'')+tr(' – Nutzung über das Abo, kein zusätzlicher API-Schlüssel.'):p.connected?tr('ChatGPT-Konto angemeldet, Planfreigabe fehlt. OAuth-Anmeldung erneut durchführen.'): tr('ChatGPT-Plan nicht verbunden. OAuth-Anmeldung auf dem Raspberry Pi über Termius starten.');}catch(e){$('chatgptPlanStatus').textContent=tr('Planstatus unbekannt: ')+e.message;}}
$('newChat').onclick=()=>{conversationId='';$('convos').value='';$('messages').replaceChildren();notice(tr('Neuer Chat'));};
$('convos').onchange=()=>{conversationId=$('convos').value;loadMessages().catch(e=>notice(e.message));};
$('sendChat').onclick=async()=>{const v=$('chatInput').value.trim();if(!v)return;const btn=$('sendChat');btn.disabled=true;notice(tr('OpenAI wird angefragt ...'));try{const d=await api('/chat','POST',{message:v,conversationId:conversationId||undefined,fileId:$('chatFile').value||undefined});$('chatInput').value='';conversationId=d.conversationId;await refreshConvos();notice(d.pendingJob?tr('Freigabe im Reiter „Freigaben“ erforderlich.'):tr('Antwort erhalten'));if(d.pendingJob)refreshJobs();}catch(e){notice(e.message);}finally{btn.disabled=false;}};
$('chatInput').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('sendChat').click();}};
// Die native iPhone/iPad-Hülle kann hier ein bestätigtes Sprachtranskript einsetzen.
window.bmwAIInjectTranscript=function(text){$('chatInput').value=String(text||'').slice(0,8000);$('chatInput').focus();};

// ----- Freigaben -----
const JOB_TYPES={status:tr('MGU-Status abfragen'),diagnostic:tr('Systemdiagnose'),list:tr('Verzeichnis auflisten'),download:tr('Datei abrufen'),console:tr('Shell-Befehl (root)'),action:tr('Fahrzeugfunktion'),faults:tr('Fehlerspeicher auslesen'),apps:tr('MGU-Apps auflisten'),app_logs:tr('App-Logs und Fehler lesen'),ecu_read:tr('Steuergerät lesen'),ecu_control:tr('Steuergerät steuern (verändert das Auto)')};
const hx=(n,w)=>'0x'+Number(n).toString(16).toUpperCase().padStart(w,'0');
function ecuJobText(p,type){return type==='ecu_read'?tr('Steuergerät ')+hx(p.ecu,2)+tr(' · Kennung ')+hx(p.did,4)+' (UDS 22)':
 tr('Steuergerät ')+hx(p.ecu,2)+' · UDS '+Number(p.service).toString(16).toUpperCase()+' '+p.data+(p.session==='extended'?' · Extended Session':'');}
const JOB_STATES={pending:tr('Wartet auf Freigabe'),running:tr('Läuft'),done:tr('Erledigt'),failed:tr('Fehlgeschlagen'),rejected:tr('Abgelehnt'),expired:tr('Abgelaufen')};
function setJobBadge(count){const b=$('jobBadge');b.textContent=String(count);b.hidden=!count;}
function jobCard(j){
 const fromClaude=j.source==='claude',payload=j.payload||{},detail=j.type==='ecu_read'||j.type==='ecu_control'?ecuJobText(payload,j.type):payload.command||payload.path||payload.preset||payload.action||(payload.app?'App: '+payload.app+' · '+payload.lines+tr(' Zeilen'):'');
 const panel=txt('div','','panel job job-'+j.status),head=txt('div','','job-head');
 head.appendChild(txt('strong',JOB_TYPES[j.type]||j.type));
 head.appendChild(txt('span',fromClaude?'Claude':j.conversationId?'Chat':'Website','pill '+(fromClaude?'pill-claude':'pill-off')));
 head.appendChild(txt('span',(JOB_STATES[j.status]||j.status)+' · '+stamp(j.createdAt),'job-state'));
 panel.appendChild(head);
 if(detail)panel.appendChild(txt('pre',detail,'job-detail'));
 if(j.reason)panel.appendChild(txt('p',j.reason));
 if(j.status==='pending'){
  if(fromClaude)panel.appendChild(txt('p',tr('Vorschlag von Claude. Nach deiner Freigabe wird das Ergebnis an Claude übermittelt.'),'hint'));
  if(j.manualOnly)panel.appendChild(txt('p',j.type==='ecu_control'?tr('⚠ Verändert ein Steuergerät. Wird nie automatisch freigegeben und nur im Stand ausgeführt. Prüfe Befehl und Begründung.'):tr('⚠ Spricht den Diagnosekanal direkt an. Wird nie automatisch freigegeben.'),'cc-message cc-warning'));
  const actions=txt('div','','actions');
  for(const choice of ['approve','reject']){
   const b=txt('button',choice==='approve'?tr('Einmalig freigeben'):tr('Ablehnen'),choice==='reject'?'danger':'');
   b.onclick=async()=>{
    actions.querySelectorAll('button').forEach(x=>x.disabled=true);
    try{await api('/jobs/'+j.id+'/'+choice,'POST');notice(choice==='approve'?tr('Auftrag ausgeführt.'):tr('Auftrag abgelehnt.'));}
    catch(e){notice(e.message);}
    await refreshJobs();
    if(choice==='approve'){refreshReports();refreshFiles();loadMessages().catch(()=>{});}
   };
   actions.appendChild(b);
  }
  panel.appendChild(actions);
 }
 if(j.status==='done'||j.status==='failed'){
  const out=j.result&&typeof j.result.stdout==='string'?j.result.stdout:JSON.stringify(j.result||j.error,null,2);
  const box=document.createElement('details');
  box.appendChild(txt('summary',j.status==='done'?tr('Ergebnis anzeigen'):tr('Fehler anzeigen')));
  box.appendChild(txt('pre',String(out).slice(0,10000)));
  panel.appendChild(box);
 }
 return panel;
}
async function refreshJobs(){refreshAutoApprove();
 if(!token)return;
 try{
  const d=await api('/jobs');
  const open=d.jobs.filter(j=>j.status==='pending'||j.status==='running'),past=d.jobs.filter(j=>!open.includes(j)).slice(0,40);
  $('jobList').replaceChildren(...(open.length?open.map(jobCard):[txt('p',tr('Keine offenen Freigaben.'),'hint')]));
  $('jobHistory').replaceChildren(...past.map(jobCard));
  $('jobHistoryCount').textContent=past.length?'('+past.length+')':'';
  $('jobHistoryBox').hidden=!past.length;
  setJobBadge(open.filter(j=>j.status==='pending').length);
 }catch(e){notice(e.message);}
}
$('refreshJobs').onclick=refreshJobs;
// Ein neuer Auftrag von dieser Website: gleich dorthin, wo er bestätigt wird.
async function requestJob(type,payload,reason){
 try{await api('/jobs','POST',{type,payload,reason});openTab('jobs');notice(tr('Auftrag erstellt. Bitte prüfen und freigeben.'));}
 catch(e){notice(e.message);}
}

// ----- Diagnose: Diagnosemodus für Claude -----
let lastDiagView='',lastPendingJobs=-1,lastFaultBadge=0;
function renderDiagMode(d){
 lastDiagView=JSON.stringify(d);
 const on=d.active===true;
 $('diagPill').hidden=!on;
 if(on)$('diagPill').textContent=tr('Diagnosemodus bis ')+clock(d.until);
 const state=$('diagModeState');
 state.textContent=on?tr('Aktiv bis ')+clock(d.until)+tr(' Uhr'):tr('Aus');state.className='pill '+(on?'pill-live':'pill-off');
 const toggle=$('diagModeToggle');
 toggle.textContent=on?tr('Diagnosemodus beenden'):tr('Diagnosemodus starten');toggle.classList.toggle('danger',on);toggle.dataset.active=on?'1':'';
 $('diagModeMinutes').disabled=on;
 $('diagModeActive').hidden=!on;
 const address=d.mcpUrl||(location.protocol==='https:'?location.origin+'/mcp':'');
 $('diagMcpUrl').value=address||tr('Adresse unbekannt: https://<name>.ts.net/mcp');
 $('diagCopyUrl').disabled=!address;

 const requests=$('diagRequests');requests.replaceChildren();
 if(!d.requests.length)requests.appendChild(txt('p',tr('Keine offene Verbindungsanfrage.'),'hint'));
 for(const r of d.requests){
  const row=txt('div','','request'),info=txt('div','','request-info'),actions=txt('div','','actions');
  row.appendChild(txt('div',r.code,'request-code'));
  info.appendChild(txt('strong',r.client));
  info.appendChild(txt('span',tr('Rückleitung an ')+r.redirectHost+tr(' · gültig bis ')+clock(r.expiresAt),'hint'));
  row.appendChild(info);
  for(const [verb,label,cls] of [['approve',tr('Verbindung erlauben'),''],['deny',tr('Ablehnen'),'danger']]){
   const b=txt('button',label,cls);
   b.onclick=async()=>{
    actions.querySelectorAll('button').forEach(x=>x.disabled=true);
    try{renderDiagMode(await api('/diag-mode/requests/'+r.id+'/'+verb,'POST'));notice(verb==='approve'?tr('Verbindung erlaubt. Claude übernimmt in wenigen Sekunden.'):tr('Verbindung abgelehnt.'));}
    catch(e){notice(e.message);refreshDiagMode();}
   };
   actions.appendChild(b);
  }
  row.appendChild(actions);requests.appendChild(row);
 }

 const clients=$('diagClients');clients.replaceChildren();
 if(!d.clients.length)clients.appendChild(txt('p',tr('Noch kein Client verbunden.'),'hint'));
 for(const c of d.clients){
  const row=txt('div','','request'),info=txt('div','','request-info');
  info.appendChild(txt('strong',c.name));
  info.appendChild(txt('span',tr('verbunden seit ')+stamp(c.connectedAt)+(c.lastUsedAt?tr(' · zuletzt aktiv ')+stamp(c.lastUsedAt):''),'hint'));
  row.appendChild(info);
  const b=txt('button',tr('Zugang widerrufen'),'danger');
  b.onclick=async()=>{b.disabled=true;try{renderDiagMode(await api('/diag-mode/clients/'+c.id+'/revoke','POST'));notice(tr('Zugang widerrufen.'));}catch(e){notice(e.message);b.disabled=false;}};
  row.appendChild(b);clients.appendChild(row);
 }

 const funnel=d.funnel||{},box=$('diagAutoFunnel'),info=$('diagFunnelInfo');
 box.checked=d.autoFunnel===true;box.disabled=false;
 info.classList.toggle('error',!!funnel.error);
 // Tailscale nennt bei fehlender Freischaltung einen Link: direkt antippbar machen.
 const link=/https:\/\/login\.tailscale\.com\/[A-Za-z0-9\/?=&._%-]+/.exec(funnel.error||''),anchor=$('diagFunnelLink');
 anchor.hidden=!link;if(link){anchor.href=link[0];anchor.textContent=tr('Funnel bei Tailscale freischalten');}
 info.textContent=funnel.error
  ?tr('Tailscale meldet: ')+funnel.error+tr(' – Der Zustand von Port 443 ist unbekannt. Häufige Ursachen: fehlende Operator-Rechte des Dienstes oder Funnel ist im Tailnet noch nicht freigeschaltet (siehe README-CLAUDE-MCP.md).')
  :d.autoFunnel
   ?(funnel.public===true?tr('Port 443 ist bis zum Ende des Diagnosemodus öffentlich erreichbar. Öffentliche Anfragen kommen nur an die MCP-Adresse, nie an Website oder Login.'):tr('Port 443 ist nur in deinem Tailnet erreichbar. Mit dem Start des Diagnosemodus wird er geöffnet.'))
   :tr('Aus: Dieser Server ändert nichts an Tailscale. Ohne Funnel erreicht nur ein Client in deinem Tailnet (z. B. Claude Code) die Adresse.');
}
async function refreshDiagMode(){
 if(!token)return;
 let d;try{d=await api('/diag-mode');}catch(e){return;}
 setJobBadge(d.pendingJobs);
 if(d.pendingJobs!==lastPendingJobs){
  if(lastPendingJobs>=0&&d.pendingJobs>lastPendingJobs&&currentTab!=='jobs')notice(d.pendingClaudeJobs?tr('Claude bittet um eine Freigabe.'):tr('Neue Freigabe wartet.'));
  const first=lastPendingJobs<0;lastPendingJobs=d.pendingJobs;
  if(!first)refreshJobs();
 }
 if(JSON.stringify(d)!==lastDiagView)renderDiagMode(d);
 if(Date.now()-lastFaultBadge>60000){lastFaultBadge=Date.now();api('/faults').then(setFaultBadge).catch(()=>{});}
}
$('diagModeToggle').onclick=async()=>{
 const b=$('diagModeToggle'),on=b.dataset.active==='1';b.disabled=true;
 try{
  renderDiagMode(await api('/diag-mode','POST',on?{enabled:false}:{enabled:true,minutes:Number($('diagModeMinutes').value)}));
  notice(on?tr('Diagnosemodus beendet. Der MCP-Zugang ist geschlossen.'):tr('Diagnosemodus gestartet.'));
 }catch(e){notice(e.message);}
 finally{b.disabled=false;}
};
$('diagAutoFunnel').onchange=async()=>{
 const box=$('diagAutoFunnel');box.disabled=true;
 $('diagFunnelInfo').textContent=tr('Tailscale wird eingestellt ...');
 try{renderDiagMode(await api('/diag-mode/funnel','POST',{auto:box.checked}));}
 catch(e){notice(e.message);lastDiagView='';await refreshDiagMode();}
};
$('diagCopyUrl').onclick=async()=>{
 try{await navigator.clipboard.writeText($('diagMcpUrl').value);notice(tr('Adresse kopiert.'));}
 catch(e){$('diagMcpUrl').select();notice(tr('Kopieren nicht möglich – Adresse ist markiert.'));}
};

// ----- Diagnose: MGU, Systemdiagnose, Berichte -----
async function refreshStatus(){
 try{
  const d=await api('/status'),on=!!(d.mgu&&d.mgu.online===true);
  $('statusResult').textContent=JSON.stringify(d,null,2);
  $('mguDot').className='dot '+(on?'is-online':'is-offline');
  $('mguText').textContent=on?tr('MGU verbunden')+(d.mgu.host?' ('+d.mgu.host+')':''):mguConnectionText(d);
 }catch(e){notice(e.message);}
}
$('refreshStatus').onclick=refreshStatus;
$('createDiag').onclick=()=>requestJob('diagnostic',{preset:$('preset').value},tr('Manuelle Diagnose ')+$('preset').value);
async function refreshReports(){
 try{
  const d=await api('/reports'),root=$('reportList');root.replaceChildren();
  if(!d.reports.length)root.appendChild(txt('p',tr('Noch keine Berichte.'),'hint'));
  d.reports.slice(0,60).forEach(r=>{
   const box=document.createElement('details');box.className='report';
   box.appendChild(txt('summary',r.title+' · '+stamp(r.createdAt)));
   box.appendChild(txt('p',r.source,'hint'));
   box.appendChild(txt('pre',JSON.stringify(r.result,null,2)));
   const b=txt('button',tr('JSON herunterladen'),'secondary');
   b.onclick=()=>authenticatedDownload('/reports/'+r.id+'/download','diagnose-'+r.id+'.json');
   box.appendChild(b);root.appendChild(box);
  });
 }catch(e){notice(e.message);}
}
$('refreshReports').onclick=refreshReports;
function refreshDiag(){refreshDiagMode();refreshStatus();refreshReports();}

// ----- MGU mobile terminal: read-only, individually approved commands -----
let consoleHistory=[],consoleHistoryIndex=0;
const CONSOLE_TRANSCRIPT_KEY='bmw-ai-mgu-terminal-session-v1';
let consoleTranscript=[];
function consoleAddLine(content,kind){
 const root=$('consoleOutput'),line=document.createElement('div');
 line.className='console-line console-line-'+(['cmd','output','info','error','success'].includes(kind)?kind:'output');
 line.textContent=content;root.appendChild(line);root.scrollTop=root.scrollHeight;
}
function consolePrint(content,kind='output'){
 const text=String(content);
 consoleAddLine(text,kind);
 consoleTranscript.push({kind,text});
 consoleTranscript=consoleTranscript.slice(-90);
 try{sessionStorage.setItem(CONSOLE_TRANSCRIPT_KEY,JSON.stringify(consoleTranscript.map(entry=>({...entry,text:entry.text.slice(0,40000)}))));}catch(e){}
}
function consoleRestore(){
 try{
  const saved=JSON.parse(sessionStorage.getItem(CONSOLE_TRANSCRIPT_KEY)||'[]');
  if(Array.isArray(saved))consoleTranscript=saved.filter(x=>x&&typeof x.text==='string'&&typeof x.kind==='string').slice(-90);
 }catch(e){consoleTranscript=[];}
 $('consoleOutput').replaceChildren();
 if(!consoleTranscript.length)consolePrint('BMW AI MGU · root-Shell\nBefehl eingeben oder unten einen Schnellbefehl wählen.','info');
 else for(const entry of consoleTranscript)consoleAddLine(entry.text,entry.kind);
}
function consoleSetResult(message,error=false){
 const el=$('consoleResult');el.textContent=message;el.classList.toggle('is-error',error);
}
function consoleCommandSafetyProblem(command){
 if(command.length>16000)return tr('Der Befehl ist zu lang (maximal 16000 Zeichen).');
 return '';
}
$('copyCommand').onclick=async()=>{
 try{await navigator.clipboard.writeText($('consoleInput').value||consoleHistory[consoleHistory.length-1]||'');}
 catch(e){consoleSetResult(e.message,true);}
};
function consoleHumanError(err){
 const raw=String(err&&err.message||err||tr('Unbekannter Fehler'));
 if(raw.includes('MGU HTTP 400')){
  const at=raw.indexOf('{');
  if(at>=0){try{const parsed=JSON.parse(raw.slice(at));if(parsed.error)return String(parsed.error);}catch(e){}}
 }
 if(raw.includes('MGU HTTP 401'))return tr('MGU-Kopplung ungültig. Bitte erneut verbinden.');
 if(raw.includes('MGU HTTP')||raw.includes('not configured')||raw.includes('fetch failed'))return tr('MGU nicht erreichbar oder Anfrage abgelehnt: ')+raw.slice(0,250);
 return raw.slice(0,300);
}
function consoleLock(locked){$('consoleSend').disabled=locked;$('consoleInput').disabled=locked;}
async function refreshConsoleConnection(){
 const label=$('consoleConnectionText'),dot=$('consoleDot');
 label.textContent=tr('Prüfen …');dot.className='console-dot';
 try{
  const d=await api('/status');
  if(d.mgu&&d.mgu.online===true){label.textContent=tr('MGU verbunden');dot.className='console-dot is-online';}
  else{label.textContent=mguConnectionText(d);dot.className='console-dot is-offline';if(d.error)consoleSetResult(tr('Verbindung: ')+consoleHumanError(d.error),true);}
 }catch(err){label.textContent=tr('Verbindung unklar');dot.className='console-dot is-offline';consoleSetResult(consoleHumanError(err),true);}
}
$('consoleRefreshConnection').onclick=refreshConsoleConnection;
let consoleRunning=false;
$('consoleCommandForm').onsubmit=async event=>{
 event.preventDefault();
 if(consoleRunning)return;
 const command=$('consoleInput').value;
 if(!command.trim())return consoleSetResult(tr('Gib zuerst einen Befehl ein.'),true);
 const problem=consoleCommandSafetyProblem(command);
 consolePrint('mgu # '+command,'cmd');
 if(problem){consolePrint(tr('Nicht ausgeführt: ')+problem,'error');consoleSetResult(problem,true);return;}
 consoleRunning=true;consoleLock(true);consoleSetResult(tr('Läuft …'));
 consoleHistory.push(command);consoleHistory=consoleHistory.slice(-40);consoleHistoryIndex=consoleHistory.length;
 $('consoleInput').value='';
 try{
  const r=await api('/console/run','POST',{command,timeoutSec:Number($('consoleTimeout').value)||120});
  if(r.stdout)consolePrint(r.stdout,'output');
  if(r.stderr)consolePrint(r.stderr,'error');
  if(!r.stdout&&!r.stderr)consolePrint(tr('(keine Ausgabe)'),'info');
  const end=r.timedOut?tr('Zeitlimit erreicht'):r.signal?tr('Beendet durch ')+r.signal:tr('Exit-Code ')+r.exitCode;
  consolePrint(end+(r.truncated?tr(' · Ausgabe gekürzt'):'')+' · '+(r.durationMs/1000).toFixed(1)+' s',r.exitCode===0?'success':'error');
  consoleSetResult(end);
 }catch(err){const msg=consoleHumanError(err);consolePrint(tr('FEHLER: ')+msg,'error');consoleSetResult(msg,true);}
 finally{consoleRunning=false;consoleLock(false);$('consoleInput').focus();}
};
$('consoleInput').onkeydown=event=>{
 if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)){event.preventDefault();$('consoleCommandForm').requestSubmit();}
 if(event.altKey&&event.key==='ArrowUp'&&consoleHistory.length){event.preventDefault();consoleHistoryIndex=Math.max(0,consoleHistoryIndex-1);$('consoleInput').value=consoleHistory[consoleHistoryIndex];}
 else if(event.altKey&&event.key==='ArrowDown'&&consoleHistory.length){event.preventDefault();consoleHistoryIndex=Math.min(consoleHistory.length,consoleHistoryIndex+1);$('consoleInput').value=consoleHistoryIndex===consoleHistory.length?'':consoleHistory[consoleHistoryIndex];}
};
document.querySelectorAll('[data-console-command]').forEach(button=>{
 button.onclick=()=>{
  const input=$('consoleInput');if(input.disabled)return;
  input.value=button.dataset.consoleCommand||'';input.focus();
  consoleSetResult(tr('Befehl eingetragen.'));
 };
});
$('consoleClear').onclick=()=>{
 consoleTranscript=[];$('consoleOutput').replaceChildren();
 try{sessionStorage.removeItem(CONSOLE_TRANSCRIPT_KEY);}catch(e){}
 consolePrint(tr('Terminalverlauf geleert.'),'info');
};
$('consoleCopy').onclick=async()=>{
 try{await navigator.clipboard.writeText(consoleTranscript.map(e=>e.text).join('\n'));consoleSetResult('Konsolenausgabe kopiert.');}
 catch(err){consoleSetResult(tr('Kopieren fehlgeschlagen: ')+err.message,true);}
};
$('consoleExport').onclick=()=>{
 const blob=new Blob([consoleTranscript.map(e=>e.text).join('\n')+'\n'],{type:'text/plain;charset=utf-8'});
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download='bmw-ai-mgu-terminal-'+new Date().toISOString().slice(0,10)+'.txt';
 document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 consoleSetResult(tr('Terminalverlauf als TXT gespeichert.'));
};
consoleRestore();

// ----- Fahrzeug: Kilometerstand, Fälligkeiten, Serviceheft -----
let vehicleData=null;
const kmText=n=>n===null||n===undefined?'–':Number(n).toLocaleString(uiLocale)+' km';
const dateText=d=>d?new Date(d+'T12:00:00').toLocaleDateString(uiLocale,{day:'2-digit',month:'2-digit',year:'numeric'}):'–';
const MILEAGE_SOURCES={manual:tr('eigene Angabe'),vehicle:tr('vom Fahrzeug'),service:tr('aus Serviceeintrag')};
const DUE_STATES={overdue:tr('Überfällig'),soon:tr('Bald fällig'),ok:tr('In Ordnung'),unknown:tr('Unbekannt')};
function parseKm(v){const s=String(v||'').replace(/[.\s]/g,'').replace(/km$/i,'');return s===''?null:Number(s);}
function plural(n,one,many){return n+' '+(Math.abs(n)===1?one:many);}
function dueLine(d){
 const parts=[];
 if(d.dueDate)parts.push(d.daysLeft<0?tr('seit ')+dateText(d.dueDate)+' ('+plural(-d.daysLeft,tr('Tag'),tr('Tagen'))+tr(' drüber)'):d.daysLeft===0?tr('heute'):'am '+dateText(d.dueDate)+tr(' (in ')+plural(d.daysLeft,tr('Tag'),tr('Tagen'))+')');
 if(d.dueKm!==null)parts.push(d.kmLeft===null?'bei '+kmText(d.dueKm):d.kmLeft<0?'bei '+kmText(d.dueKm)+' ('+kmText(-d.kmLeft)+tr(' drüber)'):'bei '+kmText(d.dueKm)+tr(' (noch ')+kmText(d.kmLeft)+')');
 return parts.join(' oder ');
}
function renderVehicle(v){
 vehicleData=v;
 const ccPanel=$('vehicleCheckControl');
 ccPanel.hidden=!v.checkControl?.active.length;
 if(!ccPanel.hidden)renderCheckControl($('vehicleCheckControlList'),v.checkControl,v.poll||{});
 renderTyres(v.tyres||null);renderDpf(v.dpf||null);
 const m=v.mileage;
 const measured=v.live&&Number.isInteger(v.live.mileageKm)?v.live:null;
 $('mileageNow').textContent=measured?kmText(measured.mileageKm):m?kmText(m.km):tr('Noch kein Kilometerstand');
 $('mileageSource').textContent=measured?(measured.stale?tr('Fahrzeug · veraltet'):tr('Fahrzeug · ')+(measured.mileageSource||tr('Quelle unbekannt'))):m?MILEAGE_SOURCES[m.source]||m.source:'–';
 $('mileageSource').className='pill '+(measured&&!measured.stale?'pill-live':'pill-off');
 $('mileageInfo').textContent=measured?[
  stamp(measured.mileageAt),measured.mileageSource||tr('Quelle unbekannt'),
  v.mileageConflict?tr('Eigene Angabe: ')+kmText(v.mileageConflict.manualKm)+' ('+dateText(v.mileageConflict.date)+')':null,
  m?.source==='manual'?tr('Wartungsplan: eigene Angabe'):null,
 ].filter(Boolean).join(' · '):m?dateText(m.date):'';
 $('vehicleLive').textContent=[v.poll?.ok===true&&v.poll.appState==='running'?tr('Fahrzeugdaten verbunden'):tr('Fahrzeug nicht erreichbar'),
  v.poll?.lastData?tr('Letzter Empfang ')+stamp(v.poll.lastData):null].filter(Boolean).join(' · ');
 if(!$('mileageDate').value)$('mileageDate').value=v.today;
 $('mileageDate').max=v.today;
 const hist=$('mileageHistory');hist.replaceChildren();
 if(!v.mileageHistory.length)hist.appendChild(txt('p',tr('Noch keine Einträge.'),'hint'));
 const own=new Map(v.ownMileage.map(r=>[r.date+'|'+r.km+'|'+r.source,r]));
 for(const h of v.mileageHistory){
  const row=txt('div','','list-row');
  row.appendChild(txt('span',dateText(h.date)));row.appendChild(txt('strong',kmText(h.km)));
  row.appendChild(txt('span',MILEAGE_SOURCES[h.source]||h.source,'hint'));
  const rec=own.get(h.date+'|'+h.km+'|'+h.source);
  if(rec){const b=txt('button',tr('Löschen'),'textbutton');b.onclick=async()=>{try{renderVehicle(await api('/vehicle/mileage/'+rec.id,'DELETE'));}catch(e){notice(e.message);}};row.appendChild(b);}
  hist.appendChild(row);
 }

 renderMaintenance(v);
 renderEntryItems(v);
 renderServiceHistory(v);
}
function renderEntryItems(v){
 const items=$('entryItems'),checked=new Set([...items.querySelectorAll('input:checked')].map(i=>i.value));
 items.replaceChildren();
 const editedEntry=v.entries.find(e=>e.id===$('entryId').value);
 const availableItems=new Set((v.activeItems||v.items).map(item=>item.id));
 for(const id of editedEntry?.items||[])availableItems.add(id);
 for(const it of v.items.filter(item=>availableItems.has(item.id))){
  const label=document.createElement('label'),checkbox=document.createElement('input');
  label.className='check';checkbox.type='checkbox';checkbox.value=it.id;checkbox.checked=checked.has(it.id);
  label.append(checkbox,document.createTextNode(' '+it.name));items.appendChild(label);
 }
}
function renderMaintenance(v){
 const box=$('dueList'),next=$('bmwNextService'),settings=v.maintenance||{};
 const select=$('maintenanceItem'),selected=select.value;
 select.replaceChildren(new Option(tr('Neue Wartungsart'),''),...v.items.map(item=>new Option(item.name,item.id)));
 select.value=selected;
 const equipment=v.equipment||{};
 $('newTransferCaseOil').hidden=!equipment.transferCase||v.items.some(item=>
  item.planKey==='transferCaseOil'||v.due.some(row=>row.id===item.id&&row.key==='transferCaseOil'));
 if(!$('itemBox').open){
  $('maintenanceProfile').querySelector('[value=legacy-plan]').hidden=settings.profile!=='legacy-plan';
  $('maintenanceProfile').value=settings.profile||'custom';
  $('maintenanceRegistration').value=settings.registration||'';
  $('maintenanceDays').value=settings.warningDays??30;
  $('maintenanceKm').value=settings.warningKm??1000;
  showMaintenanceEquipment(equipment);
 }
 const open=new Set([...box.querySelectorAll('details[open]')].map(el=>el.dataset.key));
 box.replaceChildren();next.replaceChildren();
 const cbs=(v.live?.cbs||[]).filter(c=>c.available!==false&&(c.dueDate||c.dueMonth||Number.isInteger(c.remainingKm)));
 const cbsLine=c=>[Number.isInteger(c.remainingKm)?tr('Noch ')+kmText(c.remainingKm):'',c.dueDate?dateText(c.dueDate):c.dueMonth?.split('-').reverse().join('/')].filter(Boolean).join(' · ');
 const planLine=d=>[Number.isInteger(d.kmLeft)?(d.kmLeft<0?kmText(-d.kmLeft)+tr(' überfällig'):tr('Noch ')+kmText(d.kmLeft)):d.dueKm!==null?tr('Bei ')+kmText(d.dueKm):'',
  d.dueDate?dateText(d.dueDate):''].filter(Boolean).join(' · ');
 const overview=v.maintenanceOverview;
 const rows=v.due.map(d=>({d,c:cbs.find(c=>overview.cbsKeys[c.scope]===d.key)}));
 for(const c of cbs)if(!rows.some(row=>row.c===c))rows.push({c});
 const rank={overdue:0,soon:1,ok:2,unknown:3};
 const statusOf=({c,d})=>[d?.status,c?overview.cbsStatuses[c.scope]:null].filter(Boolean)
  .sort((a,b)=>rank[a]-rank[b])[0]||'unknown';
 rows.sort((a,b)=>rank[statusOf(a)]-rank[statusOf(b)]);
 next.appendChild(txt('strong',tr('Nächster fälliger Service')));
 const bmw=v.bmwNextService||{},plan=overview.next;
 const cbsCandidates=[...new Set([bmw.byDate,bmw.byDistance].filter(Boolean).map(c=>c.label+' · '+cbsLine(c)))];
 const dateCandidate=plan.byDate?plan.byDate.name+' · '+dateText(plan.byDate.dueDate):null;
 const distanceCandidate=plan.byDistance?plan.byDistance.name+' · '+(plan.byDistance.kmLeft<0?
  kmText(-plan.byDistance.kmLeft)+tr(' überfällig'):tr('Noch ')+kmText(plan.byDistance.kmLeft)):null;
 const planCandidates=plan.byDate&&plan.byDistance&&plan.byDate.id===plan.byDistance.id?
  [plan.byDate.name+' · '+planLine(plan.byDate)]:[dateCandidate,distanceCandidate].filter(Boolean);
 if(cbsCandidates.length)next.appendChild(txt('p',cbsCandidates.join(' / ')+' · BMW CBS'+(v.live?.cbsStale?tr(' · veraltet'):''),'hint'));
 if(planCandidates.length)next.appendChild(txt('p',planCandidates.join(' / ')+tr(' · Wartungsplan'),'hint'));
 if(!cbsCandidates.length&&!planCandidates.length)next.appendChild(txt('p',tr('Unbekannt'),'hint'));
 const counts=[overview.dueCount+tr(' fällig'),overview.unknownCount+tr(' mit unbekannter Fälligkeit')];
 next.appendChild(txt('span',counts.join(' · '),'hint'));
 if(!rows.length)box.appendChild(txt('p',tr('Wartungsprofil auswählen, um Standardintervalle anzulegen.'),'hint'));
 for(const {c,d} of rows){
  const status=statusOf({c,d});
  const card=txt('details','','due due-'+status);
  card.dataset.key=d?.id||c.scope;
  card.open=open.has(card.dataset.key);
  const head=txt('summary','','maintenance-row');
  const interval=d?[d.intervalKm?kmText(d.intervalKm):'',d.intervalMonths?d.intervalMonths+tr(' Monate'):''].filter(Boolean).join(' oder '):'';
  const schedule=c?cbsLine(c):planLine(d)||[interval?tr('Alle ')+interval:null,
   ['coolant','automaticOil','rearDifferentialOil','transferCaseOil'].includes(d.key)&&!d.lastDone?tr('Letzter Wechsel unbekannt'):tr('Fälligkeit unbekannt')].filter(Boolean).join(' · ');
  head.append(txt('strong',d?.name||c.label),txt('span',schedule,'hint'),
   txt('span',status==='overdue'?tr('Fällig'):DUE_STATES[status],'pill due-pill-'+status));
  card.append(head);
  if(c)card.append(txt('p','BMW CBS'+(v.live?.cbsStale?tr(' · veraltet'):'')+(c.at?' · '+stamp(c.at):'')+(c.status!=null?' · Status '+c.status:''),'hint'));
  if(d){
   const bases={BMW:tr('Durch BMW-Servicehistorie bestätigt'),own:tr('Durch eigene Wartung bestätigt'),
    cycle:tr('Aus Servicehistorie abgeleitet'),registration:tr('Aus Erstzulassung geschätzt')};
   const source=[d.override?tr('Manuell festgelegt'):null,bases[d.basis]].filter(Boolean).join(' · ');
   if(source||d.dueDate||d.dueKm!=null)card.append(txt('p',[source,dueLine(d)].filter(Boolean).join(' · '),'hint'));
   if(d.cycle)card.append(txt('p',tr('Regulärer BMW-Service am ')+dateText(d.cycle.date),'hint'));
   if(d.lastDone)card.append(txt('p',tr('Zuletzt ')+dateText(d.lastDone.date)+(d.lastDone.km!==null?' · '+kmText(d.lastDone.km):'')+' · '+(d.lastDone.source==='BMW'?'BMW':tr('Eigene Wartung')),'hint'));
   if(interval)card.append(txt('p',(['automaticOil','rearDifferentialOil','coolant','transferCaseOil'].includes(d.key)?tr('Vorsorgeintervall '):tr('Intervall '))+interval,'hint'));
   if(d.estimatedKmDate&&d.kmLeft>0)card.append(txt('p',tr('Geschätzte km-Grenze ')+dateText(d.estimatedKmDate),'hint'));
  }
  box.append(card);
 }
}
let fullServiceHistory=false;
function renderServiceHistory(v){
 const list=$('serviceEntries'),names=Object.fromEntries(v.items.map(i=>[i.id,i.name]));
 const rows=v.history;
 list.replaceChildren();
 if(!rows.length)list.append(txt('p',tr('Keine Serviceeinträge vorhanden.'),'hint'));
 const localWork=e=>[...e.items.map(id=>names[id]||tr('Gelöschte Wartungsart')),e.title].filter(Boolean).join(' · ');
 for(const row of fullServiceHistory?rows:rows.slice(0,5)){
  const bmw=row.bmw,card=txt('details','','service-entry'),head=txt('summary','','maintenance-row');
  const work=bmw?bmw.services.map(s=>s.label).join(' · '):localWork(row.localEntries[0]);
  const source=bmw?(row.localEntries.length?tr('BMW + lokal'):'BMW'):tr('Eigene Wartung');
  head.append(txt('strong',dateText(row.date)+(row.km!=null?' · '+kmText(row.km):'')),
   txt('span',work||'Service','hint'),txt('span',source,'pill pill-off'));
  card.append(head);
  if(bmw){
   if(bmw.dealer)card.append(txt('p',tr('Händler ')+bmw.dealer,'hint'));
   const codes=bmw.services.map(s=>s.code??s.scope).filter(s=>s!==null&&s!==undefined);
   if(codes.length)card.append(txt('p',codes.join(' · '),'hint'));
   if(bmw.services.some(service=>service.referenceStatus==='external')){
    card.append(txt('p',tr('Enthält extern dokumentierte ServiceHistory-Zuordnungen'),'hint'));
   }
  }
  for(const entry of row.localEntries){
   if(bmw){
    const local=[localWork(entry)||'Service',entry.date!==row.date?dateText(entry.date):null,
     entry.km!=null&&entry.km!==row.km?kmText(entry.km):null];
    card.append(txt('p',tr('Lokale Ergänzung · ')+local.filter(Boolean).join(' · '),'hint'));
   }
   for(const detail of [entry.workshop,entry.cost!=null?entry.cost.toLocaleString(uiLocale,{style:'currency',currency:'EUR'}):'',entry.notes])
    if(detail)card.append(txt('p',detail,'hint'));
   const edit=txt('button',tr('Bearbeiten'),'textbutton');edit.onclick=()=>editEntry(entry.id);card.append(edit);
  }
  list.append(card);
 }
 $('toggleServiceHistory').hidden=rows.length<=5;
 $('toggleServiceHistory').textContent=fullServiceHistory?tr('Letzte fünf Serviceeinträge anzeigen'):tr('Gesamte Servicehistorie anzeigen');
}
$('toggleServiceHistory').onclick=()=>{fullServiceHistory=!fullServiceHistory;if(vehicleData)renderServiceHistory(vehicleData);};
$('openVehicleDiagnostics').onclick=()=>{
 openTab('diag');$('vehicleTelemetry').open=true;
 $('vehicleTelemetry').scrollIntoView({block:'start'});
};
const maintenanceEquipmentFields={automaticTransmission:'maintenanceAutoGearbox',
 rearDifferential:'maintenanceRearDifferential',transferCase:'maintenanceTransferCase'};
function showMaintenanceEquipment(equipment){
 for(const [field,id] of Object.entries(maintenanceEquipmentFields))$(id).checked=equipment[field]===true;
}
$('maintenanceProfile').onchange=()=>{
 if(vehicleData?.maintenance?.equipment)return;
 const g21=['legacy-plan','g21-diesel'].includes($('maintenanceProfile').value);
 showMaintenanceEquipment({automaticTransmission:g21,rearDifferential:g21,transferCase:$('maintenanceTransferCase').checked});
};
$('newTransferCaseOil').onclick=()=>{editItem(null);$('itemName').value=tr('Verteilergetriebeöl');};
$('maintenanceItem').onchange=()=>editItem($('maintenanceItem').value);
$('maintenanceSettings').onsubmit=async e=>{
 e.preventDefault();
 try{renderVehicle(await api('/vehicle/maintenance','POST',{profile:$('maintenanceProfile').value,
  registration:$('maintenanceRegistration').value,warningDays:Number($('maintenanceDays').value),warningKm:Number($('maintenanceKm').value),
  equipment:Object.fromEntries(Object.entries(maintenanceEquipmentFields).map(([field,id])=>[field,$(id).checked]))}));
  notice(tr('Wartungsprofil gespeichert.'));
 }catch(err){notice(err.message);}
};
const telemetryGroups={
 'Kilometerstand':['VehicleInformation','SecureMileage','MileageSupreme','UDS.D122','UDS.D10D','UDS.1700','UDS.558E','UDS.40A3','UDS.4824'],
 'Check-Control':['CheckControlMaster','KombiInterface_2.ccListRiskClass','KombiInterface_2.ccList','KombiInterface_2.requestCCMessage','KombiInterface_2.newCCMessage','CheckControlText'],
 'BMW-Servicebedarf':['KombiInterface_2.cbsDataServiceList','ConditionBasedServicesLegacy'],
 'Servicehistorie':['ServiceHistory'],
 'Reifen':['TPMSInternalData','TPMS','UDS.DC98','UDS.DC99','UDS.DC9A','UDS.DC9B'],
 'DPF':['UDS.DPF','Diagnostics'],
 'Fehlerspeicher':['UDS.1902','Diagnostics'],
 'Fahrtenbuch (Notifier-Abos)':['Telemetry']
};
function mguConnectionText(p){
 if(p.connection==='unreachable')return tr('MGU derzeit nicht erreichbar. Fahrzeug möglicherweise ausgeschaltet oder im Standby.');
 if(p.connection==='unconfigured')return tr('MGU-Verbindung nicht eingerichtet.');
 if(p.connection==='agent_http_error')return p.error||tr('Agent hat mit einem HTTP-Fehler geantwortet.');
 if(p.connection==='invalid_response')return tr('Agent-Antwort konnte nicht verarbeitet werden.');
 return p.ok||p.connection==='reachable'?tr('MGU-Agent erreichbar'):tr('MGU-Verbindung noch nicht geprüft.');
}
function missingSignal(p,keys){
 const reason={unexpected_shape_or_type:tr('Datenstruktur oder Datentyp nicht erkannt'),
  qualifier_unavailable:tr('BMW-Qualifier meldet keinen gültigen Wert'),invalid_value:tr('Messwert ungültig')};
 if(p.ok===false)return mguConnectionText(p);
 const messages=[];
 for(const key of keys){
  const row=p.stages?.[key],family=p.stages?.[key.split('.')[0]];
  if(!row)continue;
  const why=reason[row.decodeReason]||(row.responseReceived&&row.decoded===false?tr('Antwort nicht auswertbar'):
    row.manifestRead===false&&row.manifestSubscribe!==true?tr('Getter nicht im Manifest freigegeben'):
    row.getter==='waiting_provider'?tr('Wartet auf den SOME/IP-Provider'):
    row.getter==='not_configured'?tr('Getter in der installierten Proxy-Konfiguration fehlt'):
    ['failed','paused'].includes(row.getter)?tr('Getter antwortet nicht erfolgreich'):
    family?.provider===false?tr('Provider nicht erreichbar'):
    row.subscription==='failed'?tr('Subscription fehlgeschlagen'):null);
  if(why)messages.push(key+' · '+why);
 }
 return messages.join(' / ');
}
async function renderTelemetry(){
 try{
  const data=await api('/vehicle/diagnostics'),p=data.poll||{},box=$('vehicleTelemetryRows');
  const times=$('dpfMeasurementTimes');
  times.replaceChildren(...Object.entries(data.dpfFieldTimes||{}).map(([field,at])=>txt('p','DPF · '+field+' · '+stamp(at),'hint')));
  const transfer=p.transfer||{},versions=p.versions||{};
  const installed=(versions.vehicleDataInstalled||[]).map(app=>app.version).join(', ');
  box.replaceChildren(txt('p',p.ok?tr('Snapshot empfangen · ')+stamp(p.lastOk):tr('Übertragung unterbrochen oder noch ungeprüft'),'hint'));
  box.appendChild(txt('p',['Pi '+(versions.pi||tr('unbekannt')),'Agent '+(versions.agent||tr('unbekannt')),
   tr('Vehicle Data installiert ')+(installed||tr('unbestätigt')),tr('Snapshot-Version ')+(versions.vehicleDataRunning||tr('unbekannt'))].join(' · '),'hint'));
  box.appendChild(txt('p',[
   transfer.snapshotAt?tr('Snapshot geschrieben ')+stamp(transfer.snapshotAt):tr('Snapshotzeit fehlt'),
   transfer.agentForwardedAt?tr('Agent übertragen ')+stamp(transfer.agentForwardedAt):tr('Agent-Zeit fehlt'),
   transfer.piReceivedAt?tr('Pi empfangen ')+stamp(transfer.piReceivedAt):null,
   transfer.piPersistedAt?tr('Pi Diagnose gespeichert ')+stamp(transfer.piPersistedAt):tr('Pi Speicherung nicht bestätigt')
  ].filter(Boolean).join(' · '),'hint'));
  for(const [label,sources] of Object.entries(telemetryGroups)){
   const section=txt('div','','service-entry');
   section.appendChild(txt('strong',label));
   if(label==='Check-Control'&&data.checkControl){
    const cc=data.checkControl;
    if(cc.listAt)section.appendChild(txt('p',tr('Letzte vollständige Liste ')+stamp(cc.listAt)+' · '+cc.source,'hint'));
    for(const [source,row] of Object.entries(cc.receipts||{})){
     const reasons=Object.entries(row.reasons||{}).map(([reason,count])=>reason+' '+count).join(', ');
     section.appendChild(txt('p',[source,row.origin,row.shape,row.length==null?null:row.length+tr(' Elemente'),
      row.valid+tr(' gültig'),row.rejected+' verworfen',reasons,row.authoritative?tr('vollständig übernommen'):tr('kein vollständiger Abgleich'),stamp(row.at)]
      .filter(Boolean).join(' · '),'hint'));
    }
   }
   if(label==='Kilometerstand'&&data.mileageIngest)section.appendChild(txt('p','Pi · '+data.mileageIngest,'hint'));
   const keys=[...Object.keys(p.received||{}),...Object.keys(p.stages||{})].filter(k=>sources.some(src=>k===src||k.startsWith(src+'.')));
   for(const key of [...new Set([...sources,...keys])]){
    const family=key.split('.')[0],signal=(p.signals||{})[key]||(p.signals||{})[family],r=(p.received||{})[key];
    const stage={...p.stages?.[family],...p.stages?.[key]},yesNo=v=>v===true?tr('ja'):v===false?tr('nein'):'–';
    const states={config_missing_or_invalid:tr('Konfiguration fehlt oder ist ungültig'),config_loaded:tr('Konfiguration geladen'),
     native_unavailable:tr('SOME/IP-Bibliothek fehlt'),not_configured:tr('Getter fehlt'),not_requested:tr('entfällt'),
     pending:tr('läuft'),ok:'erfolgreich',failed:tr('fehlgeschlagen'),paused:tr('nach 3 Fehlern pausiert'),waiting_provider:tr('wartet auf Provider')};
    if(typeof stage.manifestRead==='boolean'||stage.manifestMethod||stage.interface||stage.getter){
     const stages=[
      typeof stage.manifestRead==='boolean'?tr('Manifest Lesen ')+yesNo(stage.manifestRead)+' / Abo '+yesNo(stage.manifestSubscribe):null,
      stage.manifestMethod?tr('Methode im Manifest'):null,
      stage.interface?states[stage.interface]:null,
      typeof stage.provider==='boolean'?'Provider '+yesNo(stage.provider):null,
      stage.initialGetter?tr('Initialabruf ')+states[stage.initialGetter]:null,
      stage.getter?tr('Letzter Abruf ')+states[stage.getter]:null,
      stage.getterFailure?tr('Getter-Fehler ')+stage.getterFailure:null,
      typeof stage.providerAtFailure==='boolean'?tr('Provider beim Fehler ')+yesNo(stage.providerAtFailure):null,
      stage.decodeReason?tr('Dekodierung: ')+stage.decodeReason:null,
      stage.subscription?tr('Abo ')+states[stage.subscription]:null,
      tr('Antwort ')+yesNo(stage.responseReceived),tr('Dekodiert ')+yesNo(stage.decoded)
     ].filter(Boolean).join(' · ');
     section.appendChild(txt('p',key+' · '+stages,'hint'));
    }
    if(stage.odometer){
     const o=stage.odometer,hex=n=>Number.isInteger(n)?n.toString(16).toUpperCase().padStart(2,'0'):'–';
     const summary=['ECU 0x'+hex(o.ecu),o.request?.map(hex).join(' '),String(o.actualLength??'–')+'/'+o.expectedLength+tr(' Nutzbytes'),
      o.nrc!=null?'NRC 0x'+hex(o.nrc):null,o.rule,o.payload,o.km!=null?kmText(o.km):null,
      o.eepromKm!=null?'EEPROM '+kmText(o.eepromKm):null,o.warning==='ram_eeprom_difference'?tr('RAM/EEPROM weichen ab'):null,
      o.historical?tr('Nur FEPM-Historie'):null,Number.isInteger(o.failures)?o.failures+tr(' Fehler in Folge'):null,
      stamp(o.lastSuccess?new Date(o.lastSuccess).toISOString():null)?tr('Letzter Erfolg ')+stamp(new Date(o.lastSuccess).toISOString()):null,stamp(o.at)].filter(Boolean).join(' · ');
     section.appendChild(txt('p',key+' · '+summary,'hint'));
    }
    const meta=[signal?(signal.available?tr('Schnittstelle verfügbar'):tr('Schnittstelle nicht bestätigt')):null,
      r?tr('Empfangen ')+stamp(r.at):null,r?.validAt?tr('Gültig ')+stamp(r.validAt)+' · '+r.count+tr(' Datensätze'):null,
      r&&r.valid===false?tr('Letzte Antwort nicht auswertbar'):null,signal?.error?tr('Letzter Fehler · ')+signal.error+(signal.errorAt?' · '+stamp(signal.errorAt):''):null].filter(Boolean);
    section.appendChild(txt('p',key+' · '+(meta.join(' · ')||tr('Noch keine Rückmeldung')),'hint'));
   }
   box.appendChild(section);
  }
 }catch(e){$('vehicleTelemetryRows').textContent=e.message;}
}
$('vehicleTelemetry').ontoggle=()=>{if($('vehicleTelemetry').open)renderTelemetry();};
$('vehicleTelemetryExport').onclick=async()=>{
 try{triggerFileDownload(new Blob([JSON.stringify(await api('/vehicle/diagnostics?capabilities=1'),null,2)],{type:'application/json'}),'bmw-vehicle-diagnostics.json');}
 catch(e){notice(e.message);}
};

setInterval(async()=>{
 if(!token||document.hidden)return;
 if(currentTab==='faults'&&!$('faultRead').disabled)refreshFaults();
 if(currentTab==='diag'&&$('vehicleTelemetry').open)renderTelemetry();
 if(currentTab==='vehicle'&&!$('vehicle').contains(document.activeElement)){
  try{
   const current=await api('/vehicle');
   if(currentTab==='vehicle'){
    renderVehicle(current);

   }
  }catch(e){$('vehicleLive').textContent=e.message;}
 }
},30000);
async function refreshVehicle(){
 if(!token)return;
 try{renderVehicle(await api('/vehicle'));}catch(e){notice(e.message);}
 // Liefert der MGU-Agent einen Kilometerstand, übernimmt der Server ihn dabei.
 try{
  await api('/status');
  renderVehicle(await api('/vehicle'));

 }catch(e){$('vehicleLive').textContent=tr('Live-Daten nicht abrufbar: ')+e.message;}
}
$('refreshVehicle').onclick=refreshVehicle;
$('addMileage').onclick=async()=>{
 const km=parseKm($('mileageKm').value);if(km===null||!Number.isInteger(km))return notice(tr('Bitte den Kilometerstand als ganze Zahl eingeben.'));
 try{renderVehicle(await api('/vehicle/mileage','POST',{km,date:$('mileageDate').value||undefined}));$('mileageKm').value='';notice(tr('Kilometerstand gespeichert.'));}catch(e){notice(e.message);}
};
$('mileageKm').onkeydown=e=>{if(e.key==='Enter')$('addMileage').click();};
function editItem(id){
 const it=vehicleData&&vehicleData.items.find(i=>i.id===id);
 $('maintenanceItem').value=it?it.id:'';
 $('itemId').value=it?it.id:'';$('itemName').value=it?it.name:'';
 $('itemMonths').value=it?it.intervalMonths||0:'';$('itemKm').value=it?it.intervalKm||0:'';
 const d=it&&vehicleData.due.find(x=>x.id===id),o=d?d.override:it?.override;
 $('itemDueDate').value=o&&o.date||'';$('itemDueKm').value=o&&o.km!==null&&o.km!==undefined?o.km:'';
 $('itemDelete').hidden=!it;$('itemBox').open=true;$('itemName').focus();
}
$('itemCancel').onclick=()=>editItem(null);
$('itemForm').onsubmit=async e=>{
 e.preventDefault();
 const num=v=>v===''?0:Number(v);
 try{
  renderVehicle(await api('/vehicle/items','POST',{id:$('itemId').value||undefined,name:$('itemName').value,intervalMonths:num($('itemMonths').value),intervalKm:num($('itemKm').value),dueDate:$('itemDueDate').value||null,dueKm:$('itemDueKm').value===''?null:Number($('itemDueKm').value)}));
  notice(tr('Wartungsart gespeichert.'));editItem(null);$('itemBox').open=false;
 }catch(err){notice(err.message);}
};
$('itemDelete').onclick=async()=>{const id=$('itemId').value;if(!id)return;try{renderVehicle(await api('/vehicle/items/'+id,'DELETE'));editItem(null);$('itemBox').open=false;}catch(e){notice(e.message);}};
function editEntry(id){
 const e=id&&vehicleData?vehicleData.entries.find(x=>x.id===id):null;
 $('serviceForm').hidden=false;$('entryId').value=e?e.id:'';
 if(vehicleData)renderEntryItems(vehicleData);
 $('entryDate').value=e?e.date:vehicleData?vehicleData.today:'';
 $('entryKm').value=e&&e.km!==null?e.km:vehicleData&&vehicleData.mileage?vehicleData.mileage.km:'';
 $('entryTitle').value=e?e.title:'';$('entryWorkshop').value=e?e.workshop:'';$('entryNotes').value=e?e.notes:'';
 $('entryCost').value=e&&e.cost!==null?String(e.cost).replace('.',','):'';
 $('entryItems').querySelectorAll('input').forEach(c=>c.checked=!!e&&e.items.includes(c.value));
 $('entryDelete').hidden=!e;$('entryDate').focus();
}
$('newServiceEntry').onclick=()=>editEntry(null);
$('entryCancel').onclick=()=>{$('serviceForm').hidden=true;};
$('serviceForm').onsubmit=async e=>{
 e.preventDefault();
 const km=parseKm($('entryKm').value);
 try{
  renderVehicle(await api('/vehicle/entries','POST',{id:$('entryId').value||undefined,date:$('entryDate').value,km,items:[...$('entryItems').querySelectorAll('input:checked')].map(c=>c.value),
   title:$('entryTitle').value,workshop:$('entryWorkshop').value,notes:$('entryNotes').value,cost:$('entryCost').value}));
  $('serviceForm').hidden=true;notice(tr('Serviceeintrag gespeichert.'));
 }catch(err){notice(err.message);}
};
$('entryDelete').onclick=async()=>{const id=$('entryId').value;if(!id||!confirmInline($('entryDelete')))return;try{renderVehicle(await api('/vehicle/entries/'+id,'DELETE'));$('serviceForm').hidden=true;}catch(e){notice(e.message);}};
// Zweimal tippen statt Browser-Dialog: erster Tipp fragt nach, zweiter löscht.
function confirmInline(button){
 if(button.dataset.armed==='1'){button.dataset.armed='';button.textContent=button.dataset.label;return true;}
 button.dataset.label=button.textContent;button.dataset.armed='1';button.textContent=tr('Wirklich löschen?');
 setTimeout(()=>{if(button.dataset.armed==='1'){button.dataset.armed='';button.textContent=button.dataset.label;}},4000);return false;
}

// ----- Dateien: MGU-Browser, gefundene Logs, Bibliothek -----
let mguRootsList=[],mguCurrent='',libraryFiles=[];
const sizeText=b=>b===undefined||b===null?'':b<1024?b+' B':b<1048576?(b/1024).toFixed(1).replace('.',',')+' KB':(b/1048576).toFixed(1).replace('.',',')+' MB';
const isLogName=n=>/(?:\.(?:log|logs|txt|out|err|trace|dlt|journal)(?:\.\d+)?(?:\.gz)?|\.log\.\d+|_log)$/i.test(n);
const fileKind=f=>f.kind||(String(f.source||'').startsWith('MGU:')?'mgu':'upload');
async function fetchFromMgu(p,kind,button){
 if(button)button.disabled=true;
 try{
  const d=await api('/mgu/fetch','POST',{path:p,kind});
  notice(d.duplicate?tr('Schon in der Bibliothek, unverändert.'):kind==='log'?tr('Als Log gespeichert.'):tr('In die Bibliothek geholt.'));
  refreshFiles();if(kind==='log')refreshFoundLogs();
  return d.file;
 }catch(e){notice(e.message);return null;}
 finally{if(button)button.disabled=false;}
}
function mguFileRow(fullPath,entry){
 const row=txt('div','','list-row'),name=entry.name;
 const info=txt('div','','request-info');
 info.appendChild(txt('strong',name));
 info.appendChild(txt('span',[entry.kind,sizeText(entry.bytes),stamp(entry.mtime)].filter(Boolean).join(' · '),'hint'));
 row.appendChild(info);
 if(entry.kind==='directory'||entry.kind==='symlink'){
  const b=txt('button',tr('Öffnen'),'linkbutton');b.onclick=()=>browseMgu(fullPath);row.appendChild(b);
 }
 if(entry.kind==='file'){
  const dl=txt('button',tr('Herunterladen'),'secondary');
  dl.onclick=async()=>{
   dl.disabled=true;
   try{
    if(entry.bytes>16*1024*1024){
     const ticket=await api('/mgu/download-ticket','POST',{path:fullPath});
     const link=document.createElement('a');
     link.href=ticket.url;link.download=fullPath.split('/').pop();link.rel='noreferrer';
     document.body.appendChild(link);link.click();link.remove();
     notice(tr('Übertragung an den Download-Manager übergeben.'));
     return;
    }
    const response=await fetch('/api/v1/mgu/download?path='+encodeURIComponent(fullPath),{headers:authHeaders(),signal:AbortSignal.timeout(605000)});
    if(!response.ok)throw Error((await response.json()).error||'HTTP '+response.status);
    const length=Number(response.headers.get('content-length')),reader=response.body.getReader(),chunks=[];
    let bytes=0;
    while(true){
     const result=await reader.read();if(result.done)break;
     chunks.push(result.value);bytes+=result.value.length;
     dl.textContent=sizeText(bytes)+(length?' / '+sizeText(length):'');
    }
    if(bytes!==length)throw Error(tr('Download wurde unvollständig übertragen'));
    triggerFileDownload(new Blob(chunks),fullPath.split('/').pop());
    notice(tr('Datei vollständig an den Browser übertragen.'));
   }catch(e){notice(e.message);}
   finally{dl.disabled=false;dl.textContent=tr('Herunterladen');}
  };
  const save=txt('button',tr('Auf Pi speichern'),'textbutton');
  save.onclick=()=>fetchFromMgu(fullPath,isLogName(name)||fullPath.startsWith('/var/log/')?'log':'mgu',save);
  const view=txt('button',tr('Öffnen'),'linkbutton');
  view.onclick=()=>openViewer({name:fullPath.split('/').pop(),path:fullPath,bytes:entry.bytes,url:'/api/v1/mgu/download?path='+encodeURIComponent(fullPath)});
  row.insertBefore(view,info.nextSibling);
  row.append(dl,save);
 }
 if(entry.kind==='file'||entry.kind==='directory'){
  const isDir=entry.kind==='directory';
  const logs=txt('button',isDir?tr('Inhalt zu Logs'):tr('Zu Logs'),'textbutton');
  logs.onclick=()=>addToLogs(fullPath,isDir?'directory':'file',logs);
  const fav=favoriteFor(fullPath),star=txt('button',fav?'★':'☆','textbutton'+(fav?' fav-on':''));
  star.title=fav?tr('Favorit entfernen'):tr('Als Favorit speichern');star.setAttribute('aria-label',star.title);
  star.onclick=()=>toggleFavorite(fullPath,isDir?'directory':'file');
  const del=txt('button',tr('Löschen'),'textbutton');
  del.onclick=()=>askDelete(row,fullPath,isDir?'directory':'file',del);
  row.append(logs,star,del);
 }
 return row;
}
// ----- Dokumenten-Browser: Favoriten, Logs, Hochladen, Löschen, Viewer -----
const favoriteFor=p=>mguFavorites.find(f=>f.path===p);
async function toggleFavorite(p,kind){
 const f=favoriteFor(p);
 try{
  showFavorites(f?await api('/mgu/favorites','DELETE',{id:f.id}):await api('/mgu/favorites','POST',{name:p.split('/').pop()||p,path:p,kind}));
  notice(f?tr('Favorit entfernt.'):tr('Als Favorit gespeichert.'));renderMguListing();
 }catch(e){notice(e.message);}
}
async function addToLogs(p,kind,button){
 if(button)button.disabled=true;
 try{
  const d=await api('/mgu/logs/add','POST',{path:p,kind});
  notice(kind==='directory'?d.added+tr(' Dateien zu den Logs hinzugefügt')+(d.duplicates?', '+d.duplicates+tr(' unverändert'):'')+(d.failed.length?', '+d.failed.length+tr(' fehlgeschlagen'):'')+'.':
    d.duplicates?tr('Schon in den Logs, unverändert.'):tr('Zu den Logs hinzugefügt.'));
  refreshFiles();refreshFoundLogs();
 }catch(e){notice(e.message);}
 finally{if(button)button.disabled=false;}
}
// Doppelte Bestätigung: erst „Löschen“, dann nach 10 Sekunden Wartezeit „Endgültig löschen“. Der Pi prüft die Wartezeit ebenfalls.
async function askDelete(row,p,kind,button){
 if(row.querySelector('.delete-confirm'))return;
 button.disabled=true;
 let ticket;
 try{ticket=await api('/mgu/delete/prepare','POST',{path:p,kind});}catch(e){button.disabled=false;return notice(e.message);}
 const box=txt('div','','delete-confirm');
 box.appendChild(txt('p',(kind==='directory'?tr('Ordner „')+p+tr('“ mit allem Inhalt'):tr('Datei „')+p+'“')+tr(' endgültig von der MGU löschen? Es gibt keinen Papierkorb.'),'hint'));
 const go=txt('button','','danger'),cancel=txt('button',tr('Abbrechen'),'secondary');
 go.disabled=true;box.append(go,cancel);row.appendChild(box);
 const until=Date.now()+ticket.waitMs;
 const tick=()=>{const left=Math.ceil((until-Date.now())/1000);if(left>0){go.textContent=tr('Endgültig löschen')+' ('+left+')';return;}clearInterval(timer);go.textContent=tr('Endgültig löschen');go.disabled=false;};
 const timer=setInterval(tick,250);tick();
 const close=()=>{clearInterval(timer);box.remove();button.disabled=false;};
 cancel.onclick=close;
 go.onclick=async()=>{
  go.disabled=true;
  try{await api('/mgu/delete','POST',{ticket:ticket.ticket,confirm:true});notice(tr('Gelöscht: ')+p);close();showFavorites(await api('/mgu/favorites'));browseMgu(mguCurrent||'/');}
  catch(e){notice(e.message);close();}
 };
}
$('mguFolderFavorite').onclick=()=>{if(!mguCurrent)return notice(tr('Zuerst einen Ordner öffnen.'));toggleFavorite(mguCurrent,'directory');};
$('mguFolderLogs').onclick=()=>{if(!mguCurrent)return notice(tr('Zuerst einen Ordner öffnen.'));addToLogs(mguCurrent,'directory',$('mguFolderLogs'));};
$('mguUpload').onclick=async()=>{
 const f=$('mguUploadFile').files[0],b=$('mguUpload');
 if(!f)return notice(tr('Datei auswählen'));
 if(!mguCurrent)return notice(tr('Zuerst einen Ordner öffnen.'));
 b.disabled=true;
 try{
  const r=await fetch('/api/v1/mgu/upload?dir='+encodeURIComponent(mguCurrent)+'&name='+encodeURIComponent(f.name)+($('mguUploadOverwrite').checked?'&overwrite=1':''),
   {method:'POST',headers:authHeaders(),body:f,signal:AbortSignal.timeout(600000)});
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw Error(d.error||'Upload HTTP '+r.status);
  notice(tr('Hochgeladen nach ')+d.path);$('mguUploadFile').value='';browseMgu(mguCurrent);
 }catch(e){notice(e.message);}
 finally{b.disabled=false;}
};
// Viewer für gängige Dateitypen. Inhalte werden nur als Text, Bild, Medium oder PDF angezeigt, nie als Seite ausgeführt.
const VIEW_TEXT=/\.(txt|log|logs|out|err|trace|md|ini|conf|cfg|config|properties|sh|bash|py|js|mjs|ts|json|xml|html?|css|csv|tsv|yaml|yml|toml|c|h|cpp|hpp|java|kt|sql|service|rules|list|pem|crt|env|plist|srt|vtt|lst)(?:\.\d+)?$/i;
const VIEW_IMAGE={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',bmp:'image/bmp',ico:'image/x-icon',svg:'image/svg+xml',avif:'image/avif'};
const VIEW_AUDIO={mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',oga:'audio/ogg',m4a:'audio/mp4',aac:'audio/aac',flac:'audio/flac',opus:'audio/ogg'};
const VIEW_VIDEO={mp4:'video/mp4',m4v:'video/mp4',webm:'video/webm',mov:'video/quicktime',ogv:'video/ogg'};
const VIEW_MAX=32*1024*1024,TEXT_MAX=2*1024*1024;
let viewerBlob=null,viewerName='',viewerUrl=null;
function viewerReset(){if(viewerUrl){URL.revokeObjectURL(viewerUrl);viewerUrl=null;}$('docViewerBody').replaceChildren();}
function hexDump(bytes){
 const lines=[];
 for(let i=0;i<bytes.length;i+=16){
  const part=bytes.subarray(i,i+16);
  lines.push(i.toString(16).padStart(8,'0')+'  '+[...part].map(b=>b.toString(16).padStart(2,'0')).join(' ').padEnd(48)+'  '+[...part].map(b=>b>=32&&b<127?String.fromCharCode(b):'.').join(''));
 }
 return lines.join('\n');
}
function csvTable(text,sep){
 const table=document.createElement('table'),rows=text.split(/\r?\n/).filter(l=>l.length).slice(0,1000);
 rows.forEach((line,i)=>{
  const tr_=document.createElement('tr');
  const cells=[];let cur='',quoted=false;
  for(let j=0;j<line.length;j++){const c=line[j];if(c==='"'){if(quoted&&line[j+1]==='"'){cur+='"';j++;}else quoted=!quoted;}else if(c===sep&&!quoted){cells.push(cur);cur='';}else cur+=c;}
  cells.push(cur);
  for(const c of cells)tr_.appendChild(txt(i?'td':'th',c));
  table.appendChild(tr_);
 });
 return table;
}
async function openViewer({name,path:p,bytes,url}){
 const panel=$('docViewer'),body=$('docViewerBody');
 panel.hidden=false;viewerReset();viewerBlob=null;viewerName=name;
 $('docViewerTitle').textContent=name;$('docViewerInfo').textContent=[p,sizeText(bytes)].filter(Boolean).join(' · ');
 panel.scrollIntoView({behavior:'smooth',block:'start'});
 if(bytes>VIEW_MAX){body.appendChild(txt('p',tr('Zu groß für die Vorschau (über 32 MiB). Bitte herunterladen.'),'hint'));return;}
 body.appendChild(txt('p',tr('Lade …'),'hint'));
 try{
  const r=await fetch(url,{headers:authHeaders(),signal:AbortSignal.timeout(300000)});
  if(!r.ok)throw Error((await r.json().catch(()=>({}))).error||'HTTP '+r.status);
  let blob=await r.blob();viewerBlob=blob;
  if(viewerName!==name)return;
  body.replaceChildren();
  let lower=name.toLowerCase();
  if(/\.gz$/.test(lower)&&typeof DecompressionStream==='function'){
   try{blob=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).blob();lower=lower.replace(/\.gz$/,'');$('docViewerInfo').textContent+=tr(' · entpackt ')+sizeText(blob.size);}catch(e){}
  }
  const ext=(lower.match(/\.([a-z0-9]+)$/)||[])[1]||'';
  const media=(type,tag)=>{viewerUrl=URL.createObjectURL(new Blob([blob],{type}));const el=document.createElement(tag);el.src=viewerUrl;if(tag!=='img')el.controls=true;else el.alt=name;body.appendChild(el);};
  if(VIEW_IMAGE[ext])return media(VIEW_IMAGE[ext],'img');
  if(VIEW_AUDIO[ext])return media(VIEW_AUDIO[ext],'audio');
  if(VIEW_VIDEO[ext])return media(VIEW_VIDEO[ext],'video');
  if(ext==='pdf'){viewerUrl=URL.createObjectURL(new Blob([blob],{type:'application/pdf'}));const f=document.createElement('iframe');f.src=viewerUrl;f.title=name;body.appendChild(f);return;}
  const head=new Uint8Array(await blob.slice(0,8192).arrayBuffer());
  const binary=head.includes(0);
  if(binary&&!VIEW_TEXT.test(lower)){
   const bytes_=new Uint8Array(await blob.slice(0,65536).arrayBuffer());
   body.appendChild(txt('pre',hexDump(bytes_)));
   if(blob.size>65536)body.appendChild(txt('p',tr('Binärdatei: die ersten 64 KB als Hex-Ansicht.'),'hint'));
   return;
  }
  let text=await blob.slice(0,TEXT_MAX).text();
  if(ext==='json'){try{text=JSON.stringify(JSON.parse(text),null,2);}catch(e){}}
  if((ext==='csv'||ext==='tsv')&&blob.size<=TEXT_MAX){
   const sep=ext==='tsv'?'\t':(text.split('\n')[0].split(';').length>text.split('\n')[0].split(',').length?';':',');
   body.appendChild(csvTable(text,sep));return;
  }
  body.appendChild(txt('pre',text));
  if(blob.size>TEXT_MAX)body.appendChild(txt('p',tr('Nur die ersten 2 MB angezeigt. Für alles bitte herunterladen.'),'hint'));
 }catch(e){if(viewerName===name)body.replaceChildren(txt('p',e.message,'error'));}
}
$('docViewerClose').onclick=()=>{viewerReset();viewerBlob=null;viewerName='';$('docViewer').hidden=true;};
$('docViewerDownload').onclick=()=>{if(viewerBlob)triggerFileDownload(viewerBlob,viewerName);else notice(tr('Datei wird noch geladen.'));};
let browseSequence=0,mguListing=null,mguFavorites=[];
function renderMguListing(){
 const box=$('mguListing'),d=mguListing;
 if(!d)return;
 box.replaceChildren();
 const sort=$('mguSort').value;
 const entries=[...d.entries].sort((a,b)=>sort==='bytes'?a.bytes-b.bytes:String(a[sort]||'').localeCompare(String(b[sort]||'')));
 for(const e of entries)box.appendChild(mguFileRow(d.file?d.path:d.path.replace(/\/$/,'')+'/'+e.name,e));
 if(!entries.length)box.appendChild(txt('p',tr('Keine passenden Einträge.'),'hint'));
 if(d.skipped)box.appendChild(txt('p',d.skipped+tr(' Einträge konnten nicht gelesen werden.'),'hint'));
 if(d.next!==null&&d.next!==undefined){
  const more=txt('button',tr('Nächste Seite'),'secondary');
  more.onclick=()=>browseMgu(d.path,d.term,d.recursive,d.next);box.appendChild(more);
 }else if(d.truncated)box.appendChild(txt('p',tr('Suchgrenze erreicht. Gib einen genaueren Suchbegriff ein.'),'hint'));
}
async function browseMgu(p,term='',recursive=false,offset=0){
 const box=$('mguListing'),serial=++browseSequence;
 box.replaceChildren(txt('p',tr('Lade ')+p+' …','hint'));
 mguListing=null;
 try{
  const d=await api('/mgu/browse','POST',{path:p,term,recursive,offset});
  if(serial!==browseSequence)return;
  mguCurrent=d.path||p;$('mguPathInput').value=mguCurrent;
  $('mguCrumbs').textContent=mguCurrent;
  mguListing={...d,term,recursive};renderMguListing();
 }catch(e){if(serial===browseSequence)box.replaceChildren(txt('p',e.message,'error'));}
}
$('mguOpen').onclick=()=>browseMgu($('mguPathInput').value.trim());
$('mguPathInput').onkeydown=e=>{if(e.key==='Enter')$('mguOpen').click();};
$('mguParent').onclick=()=>browseMgu(mguCurrent.slice(0,mguCurrent.lastIndexOf('/'))||'/');
$('mguSort').onchange=renderMguListing;
$('mguSearch').onclick=()=>browseMgu(($('mguPathInput').value||mguCurrent).trim(),$('mguSearchTerm').value.trim(),$('mguRecursive').checked);
$('mguSearchTerm').onkeydown=e=>{if(e.key==='Enter')$('mguSearch').click();};
function showFavorites(data){
 mguFavorites=data.favorites;
 const sel=$('mguFavorites'),previous=sel.value;
 sel.replaceChildren(new Option(tr('Favoriten'),''),...mguFavorites.map(f=>new Option((f.kind==='file'?'📄 ':'📁 ')+f.name,f.id)));
 if(mguFavorites.some(f=>f.id===previous))sel.value=previous;
}
const selectedFavorite=()=>mguFavorites.find(f=>f.id===$('mguFavorites').value);
$('mguFavorites').onchange=()=>{
 const f=selectedFavorite();if(!f)return;
 if(f.kind==='file'){browseMgu(f.path.slice(0,f.path.lastIndexOf('/'))||'/');openViewer({name:f.path.split('/').pop(),path:f.path,url:'/api/v1/mgu/download?path='+encodeURIComponent(f.path)});}
 else browseMgu(f.path);
};
$('favoriteAdd').onclick=async()=>{
 const name=prompt(tr('Name des Favoriten'));
 if(!name)return;
 try{showFavorites(await api('/mgu/favorites','POST',{name,path:$('mguPathInput').value.trim()}));}catch(e){notice(e.message);}
};
$('favoriteRename').onclick=async()=>{
 const f=selectedFavorite();if(!f)return notice(tr('Wähle einen Favoriten.'));
 const name=prompt(tr('Neuer Name'),f.name);if(!name)return;
 try{showFavorites(await api('/mgu/favorites','POST',{id:f.id,name}));}catch(e){notice(e.message);}
};
$('favoriteDelete').onclick=async()=>{
 const f=selectedFavorite();if(!f)return notice(tr('Wähle einen Favoriten.'));
 if(!confirm(tr('Favorit „')+f.name+tr('“ löschen?')))return;
 try{showFavorites(await api('/mgu/favorites','DELETE',{id:f.id}));}catch(e){notice(e.message);}
};
async function loadMguRoots(){
 try{
  showFavorites(await api('/mgu/favorites'));
  if(mguRootsList.length)return;
  mguRootsList=(await api('/mgu/roots')).roots;
  const chips=$('mguRoots');chips.replaceChildren();
  for(const r of mguRootsList){const b=txt('button',r,'console-chip');b.onclick=()=>browseMgu(r);chips.appendChild(b);}
 }catch(e){notice(e.message);}
}
const FOUND_STATES={new:tr('Neu'),queued:tr('Wird geholt'),saving:tr('Wird geholt'),saved:tr('Gespeichert'),failed:tr('Fehlgeschlagen'),ignored:tr('Ignoriert')};
const FOUND_BY={claude:'Claude',manual:'du'};
async function refreshFoundLogs(){
 try{
  const d=await api('/found-logs'),box=$('foundLogs');
  $('foundLogsAuto').checked=d.auto;$('foundLogsAuto').disabled=false;box.replaceChildren();
  const visible=d.found.filter(f=>f.status!=='ignored');
  if(!visible.length)box.appendChild(txt('p',tr('Noch keine gefundenen Logs.'),'hint'));
  for(const f of visible){
   const row=txt('div','','list-row'),info=txt('div','','request-info');
   info.appendChild(txt('span',f.path));
   info.appendChild(txt('span',[FOUND_STATES[f.status]||f.status,tr('gefunden von ')+(FOUND_BY[f.foundBy]||f.foundBy),stamp(f.foundAt),sizeText(f.bytes),f.note||'',f.error||''].filter(Boolean).join(' · '),'hint'+(f.status==='failed'?' error':'')));
   row.appendChild(info);
   if(f.status==='saved'&&f.fileId){const b=txt('button',tr('Herunterladen'),'secondary');b.onclick=()=>authenticatedDownload('/files/'+f.fileId+'/download',f.path.split('/').pop());row.appendChild(b);}
   if(['new','failed','saved'].includes(f.status)){
    const s=txt('button',f.status==='saved'?tr('Neu holen'):tr('Hinzufügen'),f.status==='saved'?'textbutton':'');
    s.onclick=async()=>{s.disabled=true;try{await api('/found-logs/'+f.id+'/save','POST');refreshFiles();}catch(e){notice(e.message);}refreshFoundLogs();};row.appendChild(s);
   }
   if(f.status==='new'||f.status==='failed'){const i=txt('button',tr('Ignorieren'),'textbutton');i.onclick=async()=>{try{await api('/found-logs/'+f.id+'/ignore','POST');}catch(e){notice(e.message);}refreshFoundLogs();};row.appendChild(i);}
   box.appendChild(row);
  }
  const hidden=d.found.length-visible.length;if(hidden)box.appendChild(txt('p',hidden+' ignoriert','hint'));
  if(d.found.some(f=>f.status==='queued'||f.status==='saving'))setTimeout(()=>{if(currentTab==='files'){refreshFoundLogs();refreshFiles();}},3000);
 }catch(e){notice(e.message);}
}
$('refreshFoundLogs').onclick=refreshFoundLogs;
$('foundLogsAuto').onchange=async()=>{const box=$('foundLogsAuto');box.disabled=true;try{await api('/found-logs/settings','POST',{auto:box.checked});notice(box.checked?tr('Gefundene Logs werden automatisch geholt.'):tr('Gefundene Logs holst du per Klick.'));}catch(e){notice(e.message);}refreshFoundLogs();};
function renderLibrary(){
 const q=$('librarySearch').value.trim().toLowerCase(),kind=$('libraryFilter').value,box=$('libraryList');box.replaceChildren();
 const shown=libraryFiles.filter(f=>(!kind||fileKind(f)===kind)&&(!q||(f.name+' '+(f.mguPath||f.source||'')).toLowerCase().includes(q)));
 if(!shown.length)box.appendChild(txt('p',libraryFiles.length?tr('Keine Treffer.'):tr('Noch keine Dateien.'),'hint'));
 for(const f of shown){
  const row=txt('div','','list-row'),info=txt('div','','request-info');
  const title=txt('span','');title.appendChild(txt('strong',f.name));if(fileKind(f)==='log')title.appendChild(txt('span','Log','pill pill-off'));
  info.appendChild(title);info.appendChild(txt('span',[sizeText(f.bytes),f.mguPath||f.source,stamp(f.at)].filter(Boolean).join(' · '),'hint'));
  row.appendChild(info);
  const v=txt('button',tr('Öffnen'),'linkbutton');v.onclick=()=>openViewer({name:f.name,path:f.mguPath||f.source,bytes:f.bytes,url:'/api/v1/files/'+f.id+'/download'});row.appendChild(v);
  const b=txt('button',tr('Herunterladen'),'secondary');b.onclick=()=>authenticatedDownload('/files/'+f.id+'/download',f.name);row.appendChild(b);
  const del=txt('button',tr('Löschen'),'textbutton');del.onclick=async()=>{if(!confirmInline(del))return;try{await api('/files/'+f.id,'DELETE');refreshFiles();refreshFoundLogs();}catch(e){notice(e.message);}};row.appendChild(del);
  box.appendChild(row);
 }
}
$('librarySearch').oninput=renderLibrary;$('libraryFilter').onchange=renderLibrary;
async function refreshFiles(){
 try{
  const d=await api('/files'),select=$('chatFile'),previous=select.value;libraryFiles=d.files;
  select.replaceChildren(new Option(tr('Ohne Datei'),''));
  d.files.filter(f=>/\.(txt|json|log|xml|csv|md|ini|conf)$/i.test(f.name)&&f.bytes<=131072).forEach(f=>select.appendChild(new Option(tr('Datei analysieren: ')+f.name,f.id)));
  select.value=previous;renderLibrary();
 }catch(e){notice(e.message);}
}
function refreshFilesTab(){loadMguRoots();refreshFoundLogs();refreshFiles();}
$('uploadBtn').onclick=async()=>{const f=$('upload').files[0];if(!f)return notice(tr('Datei auswählen'));if(f.size>8*1024*1024)return notice(tr('Maximal 8 MiB'));try{const r=await fetch('/api/v1/files?name='+encodeURIComponent(f.name),{method:'POST',headers:authHeaders(),body:f});if(!r.ok)throw Error('Upload HTTP '+r.status);notice(tr('Datei hochgeladen'));refreshFiles();}catch(e){notice(e.message);}};

// ----- Local import of selected ChatGPT-export conversations -----
let exportChats=[],pendingUpdate=null;
$('openChatImport').onclick=()=>{$('chatImportPanel').hidden=false;$('chatImportStatus').textContent=tr('Öffne die Datei conversations.json aus deinem ChatGPT-Datenexport.');};
$('closeChatImport').onclick=()=>{$('chatImportPanel').hidden=true;exportChats=[];$('chatExport').value='';$('chatImportList').replaceChildren();};
function flattenExportConversation(c){
  let messages=[],nodes=c.mapping||{};
  if(c.current_node&&nodes[c.current_node]){
    let id=c.current_node,seen=new Set(),chain=[];
    while(id&&nodes[id]&&!seen.has(id)&&chain.length<4000){seen.add(id);chain.unshift(nodes[id]);id=nodes[id].parent;}
    messages=chain.map(n=>n.message).filter(Boolean);
  }else if(Array.isArray(c.messages))messages=c.messages;
  else messages=Object.values(nodes).map(n=>n.message).filter(Boolean).sort((a,b)=>(a.create_time||0)-(b.create_time||0));
  return messages.map(m=>{
    const role=m.author?.role||m.role;const content=m.content||{};
    let chunks=Array.isArray(content.parts)?content.parts.filter(x=>typeof x==='string'):[];
    if(!chunks.length&&typeof content.text==='string')chunks=[content.text];
    if(!chunks.length&&typeof m.text==='string')chunks=[m.text];
    return {role,content:chunks.join('\n').slice(0,6000)};
  }).filter(m=>['user','assistant'].includes(m.role)&&m.content.trim()).slice(-180);
}
function drawImportCandidates(){
  const root=$('chatImportList');root.replaceChildren();const term=$('chatImportSearch').value.trim().toLowerCase();
  const rows=exportChats.filter(c=>(c.title||'').toLowerCase().includes(term)).slice(0,160);
  for(const c of rows){const m=c._messages;const label=document.createElement('label');label.className='import-choice';
    const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.dataset.id=c._id;
    label.appendChild(checkbox);label.appendChild(txt('span',(c.title||tr('Ohne Titel'))+' · '+m.length+tr(' Textnachrichten')));
    root.appendChild(label);
  }
  $('chatImportStatus').textContent=rows.length+tr(' passende Chats. ChatGPT-Projektzuordnung ist im Export nicht garantiert; bitte nur deine gewünschten MGU-Chats auswählen.');
}
$('chatExport').onchange=async()=>{
  const file=$('chatExport').files[0];if(!file)return;
  if(file.size>120*1024*1024){$('chatImportStatus').textContent=tr('Export zu groß (>120 MiB). Bitte auf einem Computer einen kleineren JSON-Auszug erstellen.');return;}
  try{const obj=JSON.parse(await file.text());const items=Array.isArray(obj)?obj:obj.conversations;
    if(!Array.isArray(items))throw Error(tr('Keine conversations.json erkannt'));
    exportChats=items.map((c,i)=>({...c,_id:String(c.id||c.conversation_id||'export-'+i),_messages:flattenExportConversation(c)})).filter(c=>c._messages.length);
    drawImportCandidates();
  }catch(e){$('chatImportStatus').textContent=tr('Importfehler: ')+e.message;exportChats=[];}
};
$('chatImportSearch').oninput=drawImportCandidates;
$('importSelectedChats').onclick=async()=>{
  const ids=Array.from($('chatImportList').querySelectorAll('input:checked')).map(x=>x.dataset.id);
  if(!ids.length)return notice(tr('Bitte zunächst gewünschte Chats markieren.'));
  const btn=$('importSelectedChats');btn.disabled=true;let count=0,failed=[];
  try{for(const id of ids){const c=exportChats.find(x=>x._id===id);if(!c)continue;
      try{const r=await api('/conversations/import','POST',{externalId:c._id,title:c.title||tr('ChatGPT-Import'),messages:c._messages});if(!r.alreadyImported)count++;}
      catch(e){failed.push((c.title||c._id)+': '+e.message);}
    }
    $('chatImportStatus').textContent=count+tr(' Chats importiert.')+(failed.length?tr(' Fehler: ')+failed.join('; '):'')+tr(' Du kannst sie im Auswahlfeld öffnen und lokal weiterführen.');
    await refreshConvos();
  }finally{btn.disabled=false;}
};

// ----- Owner-controlled return export to ChatGPT project conversations -----
let chatExportCandidates=[],chosenChatExports=new Set();
function exportChoices(){
 const filter=$('chatExportSearch').value.trim().toLowerCase(),root=$('chatExportList');
 root.replaceChildren();
 const visible=chatExportCandidates.filter(c=>String(c.title||'').toLowerCase().includes(filter)).slice(0,150);
 for(const c of visible){
   const row=document.createElement('label');row.className='import-choice';
   const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.checked=chosenChatExports.has(c.id);
   checkbox.onchange=()=>{if(checkbox.checked)chosenChatExports.add(c.id);else chosenChatExports.delete(c.id);};
   row.appendChild(checkbox);
   row.appendChild(txt('span',(c.importSource==='ChatGPT'?tr('[ChatGPT-Import] '):'')+(c.title||tr('Ohne Titel'))));
   root.appendChild(row);
 }
 $('chatExportResult').textContent=chosenChatExports.size+tr(' Chat(s) ausgewählt. Ein Export darf höchstens 25 Chats enthalten.');
}
async function refreshChatExportOptions(){
 try{
   const p=await api('/conversations/export/automatic');
   $('autoChatExport').checked=p.enabled===true;
   $('chatExportInfo').textContent=p.available?tr('Lokale Kopie zuletzt erstellt: ')+p.updatedAt:tr('Noch keine lokale Exportkopie vorhanden.');
 }catch(e){$('chatExportInfo').textContent=tr('Auto-Export: ')+e.message;}
}
$('openChatExport').onclick=async()=>{
 $('chatExportPanel').hidden=false;
 try{
   const d=await api('/conversations');chatExportCandidates=d.conversations;
   if(!chosenChatExports.size&&conversationId)chosenChatExports.add(conversationId);
   exportChoices();await refreshChatExportOptions();
 }catch(e){$('chatExportResult').textContent=tr('Chats konnten nicht geladen werden: ')+e.message;}
};
$('closeChatExport').onclick=()=>{$('chatExportPanel').hidden=true;};
$('chatExportSearch').oninput=exportChoices;
$('markAllExportChats').onclick=()=>{
 const filter=$('chatExportSearch').value.trim().toLowerCase();
 chosenChatExports=new Set(chatExportCandidates.filter(c=>String(c.title||'').toLowerCase().includes(filter)).slice(0,25).map(c=>c.id));
 exportChoices();
};
$('markNoExportChats').onclick=()=>{chosenChatExports.clear();exportChoices();};
function chatExportRequest(){
 const ids=Array.from(chosenChatExports);
 if(!ids.length||ids.length>25)throw Error(tr('Bitte 1 bis 25 Chats markieren.'));
 return {ids,scope:$('chatExportNewOnly').checked?'new':'full',format:$('chatExportFormat').value};
}
async function generateChatExport(share){
 const data=chatExportRequest(),button=$(share?'shareExportChats':'exportSelectedChats');
 button.disabled=true;
 try{
   $('chatExportResult').textContent=tr('Export wird zusammengestellt ...');
   const r=await fetch('/api/v1/conversations/export',{method:'POST',
     headers:{...authHeaders(),'content-type':'application/json'},body:JSON.stringify(data),cache:'no-store'});
   if(!r.ok){const e=await r.json().catch(()=>({}));throw Error(e.error||'HTTP '+r.status);}
   const bytes=await r.blob(),extension=data.format==='json'?'json':'md';
   const name='bmw-ai-chats-'+new Date().toISOString().slice(0,10)+'.'+extension;
   if(share&&navigator.share){
     const file=new File([bytes],name,{type:data.format==='json'?'application/json':'text/markdown'});
     if(!navigator.canShare||navigator.canShare({files:[file]})){
       try{await navigator.share({files:[file],title:tr('BMW AI Chats für ChatGPT')});$('chatExportResult').textContent=tr('Datei geteilt. Du kannst sie im gewünschten ChatGPT-Projekt als Kontext hochladen.');return;}
       catch(e){if(e.name==='AbortError'){$('chatExportResult').textContent=tr('Teilen abgebrochen. Keine Daten an ChatGPT übermittelt.');return;}}
     }
   }
   triggerFileDownload(bytes,name);
   $('chatExportResult').textContent=tr('Datei heruntergeladen. Öffne dein ChatGPT-Projekt und füge sie dem gewünschten Chat als Anhang hinzu.');
 }catch(e){$('chatExportResult').textContent=tr('Export fehlgeschlagen: ')+e.message;}
 finally{button.disabled=false;}
}
$('exportSelectedChats').onclick=()=>generateChatExport(false);
$('shareExportChats').onclick=()=>generateChatExport(true);
$('autoChatExport').onchange=async()=>{
 const el=$('autoChatExport');el.disabled=true;
 try{const d=await api('/conversations/export/automatic','POST',{enabled:el.checked});
   $('chatExportResult').textContent=d.enabled?tr('Lokale automatische Exportkopie aktiviert (keine Cloud-Übertragung).'):tr('Lokale Exportkopie wird nicht mehr automatisch aktualisiert.');
 }catch(e){el.checked=!el.checked;$('chatExportResult').textContent=e.message;}
 finally{el.disabled=false;setTimeout(refreshChatExportOptions,3200);}
};
$('downloadChatSnapshot').onclick=async()=>{
 try{
  const r=await fetch('/api/v1/conversations/export/latest',{headers:authHeaders(),cache:'no-store'});
  if(!r.ok){const e=await r.json().catch(()=>({}));throw Error(e.error||'HTTP '+r.status);}
  triggerFileDownload(await r.blob(),'bmw-ai-chat-snapshot.md');
  $('chatExportResult').textContent=tr('Lokalen Chat-Snapshot heruntergeladen.');
 }catch(e){$('chatExportResult').textContent='Snapshot: '+e.message;}
};

// ----- Browser-initiated, separately signed Raspberry Pi updates -----
async function refreshUpdates(){
  if(!token)return;
  const check=$('autoUpdate'),label=$('autoUpdateInfo');
  check.disabled=true;
  label.textContent=tr('Gespeicherte Auto-Update-Einstellung wird geladen ...');
  try{
    const d=await api('/updates');
    $('updateStatus').textContent=JSON.stringify(d,null,2);
    if(d.autoSettingsError){
      label.textContent=tr('Einstellung konnte nicht gelesen werden. Bitte Dateirechte auf dem Pi prüfen.');
      return;
    }
    check.checked=d.auto===true;
    check.disabled=false;
    label.textContent=d.auto===true
      ?tr('Automatische Updates sind auf dem Pi gespeichert und aktiviert.')
      :tr('Automatische Updates sind auf dem Pi gespeichert und deaktiviert.');
    const a=d.autoCheck;
    if(d.auto===true&&a&&a.lastAt)label.textContent+=tr(' Letzte Prüfung ')+stamp(a.lastAt)+': '+(a.message||a.result)+(a.nextAt?tr(' Nächste ')+stamp(a.nextAt)+'.':'');
    else if(d.auto===true)label.textContent+=tr(' Erste Prüfung etwa 2 Minuten nach dem Start des Pi-Servers.');
  }catch(e){
    label.textContent=tr('Automatische Updates: Zustand konnte nicht geladen werden (')+e.message+').';
    $('updateStatus').textContent='Updater: '+e.message;
    // Keep the control disabled. An API failure is not proof that auto updates are off.
  }
}
$('refreshUpdates').onclick=async()=>{
 const btn=$('refreshUpdates');btn.disabled=true;
 $('updateCheckResult').textContent=tr('GitHub wird jetzt geprüft ...');
 try{const result=await api('/updates/check','POST');
   $('updateCheckResult').textContent=result.message||JSON.stringify(result,null,2);
   await refreshUpdates();
   if(result.state==='queued')setTimeout(refreshUpdates,7000);
 }catch(e){$('updateCheckResult').textContent=tr('Updateprüfung fehlgeschlagen: ')+e.message;}
 finally{btn.disabled=false;}
};
$('uploadUpdate').onclick=async()=>{
  const file=$('updateZip').files[0];if(!file)return notice(tr('Bitte ein Update-ZIP auswählen.'));
  if(file.size>3*1024*1024)return notice(tr('Update-ZIP darf maximal 3 MiB groß sein.'));
  const btn=$('uploadUpdate');btn.disabled=true;
  try{const response=await fetch('/api/v1/updates/upload',{method:'POST',headers:authHeaders(),body:file});
    const data=await response.json();if(!response.ok)throw Error(data.error||tr('Upload fehlgeschlagen'));
    pendingUpdate=data;$('updateDetails').textContent=file.name+'\nGröße: '+data.bytes+' Bytes\nSHA-256: '+data.sha256+'\nNur nach Signaturprüfung installierbar.';
    $('updateConfirm').hidden=false;notice(tr('ZIP hochgeladen, noch nicht installiert.'));
  }catch(e){notice(tr('Update-Upload: ')+e.message);}finally{btn.disabled=false;}
};
$('confirmUpdate').onclick=async()=>{
 if(!pendingUpdate)return;
 const b=$('confirmUpdate');b.disabled=true;
 try{const d=await api('/updates/confirm','POST',{id:pendingUpdate.id,sha256:pendingUpdate.sha256});
   notice(tr('Update zur Signaturprüfung und Installation vorgemerkt. Status danach aktualisieren.'));
   pendingUpdate=null;$('updateConfirm').hidden=true;setTimeout(refreshUpdates,2200);
 }catch(e){notice('Update: '+e.message);}finally{b.disabled=false;}
};
$('cancelUpdate').onclick=()=>{pendingUpdate=null;$('updateConfirm').hidden=true;notice(tr('Update nicht beauftragt.'));};
$('autoUpdate').onchange=async()=>{
 const el=$('autoUpdate'),desired=el.checked;
 el.disabled=true;
 $('autoUpdateInfo').textContent=tr('Einstellung wird dauerhaft auf dem Pi gespeichert ...');
 try{
   const r=await api('/updates/automatic','POST',{enabled:desired});
   $('autoUpdateInfo').textContent=r.auto?tr('Automatische Updates dauerhaft aktiviert.'):tr('Automatische Updates dauerhaft deaktiviert.');
   notice(r.auto?tr('Automatische signierte Updates aktiviert.'):tr('Automatische Updates deaktiviert.'));
 }catch(e){
   notice(tr('Automatische Updates: ')+e.message);
   $('autoUpdateInfo').textContent=tr('Speichern fehlgeschlagen. Der bisherige Zustand wird erneut abgefragt.');
 }
 await refreshUpdates();
};

// ----- System: Serverprotokoll -----
async function refreshLogs(){
 try{
  const logs=(await api('/logs')).logs;
  $('logsResult').textContent=logs.length?logs.map(l=>new Date(l.at).toLocaleString(uiLocale)+'  '+l.action+(l.details?'  '+l.details:'')).join('\n'):'Noch keine Einträge.';
 }catch(e){notice(e.message);}
}
$('refreshLogs').onclick=refreshLogs;
$('downloadLogs').onclick=()=>authenticatedDownload('/logs/download','bmw-ai-logs.json');
function vehicleState(v){
 const states={running:tr('Vehicle Data aktiv'),stale:tr('Vehicle Data · Heartbeat veraltet'),
  not_detected:tr('Vehicle Data nicht gefunden'),no_snapshot:tr('Vehicle Data installiert · Snapshot fehlt'),
  snapshot_error:tr('Vehicle Data · Snapshot fehlerhaft'),storage_unavailable:tr('OAP-Speicher nicht erreichbar'),unknown:tr('Vehicle Data · Startstatus unbekannt')};
 return [states[v.appState]||tr('Vehicle Data · Status unbekannt'),v.reason||'',(v.status||v.vehicle)==='waiting'?tr('Wartet auf Fahrzeugwerte'):''].filter(Boolean).join(' · ');
}
let connectionEntries=[];
async function refreshConnection(probe=false){
 try{
  if(probe)await api('/monitor/poll','POST');
  const d=await api('/connection'),p=d.poll||{},ecu=p.signals&&p.signals.Diagnostics;
  $('connectionStatus').textContent=[
   tr('Raspberry Pi online · Web-API erreichbar'),
   tr('MGU-Agent ')+({reachable:tr('erreichbar'),unreachable:tr('nicht erreichbar'),unknown:tr('ungeprüft')}[d.agent])+(p.error?' · '+p.error:''),
   'SSH '+({unknown:tr('ungeprüft'),authenticated:'authentifiziert',error:tr('Verbindungs- oder Anmeldefehler'),timeout:tr('Zeitüberschreitung'),not_configured:tr('nicht konfiguriert')}[d.ssh.state]||d.ssh.state),
   vehicleState(p),
   tr('Letzter Snapshot mit Fahrzeugwerten · ')+(stamp(p.lastData)||tr('unbekannt')),
   tr('Diagnose · ')+(d.diagnosis.running?tr('läuft'):ecu?(ecu.available?'bereit':ecu.error||tr('nicht verfügbar')):tr('ungeprüft')),
   tr('Letzter erfolgreicher Fehlerscan · ')+(stamp(d.diagnosis.lastSuccess)||tr('unbekannt'))
  ].join('\n');
  if($('connectionLogPanel').open)await refreshConnectionLog();
 }catch(e){$('connectionStatus').textContent=tr('Web-API nicht erreichbar · ')+e.message;}
}
function logText(){
 return connectionEntries.map(e=>[e.at,e.component,e.endpoint,e.status||'–',e.outcome].join(' · ')).join('\n');
}
async function refreshConnectionLog(method='GET'){
 try{
  connectionEntries=(await api('/connection/log',method)).entries;
  const out=$('connectionLog');out.textContent=logText();
  if($('connectionLogScroll').checked)out.scrollTop=out.scrollHeight;
 }catch(e){notice(e.message);}
}
$('connectionRefresh').onclick=()=>refreshConnection(true);
$('sshProbe').onclick=async()=>{
 $('sshProbe').disabled=true;
 try{await api('/connection/ssh','POST');await refreshConnection();}
 catch(e){notice(e.message);}finally{$('sshProbe').disabled=false;}
};
$('connectionLogPanel').ontoggle=()=>{if($('connectionLogPanel').open)refreshConnectionLog();};
$('connectionLogClear').onclick=()=>refreshConnectionLog('DELETE');
$('connectionLogCopy').onclick=()=>navigator.clipboard.writeText(logText()).catch(e=>notice(e.message));
$('connectionLogText').onclick=()=>triggerFileDownload(new Blob([logText()],{type:'text/plain'}),'bmw-ai-verbindungen.txt');
$('connectionLogJson').onclick=()=>triggerFileDownload(new Blob([JSON.stringify(connectionEntries,null,2)],{type:'application/json'}),'bmw-ai-verbindungen.json');
setInterval(()=>{if(token&&currentTab==='system')refreshConnection();},5000);
function showGithubDiagnostics(state){
 const error=state.lastError;
 const messages={
  repository_not_private:tr('GitHub bestätigt kein privates Ziel-Repository.'),
  unexpected_github_file:tr('GitHub hat einen unerwarteten Dateityp gemeldet.'),
  network_or_storage:tr('Die Verbindung oder das Speichern auf dem Pi ist fehlgeschlagen.')
 };
 const parts=[state.enabled?tr('Automatik aktiv'):tr('Automatik aus'),state.sending?tr('Übertragung läuft'):null,
  state.lastSuccessAt?tr('Letzter bestätigter Bericht ')+stamp(state.lastSuccessAt):null,
  error?(messages[error]||tr('GitHub antwortet mit HTTP ')+error.split('_').pop()+'.'):null];
 $('githubDiagnosticsStatus').textContent=parts.filter(Boolean).join(' · ');
}
async function refreshGithubDiagnostics(loadForm=false){
 try{
  const state=await api('/github-diagnostics');
  if(loadForm){
   $('githubDiagnosticsRepo').value=state.repo;
   $('githubDiagnosticsEnabled').checked=state.enabled;
   $('githubDiagnosticsToken').placeholder=state.hasToken?tr('Auf dem Pi gespeichert'):tr('Token eingeben');
   $('githubDiagnosticsSave').disabled=false;
  }
  showGithubDiagnostics(state);
 }catch(e){$('githubDiagnosticsStatus').textContent=e.message;}
}
$('githubDiagnosticsPanel').ontoggle=()=>{
 if($('githubDiagnosticsPanel').open)refreshGithubDiagnostics(true);
};
$('githubDiagnosticsForm').onsubmit=async e=>{
 e.preventDefault();
 const button=$('githubDiagnosticsSave'),secret=$('githubDiagnosticsToken');
 button.disabled=true;
 try{
  const state=await api('/github-diagnostics','POST',{repo:$('githubDiagnosticsRepo').value.trim(),
   token:secret.value.trim(),enabled:$('githubDiagnosticsEnabled').checked});
  secret.value='';
  secret.placeholder=state.hasToken?tr('Auf dem Pi gespeichert'):tr('Token eingeben');
  showGithubDiagnostics(state);
 }catch(err){$('githubDiagnosticsStatus').textContent=err.message;}
 finally{button.disabled=false;}
};
setInterval(()=>{
 if(token&&currentTab==='system'&&$('githubDiagnosticsPanel').open)refreshGithubDiagnostics();
},10000);
let serviceReferences=null;
function showServiceReference(){
 if(!serviceReferences)return;
 const data=serviceReferences;
 const status=$('serviceReferenceStatus');
 status.textContent=[data.version?tr('Datenbank ')+data.version:tr('Datenbank nicht geladen'),
  data.fallbackActive?tr('Mitgelieferte ServiceHistory-Referenz aktiv'):null,
  data.total+tr(' Referenzeinträge'),data.confirmed+tr(' bestätigt'),data.external+tr(' extern dokumentiert'),data.unknown+tr(' unbekannt'),data.ambiguous+' mehrdeutig',
  data.updatedAt?tr('Aktualisiert ')+stamp(data.updatedAt):null,data.error].filter(Boolean).join(' · ');
 const query=$('serviceReferenceSearch').value.trim().toLowerCase(),filter=$('serviceReferenceFilter').value;
 const hex=id=>'0x'+id.toString(16).toUpperCase().padStart(2,'0');
 const rowGroup=row=>[row.namespace,row.code,row.vehicle||'',row.variant||''].join(':');
 const ambiguous=new Set(data.ambiguousKeys||[]);
 const refs=data.rows.map(row=>({...row,status:ambiguous.has(rowGroup(row))?'ambiguous':row.verification}));
 const observed=data.observations.filter(row=>['unknown','ambiguous','reserved'].includes(row.status));
 const rows=[...observed,...refs].filter(r=>(!filter||r.status===filter)&&
  [r.namespace,r.code,hex(r.code),r.original,r.de,r.en,r.variant,r.source].some(value=>String(value??'').toLowerCase().includes(query)));
 const labels={unknown:tr('Unbekannt'),verified:tr('Bestätigt'),external:tr('Extern dokumentiert'),reserved:tr('Reserviert'),ambiguous:tr('Mehrdeutig'),unverified:tr('Ungeprüft')};
 const box=$('serviceReferenceRows');
 box.replaceChildren(...rows.slice(0,80).map(r=>{
  const node=txt('div','','service-entry');
  node.append(txt('strong',r.code+' · '+hex(r.code)+' · '+(r.de||r.original||labels[r.status])),
   txt('p',[r.namespace,r.variant,r.source,labels[r.status],r.count?r.count+tr(' Abfragen'):null].filter(Boolean).join(' · '),'hint'));
  return node;
 }));
 if(!rows.length)box.append(txt('p',tr('Keine passenden Einträge.'),'hint'));
 if(rows.length>80)box.append(txt('p',tr('80 von ')+rows.length+tr(' Treffern. Suche oder Filter eingrenzen.'),'hint'));
}
$('serviceReferencePanel').ontoggle=async()=>{
 if(!$('serviceReferencePanel').open)return;
 try{serviceReferences=await api('/service-reference');showServiceReference();}
 catch(e){$('serviceReferenceStatus').textContent=e.message;}
};
$('serviceReferenceSearch').oninput=showServiceReference;
$('serviceReferenceFilter').onchange=showServiceReference;
$('serviceReferenceExport').onclick=async()=>{
 try{
  serviceReferences=await api('/service-reference');
  const observations=serviceReferences.observations.filter(row=>row.status==='unknown'||row.status==='ambiguous');
  triggerFileDownload(new Blob([JSON.stringify({schema:1,observations},null,2)],{type:'application/json'}),'bmw-servicecodes-unbekannt.json');
  showServiceReference();
 }catch(e){notice(e.message);}
};
$('serviceReferenceForm').onsubmit=async e=>{
 e.preventDefault();
 const file=$('serviceReferenceFile').files[0];
 if(!file||file.size>2*1024*1024){notice(tr('Bitte eine JSON-Datei bis 2 MiB auswählen.'));return;}
 try{
  serviceReferences=await api('/service-reference','POST',JSON.parse(await file.text()));
  $('serviceReferenceFile').value='';
  showServiceReference();notice(tr('Referenzdaten aktualisiert.'));
 }catch(err){notice(err.message);}
};

function refreshSystem(){refreshUpdates();loadTabOrder();api('/faults/reference').then(r=>{$('faultTextCatalog').textContent=r.state==='ready'?r.meta.counts.codes.toLocaleString(uiLocale)+tr(' fest integrierte Diagnosecodes'):tr('Katalog nicht verfügbar');}).catch(e=>notice(e.message));refreshLogs();refreshNotify();refreshConnection();}

// ----- Automatically refresh this already-open webpage after a successful Pi update -----
// The server embeds its running version into HTML on each page load. Re-check via
// uncached /health, so an updater restart or a temporary network outage cannot
// trick the UI into an infinite reload loop.
const BMAI_PAGE_VERSION=document.querySelector('meta[name="bmw-ai-version"]')?.content||'';
const BMAI_AUTO_RELOADED_KEY='bmw-ai-last-auto-reload-version';
let bmaiVersionCheckBusy=false,bmaiPendingVersion='';
function bmaiHasUnsavedWork(){
  const textIds=['chatInput','consoleInput','password'];
  if(textIds.some(id=>{const e=$(id);return e&&typeof e.value==='string'&&e.value.trim().length>0;}))return true;
  for(const id of ['chatExport','updateZip']){
    const e=$(id);if(e&&e.files&&e.files.length)return true;
  }
  if($('sendChat')?.disabled||$('loginButton')?.disabled||$('uploadUpdate')?.disabled)return true;
  if(typeof consoleRunning!=='undefined'&&consoleRunning)return true;
  if(typeof pendingUpdate!=='undefined'&&pendingUpdate)return true;
  if($('updateConfirm')&&!$('updateConfirm').hidden)return true;
  if($('chatImportPanel')&&!$('chatImportPanel').hidden)return true;
  if($('chatExportPanel')&&!$('chatExportPanel').hidden)return true;
  return false;
}
function bmaiShowReloadPrompt(){
  const panel=$('newVersionNotice'),message=$('newVersionMessage');
  if(!panel||!message)return;
  panel.hidden=false;
  message.textContent='BMW AI '+bmaiPendingVersion+tr(' installiert. Neue Webseite verfügbar.');
}
function bmaiCaptureView(){
  sessionStorage.setItem('bmw-ai-resume-tab',currentTab);
  if(conversationId)sessionStorage.setItem('bmw-ai-resume-conversation',conversationId);
  else sessionStorage.removeItem('bmw-ai-resume-conversation');
}
function bmaiReloadIfSafe(){
  if(!bmaiPendingVersion)return;
  if(sessionStorage.getItem(BMAI_AUTO_RELOADED_KEY)===bmaiPendingVersion){
    bmaiShowReloadPrompt();return;
  }
  if(bmaiHasUnsavedWork()){bmaiShowReloadPrompt();return;}
  bmaiCaptureView();
  sessionStorage.setItem(BMAI_AUTO_RELOADED_KEY,bmaiPendingVersion);
  const url=new URL(window.location.href);
  url.searchParams.set('uiVersion',bmaiPendingVersion);
  window.location.replace(url.href);
}
async function bmaiCheckServerBuild(){
  if(bmaiVersionCheckBusy||!BMAI_PAGE_VERSION)return;
  bmaiVersionCheckBusy=true;
  try{
    const r=await fetch('/health',{method:'GET',cache:'no-store',credentials:'same-origin',headers:{'cache-control':'no-cache'}});
    if(!r.ok)return;
    const d=await r.json();
    if(d.ok!==true||typeof d.version!=='string'||! /^\d+\.\d+\.\d+$/.test(d.version))return;
    if(d.version===BMAI_PAGE_VERSION){
      bmaiPendingVersion='';
      sessionStorage.removeItem(BMAI_AUTO_RELOADED_KEY);
      const panel=$('newVersionNotice');if(panel)panel.hidden=true;
      return;
    }
    bmaiPendingVersion=d.version;
    bmaiReloadIfSafe();
  }catch(e){
    // A restart can briefly make /health unreachable: do nothing until it returns.
  }finally{bmaiVersionCheckBusy=false;}
}
$('reloadNewVersion').onclick=()=>{
  if(!bmaiPendingVersion)return;
  if(bmaiHasUnsavedWork()&&!window.confirm(tr('Es gibt noch ungespeicherte Eingaben. Jetzt trotzdem neu laden?')))return;
  bmaiCaptureView();
  sessionStorage.setItem(BMAI_AUTO_RELOADED_KEY,bmaiPendingVersion);
  const url=new URL(window.location.href);url.searchParams.set('uiVersion',bmaiPendingVersion);
  window.location.replace(url.href);
};
setInterval(bmaiCheckServerBuild,15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)bmaiCheckServerBuild();});
window.addEventListener('pageshow',()=>bmaiCheckServerBuild());
document.addEventListener('input',()=>{if(bmaiPendingVersion)setTimeout(bmaiReloadIfSafe,500);});
document.addEventListener('change',()=>{if(bmaiPendingVersion)setTimeout(bmaiReloadIfSafe,500);});
bmaiCheckServerBuild();

// ----- Start -----
restoreSession();
renderPair();


// ----- Statistiken: Fahrtenbuch und Diagramme aus der Fahrzeugtelemetrie -----
// Nur echte Messwerte. Fehlende Werte erscheinen als „–“, nie als 0. Diagramme sind eigenes SVG
// (keine externe Bibliothek, CSP style-src 'self': Formen über SVG-Attribute, Breiten über CSSOM).
let statsTrips=[],statsTripId=null,statsView=null,statsRange='7',statsOverview=null;
const chartRenders=new Map();
const dash='–',SVGNS='http://www.w3.org/2000/svg';
const COLOR={blue:'#3b7cf4',green:'#4fb35a',yellow:'#f0c64a',orange:'#ec8a4b'};
const fmtNum=(v,d=0)=>v===null||v===undefined||!Number.isFinite(v)?dash:v.toLocaleString(uiLocale,{minimumFractionDigits:d,maximumFractionDigits:d});
const fmtKm=v=>v===null||v===undefined?dash:fmtNum(v,v<100?1:0)+' km';
const fmtDur=ms=>{if(ms===null||ms===undefined)return dash;const m=Math.round(ms/60000);return m<60?m+' min':Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')+' min';};
const fmtDay=ts=>new Date(ts).toLocaleDateString(uiLocale,{weekday:'short',day:'2-digit',month:'2-digit',year:'numeric'});
const fmtTime=ts=>new Date(ts).toLocaleTimeString(uiLocale,{hour:'2-digit',minute:'2-digit'});
const weekday=ts=>new Date(ts).toLocaleDateString(uiLocale,{weekday:'short'}).replace('.','');
const DIST_SOURCE={odometer:tr('Kilometerstand'),speed:tr('Geschwindigkeit integriert'),speed_incomplete:tr('Geschwindigkeit, lückenhaft')};
const QUALITY={good:tr('vollständig'),partial:'teilweise',poor:tr('lückenhaft')};
function svgEl(tag,attrs,parent){const e=document.createElementNS(SVGNS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
function statBox(parent,label,value){const c=txt('div','','stat');c.appendChild(txt('span',label,'hint'));c.appendChild(txt('strong',value));parent.appendChild(c);}
function tripLabel(t){return t.name||(fmtDay(t.start_ts)+' · '+fmtTime(t.start_ts)+(t.end_ts?'–'+fmtTime(t.end_ts):tr(' · läuft')));}

/** Smooth line through points without overshoot (monotone cubic, Fritsch-Carlson). */
function smoothPath(pts){
  const n=pts.length;if(!n)return '';
  if(n===1)return 'M'+pts[0][0]+' '+pts[0][1]+'h0.5';
  const dx=[],dy=[],m=[],t=[];
  for(let i=0;i<n-1;i++){dx[i]=pts[i+1][0]-pts[i][0];dy[i]=pts[i+1][1]-pts[i][1];m[i]=dx[i]?dy[i]/dx[i]:0;}
  t[0]=m[0];t[n-1]=m[n-2];
  for(let i=1;i<n-1;i++)t[i]=m[i-1]*m[i]<=0?0:(m[i-1]+m[i])/2;
  for(let i=0;i<n-1;i++){
    if(m[i]===0){t[i]=0;t[i+1]=0;continue;}
    const a=t[i]/m[i],b=t[i+1]/m[i],h=a*a+b*b;
    if(h>9){const k=3/Math.sqrt(h);t[i]=k*a*m[i];t[i+1]=k*b*m[i];}
  }
  let d='M'+pts[0][0].toFixed(1)+' '+pts[0][1].toFixed(1);
  for(let i=0;i<n-1;i++){
    const h=dx[i]/3;
    d+='C'+(pts[i][0]+h).toFixed(1)+' '+(pts[i][1]+t[i]*h).toFixed(1)+' '+(pts[i+1][0]-h).toFixed(1)+' '+(pts[i+1][1]-t[i+1]*h).toFixed(1)+' '+pts[i+1][0].toFixed(1)+' '+pts[i+1][1].toFixed(1);
  }
  return d;
}

/**
 * Line chart in the style of the statistics page: legend with the value under the finger,
 * dashed grid, y labels left, three x labels, cursor line with dots and a label on top.
 * opt.series: [{name,color,unit,digits,points:[[x,y]...]}] (series without points show "–").
 */
function lineChart(host,opt){
  const draw=()=>{
    host.replaceChildren();
    const legend=txt('div','','chart-legend');host.appendChild(legend);
    const legs=opt.series.map(s=>{
      const leg=txt('div','','leg'+(s.points.length?'':' off'));const bar=document.createElement('i');bar.style.background=s.color;leg.appendChild(bar);
      const box=document.createElement('div');box.appendChild(txt('span',s.name));const val=txt('strong',dash);box.appendChild(val);leg.appendChild(box);legend.appendChild(leg);
      return val;
    });
    const W=Math.max(280,Math.round(host.clientWidth||340)),H=opt.height||300,pad={l:opt.yTitle?80:62,r:12,t:34,b:30};
    const svg=svgEl('svg',{viewBox:'0 0 '+W+' '+H,class:'chart-svg',role:'img','aria-label':opt.label||''},host);
    const iw=W-pad.l-pad.r,ih=H-pad.t-pad.b;
    const X=x=>pad.l+(opt.xMax===opt.xMin?iw:(x-opt.xMin)/(opt.xMax-opt.xMin)*iw);
    const Y=y=>pad.t+ih-(y-opt.yMin)/(opt.yMax-opt.yMin)*ih;
    const hasData=opt.series.some(s=>s.points.length);
    for(const tick of opt.yTicks){
      svgEl('line',{x1:pad.l,x2:W-pad.r,y1:Y(tick),y2:Y(tick),class:'grid'},svg);
      if(hasData)svgEl('text',{x:pad.l-10,y:Y(tick)+4,'text-anchor':'end'},svg).textContent=opt.yFmt(tick);
    }
    if(opt.yTitle&&hasData){const t=svgEl('text',{x:18,y:pad.t+ih/2,'text-anchor':'middle',transform:'rotate(-90 18 '+(pad.t+ih/2)+')'},svg);t.textContent=opt.yTitle;}
    if(opt.xTicks&&opt.xMax>opt.xMin){
      // Beschriftete Teilstriche in einem runden Abstand, so viele wie in die Breite passen.
      const want=Math.max(2,Math.floor(iw/62)),span=opt.xMax-opt.xMin;
      const step=opt.xTicks.steps.find(v=>span/v<=want)||opt.xTicks.steps[opt.xTicks.steps.length-1];
      const ticks=[];for(let v=Math.ceil(opt.xMin/step)*step;v<=opt.xMax+1e-9;v+=step)ticks.push(+v.toFixed(6));
      if(ticks.length&&X(opt.xMax)-X(ticks[ticks.length-1])>80)ticks.push(opt.xMax);
      else if(ticks.length>1&&ticks[ticks.length-1]<opt.xMax-1e-9)ticks[ticks.length-1]=opt.xMax;
      ticks.forEach((v,i)=>{
        const px=X(v);
        if(i&&i<ticks.length-1)svgEl('line',{x1:px,x2:px,y1:pad.t,y2:pad.t+ih,class:'grid'},svg);
        svgEl('line',{x1:px,x2:px,y1:pad.t+ih,y2:pad.t+ih+5,class:'grid'},svg);
        svgEl('text',{x:px,y:H-8,'text-anchor':i===0?'start':i===ticks.length-1?'end':'middle'},svg).textContent=opt.xTicks.fmt(v,step);
      });
    }else{
      const [xl,xm,xr]=opt.xLabels;
      svgEl('text',{x:pad.l,y:H-8,'text-anchor':'start'},svg).textContent=xl;
      svgEl('text',{x:pad.l+iw/2,y:H-8,'text-anchor':'middle'},svg).textContent=xm;
      svgEl('text',{x:W-pad.r,y:H-8,'text-anchor':'end'},svg).textContent=xr;
    }
    if(!hasData){const e=txt('div',opt.empty||tr('Noch keine Messwerte.'),'chart-empty');host.appendChild(e);return;}
    for(const s of opt.series){
      // Separate segments at gaps: missing data stays a gap, never a straight line across.
      let seg=[];
      const flush=()=>{if(seg.length)svgEl('path',{d:smoothPath(seg),fill:'none',stroke:s.color,'stroke-width':2.4,'stroke-linejoin':'round','stroke-linecap':'round'},svg);seg=[];};
      s.points.forEach((p,i)=>{if(i&&p[0]-s.points[i-1][0]>opt.gapX)flush();seg.push([X(p[0]),Y(Math.max(opt.yMin,Math.min(opt.yMax,p[1])))]);});
      flush();
    }
    const cursor=svgEl('g',{},svg);
    const line=svgEl('line',{y1:pad.t,y2:pad.t+ih,class:'cursor'},cursor);
    const label=svgEl('text',{y:pad.t-14,class:'cursor-label'},cursor);
    const dots=opt.series.map(s=>svgEl('circle',{r:6,fill:s.color,stroke:'#1b1d22','stroke-width':2},cursor));
    const nearest=(pts,x)=>{let lo=0,hi=pts.length-1;if(hi<0)return null;while(lo<hi){const mid=(lo+hi)>>1;if(pts[mid][0]<x)lo=mid+1;else hi=mid;}
      const c=[pts[lo],pts[lo-1]].filter(Boolean).sort((a,b)=>Math.abs(a[0]-x)-Math.abs(b[0]-x))[0];return Math.abs(c[0]-x)<=opt.gapX?c:null;};
    const place=x=>{
      x=Math.max(opt.xMin,Math.min(opt.xMax,x));const px=X(x);
      line.setAttribute('x1',px);line.setAttribute('x2',px);
      label.textContent=opt.cursorFmt(x);
      label.setAttribute('x',px);label.setAttribute('text-anchor',px>W-60?'end':px<pad.l+40?'start':'middle');
      opt.series.forEach((s,i)=>{
        const p=nearest(s.points,x);
        dots[i].setAttribute('visibility',p?'visible':'hidden');
        if(p){dots[i].setAttribute('cx',px);dots[i].setAttribute('cy',Y(Math.max(opt.yMin,Math.min(opt.yMax,p[1]))));}
        legs[i].textContent=p?fmtNum(p[1],s.digits||0)+' '+s.unit:dash;
      });
    };
    const lastX=Math.max(...opt.series.filter(s=>s.points.length).map(s=>s.points[s.points.length-1][0]));
    place(lastX);
    const toX=e=>{const r=svg.getBoundingClientRect();const px=(e.clientX-r.left)*W/r.width;return opt.xMin+(px-pad.l)/iw*(opt.xMax-opt.xMin);};
    svg.addEventListener('pointerdown',e=>place(toX(e)));
    svg.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)place(toX(e));});
    svg.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')place(lastX);});
  };
  chartRenders.set(host,draw);
  draw();
  if(opt.maxRow){
    const row=txt('div','','chart-max');
    opt.maxRow.forEach(([l,v])=>{const c=document.createElement('div');c.appendChild(txt('span',l));c.appendChild(txt('strong',v));row.appendChild(c);});
    host.appendChild(row);
    const redraw=draw;chartRenders.set(host,()=>{redraw();host.appendChild(row);});
  }
}
let resizeTimer=null;
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>chartRenders.forEach((f,host)=>{if(host.isConnected&&host.offsetParent)f();}),150);});

function barList(host,rows,unitFmt){
  host.replaceChildren();
  const max=Math.max(1,...rows.map(r=>r.value||0));
  if(!rows.length){host.appendChild(txt('p',tr('Keine Fahrten in diesem Zeitraum.'),'stats-caption'));return;}
  for(const r of rows){
    const row=txt('div','','bar-row'),head=txt('div','','bar-head');
    head.appendChild(txt('span',r.label));head.appendChild(txt('span',unitFmt(r.value)));
    const track=txt('div','','bar-track'),fill=txt('div','','bar-fill');
    fill.style.width=Math.max(0,Math.min(100,(r.value||0)/max*100))+'%';
    track.appendChild(fill);row.appendChild(head);row.appendChild(track);host.appendChild(row);
  }
}
const ICONS={
  route:'<circle cx="6" cy="18" r="2.4"/><circle cx="18" cy="6" r="2.4"/><path d="M8.4 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.6"/>',
  fuel:'<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10"/><path d="M14 8.5l3 3v6a1.5 1.5 0 0 0 3 0V9.5L17 6.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  gauge:'<path d="M4.5 17a8.5 8.5 0 1 1 15 0"/><path d="M12 13l4-4"/><circle cx="12" cy="13.5" r="1.2"/>'
};
function kpi(host,icon,label,value,unit){
  const c=txt('div','','kpi');
  const svg=svgEl('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
  // Static, trusted markup of the four icons above.
  svg.innerHTML=ICONS[icon];c.appendChild(svg);
  c.appendChild(txt('span',label,'kpi-label'));c.appendChild(txt('span',value,'kpi-value'));
  if(unit)c.appendChild(txt('span',unit,'kpi-unit'));
  host.appendChild(c);
}
function rangeBounds(range){
  const now=Date.now(),d=new Date();d.setHours(0,0,0,0);
  if(range==='today')return [d.getTime(),now];
  if(range==='7'){d.setDate(d.getDate()-6);return [d.getTime(),now];}
  if(range==='30'){d.setDate(d.getDate()-29);return [d.getTime(),now];}
  return [0,now];
}
function isoWeek(ts){const d=new Date(ts);d.setHours(0,0,0,0);d.setDate(d.getDate()+3-(d.getDay()+6)%7);const w1=new Date(d.getFullYear(),0,4);
  return 1+Math.round(((d-w1)/86400000-3+(w1.getDay()+6)%7)/7);}
function distanceRows(trips,range,[from]){
  const km=t=>t.distanceKm||0;
  if(range==='today')return [trips.map(t=>({label:fmtTime(t.start)+(t.name?' · '+t.name:''),value:km(t)})),tr('Heute, je Fahrt')];
  if(range==='7'){
    const rows=[];for(let i=0;i<7;i++){const d=new Date(from);d.setDate(d.getDate()+i);const a=d.getTime();d.setDate(d.getDate()+1);const b=d.getTime();
      rows.push({label:weekday(a),value:trips.filter(t=>t.start>=a&&t.start<b).reduce((s,t)=>s+km(t),0)});}
    return [rows,tr('Letzte sieben Tage')];
  }
  if(range==='30'){
    const rows=new Map();for(let i=0;i<30;i++){const d=new Date(from);d.setDate(d.getDate()+i);const key=tr('KW ')+isoWeek(d.getTime());if(!rows.has(key))rows.set(key,0);}
    trips.forEach(t=>{const key=tr('KW ')+isoWeek(t.start);rows.set(key,(rows.get(key)||0)+km(t));});
    return [[...rows].map(([label,value])=>({label,value})),tr('Letzte 30 Tage, je Kalenderwoche')];
  }
  const rows=new Map();
  trips.forEach(t=>{const key=new Date(t.start).toLocaleDateString(uiLocale,{month:'short',year:'numeric'});rows.set(key,(rows.get(key)||0)+km(t));});
  return [[...rows].slice(-12).map(([label,value])=>({label,value})),tr('Gesamter Zeitraum, je Monat')];
}
function renderOverview(){
  const o=statsOverview;if(!o)return;
  const trips=o.trips,closed=trips;
  const k=$('statsKpis');k.replaceChildren();
  const dist=closed.reduce((s,t)=>s+(t.distanceKm||0),0),time=closed.reduce((s,t)=>s+(t.durationMs||0),0);
  const vmax=closed.reduce((m,t)=>t.maxSpeedKmh!=null&&t.maxSpeedKmh>m?t.maxSpeedKmh:m,-1);
  kpi(k,'route',tr('Fahrstrecke'),closed.length?fmtKm(dist):dash);
  const fueled=closed.filter(t=>t.l100!=null&&t.fuelLitres!=null&&t.distanceKm),fkm=fueled.reduce((s,t)=>s+t.distanceKm,0),fl=fueled.reduce((s,t)=>s+t.fuelLitres,0);
  kpi(k,'fuel',tr('Ø Verbrauch'),fkm>0?fmtNum(fl/fkm*100,1):dash,'l/100 km');
  const fuelTop=Math.max(10,Math.ceil(Math.max(0,...fueled.map(t=>t.l100))/5)*5);
  kpi(k,'clock',tr('Fahrzeit'),closed.length?fmtDur(time):dash);
  kpi(k,'gauge',tr('Höchstgeschwindigkeit'),vmax>=0?fmtNum(vmax)+' km/h':dash);
  const [rows,caption]=distanceRows(trips,statsRange,rangeBounds(statsRange));
  barList($('statsDistance'),rows,v=>fmtNum(v,v>0&&v<10?1:0)+' km');
  $('statsDistanceCaption').textContent=caption;
  // Consumption per trip from the board computer (vorläufig, bis am Kombi bestätigt). No invented values.
  const [from,to]=rangeBounds(statsRange);
  lineChart($('statsFuel'),{series:[{name:tr('Verbrauch'),color:COLOR.blue,unit:'l/100 km',digits:1,points:fueled.map(t=>[t.end||t.start,t.l100]).sort((a,b)=>a[0]-b[0])}],xMin:from,xMax:to,yMin:0,yMax:fuelTop,yTicks:[0,fuelTop/4,fuelTop/2,fuelTop*3/4,fuelTop],
    yFmt:v=>fmtNum(v,v%1?2:0)+' l/100 km',yTitle:tr('Verbrauch'),xLabels:statsRange==='today'?[tr('0 Uhr'),tr('Uhrzeit'),tr('jetzt')]:statsRange==='7'?[weekday(from),tr('Tag'),weekday(to)]:
      statsRange==='30'?[new Date(from).toLocaleDateString(uiLocale,{day:'2-digit',month:'2-digit'}),tr('Tag'),tr('heute')]:['',tr('Monat'),''],cursorFmt:()=>'',gapX:1,height:260,
    empty:tr('Noch keine Verbrauchswerte')+fuelDiagnosis(statsView?.mgu?.consumption)});
  const bands=[0,0,0,0,0];closed.forEach(t=>(t.speedBandsMs||[]).forEach((v,i)=>{bands[i]+=v;}));
  const names=['0–30 km/h','30–60 km/h','60–100 km/h','100–130 km/h',tr('über 130 km/h')];
  const total=bands.reduce((a,b)=>a+b,0);
  barList($('statsBands'),total?bands.map((v,i)=>({label:names[i],value:v})):[],v=>fmtDur(v)+(total?' · '+fmtNum(v/total*100)+' %':''));
}
// X-Achse der Fahrtkurven: Zeit seit Fahrtbeginn oder gefahrene Kilometer (aus der Geschwindigkeit integriert).
let statsAxis=localStorage.getItem('bmw-ai-stats-axis')==='km'?'km':'time',statsWarmupTrip=null,statsOpenTrip=null;
function tripAxis(start,end,speedPoints,gapMin){
  const durMin=Math.max(1,(end-start)/60000);
  // Ab 90 Minuten als Stunden:Minuten, sonst in Minuten.
  const hm=x=>{const m=Math.round(x);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' h';};
  const tfmt=durMin>=90?hm:x=>fmtNum(x)+' min';
  const time={mode:'time',x:ts=>(ts-start)/60000,xMax:durMin,gapX:gapMin,labels:['0 min',tr('Minute'),fmtNum(durMin)+' min'],cursorFmt:tfmt,
    ticks:{steps:[1,2,5,10,15,20,30,60,90,120,180,240,360,480,720],fmt:tfmt},note:''};
  if(statsAxis!=='km')return time;
  const segs=[];let km=0;
  for(const p of [...(speedPoints||[])].sort((a,b)=>a[0]-b[0])){
    const t0=Math.max(p[0],start),t1=Math.min(p[0]+p[1],end);if(t1<=t0)continue;
    segs.push([t0,t1,km,p[2]]);km+=p[2]*(t1-t0)/3600000;
  }
  if(km<0.1)return {...time,note:tr(' · keine Geschwindigkeitswerte, daher über die Zeit')};
  const at=ts=>{
    let lo=0,hi=segs.length-1;if(hi<0||ts<segs[0][0])return 0;
    while(lo<hi){const mid=(lo+hi+1)>>1;if(segs[mid][0]<=ts)lo=mid;else hi=mid-1;}
    const s=segs[lo];return s[2]+s[3]*(Math.min(ts,s[1])-s[0])/3600000;
  };
  const total=Math.max(0.1,km);
  return {mode:'km',x:at,xMax:total,gapX:Math.max(0.5,total*0.08),labels:['0 km','km',fmtNum(total,1)+' km'],cursorFmt:x=>fmtNum(x,1)+' km',
    ticks:{steps:[0.1,0.2,0.5,1,2,5,10,20,25,50,100,200,250,500,1000],fmt:(x,step)=>fmtNum(x,step<1||x%1?1:0)+' km'},note:''};
}
function renderAxisToggles(){document.querySelectorAll('.axis-toggle button').forEach(b=>b.classList.toggle('active',b.dataset.axis===statsAxis));}
renderAxisToggles();
document.querySelectorAll('.axis-toggle button').forEach(b=>b.onclick=async()=>{
  if(statsAxis===b.dataset.axis)return;
  statsAxis=b.dataset.axis;try{localStorage.setItem('bmw-ai-stats-axis',statsAxis);}catch(e){}
  renderAxisToggles();
  try{
    if(statsWarmupTrip)await warmupChart($('statsWarmup'),statsWarmupTrip,$('statsWarmupCaption'));
    if(statsOpenTrip&&!$('statsTrip').hidden){await warmupChart($('statsTripWarmup'),statsOpenTrip,null);await tripLineCharts(statsOpenTrip);}
  }catch(e){notice(e.message);}
});
async function warmupChart(host,trip,captionEl){
  if(!trip){host.replaceChildren(txt('p',tr('Noch keine Fahrt aufgezeichnet.'),'stats-caption'));return;}
  const id=trip.id,start=trip.start_ts??trip.start,end=trip.end_ts??trip.end??trip.summary?.staleSince??trip.staleSince??Date.now();
  const d=await api('/telemetry/trips/'+id+'/series?signals=coolant,oil,transOil,transOilDiag,speed&max=900');
  // Getriebeöl: aus dem Getriebesteuergerät (Diagnose), sonst aus dem Fahrzeugbus (vorläufig skaliert).
  const transDiag=!(d.series.transOil?.points||[]).length&&!!d.series.transOilDiag?.points?.length;
  if(transDiag)d.series.transOil=d.series.transOilDiag;
  const axis=tripAxis(start,end,d.series.speed?.points,3);
  if(captionEl)captionEl.textContent=(trip.name||fmtDay(start)+' '+fmtTime(start))+tr(' · Temperaturen in °C')+(transDiag||!(d.series.transOil?.points||[]).length?'':tr(' · Getriebeöl vorläufig skaliert'))+axis.note;
  const toPts=k=>(d.series[k]?.points||[]).map(p=>[axis.x(p[0]+p[1]/2),p[2]]);
  const coolant=toPts('coolant'),oil=toPts('oil'),trans=toPts('transOil');
  const top=Math.max(120,...coolant.map(p=>p[1]),...oil.map(p=>p[1]),...trans.map(p=>p[1]));
  const yMax=Math.ceil(top/30)*30;
  const maxOf=k=>{const v=(d.series[k]?.points||[]).map(p=>p[4]);return v.length?fmtNum(Math.max(...v))+' °C':dash;};
  lineChart(host,{series:[
      {name:tr('Kühlmittel'),color:COLOR.blue,unit:'°C',points:coolant},
      {name:tr('Motoröl'),color:COLOR.green,unit:'°C',points:oil},
      {name:tr('Getriebeöl'),color:COLOR.yellow,unit:'°C',points:trans}],
    xMin:0,xMax:axis.xMax,yMin:0,yMax,yTicks:Array.from({length:yMax/30+1},(_,i)=>i*30),yFmt:v=>v+' °C',
    xLabels:axis.labels,xTicks:axis.ticks,cursorFmt:axis.cursorFmt,gapX:axis.gapX,label:tr('Warmlaufverlauf'),
    maxRow:[[tr('Max. Motoröl'),maxOf('oil')],[tr('Max. Kühlmittel'),maxOf('coolant')],[tr('Max. Getriebeöl'),maxOf('transOil')]],
    empty:tr('Für diese Fahrt liegen keine Temperaturwerte vor.')});
}
async function tripLineCharts(t){
  const start=t.start_ts,end=t.end_ts||t.summary?.staleSince||Date.now();
  const d=await api('/telemetry/trips/'+t.id+'/series?signals=speed,rpm&max=1200');
  const axis=tripAxis(start,end,d.series.speed?.points,1);
  const pts=k=>(d.series[k]?.points||[]).map(p=>[axis.x(p[0]+p[1]/2),p[2]]);
  const speed=pts('speed'),rpm=pts('rpm');
  const vTop=Math.max(60,Math.ceil(Math.max(0,...speed.map(p=>p[1]))/30)*30);
  lineChart($('statsTripSpeed'),{series:[{name:tr('Geschwindigkeit'),color:COLOR.blue,unit:'km/h',points:speed}],xMin:0,xMax:axis.xMax,yMin:0,yMax:vTop,
    yTicks:Array.from({length:vTop/30+1},(_,i)=>i*30),yFmt:v=>v+' km/h',xLabels:axis.labels,xTicks:axis.ticks,cursorFmt:axis.cursorFmt,gapX:axis.gapX,height:240,
    empty:tr('Keine Geschwindigkeitswerte.')});
  const rTop=Math.max(2000,Math.ceil(Math.max(0,...rpm.map(p=>p[1]))/1000)*1000);
  lineChart($('statsTripRpm'),{series:[{name:tr('Motordrehzahl'),color:COLOR.orange,unit:'1/min',points:rpm}],xMin:0,xMax:axis.xMax,yMin:0,yMax:rTop,
    yTicks:Array.from({length:rTop/1000+1},(_,i)=>i*1000),yFmt:v=>fmtNum(v),yTitle:'1/min',xLabels:axis.labels,xTicks:axis.ticks,cursorFmt:axis.cursorFmt,gapX:axis.gapX,height:240,
    empty:tr('Keine Drehzahlwerte.')});
}
// Warum kein Verbrauch da ist: was Vehicle Data vom Bordcomputer bekommt.
function fuelDiagnosis(c){
  if(!c)return '';
  const f=c.fuelRate;
  if(f?.valid)return tr(' · die MGU liest den Kraftstoffdurchfluss des Motorsteuergeräts (')+fmtNum(f.valid)+tr(' Werte), der Verbrauch erscheint nach der nächsten Fahrt');
  if(f?.invalid)return tr(' · das Motorsteuergerät hat ')+fmtNum(f.invalid)+tr('-mal nicht auf die Abfrage des Kraftstoffdurchflusses geantwortet');
  if(!c.seen)return tr(' · der Bordcomputer hat der MGU noch keinen Momentanverbrauch gemeldet');
  if(c.valid)return tr(' · die MGU empfängt Verbrauchswerte (')+fmtNum(c.valid)+tr(' gültig), sie erscheinen nach der nächsten Fahrt');
  const why={unit_unsupported:tr('Einheit nicht l/100 km'),scale_invalid:tr('ungültige Nachkommastellen'),invalid_value:tr('Wert ungültig'),out_of_range:tr('außerhalb 0–99,9 l/100 km'),unexpected_shape_or_type:tr('unbekanntes Format')};
  return tr(' · ')+fmtNum(c.invalid)+tr(' Meldungen verworfen: ')+(why[c.lastReason]||c.lastReason||'?')+(c.lastUnit?' ('+c.lastUnit+')':'');
}
function renderStatsHeader(v){
  statsView=v;const s=v.status,mgu=v.mgu,set=v.settings;
  $('statsSubtitle').textContent=v.vehicleLabel+(s.lastStoredAt?tr(' · Stand ')+stamp(s.lastStoredAt):'');
  const rec=$('statsRecording');
  rec.textContent=!set.enabled?tr('Aufzeichnung aus'):mgu?.offline?tr('MGU aus'):mgu?.tripActive?tr('Fahrt läuft'):mgu?tr('Bereit'):tr('MGU wartet');
  rec.className='pill '+(set.enabled&&mgu&&!mgu.offline?'pill-live':'pill-off');
  const states={ok:tr('Daten aktuell'),idle:tr('Noch nicht abgefragt'),mgu_offline:tr('MGU nicht erreichbar (Fahrzeug aus)'),error:tr('Abruf fehlgeschlagen'),agent_without_telemetry:tr('Companion Agent ab 0.2.14 nötig'),
    app_without_recorder:tr('Vehicle Data ab 0.2.13 nötig'),waiting_for_app:tr('Vehicle Data meldet sich noch nicht')};
  const parts=[states[s.state]||s.state];
  if(s.lastStoredAt)parts.push(tr('zuletzt gespeichert ')+stamp(s.lastStoredAt));
  if(Number.isInteger(s.mguPending)&&s.mguPending)parts.push(s.mguPending+tr(' Pakete warten auf der MGU'));
  if(mgu?.buffer?.dropped)parts.push(mgu.buffer.dropped+tr(' Pakete wegen Pufferlimit gekürzt'));
  if(s.lastError)parts.push(s.lastError);
  $('statsStatus').textContent=parts.join(' · ');
  $('statsEnabled').checked=set.enabled;$('statsVehicleName').value=set.vehicleName||'';
  $('statsIdleEnd').value=set.idleEndMin;$('statsBuffer').value=set.bufferMb;$('statsRawDays').value=set.rawDays;$('statsAggregateMonths').value=set.aggregateMonths;
  $('statsLimit').value=set.limitMb;$('statsOilThreshold').value=set.oilThresholdC;$('statsCoolantThreshold').value=set.coolantThresholdC;
  const db=v.database;
  $('statsStorage').textContent=tr('Datenbank: ')+fmtNum(db.bytes/1048576,1)+tr(' MB von ')+set.limitMb+' MB · '+fmtNum(db.samples)+tr(' Messwerte · ')+fmtNum(db.trips)+tr(' Fahrten')+
    (db.oldestSample?tr(' · Rohdaten seit ')+fmtDay(db.oldestSample):'');
  const sel=$('statsTripCategory');
  if(sel.options.length<=1)v.categories.forEach(c=>sel.appendChild(new Option(c,c)));
  const list=$('statsSignals');list.replaceChildren();
  const VER={reference:tr('Skalierung belegt, am Fahrzeug noch nicht bestätigt'),unverified:tr('Rohwert, Skalierung unbekannt'),vehicle:tr('am Fahrzeug bestätigt')};
  (db.signals||[]).forEach(x=>{const row=txt('div','','list-row');row.appendChild(txt('span',x.nameDe+(x.unit&&x.unit!=='raw'?' ('+x.unit+')':'')));
    row.appendChild(txt('span',VER[x.verification]||x.verification,'pill '+(x.verification==='vehicle'?'pill-live':'pill-off')));list.appendChild(row);});
}
function renderTrips(){
  const box=$('statsTrips');box.replaceChildren();
  if(!statsTrips.length){box.appendChild(txt('p',tr('Noch keine Fahrten aufgezeichnet. Die erste Fahrt erscheint, sobald Vehicle Data und der Companion Agent laufen und das Auto gefahren ist.'),'hint'));return;}
  statsTrips.forEach(t=>{
    const s=t.summary||{},row=txt('div','','list-row maintenance-row');
    row.appendChild(txt('strong',tripLabel(t)));
    row.appendChild(txt('span',[s.distanceKm!=null?fmtKm(s.distanceKm):null,fmtDur(s.durationMs),
      s.maxSpeedKmh!=null?'max. '+fmtNum(s.maxSpeedKmh)+' km/h':null,s.fuel?.available?fmtNum(s.fuel.l100,1)+' l/100 km':null,s.oil?.max!=null?tr('Öl max. ')+fmtNum(s.oil.max)+' °C':null].filter(Boolean).join(' · '),'hint'));
    const waiting=t.status==='open'&&s.staleSince;
    row.appendChild(txt('span',t.category||(waiting?tr('Ende ausstehend'):t.status==='open'?tr('läuft'):QUALITY[s.quality]||''),'pill '+(t.status==='open'&&!waiting?'pill-live':'pill-off')));
    row.onclick=()=>openTrip(t.id);
    box.appendChild(row);
  });
}
async function loadOverview(){
  const [from,to]=rangeBounds(statsRange);
  statsOverview=await api('/telemetry/overview?from='+from+'&to='+to);
  renderOverview();
  const latest=[...statsOverview.trips].reverse()[0];
  const trip=latest?{id:latest.id,start_ts:latest.start,end_ts:latest.end,name:latest.name}:statsTrips[0];
  statsWarmupTrip=trip||null;
  await warmupChart($('statsWarmup'),trip,$('statsWarmupCaption'));
  if(trip&&!latest)$('statsWarmupCaption').textContent=tr('Letzte Fahrt (außerhalb des Zeitraums) · Temperaturen in °C');
}
async function refreshStats(){
  try{
    renderStatsHeader(await api('/telemetry'));
    const d=await api('/telemetry/trips?limit=30');statsTrips=d.trips;renderTrips();
    $('statsMore').hidden=d.trips.length<30;
    await loadOverview();
  }catch(e){$('statsStatus').textContent=tr('Statistiken nicht verfügbar: ')+e.message;}
}
$('statsRange').querySelectorAll('button').forEach(b=>b.onclick=async()=>{
  statsRange=b.dataset.range;
  $('statsRange').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));
  try{await loadOverview();}catch(e){notice(e.message);}
});
async function openTrip(id){
  try{
    const {trip:t}=await api('/telemetry/trips/'+id);statsTripId=id;const s=t.summary||{};
    $('statsTrip').hidden=false;$('statsTripTitle').textContent=tripLabel(t);
    $('statsTripInfo').textContent=fmtDay(t.start_ts)+' '+fmtTime(t.start_ts)+(t.end_ts?tr(' bis ')+fmtTime(t.end_ts):tr(' · läuft noch'))+
      (t.start_km!=null?tr(' · Start ')+fmtNum(t.start_km)+' km':'')+(t.end_km!=null?tr(' · Ende ')+fmtNum(t.end_km)+' km':'')+(t.partial?tr(' · Anfang nachträglich rekonstruiert'):'');
    const box=$('statsTripValues');box.replaceChildren();
    statBox(box,tr('Strecke'),s.distanceKm!=null?fmtKm(s.distanceKm):dash);
    statBox(box,tr('Dauer'),fmtDur(s.durationMs));
    statBox(box,tr('In Bewegung'),fmtDur(s.movingMs));
    statBox(box,tr('Stillstand'),fmtDur(s.standstillMs));
    statBox(box,tr('Motorlaufzeit'),fmtDur(s.engineMs));
    statBox(box,tr('Leerlauf'),fmtDur(s.idleMs));
    statBox(box,tr('Ø in Bewegung'),s.avgSpeedMovingKmh!=null?fmtNum(s.avgSpeedMovingKmh)+' km/h':dash);
    statBox(box,tr('Ø gesamt'),s.avgSpeedKmh!=null?fmtNum(s.avgSpeedKmh)+' km/h':dash);
    statBox(box,tr('Höchstgeschwindigkeit'),s.maxSpeedKmh!=null?fmtNum(s.maxSpeedKmh)+' km/h':dash);
    statBox(box,tr('Max. Drehzahl'),s.maxRpm!=null?fmtNum(s.maxRpm)+' 1/min':dash);
    for(const [k,label] of [['coolant',tr('Kühlmittel')],['oil',tr('Motoröl')],['transOil',tr('Getriebeöl')]]){
      const x=s[k];
      statBox(box,label+' Start / max.',x?fmtNum(x.start)+' / '+fmtNum(x.max)+' °C':dash);
      statBox(box,label+' ≥ '+(x?.threshold??'')+tr(' °C nach'),x?.reached?fmtDur(x.reached.ms)+' · '+fmtKm(x.reached.km):x?tr('nicht erreicht'):dash);
    }
    const f=s.fuel||{};
    statBox(box,tr('Verbrauch'),f.available?fmtNum(f.l100,1)+' l/100 km · '+fmtNum(f.litres,1)+' l':f.reason||dash);
    const cov=s.coverage||{},filled=s.filledMs?.speed;
    $('statsTripQuality').textContent=tr('Datenqualität: ')+(QUALITY[s.quality]||dash)+tr(' · Abdeckung Geschwindigkeit ')+fmtNum((cov.speed||0)*100)+tr(' %, Drehzahl ')+fmtNum((cov.rpm||0)*100)+
      tr(' %, Temperaturen ')+fmtNum((cov.oil||0)*100)+' %'+(filled?tr(' (davon ')+fmtDur(filled)+tr(' Stillstand ohne neue Meldung fortgeführt)'):'')+
      tr(' · Strecke aus ')+(DIST_SOURCE[s.distanceSource]||dash)+(f.available?(f.source==='dde_fuel_flow'?tr(' · Verbrauch aus dem Kraftstoffdurchfluss des Motorsteuergeräts (mit Standverbrauch)'):tr(' · Verbrauch vom Bordcomputer, vorläufig (ohne Standverbrauch)')):'')+(s.staleSince?tr(' · Ende vom Auto noch nicht gemeldet, angezeigt bis zu den letzten Daten'):'')+(t.end_reason==='no_data'?tr(' · Ende aus den letzten Daten (die MGU hat beim Abstellen kein Fahrtende mehr gemeldet)'):'');
    $('statsTripName').value=t.name||'';$('statsTripCategory').value=t.category||'';
    $('statsTrip').scrollIntoView({behavior:'smooth',block:'start'});
    statsOpenTrip=t;
    await warmupChart($('statsTripWarmup'),t,null);
    await tripLineCharts(t);
  }catch(e){notice(e.message);}
}
$('refreshStats').onclick=async()=>{const b=$('refreshStats');b.disabled=true;try{renderStatsHeader(await api('/telemetry/pull','POST'));await refreshStats();}catch(e){notice(e.message);}finally{b.disabled=false;}};
$('statsMore').onclick=async()=>{try{const last=statsTrips[statsTrips.length-1];const d=await api('/telemetry/trips?limit=30&before='+last.start_ts);statsTrips=statsTrips.concat(d.trips);renderTrips();$('statsMore').hidden=d.trips.length<30;}catch(e){notice(e.message);}};
$('statsTripClose').onclick=()=>{$('statsTrip').hidden=true;statsTripId=null;};
$('statsTripSave').onclick=async()=>{if(!statsTripId)return;try{await api('/telemetry/trips/'+statsTripId,'POST',{name:$('statsTripName').value.trim(),category:$('statsTripCategory').value});notice(tr('Gespeichert.'));await refreshStats();await openTrip(statsTripId);}catch(e){notice(e.message);}};
$('statsTripDelete').onclick=async()=>{if(!statsTripId||!confirm(tr('Diese Fahrt und ihre Messwerte endgültig löschen?')))return;try{await api('/telemetry/trips/'+statsTripId+'?confirm=1','DELETE');$('statsTrip').hidden=true;statsTripId=null;notice(tr('Fahrt gelöscht.'));await refreshStats();}catch(e){notice(e.message);}};
$('statsSaveSettings').onclick=async()=>{
  const n=id=>Number($(id).value);
  try{renderStatsHeader(await api('/telemetry/settings','POST',{enabled:$('statsEnabled').checked,vehicleName:$('statsVehicleName').value.trim(),idleEndMin:n('statsIdleEnd'),bufferMb:n('statsBuffer'),rawDays:n('statsRawDays'),
    aggregateMonths:n('statsAggregateMonths'),limitMb:n('statsLimit'),oilThresholdC:n('statsOilThreshold'),coolantThresholdC:n('statsCoolantThreshold')}));notice(tr('Gespeichert. Die MGU übernimmt die Aufzeichnungseinstellungen bei der nächsten Verbindung.'));}
  catch(e){notice(e.message);}
};
$('statsReset').onclick=async()=>{if(!confirm(tr('Alle Fahrten und Messwerte dieses Fahrzeugs löschen? Wartung und Fehlerspeicher bleiben erhalten.')))return;
  try{renderStatsHeader(await api('/telemetry/reset','POST',{confirm:$('statsResetConfirm').value.trim()===tr('STATISTIK LÖSCHEN')?'STATISTIK LÖSCHEN':''}));$('statsResetConfirm').value='';statsTrips=[];renderTrips();await loadOverview();notice(tr('Statistik zurückgesetzt.'));}catch(e){notice(e.message);}};

// ----- Freigaben: alles automatisch freigeben -----
function renderAutoApprove(a){
  $('autoApproveEnabled').checked=a.enabled;
  $('autoApproveInfo').textContent=a.enabled
    ?tr('An')+(a.until?tr(' bis ')+new Date(a.until).toLocaleString(uiLocale,{weekday:'short',hour:'2-digit',minute:'2-digit'}):'')+tr(': Jeder neue Auftrag von Claude oder aus dem Chat läuft sofort, auch Schreibbefehle als root.')
    :tr('Aus: Aufträge von Claude und aus dem Chat warten auf deine Freigabe.');
  $('autoApproveInfo').classList.toggle('error',a.enabled);
}
async function refreshAutoApprove(){try{renderAutoApprove(await api('/jobs/auto-approve'));}catch(e){}}
$('autoApproveEnabled').onchange=async()=>{
  const enabled=$('autoApproveEnabled').checked;
  try{renderAutoApprove(await api('/jobs/auto-approve','POST',{enabled,hours:Number($('autoApproveHours').value)||0}));refreshJobs();}
  catch(e){$('autoApproveEnabled').checked=!enabled;notice(e.message);}
};
refreshAutoApprove();

// ----- Diagnose: Logs und Fehler der MGU-Apps -----
let mguAppLogData=null,mguAppLogView='errors';
function appLabel(a){return (a.name||a.id||a.dir)+(a.version?' '+a.version:'');}
async function refreshMguApps(){
  const list=$('mguAppsList'),info=$('mguAppsInfo');
  info.textContent=tr('Lade …');
  try{
    const d=await api('/mgu/apps');
    list.replaceChildren();
    const failing=d.apps.filter(a=>a.log.errors);
    info.textContent=d.apps.length+' Apps · '+(failing.length?failing.length+tr(' mit Fehlern im Log'):tr('keine Fehler in den Logs'))+' · '+stamp(d.at);
    for(const a of d.apps){
      const row=txt('div','','list-row'),l=a.log;
      const head=txt('div','','request-info');
      head.appendChild(txt('strong',appLabel(a)));
      head.appendChild(txt('span',[a.id&&a.name?a.id:null,a.dir,l.file?'Log '+(l.lastAt?stamp(l.lastAt):tr('ohne Zeit')):tr('kein Log')].filter(Boolean).join(' · '),'hint'));
      row.appendChild(head);
      row.appendChild(txt('span',a.running.length?tr('läuft'):tr('aus'),'pill '+(a.running.length?'pill-live':'pill-off')));
      if(l.errors||l.fatal)row.appendChild(txt('span',(l.fatal?l.fatal+tr(' Abstürze · '):'')+l.errors+tr(' Fehler'),'pill pill-bad'));
      if(l.warnings)row.appendChild(txt('span',l.warnings+tr(' Warnungen'),'pill pill-off'));
      if(l.lastError)row.appendChild(txt('span',l.lastError,'app-last'));
      row.onclick=()=>openMguAppLog(a.dir,appLabel(a));
      list.appendChild(row);
    }
  }catch(e){info.textContent=consoleHumanError(e);}
}
function renderMguAppLog(){
  const d=mguAppLogData;if(!d)return;
  let text='';
  if(mguAppLogView==='errors')text=d.errors.length?d.errors.join('\n'):'Keine ERROR-, FATAL- oder WARN-Zeilen in den Logs.';
  if(mguAppLogView==='log')text=d.logs.length?d.logs.map(l=>'===== '+l.name+' ('+l.bytes+' Byte, '+stamp(l.modified)+')'+(l.cut?tr(' · Ende'):'')+'\n'+l.lines.join('\n')).join('\n\n'):'Keine Logdatei.';
  if(mguAppLogView==='reports')text=d.reports.length?d.reports.map(r=>'===== '+r.name+' ('+stamp(r.modified)+')\n'+r.text).join('\n\n'):'Keine Diagnose- oder Berichtsdateien.';
  if(mguAppLogView==='journal')text=d.journal.available?(d.journal.lines.join('\n')||'Keine Einträge zu dieser App im Systemjournal.'):'Systemjournal nicht verfügbar'+(d.journal.error?': '+d.journal.error:'.');
  if(d.skipped.length&&mguAppLogView!=='errors')text+='\n\nNicht ausgegeben: '+d.skipped.map(x=>x.name+' ('+x.reason+')').join(', ');
  $('mguAppLogText').textContent=text;
  $('mguAppLogView').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.view===mguAppLogView));
}
async function openMguAppLog(app,label){
  $('mguAppLog').hidden=false;$('mguAppLogTitle').textContent=label;$('mguAppLogInfo').textContent=tr('Lade …');$('mguAppLogText').textContent='';
  try{
    mguAppLogData=await api('/mgu/apps/logs','POST',{app,lines:1000});
    const s=mguAppLogData.summary;
    $('mguAppLogInfo').textContent=[mguAppLogData.running.length?tr('läuft (PID ')+mguAppLogData.running.map(r=>r.pid).join(', ')+')':tr('läuft nicht'),
      s.errors+tr(' Fehler'),s.fatal+tr(' Abstürze'),s.warnings+tr(' Warnungen'),mguAppLogData.reports.length+tr(' Berichte')].join(' · ');
    mguAppLogView=s.errors||s.warnings?'errors':'log';
    renderMguAppLog();
    $('mguAppLog').scrollIntoView({behavior:'smooth',block:'start'});
  }catch(e){$('mguAppLogInfo').textContent=consoleHumanError(e);}
}
$('mguAppsRefresh').onclick=refreshMguApps;
$('mguAppLogClose').onclick=()=>{$('mguAppLog').hidden=true;mguAppLogData=null;};
$('mguAppLogView').querySelectorAll('button').forEach(b=>b.onclick=()=>{mguAppLogView=b.dataset.view;renderMguAppLog();});
$('mguAppLogDownload').onclick=()=>{
  const d=mguAppLogData;if(!d)return;
  const parts=['App: '+(d.app.id||d.app.dir)+' '+(d.app.version||'')+' ('+d.app.dir+tr(') · gelesen ')+d.at,'',
    '##### Fehler und Warnungen',d.errors.join('\n')||'(keine)','',
    ...d.logs.map(l=>'##### '+l.name+'\n'+l.lines.join('\n')),'',
    ...d.reports.map(r=>'##### '+r.name+'\n'+r.text),'',
    '##### Systemjournal',d.journal.lines.join('\n')||'(keine)'];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([parts.join('\n')],{type:'text/plain'}));
  a.download=(d.app.id||d.app.dir)+'-logs-'+d.at.slice(0,19).replace(/[:T]/g,'-')+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
};

// ----- Diagnose: Steuergeräte (PRG-Liste, Lesen per 0x22, Steuern nur mit Bestätigung) -----
async function refreshEcuCatalog(){
  try{
    const c=await api('/ecu/catalog'),parts=[];
    if(c&&c.count)parts.push(c.count+tr(' Kennungen aus ')+c.files.length+tr(' Steuergeräten'));
    if(c&&c.builtinVariants)parts.push(c.builtinVariants+tr(' Steuergeräte aus der eingebauten Liste'));
    if(c&&c.importedAt)parts.push(tr('eigene PRG-Liste importiert ')+stamp(c.importedAt));
    $('ecuCatalogInfo').textContent=parts.length?parts.join(' · '):
      c&&(c.builtin==='missing'||c.builtin==='downloading')?tr('Eingebaute Funktionsliste wird geladen …'):
      tr('Steuergeräte noch nicht identifiziert: Fehlerspeicher einmal auslesen. Bis dahin Lesen nur als Rohbytes.');
  }
  catch(e){$('ecuCatalogInfo').textContent=consoleHumanError(e);}
}
function ecuShow(title,r){
  const out=$('ecuOutput');out.hidden=false;
  const d=r.decoded;
  const lines=[title,
    r.ok?tr('Antwort: ')+r.reply:r.nrc!=null?tr('Abgelehnt: NRC 0x')+Number(r.nrc).toString(16).toUpperCase()+(r.nrcText?' ('+r.nrcText+')':''):tr('Fehler: ')+(r.error||tr('keine Antwort')),
    d?(d.raw?tr('Rohbytes: ')+(r.payload||'')+(d.note?' · '+d.note:''):(d.name||'')+(d.info&&d.info!==d.name?' – '+d.info:'')+': '+d.value+(d.unit&&d.unit!=='-'?' '+d.unit:'')+(d.rawValue!==undefined?tr(' (roh ')+d.rawValue+')':'')):null,
    r.sessionChange&&!r.sessionChange.ok?tr('Extended Session abgelehnt'):null].filter(Boolean);
  out.textContent=lines.join('\n');
}
async function ecuRead(ecu,did,label){
  const out=$('ecuOutput');out.hidden=false;out.textContent=tr('Lese ')+ecu+' '+did+' …';
  try{ecuShow((label||'')+' '+ecu+' / '+did,await api('/ecu/read','POST',{ecu,did}));}
  catch(e){out.textContent=consoleHumanError(e);}
}
$('ecuSearch').onsubmit=async event=>{
  event.preventDefault();
  const list=$('ecuResults');list.replaceChildren(txt('p',tr('Suche …'),'hint'));
  const params=new URLSearchParams({q:$('ecuQuery').value.trim(),limit:'60'});
  if($('ecuAddr').value.trim())params.set('ecu',$('ecuAddr').value.trim());
  if($('ecuService').value)params.set('service',$('ecuService').value);
  try{
    const r=await api('/ecu/functions?'+params);list.replaceChildren();
    if(!r.functions.length)list.appendChild(txt('p',tr('Nichts gefunden.'),'hint'));
    for(const f of r.functions){
      const row=txt('div','','list-row'),info=txt('div','','request-info');
      info.appendChild(txt('strong',f.did+' · '+(f.info||f.name)));
      info.appendChild(txt('span',[f.file+(f.ecu?' ('+f.ecu+')':tr(' (Adresse unbekannt)')),f.name!==f.info?f.name:null,f.unit&&f.unit!=='-'?f.unit:null,tr('Dienste ')+f.services.join('/'),f.structured?tr('mehrere Felder'):null].filter(Boolean).join(' · '),'hint'));
      row.appendChild(info);
      if(f.services.includes('22')&&f.ecu){const b=txt('button',tr('Lesen'),'secondary');b.onclick=()=>ecuRead(f.ecu,f.did,f.info||f.name);row.appendChild(b);}
      if(f.services.some(x=>['2E','2F','31'].includes(x))&&f.ecu){
        const b=txt('button',tr('Steuern …'),'secondary');
        b.onclick=()=>{const svc=f.services.find(x=>['31','2F','2E'].includes(x));$('ecuCtlAddr').value=f.ecu;$('ecuCtlService').value='0x'+svc;
          $('ecuCtlData').value=(svc==='31'?'01 ':'')+f.did.slice(2,4)+' '+f.did.slice(4,6)+' ';$('ecuControl').open=true;$('ecuCtlConfirm').checked=false;$('ecuControl').scrollIntoView({behavior:'smooth'});};
        row.appendChild(b);
      }
      list.appendChild(row);
    }
  }catch(e){list.replaceChildren(txt('p',consoleHumanError(e),'hint'));}
};
$('ecuImportButton').onclick=async()=>{
  const f=$('ecuCsv').files[0];if(!f){notice(tr('Bitte zuerst die CSV wählen.'));return;}
  $('ecuCatalogInfo').textContent=tr('Importiere …');
  try{const r=await api('/ecu/catalog','POST',{csv:await f.text()});notice(r.count+tr(' Kennungen importiert.'));$('ecuImport').open=false;}
  catch(e){notice(consoleHumanError(e));}
  refreshEcuCatalog();
};
$('ecuCtlSend').onclick=async()=>{
  if(!$('ecuCtlConfirm').checked){notice(tr('Bitte bestätigen, dass du weißt, was der Befehl bewirkt.'));return;}
  const body={ecu:$('ecuCtlAddr').value.trim(),service:$('ecuCtlService').value,data:$('ecuCtlData').value.trim(),session:$('ecuCtlSession').value,confirm:true};
  const out=$('ecuOutput');out.hidden=false;out.textContent=tr('Sende ')+body.ecu+' '+body.service+' '+body.data+' …';
  $('ecuCtlConfirm').checked=false;
  try{ecuShow(tr('Steuerbefehl ')+body.ecu+' '+body.service+' '+body.data,await api('/ecu/control','POST',body));}
  catch(e){out.textContent=consoleHumanError(e);}
};
refreshEcuCatalog();
