# Optional private GitHub diagnostic reports

This is an optional troubleshooting feature of the [Pi website](PI-SERVER.md). It is not needed for installation, vehicle pairing, fault-text lookup or signed updates. It is disabled by default.

## Set it up

1. Create a **private** GitHub repository for reports, with an initial commit. Do not use a public app-source repository.
2. In GitHub, go to **Settings → Developer settings → Personal access tokens → Fine-grained tokens**. Create a token with an expiry date. Select the owner of the destination repository, choose **Only select repositories**, select only the private reports repository, and set **Contents** to **Read and write**. The standard Metadata permission is sufficient.
3. Open the private BMW AI website, go to **System → GitHub diagnostic reports** (German: System → Diagnoseberichte auf GitHub), enter the owner/repository and token, enable automatic transfer, and save. The token is stored in a separate local file with mode 0600.
4. The dashboard shows the last confirmed report and any GitHub error. Disable the option and save to stop new reports. Revoke the token in GitHub when it is no longer needed.

## What is sent?

Reports include software versions, connection status, known diagnostic endpoint HTTP results, data-source status, polling and decoder status, and timestamps of the last successful receipt. Field names and status values come from a fixed list. Free text, vehicle measurements, VIN, raw data, sensor identifiers, vehicle files and credentials are excluded.

The Pi verifies that the target repository is private before each upload. After the first error, it records the latest changed state at most every five minutes, including subsequent recovery. Identical states produce no new commits; several quick transitions may be combined. Reports are written to `diagnostics/latest.json` on the default branch. Older reports remain in Git history.

The Pi initiates an outbound HTTPS connection to GitHub. It cannot send reports while stopped or offline. Connection errors are shown locally and retried at the next eligible opportunity. Never paste the token into an issue, commit, public README or chat.
