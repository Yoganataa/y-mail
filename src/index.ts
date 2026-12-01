import PostalMime from "postal-mime";
import { clearSessionCookie, createSessionCookie, timingSafeEqual, verifySession } from "./auth";
import { renderFaviconSvg, renderPortalHtml } from "./ui";

export interface EmailSendPayload {
  from: string;
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  replyTo?: string;
  cc?: string | string[];
}

export interface CloudflareSendEmail {
  send(payload: EmailSendPayload): Promise<{ messageId?: string } | void>;
}

export interface Env {
  DB: D1Database;
  EMAIL: CloudflareSendEmail;
  MAIL_DOMAIN: string;
  ADMIN_PASSWORD: string;
  AUTH_SECRET: string;
  RESEND_API_KEY?: string;
  DISCORD_WEBHOOK_URL?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
}

interface StoredAttachment {
  filename: string;
  mimeType: string;
  size: number;
  truncated: boolean;
  dataBase64?: string;
}

const MAX_INLINE_ATTACHMENT_BYTES = 512 * 1024; // 512 KB per attachment in D1

function json(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

function makeId(prefix: string): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${prefix}_${Date.now().toString(36)}_${hex}`;
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function makeSnippet(text: string, html: string): string {
  const raw = (text && text.trim()) || stripHtml(html || "");
  return raw.replace(/\s+/g, " ").trim().slice(0, 180);
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function normalizeEmailAddress(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  const match = trimmed.match(/<([^>]+)>/);
  return (match ? match[1] : trimmed).trim().toLowerCase();
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function textToSimpleHtml(text: string): string {
  const escaped = escapeHtml(text).replace(/\r\n/g, "\n");
  const paragraphs = escaped
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 12px 0;line-height:1.5;">${p.replace(/\n/g, "<br>")}</p>`)
    .join("");
  return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:14px;color:#111827;">${paragraphs}</div>`;
}

async function getSetting(env: Env, key: string): Promise<string | null> {
  const row = await env.DB.prepare("SELECT value FROM settings WHERE key = ?")
    .bind(key)
    .first<{ value: string }>();
  return row?.value ?? null;
}

async function setSetting(env: Env, key: string, value: string): Promise<void> {
  await env.DB.prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  )
    .bind(key, value)
    .run();
}

async function getCatchAllMode(env: Env): Promise<"accept" | "reject"> {
  const val = await getSetting(env, "catch_all_mode");
  return val === "reject" ? "reject" : "accept";
}

function isValidDiscordWebhookUrl(url: string): boolean {
  return /^https:\/\/((ptb|canary)\.)?discord(app)?\.com\/api\/webhooks\/\d+\/[A-Za-z0-9._-]+$/.test(
    url.trim()
  );
}

async function getDiscordConfig(env: Env): Promise<{
  url: string;
  source: "db" | "env" | "none";
  enabled: boolean;
}> {
  const dbUrl = (await getSetting(env, "discord_webhook_url"))?.trim() || "";
  const envUrl = (env.DISCORD_WEBHOOK_URL || "").trim();
  const enabledVal = await getSetting(env, "discord_webhook_enabled");
  const enabled = enabledVal === null ? true : enabledVal !== "0";

  if (dbUrl && isValidDiscordWebhookUrl(dbUrl)) {
    return { url: dbUrl, source: "db", enabled };
  }
  if (envUrl && isValidDiscordWebhookUrl(envUrl)) {
    return { url: envUrl, source: "env", enabled };
  }
  return { url: "", source: "none", enabled };
}

async function sendDiscordEmbed(
  webhookUrl: string,
  payload: {
    domain: string;
    to: string;
    from: string;
    subject: string;
    snippet: string;
    attachmentCount?: number;
    isTest?: boolean;
  }
): Promise<{ ok: boolean; error?: string }> {
  const portalUrl = `https://mail.${payload.domain}`;
  const fields: Array<{ name: string; value: string; inline?: boolean }> = [
    { name: "From", value: payload.from.slice(0, 256) || "Unknown", inline: true },
    { name: "To", value: payload.to.slice(0, 256) || `hi@${payload.domain}`, inline: true },
  ];
  if (payload.attachmentCount && payload.attachmentCount > 0) {
    fields.push({
      name: "Attachments",
      value: `${payload.attachmentCount} file${payload.attachmentCount > 1 ? "s" : ""}`,
      inline: true,
    });
  }

  const body = {
    username: "Y Mail",
    embeds: [
      {
        title: (payload.isTest ? "Test Notification — " : "") + (payload.subject || "(No Subject)").slice(0, 200),
        url: portalUrl,
        description: (payload.snippet || "(No preview)").slice(0, 350),
        color: 0x6366f1,
        fields,
        footer: { text: `Y Mail • mail.${payload.domain}` },
        timestamp: new Date().toISOString(),
      },
    ],
  };

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      return { ok: false, error: `Discord HTTP ${res.status}${txt ? `: ${txt.slice(0, 120)}` : ""}` };
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || "Network error" };
  }
}

