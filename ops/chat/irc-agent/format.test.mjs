import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatLine,
  redact,
  shortNodeNick,
  shouldEmitJournal,
  shouldAcceptEmit,
  isOpsChannel,
  RateLimiter,
} from './format.mjs';

test('shortNodeNick from fqdn', () => {
  assert.equal(shortNodeNick('iad1.relaygateway.net'), 'iad1');
  assert.equal(shortNodeNick('ord1'), 'ord1');
  assert.equal(shortNodeNick('prod-instance-17901615903190413'), 'node');
});

test('redact strips IPs and secrets', () => {
  assert.match(redact('from 1.2.3.4'), /\[ip\]/);
  assert.match(redact('Authorization: Bearer abc.def'), /\[redacted\]/);
  assert.match(redact('password=hunter2'), /\[redacted\]/);
});

test('formatLine shape', () => {
  const line = formatLine('iad1', 'warn', 'caddy', 'park rewrite');
  assert.equal(line, 'iad1 | warn | caddy | park rewrite');
});

test('shouldEmitJournal: warn/error priority only', () => {
  assert.equal(shouldEmitJournal('caddy', 'Started caddy.service', 6), false);
  assert.equal(shouldEmitJournal('relay-gateway', 'ordinary info line that is long enough', 6), false);
  assert.equal(shouldEmitJournal('relay-gateway', 'mesh peer notify delivered', 6), false);
  assert.equal(shouldEmitJournal('relay-gateway', 'error: something broke', 3), true);
  assert.equal(shouldEmitJournal('caddy', 'certificate renew warn', 4), true);
  assert.equal(shouldEmitJournal('relay-gateway', 'peer fetch fail for repo', 6), true);
});

test('shouldEmitJournal: deny chat-edge / irc-agent feedback', () => {
  assert.equal(shouldEmitJournal('flashback-chat-edge', 'error: boom', 3), false);
  assert.equal(shouldEmitJournal('flashback-irc-agent.service', 'warn reconnect', 4), false);
});

test('shouldAcceptEmit: no info into #logs*', () => {
  assert.equal(shouldAcceptEmit('#logs', 'info'), false);
  assert.equal(shouldAcceptEmit('#logs-fb', 'info'), false);
  assert.equal(shouldAcceptEmit('#logs', 'warn'), true);
  assert.equal(shouldAcceptEmit('#relay', 'info'), true);
  assert.equal(shouldAcceptEmit('#relay-stats', 'info'), true);
});

test('isOpsChannel', () => {
  assert.equal(isOpsChannel('#logs'), true);
  assert.equal(isOpsChannel('logs-pt'), true);
  assert.equal(isOpsChannel('#flashback'), false);
  assert.equal(isOpsChannel('#movie-foo'), false);
});

test('RateLimiter caps', () => {
  const r = new RateLimiter(2);
  assert.equal(r.allow(), true);
  assert.equal(r.allow(), true);
  assert.equal(r.allow(), false);
});
