/**
 * Shared formatting / redaction for Relay IRC ops bus lines.
 */

const IP_RE = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;
const BEARER_RE = /\b(Bearer\s+)[A-Za-z0-9._\-]+/gi;
const TOKEN_RE =
  /\b([A-Za-z0-9_]*(?:token|secret|password|api[_-]?key)[=:\s]+)[^\s,;]+/gi;

/** Units whose journals must never be mirrored (feedback / chat noise). */
const JOURNAL_DENY_UNITS = /^(flashback-irc-agent|flashback-chat-edge)(\.service)?$/i;

/**
 * Explicit INFO allowphrases when PRIORITY is missing/high — still rare.
 * Prefer PRIORITY ≤ 4 (err/warn) for journal lines.
 */
const JOURNAL_ALLOW_RE =
  /\b(panic|denied|refused|fatal|oom|segfault|mesh.?fail|tip.?fail|peer.?fetch.?fail)\b/i;

export function shortNodeNick(fqdnOrHost) {
  let raw = String(fqdnOrHost || '')
    .trim()
    .toLowerCase();
  // Spot/cloud hostnames are useless for ops identity — reject unless no better source.
  if (/^prod-instance-/.test(raw) || /^ip-\d/.test(raw)) {
    raw = '';
  }
  raw = raw
    .replace(/\.relaygateway\.net$/, '')
    .replace(/[^a-z0-9_.-]/g, '');
  const nick = (raw.split('.')[0] || 'node')
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 16);
  return nick.length >= 2 ? nick : 'node';
}

export function redact(text) {
  return String(text || '')
    .replace(IP_RE, '[ip]')
    .replace(BEARER_RE, '$1[redacted]')
    .replace(TOKEN_RE, '$1[redacted]')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, 350);
}

export function formatLine(nick, level, component, text) {
  const n = String(nick || 'node').slice(0, 16);
  const lv =
    String(level || 'info')
      .toLowerCase()
      .replace(/[^a-z]/g, '')
      .slice(0, 12) || 'info';
  const comp =
    String(component || 'ops')
      .toLowerCase()
      .replace(/[^a-z0-9_.-]/g, '')
      .slice(0, 32) || 'ops';
  const body = redact(text);
  return `${n} | ${lv} | ${comp} | ${body}`;
}

/**
 * Journal → IRC: warn/error only (PRIORITY ≤ 4), plus a tiny allowlist of
 * critical phrases. Never mirror chat-edge / irc-agent journals.
 *
 * @param {string} unit
 * @param {string} message
 * @param {number|string|null|undefined} priority journald PRIORITY (0=emerg … 7=debug)
 */
export function shouldEmitJournal(unit, message, priority) {
  const u = String(unit || '').replace(/\.service$/i, '');
  if (JOURNAL_DENY_UNITS.test(u) || JOURNAL_DENY_UNITS.test(String(unit || ''))) {
    return false;
  }
  const msg = String(message || '').trim();
  if (!msg) return false;
  if (/Started |Stopped |Reloading |Deactivated successfully/i.test(msg) && msg.length < 80) {
    return false;
  }

  const pri = Number(priority);
  if (Number.isFinite(pri) && pri <= 4) {
    // err (≤3) / warn (4)
    return true;
  }
  // No usable priority (or info+): only explicit critical phrases
  return JOURNAL_ALLOW_RE.test(msg);
}

/** Ops channels are not durable chat — skip JSONL / chat-edge logging. */
export function isOpsChannel(channel) {
  const key = String(channel || '')
    .trim()
    .replace(/^#/, '')
    .toLowerCase();
  if (!key) return false;
  if (key === 'logs' || key === 'relay' || key === 'relay-stats') return true;
  if (key.startsWith('logs-')) return true;
  return false;
}

/**
 * Curated /emit: warn+ always; info only for stats/mesh channels (not #logs*).
 */
export function shouldAcceptEmit(channel, level) {
  const lv = String(level || 'info').toLowerCase().replace(/[^a-z]/g, '');
  if (lv === 'error' || lv === 'err' || lv === 'warn' || lv === 'warning') return true;
  if (lv !== 'info') return true; // debug/etc. rare — allow if caller sent
  const key = String(channel || '')
    .trim()
    .replace(/^#/, '')
    .toLowerCase();
  if (key === 'relay' || key === 'relay-stats') return true;
  // tip-apply / park notices must not refill #logs*
  if (key === 'logs' || key.startsWith('logs-')) return false;
  return false;
}

export class RateLimiter {
  constructor(maxPerMin = 30) {
    this.max = maxPerMin;
    this.times = [];
  }
  allow() {
    const now = Date.now();
    this.times = this.times.filter((t) => now - t < 60000);
    if (this.times.length >= this.max) return false;
    this.times.push(now);
    return true;
  }
}