function isValidTelegramToken(token: string): boolean {
  return /^\d{5,}:[A-Za-z0-9_-]{20,}$/.test(token.trim());
}

function isValidTelegramChatId(chatId: string): boolean {
  return /^(-?\d{5,}|@[A-Za-z0-9_]{5,})$/.test(chatId.trim());
}

async function getTelegramConfig(env: Env): Promise<{
  token: string;
  chatId: string;
  source: "db" | "env" | "none";
  enabled: boolean;
}> {
  const dbToken = (await getSetting(env, "telegram_bot_token"))?.trim() || "";
  const dbChatId = (await getSetting(env, "telegram_chat_id"))?.trim() || "";
  const envToken = (env.TELEGRAM_BOT_TOKEN || "").trim();
  const envChatId = (env.TELEGRAM_CHAT_ID || "").trim();
  const enabledVal = await getSetting(env, "telegram_enabled");
  const enabled = enabledVal === null ? true : enabledVal !== "0";

  if (dbToken && dbChatId && isValidTelegramToken(dbToken) && isValidTelegramChatId(dbChatId)) {
    return { token: dbToken, chatId: dbChatId, source: "db", enabled };
  }
  if (envToken && envChatId && isValidTelegramToken(envToken) && isValidTelegramChatId(envChatId)) {
    return { token: envToken, chatId: envChatId, source: "env", enabled };
  }
  return { token: "", chatId: "", source: "none", enabled };
}

type TelegramRichText =
  | string
  | TelegramRichText[]
  | { type: "bold" | "italic" | "code"; text: TelegramRichText };

interface TelegramRichTableCell {
  text?: TelegramRichText;
  is_header?: true;
  align: "left" | "center" | "right";
  valign: "top" | "middle" | "bottom";
}

interface TelegramRichMessageButton {
  text: TelegramRichText;
  style?: "danger" | "success" | "primary";
  url: string;
}

type TelegramInputRichBlock =
  | { type: "heading"; size: 1 | 2 | 3 | 4 | 5 | 6; text: TelegramRichText }
  | { type: "paragraph"; text: TelegramRichText }
  | { type: "blockquote"; blocks: TelegramInputRichBlock[]; credit?: TelegramRichText }
  | { type: "divider" }
  | { type: "footer"; text: TelegramRichText }
  | {
      type: "table";
      cells: TelegramRichTableCell[][];
      is_bordered?: true;
      is_striped?: true;
      is_compact?: true;
      caption?: TelegramRichText;
    }
  | {
      type: "buttons";
      buttons: TelegramRichMessageButton[];
      align?: "left" | "center" | "right";
    };

interface TelegramInputRichMessage {
  blocks: TelegramInputRichBlock[];
  is_rtl?: boolean;
  skip_entity_detection?: boolean;
}

