/**
 * メンズ店 公式LINE：予約相談の自動の返事（言葉の決まりで判断。AIは使わない）
 *
 * 聞き取りは入力画面（/line/reserve）で行う。ここが返すのは次の3つだけ。
 *  (1) 入力画面から届いた1通（【予約のご相談】…／【時間外のご相談】…／【ご相談】…）→ お礼
 *  (2) 「予約したい」など、はっきり予約と分かる短い1通 → 入力画面を開くボタン
 *  (3) 営業時間外に届いた自由な文章 → 「お返事は営業時間内」と一言（6時間に1回だけ）
 * それ以外には何も返さない（井上さんがチャットで返信する）。
 *
 * 設定（スクリプトプロパティ。コードには書かない）
 *   LINE_TOKEN   チャネルアクセストークン（長期）
 *   WEBHOOK_KEY  Webhook URLの末尾につける合言葉（?key=...）
 *   BOT_ENABLED  "1" のときだけ返信する（消せばすぐ止まる）
 *
 * サイト側の lib/reserve-form.ts と、先頭の言葉・営業時間・祝日をそろえること。
 */

var FORM_URL = 'https://mensspa.umbrella1127.com/line/reserve';
var HEAD_RESERVE = '【予約のご相談】';
var HEAD_AFTER = '【時間外のご相談】';
var HEAD_CONSULT = '【ご相談】';
var SEEN_SEC = 6 * 60 * 60;
var LOG_SHEET = '予約相談ログ';

// 祝日（振替休日を含む）。年が変わる前に翌年分を足す。
var HOLIDAYS = ['2027-01-01', '2027-01-11', '2027-02-11', '2027-02-23', '2027-03-22', '2027-04-29',
  '2027-05-03', '2027-05-04', '2027-05-05', '2027-07-19', '2027-08-11', '2027-09-20', '2027-09-23',
  '2027-10-11', '2027-11-03', '2027-11-23'];
// いつもと違う日 [開始時, 終了時]
var SPECIAL = {
  '2026-12-26': [10, 23], '2026-12-27': [10, 23], '2026-12-28': [10, 23], '2026-12-29': [10, 23],
  '2026-12-30': [10, 23], '2026-12-31': [10, 23], '2027-01-01': [10, 19], '2027-01-02': [10, 19], '2027-01-03': [10, 19]
};

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty('WEBHOOK_KEY');
  if (!key || !e.parameter || e.parameter.key !== key) return ContentService.createTextOutput('ng');
  if (props.getProperty('BOT_ENABLED') !== '1') return ContentService.createTextOutput('ok');
  var body = JSON.parse(e.postData.contents);
  (body.events || []).forEach(function (ev) {
    try { handle_(ev); } catch (err) { console.error(err); }
  });
  return ContentService.createTextOutput('ok');
}

function handle_(ev) {
  var src = ev.source || {};
  if (src.type !== 'user' || !src.userId) return;
  if (ev.type !== 'message' || !ev.message || ev.message.type !== 'text') return;
  var cache = CacheService.getScriptCache();
  var seen = !!cache.get('seen_' + src.userId);
  var out = step_(String(ev.message.text).trim(), new Date(), seen);
  cache.put('seen_' + src.userId, '1', SEEN_SEC);
  if (out.msgs.length) reply_(ev.replyToken, out.msgs);
  if (out.log) { try { log_(src.userId, out.log); } catch (err) { console.error(err); } }
}

// 1通に対する返事を決める（LINEや保存に触らない。点検しやすい形）
function step_(t, now, seenRecently) {
  var out = { msgs: [], log: null };
  var open = isOpen_(now);
  if (t.indexOf(HEAD_RESERVE) === 0) {
    out.msgs.push(text_(open
      ? 'ありがとうございます。空きを確認して、あらためてこのLINEでご連絡します。\n（お返事まで少しお待ちください）'
      : 'ありがとうございます。ご希望を承りました。\nただいま営業時間外のため、営業時間内に空きを確認して、このLINEでご連絡します。'));
    var ls = t.split('\n'), first = (ls[1] || '').split('／'), nm = '';
    ls.forEach(function (l) { if (l.indexOf('お名前：') === 0) nm = l.slice(4); });
    out.log = { kind: first[0] || '', menu: first[1] || '', name: nm,
      wishes: ls.filter(function (l) { return /^第\d希望：/.test(l); }).map(function (l) { return l.replace(/^第\d希望：/, ''); }).join(' / ') };
    return out;
  }
  if (t.indexOf(HEAD_AFTER) === 0) {
    out.msgs.push(text_('ありがとうございます。時間外のご相談を承りました。\n確認して、このLINEでご連絡します。ご希望に添えない日もありますので、ご了承ください。'));
    out.log = { kind: '時間外の相談', menu: '', name: '', wishes: t.replace(HEAD_AFTER, '').replace(/\n/g, ' ').trim() };
    return out;
  }
  if (t.indexOf(HEAD_CONSULT) === 0) {
    out.msgs.push(text_('ご相談ありがとうございます。内容を確認して、このLINEでお返事します。' + (open ? '少しお待ちください。' : '\nただいま営業時間外のため、お返事は営業時間内になります。')));
    return out;
  }
  if (isStart_(t)) { out.msgs.push(formButton_(open)); return out; }
  if (!open && !seenRecently) out.msgs.push(text_('ご連絡ありがとうございます。ただいま営業時間外のため、お返事は営業時間内になります。'));
  return out;
}

