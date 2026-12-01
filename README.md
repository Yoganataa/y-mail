# Y Mail

A fast, self-hosted personal webmail portal built on **Cloudflare Workers**, **Cloudflare D1**, and **Cloudflare Email Routing**, with optional **Resend API** support for free outbound delivery to any email address.

## Features

- **Serverless & Zero-Maintenance:** Runs on a single Cloudflare Worker with Cloudflare D1 for storage.
- **Instant Custom Addresses:** Create and manage unlimited `@yourdomain.com` mailboxes directly from the sidebar (`hi@`, `admin@`, `support@`, etc.).
- **Inbound & Outbound Mail:**
  - Receives inbound MIME emails via Cloudflare Email Routing (`postal-mime` parsing + inline attachments up to 512 KB).
  - Sends outbound mail via **Resend API** (3,000 free emails/month on Workers Free plan) or falls back to **Cloudflare Email Sending** (`send_email` binding).
- **Modern Webmail UX:**
  - Dark & Light themes, dark-mode-aware HTML email reader (with 1-click light paper toggle), and Comfortable/Compact density.
  - Built-in **English (default)** and **Bahasa Indonesia** localization switchable in Settings.
  - Inline **Quick Reply**, sender avatars, date grouping, unread filter, search, and Superhuman-style keyboard shortcuts (`C`, `R`, `J`/`K`, `S`, `E`, `/`, `?`).
  - Mobile-first bottom navigation bar, slide-over drawer, and bottom-sheet modals.
- **Discord & Telegram Alerts:** Optional real-time incoming email notifications via Discord Webhooks and Telegram Bot API (`sendRichMessage` structured `RichMessage` blocks), configurable via Settings UI or Worker secrets, both with built-in **Test** buttons.
- **Secure by Default:** Password login with HMAC-SHA256 signed `HttpOnly` session cookies and sandboxed HTML email rendering.

---

## Architecture

```text
Inbound:  Sender ──▶ Cloudflare Email Routing ──▶ Worker email() ──▶ Cloudflare D1
Webmail:  Browser (mail.yourdomain.com) ──▶ Worker fetch() ──▶ Cloudflare D1
Outbound: Webmail Compose ──▶ Worker /api/send ──▶ Resend API (or Cloudflare send_email)
```

---

## Quick Start

### Prerequisites

- [Bun](https://bun.sh) (or Node.js)
- A Cloudflare account with your domain active on Cloudflare DNS
- Logged in via `bunx wrangler login`

### 1. Clone & Install

```bash
git clone https://github.com/Yoganataa/y-mail.git
cd y-mail
bun install
```

### 2. Enable Cloudflare Email Routing

```bash
bunx wrangler email routing enable yourdomain.com
```

*(Optional, if using Cloudflare Email Sending on Workers Paid plan)*:
```bash
bunx wrangler email sending enable yourdomain.com
```

### 3. Create & Migrate the D1 Database

```bash
bunx wrangler d1 create y-mail-db
```

Copy `wrangler.example.jsonc` to `wrangler.jsonc`, then update:
- `routes[0].pattern` → `mail.yourdomain.com`
- `vars.MAIL_DOMAIN` → `yourdomain.com`
- `d1_databases[0].database_id` → the UUID returned by `wrangler d1 create`

Update the default seeded mailbox in `migrations/0001_init.sql` to match your domain, then run:

```bash
bunx wrangler d1 execute y-mail-db --remote --file=./migrations/0001_init.sql
```

### 4. Configure Secrets

See [`.env.example`](.env.example) for all available secrets. Set them on your Worker:

```bash
bunx wrangler secret put ADMIN_PASSWORD
bunx wrangler secret put AUTH_SECRET
```

#### Outbound Sending via Resend (Recommended on Workers Free Plan)

1. Add and verify `yourdomain.com` at [resend.com/domains](https://resend.com/domains) (Resend supports 1-click Cloudflare DNS setup without conflicting with Email Routing).
2. Create a sending API key at [resend.com/api-keys](https://resend.com/api-keys).
3. Add it as a Worker secret:

```bash
bunx wrangler secret put RESEND_API_KEY
```

#### Discord & Telegram Notifications (Optional)

Receive real-time alerts whenever a new email arrives:

- **Discord Webhook:** Open **Settings (`⚙`)** → paste your Discord webhook URL (`https://discord.com/api/webhooks/...`) → click **Test** → **Save**, or set via secret:
  ```bash
  bunx wrangler secret put DISCORD_WEBHOOK_URL
  ```
- **Telegram Bot:** Create a bot with `@BotFather`, open **Settings (`⚙`)** → enter your **Bot Token** and **Chat ID** (numeric ID or `@channel`) → click **Test** → **Save**, or set via secrets:
  ```bash
  bunx wrangler secret put TELEGRAM_BOT_TOKEN
  bunx wrangler secret put TELEGRAM_CHAT_ID
  ```

### 5. Deploy

```bash
bunx wrangler deploy
```

Cloudflare automatically provisions DNS and TLS for `mail.yourdomain.com`.

### 6. Route Incoming Mail to the Worker

To automatically accept mail for **any** `@yourdomain.com` mailbox you create in the portal:

1. Open **Cloudflare Dashboard → `yourdomain.com` → Email → Email Routing → Routing rules**.
2. Edit **Catch-all address** → Action: **Send to a Worker** → select **`y-mail`** → **Save & Enable**.

Or route a single address via CLI:

```bash
bunx wrangler email routing rules create yourdomain.com \
  --enabled \
  --name "hi@yourdomain.com" \
  --match-type literal \
  --match-field to \
  --match-value hi@yourdomain.com \
  --action-type worker \
  --action-value y-mail
```

---

## Local Development

Copy `.env.example` to `.dev.vars`, fill in local values, and start Wrangler:

```bash
cp .env.example .dev.vars
bun run dev
```

---

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `C` | Compose new email |
| `R` | Reply to selected email |
| `J` / `K` | Next / Previous message |
| `S` | Star / Unstar |
| `E` | Move to Trash / Delete |
| `/` | Focus search |
| `Ctrl + Enter` | Send email from composer |
| `?` | Show shortcuts modal |
| `Esc` | Close active dialog |

---

## License

[MIT](LICENSE) © 2026 Yoganataa
