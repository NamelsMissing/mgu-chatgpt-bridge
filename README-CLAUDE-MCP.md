# Claude MCP connector for BMW AI

The [BMW AI Pi server](docs/PI-SERVER.md) can accept diagnostic requests from Claude through MCP. Diagnostic Mode opens access for a selected duration. It ends on timeout, when the owner stops it, or when the server restarts.

Claude can see the bridge status, vehicle summaries and its own jobs. It can propose MGU system checks, file and app-log requests, console commands, fault scans and supported ECU requests. The Pi dashboard manages approvals. Eligible jobs follow the owner's auto-approval setting. ECU control always requires manual approval and a stationary vehicle. Results returned to Claude may include data from the vehicle or approved file contents.

## Before you connect

First complete the [Pi installation](docs/PI-SERVER.md) and [car pairing](README-INTEGRATED-TAILSCALE.md). Claude is optional; you can use the dashboard without an AI account. A Claude client that supports custom remote MCP connectors is required for this feature. The Pi website's optional OpenAI API key is unrelated to Claude MCP.

MCP is a connection that lets Claude request diagnostic work from your own server. It is not a permanent public login to your Pi. Start with auto-approval disabled, inspect every proposed operation, and stop Diagnostic Mode when finished.

## Connect Claude

1. On the Pi dashboard, open **Diagnosis** and start Diagnostic Mode.
2. For **claude.ai** or the Claude app, allow Tailscale Funnel for the Pi and enable the dashboard option to manage Funnel during Diagnostic Mode. Claude uses the displayed HTTPS MCP URL on port 443. For a local MCP client on the same Tailnet, use the private Tailscale Serve address.
3. Add the displayed MCP URL in Claude as a custom connector. The Pi registers the client through OAuth.
4. Compare the six-digit code shown by Claude with the connection request under **Diagnosis** on the private dashboard, then approve the matching request.

You can revoke a client under **Connected clients** in the dashboard. Since Pi 0.14.2, access and refresh tokens are valid for 14 and 90 days respectively. Access still depends on Diagnostic Mode.

## Dashboard access while Funnel is active

The Pi accepts only MCP and the related OAuth routes through Funnel. Keep the server bound to loopback and use Tailscale Serve for the dashboard. If the Tailnet hostname resolves publicly during Funnel operation, a separate private Serve TCP listener can preserve dashboard access from inside the Tailnet.

```sh
sudo tailscale serve --bg --tcp=8790 tcp://127.0.0.1:8790
```

With the default Pi port shown above, open `http://<Pi-Tailnet-IP>:8790/` from a device on your Tailnet. Tailscale encrypts that connection. Claude continues to use the HTTPS MCP address.

## Verify and disconnect

Ask Claude to retrieve the bridge status first, then inspect the result in the private dashboard. If a connector request does not appear, verify the displayed URL, Diagnostic Mode timeout, Funnel status and client support for remote MCP. Do not approve a mismatched code. Stop Diagnostic Mode and revoke the client if it is no longer needed. Data already returned to a client is not recalled by revocation.

## Optional Pi settings

| Variable | Purpose |
| --- | --- |
| `MCP_PUBLIC_URL` | Sets the public HTTPS origin used in OAuth metadata. Supply the origin without a path. |
| `MCP_EXTRA_REDIRECT_URIS` | Adds allowed OAuth redirect URLs as a comma-separated list. |
| `TAILSCALE_BIN` | Sets the path to the Tailscale CLI. The default is `tailscale`. |

The repository includes [automated MCP tests](pi-source/tests/test-claude-mcp.js) with simulated Tailscale and MGU services. See the [earlier integration notes](https://github.com/NamelsMissing/mgu-chatgpt-bridge/blob/f2caaf0121352397b4a078b8936ad02f4ffce5c2/README-CLAUDE-MCP.md) for the original manual Funnel commands and setup details.