async function sendTelegramNotification(
  botToken: string,
  chatId: string,
  payload: {
    domain: string;
    to: string;
    from: string;
    subject: string;
    snippet: string;
    attachmentCount?: number;
    isTest?: boolean;
  }
): Promise<{ ok: boolean; error?: string }> {
  const portalUrl = `https://mail.${payload.domain}`;
  const headingText = (
    (payload.isTest ? "Test Notification — " : "") + (payload.subject || "(No Subject)")
  ).slice(0, 200);

  const tableRows: TelegramRichTableCell[][] = [
    [
      { text: { type: "bold", text: "From" }, is_header: true, align: "left", valign: "middle" },
      { text: (payload.from || "Unknown").slice(0, 200), align: "left", valign: "middle" },
    ],
    [
      { text: { type: "bold", text: "To" }, is_header: true, align: "left", valign: "middle" },
      { text: (payload.to || `hi@${payload.domain}`).slice(0, 200), align: "left", valign: "middle" },
    ],
  ];

  if (payload.attachmentCount && payload.attachmentCount > 0) {
    tableRows.push([
      {
        text: { type: "bold", text: "Attachments" },
        is_header: true,
        align: "left",
        valign: "middle",
      },
      {
        text: `${payload.attachmentCount} file${payload.attachmentCount > 1 ? "s" : ""}`,
        align: "left",
        valign: "middle",
      },
    ]);
  }

  const blocks: TelegramInputRichBlock[] = [
    { type: "heading", size: 3, text: headingText },
    {
      type: "table",
      is_bordered: true,
      is_compact: true,
      cells: tableRows,
    },
  ];

  if (payload.snippet) {
    blocks.push({
      type: "blockquote",
      blocks: [{ type: "paragraph", text: payload.snippet.slice(0, 500) }],
    });
  }

  blocks.push(
    { type: "divider" },
    {
      type: "buttons",
      align: "left",
      buttons: [
        {
          text: `Open mail.${payload.domain}`,
          style: "primary",
          url: portalUrl,
        },
      ],
    },
    {
      type: "footer",
      text: `${payload.isTest ? "Y Mail Test" : "Y Mail"} • mail.${payload.domain}`,
    }
  );

  const richMessage: TelegramInputRichMessage = { blocks };

  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendRichMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        rich_message: richMessage,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; description?: string };
    if (!res.ok || data.ok === false) {
      return { ok: false, error: data.description || `Telegram HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || "Network error" };
  }
}

export default {
  async email(message: ForwardableEmailMessage, env: Env, ctx: ExecutionContext): Promise<void> {
    const targetAddress = normalizeEmailAddress(message.to);
    const domain = (env.MAIL_DOMAIN || "example.com").toLowerCase();

    const mailbox = await env.DB.prepare(
      "SELECT id, address, is_active FROM mailboxes WHERE address = ?"
    )
      .bind(targetAddress)
      .first<{ id: string; address: string; is_active: number }>();

    if (mailbox && mailbox.is_active === 0) {
      message.setReject(`Mailbox ${targetAddress} is currently disabled.`);
      return;
    }

    if (!mailbox) {
      const mode = await getCatchAllMode(env);
      if (mode === "reject") {
        message.setReject(`Mailbox ${targetAddress} does not exist on ${domain}.`);
        return;
      }
    }

    const rawBuffer = await new Response(message.raw).arrayBuffer();
    const parser = new PostalMime();
    const parsed = await parser.parse(rawBuffer);

    const fromAddress = normalizeEmailAddress(parsed.from?.address || message.from || "unknown@unknown");
    const fromName = (parsed.from?.name || "").trim();
    const toList = (parsed.to || [])
      .map((a) => (a.name ? `${a.name} <${a.address}>` : a.address))
      .filter(Boolean)
      .join(", ") || targetAddress;
    const ccList = (parsed.cc || [])
      .map((a) => (a.name ? `${a.name} <${a.address}>` : a.address))
      .filter(Boolean)
      .join(", ");
    const replyTo = (parsed.replyTo || [])
      .map((a) => a.address)
      .filter(Boolean)
      .join(", ");

    const subject = (parsed.subject || "(No Subject)").trim();
    const textBody = parsed.text || "";
    const htmlBody = parsed.html || "";
    const snippet = makeSnippet(textBody, htmlBody);

    const attachments: StoredAttachment[] = (parsed.attachments || []).map((att) => {
      const contentBytes =
        att.content instanceof Uint8Array
          ? att.content
          : typeof att.content === "string"
            ? new TextEncoder().encode(att.content)
            : new Uint8Array(att.content);
      const size = contentBytes.byteLength;
      const truncated = size > MAX_INLINE_ATTACHMENT_BYTES;
      return {
        filename: att.filename || "attachment",
        mimeType: att.mimeType || "application/octet-stream",
        size,
        truncated,
        dataBase64: truncated ? undefined : bytesToBase64(contentBytes),
      };
    });

    const id = makeId("msg");
    const now = Date.now();

    await env.DB.prepare(
      `INSERT INTO messages (
        id, mailbox_address, folder, from_address, from_name, to_address, cc_address,
        reply_to, subject, snippet, text_body, html_body, message_id, in_reply_to,
        is_read, is_starred, has_attachments, attachments_json, created_at
      ) VALUES (?, ?, 'inbox', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?, ?)`
    )
      .bind(
        id,
        targetAddress,
        fromAddress,
        fromName,
        toList,
        ccList,
        replyTo,
        subject,
        snippet,
        textBody,
        htmlBody,
        parsed.messageId || "",
        parsed.inReplyTo || "",
        attachments.length > 0 ? 1 : 0,
        JSON.stringify(attachments),
        now
      )
      .run();

    // Non-blocking Discord & Telegram notifications
    ctx.waitUntil(
      (async () => {
        const fromDisplay = fromName ? `${fromName} <${fromAddress}>` : fromAddress;
        const notifPayload = {
          domain,
          to: targetAddress,
          from: fromDisplay,
          subject,
          snippet,
          attachmentCount: attachments.length,
        };

        const [discord, telegram] = await Promise.all([
          getDiscordConfig(env),
          getTelegramConfig(env),
        ]);

        const tasks: Promise<unknown>[] = [];
        if (discord.enabled && discord.url) {
          tasks.push(sendDiscordEmbed(discord.url, notifPayload));
        }
        if (telegram.enabled && telegram.token && telegram.chatId) {
          tasks.push(sendTelegramNotification(telegram.token, telegram.chatId, notifPayload));
        }
        if (tasks.length > 0) {
          await Promise.allSettled(tasks);
        }
      })()
    );
  },

  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method.toUpperCase();
    const isSecure = url.protocol === "https:";
    const domain = (env.MAIL_DOMAIN || "example.com").toLowerCase();

    // Favicon
    if ((method === "GET" || method === "HEAD") && (path === "/favicon.svg" || path === "/favicon.ico")) {
      return new Response(method === "HEAD" ? null : renderFaviconSvg(), {
        headers: {
          "Content-Type": "image/svg+xml; charset=utf-8",
          "Cache-Control": "public, max-age=3600",
        },
      });
    }

    // Portal UI (server-side session check prevents login modal flash on refresh)
    if (method === "GET" && (path === "/" || path === "/index.html")) {
      const authenticated = await verifySession(request, env.AUTH_SECRET || "");
      return new Response(renderPortalHtml(domain, authenticated), {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "DENY",
        },
      });
    }

    // Health check
    if (method === "GET" && path === "/api/health") {
      return json({ ok: true, domain, service: "y-mail" });
    }

    // Auth endpoints
    if (method === "GET" && path === "/api/auth/status") {
      const authenticated = await verifySession(request, env.AUTH_SECRET || "");
      return json({ authenticated, domain });
    }

    if (method === "POST" && path === "/api/auth/login") {
      if (!env.ADMIN_PASSWORD || !env.AUTH_SECRET) {
        return json({ error: "Server auth secrets not configured" }, 500);
      }
      const body = (await request.json().catch(() => null)) as { password?: string } | null;
      const password = typeof body?.password === "string" ? body.password : "";
      if (!password || !timingSafeEqual(password, env.ADMIN_PASSWORD)) {
        return json({ error: "Invalid password" }, 401);
      }
      const cookie = await createSessionCookie(env.AUTH_SECRET, isSecure);
      return json({ ok: true, domain }, 200, { "Set-Cookie": cookie });
    }

    if (method === "POST" && path === "/api/auth/logout") {
      return json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie(isSecure) });
    }

    // Protected API routes
    if (path.startsWith("/api/")) {
      const authenticated = await verifySession(request, env.AUTH_SECRET || "");
      if (!authenticated) {
        return json({ error: "Unauthorized" }, 401);
      }

      // Mailboxes
      if (path === "/api/mailboxes" && method === "GET") {
        const mailboxesRes = await env.DB.prepare(
          `SELECT m.id, m.address, m.display_name, m.is_active, m.created_at,
            (SELECT COUNT(*) FROM messages msg WHERE msg.mailbox_address = m.address AND msg.folder = 'inbox' AND msg.is_read = 0) AS unread_count,
            (SELECT COUNT(*) FROM messages msg WHERE msg.mailbox_address = m.address AND msg.folder != 'trash') AS total_count
           FROM mailboxes m
           ORDER BY m.created_at ASC`
        ).all();

        const counts = await env.DB.prepare(
          `SELECT
            SUM(CASE WHEN folder = 'inbox' AND is_read = 0 THEN 1 ELSE 0 END) AS inbox_unread,
            SUM(CASE WHEN folder = 'inbox' THEN 1 ELSE 0 END) AS inbox_total,
            SUM(CASE WHEN folder = 'sent' THEN 1 ELSE 0 END) AS sent_total,
            SUM(CASE WHEN is_starred = 1 AND folder != 'trash' THEN 1 ELSE 0 END) AS starred_total,
            SUM(CASE WHEN folder = 'trash' THEN 1 ELSE 0 END) AS trash_total,
            SUM(CASE WHEN folder != 'trash' THEN 1 ELSE 0 END) AS all_total
           FROM messages`
        ).first();

        return json({
          domain,
          mailboxes: mailboxesRes.results || [],
          counts: counts || {},
        });
      }

      if (path === "/api/mailboxes" && method === "POST") {
        const body = (await request.json().catch(() => null)) as {
          localPart?: string;
          displayName?: string;
        } | null;

        const rawLocal = (body?.localPart || "").trim().toLowerCase().replace(`@${domain}`, "");
        if (!/^[a-z0-9][a-z0-9._+-]{0,62}[a-z0-9]?$/.test(rawLocal)) {
          return json(
            { error: "Invalid email local part. Use lowercase letters, numbers, dots, hyphens, or underscores." },
            400
          );
        }

        const address = `${rawLocal}@${domain}`;
        const displayName = (body?.displayName || rawLocal).trim().slice(0, 80);
        const id = makeId("mb");
        const now = Date.now();

        try {
          await env.DB.prepare(
            "INSERT INTO mailboxes (id, address, display_name, is_active, created_at) VALUES (?, ?, ?, 1, ?)"
          )
            .bind(id, address, displayName, now)
            .run();
        } catch (err: any) {
          if (String(err?.message || "").includes("UNIQUE")) {
            return json({ error: `Mailbox ${address} already exists.` }, 409);
          }
          return json({ error: err?.message || "Failed to create mailbox" }, 500);
        }

        return json({ ok: true, mailbox: { id, address, display_name: displayName, is_active: 1, created_at: now } }, 201);
      }

      const mbMatch = path.match(/^\/api\/mailboxes\/([^/]+)$/);
      if (mbMatch) {
        const mbId = decodeURIComponent(mbMatch[1]);
        if (method === "PATCH") {
          const body = (await request.json().catch(() => null)) as {
            is_active?: boolean | number;
            display_name?: string;
          } | null;

          const existing = await env.DB.prepare("SELECT * FROM mailboxes WHERE id = ?")
            .bind(mbId)
            .first<{ id: string; display_name: string; is_active: number }>();
          if (!existing) return json({ error: "Mailbox not found" }, 404);

          const nextActive =
            body?.is_active !== undefined ? (body.is_active ? 1 : 0) : existing.is_active;
          const nextName =
            typeof body?.display_name === "string"
              ? body.display_name.trim().slice(0, 80)
              : existing.display_name;

          await env.DB.prepare("UPDATE mailboxes SET is_active = ?, display_name = ? WHERE id = ?")
            .bind(nextActive, nextName, mbId)
            .run();

          return json({ ok: true });
        }

        if (method === "DELETE") {
          await env.DB.prepare("DELETE FROM mailboxes WHERE id = ?").bind(mbId).run();
          return json({ ok: true });
        }
      }

      // Messages list
      if (path === "/api/messages" && method === "GET") {
        const folder = (url.searchParams.get("folder") || "inbox").toLowerCase();
        const mailbox = (url.searchParams.get("mailbox") || "").trim().toLowerCase();
        const q = (url.searchParams.get("q") || "").trim();
        const limit = Math.min(Math.max(Number(url.searchParams.get("limit") || 50), 1), 100);
        const offset = Math.max(Number(url.searchParams.get("offset") || 0), 0);

        const where: string[] = [];
        const params: unknown[] = [];

        if (folder === "starred") {
          where.push("is_starred = 1 AND folder != 'trash'");
        } else if (folder === "all") {
          where.push("folder != 'trash'");
        } else if (folder === "inbox" || folder === "sent" || folder === "trash") {
          where.push("folder = ?");
          params.push(folder);
        }

        if (mailbox) {
          where.push("mailbox_address = ?");
          params.push(mailbox);
        }

        if (q) {
          where.push("(subject LIKE ? OR from_address LIKE ? OR from_name LIKE ? OR to_address LIKE ? OR snippet LIKE ?)");
          const like = `%${q}%`;
          params.push(like, like, like, like, like);
        }

        const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
        const rows = await env.DB.prepare(
          `SELECT id, mailbox_address, folder, from_address, from_name, to_address,
                  subject, snippet, is_read, is_starred, has_attachments, created_at
           FROM messages
           ${whereSql}
           ORDER BY created_at DESC
           LIMIT ? OFFSET ?`
        )
          .bind(...params, limit, offset)
          .all();

        return json({ messages: rows.results || [] });
      }

      // Attachment download
      const attMatch = path.match(/^\/api\/messages\/([^/]+)\/attachments\/(\d+)$/);
      if (attMatch && method === "GET") {
        const msgId = decodeURIComponent(attMatch[1]);
        const idx = Number(attMatch[2]);
        const row = await env.DB.prepare("SELECT attachments_json FROM messages WHERE id = ?")
          .bind(msgId)
          .first<{ attachments_json: string }>();
        if (!row) return json({ error: "Not found" }, 404);

        const attachments = JSON.parse(row.attachments_json || "[]") as StoredAttachment[];
        const att = attachments[idx];
        if (!att || !att.dataBase64) {
          return json({ error: "Attachment unavailable (file may exceed 512KB limit)" }, 404);
        }

        const bytes = base64ToBytes(att.dataBase64);
        return new Response(bytes, {
          headers: {
            "Content-Type": att.mimeType || "application/octet-stream",
            "Content-Disposition": `attachment; filename="${att.filename.replace(/"/g, "")}"`,
          },
        });
      }

      // Single message
      const msgMatch = path.match(/^\/api\/messages\/([^/]+)$/);
      if (msgMatch) {
        const msgId = decodeURIComponent(msgMatch[1]);

        if (method === "GET") {
          const row = await env.DB.prepare("SELECT * FROM messages WHERE id = ?")
            .bind(msgId)
            .first<Record<string, unknown>>();
          if (!row) return json({ error: "Message not found" }, 404);

          if (row.is_read === 0) {
            await env.DB.prepare("UPDATE messages SET is_read = 1 WHERE id = ?").bind(msgId).run();
            row.is_read = 1;
          }

          const rawAttachments = JSON.parse(String(row.attachments_json || "[]")) as StoredAttachment[];
          const attachments = rawAttachments.map((a, index) => ({
            index,
            filename: a.filename,
            mimeType: a.mimeType,
            size: a.size,
            truncated: a.truncated,
            downloadable: Boolean(a.dataBase64),
          }));

          delete row.attachments_json;
          return json({ message: { ...row, attachments } });
        }

        if (method === "PATCH") {
          const body = (await request.json().catch(() => null)) as {
            is_read?: boolean | number;
            is_starred?: boolean | number;
            folder?: string;
          } | null;

          const updates: string[] = [];
          const params: unknown[] = [];

          if (body?.is_read !== undefined) {
            updates.push("is_read = ?");
            params.push(body.is_read ? 1 : 0);
          }
          if (body?.is_starred !== undefined) {
            updates.push("is_starred = ?");
            params.push(body.is_starred ? 1 : 0);
          }
          if (body?.folder && ["inbox", "sent", "trash"].includes(body.folder)) {
            updates.push("folder = ?");
            params.push(body.folder);
          }

          if (updates.length === 0) return json({ error: "Nothing to update" }, 400);

          await env.DB.prepare(`UPDATE messages SET ${updates.join(", ")} WHERE id = ?`)
            .bind(...params, msgId)
            .run();
          return json({ ok: true });
        }

        if (method === "DELETE") {
          await env.DB.prepare("DELETE FROM messages WHERE id = ?").bind(msgId).run();
          return json({ ok: true });
        }
      }

      // Send email
      if (path === "/api/send" && method === "POST") {
        const body = (await request.json().catch(() => null)) as {
          from?: string;
          to?: string;
          subject?: string;
          text?: string;
          html?: string;
          replyTo?: string;
          inReplyTo?: string;
        } | null;

        const fromAddress = normalizeEmailAddress(body?.from || "");
        const toRaw = (body?.to || "").trim();
        const subject = (body?.subject || "(No Subject)").trim();
        const text = (body?.text || "").trim();
        const html = (body?.html || "").trim() || (text ? textToSimpleHtml(text) : "");

        if (!fromAddress || !fromAddress.endsWith(`@${domain}`)) {
          return json({ error: `Sender address must belong to @${domain}` }, 400);
        }
        if (!toRaw || !toRaw.includes("@")) {
          return json({ error: "Invalid recipient address" }, 400);
        }
        if (!text && !html) {
          return json({ error: "Message body cannot be empty" }, 400);
        }

        const mb = await env.DB.prepare("SELECT display_name FROM mailboxes WHERE address = ?")
          .bind(fromAddress)
          .first<{ display_name: string }>();

        const toRecipients = toRaw
          .split(/[,;]+/)
          .map((s) => s.trim())
          .filter(Boolean);

        const fromHeader = mb?.display_name
          ? `${mb.display_name} <${fromAddress}>`
          : fromAddress;

        try {
          let sentMsgId = "";
          let provider = "cloudflare";

          if (env.RESEND_API_KEY && env.RESEND_API_KEY.trim()) {
            provider = "resend";
            const resendPayload: Record<string, unknown> = {
              from: fromHeader,
              to: toRecipients,
              subject,
              text: text || stripHtml(html),
              html,
            };
            if (body?.replyTo) {
              resendPayload.reply_to = body.replyTo.trim();
            }
            if (body?.inReplyTo) {
              resendPayload.headers = {
                "In-Reply-To": body.inReplyTo.trim(),
                References: body.inReplyTo.trim(),
              };
            }

            const resendRes = await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                Authorization: `Bearer ${env.RESEND_API_KEY.trim()}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify(resendPayload),
            });

            const resendData = (await resendRes.json().catch(() => ({}))) as {
              id?: string;
              message?: string;
              name?: string;
            };

            if (!resendRes.ok) {
              throw new Error(resendData.message || `Resend HTTP ${resendRes.status}`);
            }
            sentMsgId = resendData.id || "";
          } else {
            const payload: EmailSendPayload = {
              from: fromHeader,
              to: toRecipients.length === 1 ? toRecipients[0] : toRecipients,
              subject,
              text: text || stripHtml(html),
              html,
            };
            if (body?.replyTo) {
              payload.replyTo = body.replyTo.trim();
            }

            const sendResult = await env.EMAIL.send(payload);
            sentMsgId =
              sendResult && typeof sendResult === "object" && "messageId" in sendResult
                ? String(sendResult.messageId || "")
                : "";
          }

          const id = makeId("msg");
          const now = Date.now();

          await env.DB.prepare(
            `INSERT INTO messages (
              id, mailbox_address, folder, from_address, from_name, to_address, cc_address,
              reply_to, subject, snippet, text_body, html_body, message_id, in_reply_to,
              is_read, is_starred, has_attachments, attachments_json, created_at
            ) VALUES (?, ?, 'sent', ?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?, 1, 0, 0, '[]', ?)`
          )
            .bind(
              id,
              fromAddress,
              fromAddress,
              mb?.display_name || "",
              toRecipients.join(", "),
              body?.replyTo || "",
              subject,
              makeSnippet(text, html),
              text,
              html,
              sentMsgId,
              body?.inReplyTo || "",
              now
            )
            .run();

          return json({ ok: true, id, messageId: sentMsgId, provider });
        } catch (err: any) {
          const msg = err?.message || String(err);
          return json({ error: `Failed to send email: ${msg}` }, 500);
        }
      }

      // Settings
      if (path === "/api/settings" && method === "GET") {
        const catchAllMode = await getCatchAllMode(env);
        const outboundProvider = env.RESEND_API_KEY?.trim() ? "resend" : "cloudflare";
        const [discord, telegram] = await Promise.all([
          getDiscordConfig(env),
          getTelegramConfig(env),
        ]);
        return json({
          domain,
          catch_all_mode: catchAllMode,
          outbound_provider: outboundProvider,
          discord_webhook_configured: Boolean(discord.url),
          discord_webhook_source: discord.source,
          discord_webhook_enabled: discord.enabled,
          telegram_configured: Boolean(telegram.token && telegram.chatId),
          telegram_source: telegram.source,
          telegram_enabled: telegram.enabled,
          telegram_chat_id: telegram.source === "db" ? telegram.chatId : "",
        });
      }

      if (path === "/api/settings" && method === "PATCH") {
        const body = (await request.json().catch(() => null)) as {
          catch_all_mode?: string;
          discord_webhook_url?: string;
          discord_webhook_enabled?: boolean;
          telegram_bot_token?: string;
          telegram_chat_id?: string;
          telegram_enabled?: boolean;
        } | null;

        if (body?.catch_all_mode === "accept" || body?.catch_all_mode === "reject") {
          await setSetting(env, "catch_all_mode", body.catch_all_mode);
        }

        if (typeof body?.discord_webhook_enabled === "boolean") {
          await setSetting(env, "discord_webhook_enabled", body.discord_webhook_enabled ? "1" : "0");
        }

        if (typeof body?.discord_webhook_url === "string") {
          const trimmed = body.discord_webhook_url.trim();
          if (trimmed === "") {
            await setSetting(env, "discord_webhook_url", "");
          } else if (!isValidDiscordWebhookUrl(trimmed)) {
            return json(
              { error: "Invalid Discord webhook URL. Expected https://discord.com/api/webhooks/..." },
              400
            );
          } else {
            await setSetting(env, "discord_webhook_url", trimmed);
          }
        }

        if (typeof body?.telegram_enabled === "boolean") {
          await setSetting(env, "telegram_enabled", body.telegram_enabled ? "1" : "0");
        }

        if (typeof body?.telegram_bot_token === "string") {
          const trimmed = body.telegram_bot_token.trim();
          if (trimmed === "") {
            await setSetting(env, "telegram_bot_token", "");
          } else if (!isValidTelegramToken(trimmed)) {
            return json({ error: "Invalid Telegram bot token format." }, 400);
          } else {
            await setSetting(env, "telegram_bot_token", trimmed);
          }
        }

        if (typeof body?.telegram_chat_id === "string") {
          const trimmed = body.telegram_chat_id.trim();
          if (trimmed === "") {
            await setSetting(env, "telegram_chat_id", "");
          } else if (!isValidTelegramChatId(trimmed)) {
            return json({ error: "Invalid Telegram chat ID. Use a numeric ID or @channel." }, 400);
          } else {
            await setSetting(env, "telegram_chat_id", trimmed);
          }
        }

        const [discord, telegram] = await Promise.all([
          getDiscordConfig(env),
          getTelegramConfig(env),
        ]);
        return json({
          ok: true,
          catch_all_mode: await getCatchAllMode(env),
          discord_webhook_configured: Boolean(discord.url),
          discord_webhook_source: discord.source,
          discord_webhook_enabled: discord.enabled,
          telegram_configured: Boolean(telegram.token && telegram.chatId),
          telegram_source: telegram.source,
          telegram_enabled: telegram.enabled,
        });
      }

      if (path === "/api/settings/discord/test" && method === "POST") {
        const body = (await request.json().catch(() => null)) as { webhook_url?: string } | null;
        const candidateUrl = typeof body?.webhook_url === "string" ? body.webhook_url.trim() : "";
        let targetUrl = "";

        if (candidateUrl) {
          if (!isValidDiscordWebhookUrl(candidateUrl)) {
            return json(
              { error: "Invalid Discord webhook URL. Expected https://discord.com/api/webhooks/..." },
              400
            );
          }
          targetUrl = candidateUrl;
        } else {
          const discord = await getDiscordConfig(env);
          targetUrl = discord.url;
        }

        if (!targetUrl) {
          return json({ error: "No Discord webhook URL configured" }, 400);
        }

        const res = await sendDiscordEmbed(targetUrl, {
          domain,
          to: `hi@${domain}`,
          from: `Y Mail <hi@${domain}>`,
          subject: "Discord webhook connected",
          snippet: `Incoming emails to *@${domain} will now appear in this channel.`,
          isTest: true,
        });

        if (!res.ok) {
          return json({ error: res.error || "Failed to send test webhook" }, 502);
        }
        return json({ ok: true });
      }

      if (path === "/api/settings/telegram/test" && method === "POST") {
        const body = (await request.json().catch(() => null)) as {
          bot_token?: string;
          chat_id?: string;
        } | null;

        const saved = await getTelegramConfig(env);
        const token = (body?.bot_token || "").trim() || saved.token;
        const chatId = (body?.chat_id || "").trim() || saved.chatId;

        if (!token || !chatId) {
          return json({ error: "Please provide both Telegram bot token and chat ID." }, 400);
        }
        if (!isValidTelegramToken(token)) {
          return json({ error: "Invalid Telegram bot token format." }, 400);
        }
        if (!isValidTelegramChatId(chatId)) {
          return json({ error: "Invalid Telegram chat ID. Use a numeric ID or @channel." }, 400);
        }

        const res = await sendTelegramNotification(token, chatId, {
          domain,
          to: `hi@${domain}`,
          from: `Y Mail <hi@${domain}>`,
          subject: "Telegram bot connected",
          snippet: `Incoming emails to *@${domain} will now be delivered to this chat.`,
          isTest: true,
        });

        if (!res.ok) {
          return json({ error: res.error || "Failed to send Telegram test message" }, 502);
        }
        return json({ ok: true });
      }

      return json({ error: "Not found" }, 404);
    }

    return new Response("Not Found", { status: 404 });
  },
};
