// Current affairs from the owner's own Telegram channels -> WhatsApp channels (text only, own cleanup).
// Only structured exam-style items (क्या/कौन/...) are taken; newspaper headline digests and images are never used.
const crypto = require('crypto');

const CA_TAG = /#CurrentAffairs|करेंट_?\s?अफेयर्स|कर\s?ेंट_अफेयर्स|Current Affairs/i;
const STRUCT = /(क्या|कौन|उद्देश्य|कब|कहाँ|परीक्षा के लिए)\s*:/;
const DIGEST = /\[(The Hindu|Indian Express|Times of India|Hindustan Times)|Daily Current Affairs\s*\|/i;

function isCurrentAffairs(text) {
  const t = String(text || '');
  if (DIGEST.test(t)) return false; // headline lists from newspapers: skip
  if (/job notification & quiz|एक क्लिक में|सभी लिंक/i.test(t)) return false; // promo posts
  return CA_TAG.test(t) && STRUCT.test(t) && t.length > 80;
}

function clean(text) {
  let lines = String(text).split('\n');
  lines = lines.filter((l) => !/@[A-Za-z0-9_]{4,}|t\.me\/|https?:\/\/|👉|pages\.dev/i.test(l)); // no handles / links in posts
  lines = lines.filter((l) => !/^\s*(#\S+\s*)+$/.test(l)); // hashtag-only lines
  let s = lines.join('\n').replace(/#\S+/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return s;
}

function title(text) {
  const first = String(text).split('\n').find((l) => l.replace(/[*_\s]/g, '').length > 5) || '';
  return first.replace(/[*_]/g, '').replace(/^[^\p{L}\p{N}]+/u, '').trim();
}

function buildCA(text, dateStr) {
  const body = clean(text);
  if (!STRUCT.test(body)) return null;
  const t = title(body);
  if (!t) return null;
  const norm = t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const hash = 'ca:' + crypto.createHash('sha1').update(norm).digest('hex').slice(0, 16);
  const out = `📰 *Current Affairs | ${dateStr}*\n\n${body}\n\n🤖 _Auto update_`;
  return { hash, title: t, type: 'ca', text: out, links: [] };
}

module.exports = { isCurrentAffairs, buildCA, clean, title };