var START_WORDS = ['予約したい', '予約', '予約のご相談', '予約お願いします', '予約をお願いします'];
function isStart_(t) {
  var n = String(t).replace(/[\s　。．.！!？?、,]/g, '');
  if (START_WORDS.indexOf(n) >= 0) return true;
  return n.length <= 20 && /予約/.test(n) && !/キャンセル|変更|取り消|確認|ありがとう|しました|した$/.test(n);
}

// 平日13〜23時、土・日・祝10〜19時（日本時間。プロジェクトのタイムゾーンを Asia/Tokyo にしておく）
function isOpen_(now) {
  var k = Utilities.formatDate(now, 'Asia/Tokyo', 'yyyy-MM-dd');
  var h = Number(Utilities.formatDate(now, 'Asia/Tokyo', 'H')) + Number(Utilities.formatDate(now, 'Asia/Tokyo', 'm')) / 60;
  var dow = Number(Utilities.formatDate(now, 'Asia/Tokyo', 'u')) % 7;   // 0=日 … 6=土
  var r = SPECIAL[k] || ((dow === 0 || dow === 6 || HOLIDAYS.indexOf(k) >= 0) ? [10, 19] : [13, 23]);
  return h >= r[0] && h < r[1];
}

function text_(s) { return { type: 'text', text: s }; }
function formButton_(open) {
  var body = [{ type: 'text', text: 'ご予約のご相談は、下のボタンからどうぞ。', size: 'md', wrap: true, color: '#1F2937' },
    { type: 'text', text: '1分で入力できます。', size: 'md', weight: 'bold', wrap: true, color: '#06A94A' }];
  if (!open) body.push({ type: 'text', text: 'ただいま営業時間外ですが、ご希望はこのまま承ります。', size: 'sm', wrap: true, color: '#475569' });
  return {
    type: 'flex', altText: 'ご予約のご相談は、こちらから入力できます。',
    contents: {
      type: 'bubble',
      body: { type: 'box', layout: 'vertical', spacing: 'sm', contents: body },
      footer: { type: 'box', layout: 'vertical', contents: [{ type: 'button', style: 'primary', color: '#06C755', action: { type: 'uri', label: '予約の希望を入力する', uri: FORM_URL } }] }
    }
  };
}

function token_() { return PropertiesService.getScriptProperties().getProperty('LINE_TOKEN'); }
function reply_(replyToken, msgs) {
  UrlFetchApp.fetch('https://api.line.me/v2/bot/message/reply', {
    method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + token_() },
    payload: JSON.stringify({ replyToken: replyToken, messages: msgs.slice(0, 5) }), muteHttpExceptions: true
  });
}
function log_(uid, l) {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('SHEET_ID'), ss;
  if (id) ss = SpreadsheetApp.openById(id);
  else { ss = SpreadsheetApp.create('メンズ店 予約相談ログ'); props.setProperty('SHEET_ID', ss.getId()); }
  var sh = ss.getSheetByName(LOG_SHEET);
  if (!sh) { sh = ss.getSheets()[0].setName(LOG_SHEET); sh.appendRow(['日時', 'ユーザーID', '新規/既存', 'メニュー', '希望日時', 'お名前']); }
  sh.appendRow([new Date(), uid, l.kind, l.menu, l.wishes, l.name]);
}

// 点検用：誰にも送らずに、返事の形がLINEで通るかだけ確かめる
function selfCheck() {
  var now = new Date(), res = [];
  [['1 入力画面のボタン', '予約したい'],
   ['2 予約のお礼', HEAD_RESERVE + '\nはじめて／カット・シェービング・ヘッドスパ35分\n第1希望：1/8(金) 夜（19〜23時）\nお名前：山田'],
   ['3 時間外のお礼', HEAD_AFTER + '\nご希望の日にち・時間：1/9 20時\nお名前：山田']].forEach(function (c) {
    var o = step_(c[1], now, false);
    var r = UrlFetchApp.fetch('https://api.line.me/v2/bot/message/validate/reply', {
      method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + token_() },
      payload: JSON.stringify({ messages: o.msgs }), muteHttpExceptions: true
    });
    res.push(c[0] + '：' + (r.getResponseCode() === 200 ? 'OK' : r.getResponseCode() + ' ' + r.getContentText()));
  });
  console.log(res.join('\n'));
  return res.join('\n');
}
