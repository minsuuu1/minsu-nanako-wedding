/**
 * MINSU & NANAKO 결혼식 초대장 — 회신(RSVP)·방명록 저장용 Google Apps Script
 *
 * 이 코드를 "비공개" Google 스프레드시트의 Apps Script 에 붙여 넣어 사용합니다.
 * 설치 방법: docs/rsvp-setup.md
 *
 * - 회신(RSVP)은 "RSVP" 시트에 한 줄씩 쌓입니다. 이 내용은 외부에서 읽을 수 없습니다.
 * - 방명록은 "Guestbook" 시트에 쌓이고, "표시" 체크가 켜진 글만 초대장에 보입니다.
 *   (부적절한 글은 체크를 끄면 바로 숨겨집니다)
 * - 이 파일에는 비밀번호나 키가 없으므로 GitHub 에 공개되어도 괜찮습니다.
 */

const RSVP_SHEET = "RSVP";
const GB_SHEET = "Guestbook";
const RSVP_HEADERS = [
  "받은 시각", "대표자 이름", "구분", "참석", "성인", "어린이", "총 인원",
  "동행자", "알레르기·식사", "연락처", "메시지", "초대 코드", "언어",
];
const GB_HEADERS = ["받은 시각", "메시지", "언어", "표시"];
const MAX_LEN = { name: 50, companions: 300, diet: 300, contact: 100, message: 1000, invite: 30, text: 300 };
const GB_MAX_ENTRIES = 300; // 초대장에 보내는 방명록 최대 개수 (최신순)
const TZ = "Asia/Tokyo";

/** 처음 한 번 실행: 시트와 제목 줄을 만듭니다. */
function setup() {
  ensureSheet_(RSVP_SHEET, RSVP_HEADERS);
  ensureSheet_(GB_SHEET, GB_HEADERS);
}

/** 초대장에서 보낸 회신·방명록을 받습니다. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (d.website) return json_({ ok: true }); // 스팸 봇: 저장하지 않고 성공한 척
    if (d.type === "rsvp") return json_(saveRsvp_(d));
    if (d.type === "guestbook") return json_(saveGuestbook_(d));
    return json_({ ok: false, error: "bad_type" });
  } catch (err) {
    return json_({ ok: false, error: "server" });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {}
  }
}

/** 초대장이 방명록 목록을 가져갑니다. (회신 내용은 절대 내보내지 않음) */
function doGet(e) {
  const action = e && e.parameter && e.parameter.action;
  if (action === "guestbook") return json_({ ok: true, entries: readGuestbook_() });
  return json_({ ok: true });
}

function saveRsvp_(d) {
  const name = clean_(d.name, MAX_LEN.name);
  const side = d.side === "groom" ? "신랑 측" : d.side === "bride" ? "신부 측" : "";
  const yes = d.attend === "yes";
  if (!name || !side || (d.attend !== "yes" && d.attend !== "no")) return { ok: false, error: "invalid" };
  const adults = yes ? int_(d.adults, 0, 10) : 0;
  const kids = yes ? int_(d.kids, 0, 10) : 0;
  if (yes && adults + kids < 1) return { ok: false, error: "invalid" };
  const sheet = ensureSheet_(RSVP_SHEET, RSVP_HEADERS);
  sheet.appendRow([
    new Date(),
    safe_(name),
    side,
    yes ? "참석" : "불참",
    adults,
    kids,
    adults + kids,
    safe_(clean_(d.companions, MAX_LEN.companions)),
    safe_(clean_(d.diet, MAX_LEN.diet)),
    safe_(clean_(d.contact, MAX_LEN.contact)),
    safe_(clean_(d.message, MAX_LEN.message)),
    safe_(clean_(d.invite, MAX_LEN.invite)),
    d.lang === "ko" ? "ko" : "ja",
  ]);
  return { ok: true };
}

function saveGuestbook_(d) {
  const text = clean_(d.text, MAX_LEN.text);
  if (!text) return { ok: false, error: "invalid" };
  const sheet = ensureSheet_(GB_SHEET, GB_HEADERS);
  // 같은 글이 연달아 들어오면 (두 번 누름 등) 한 번만 저장
  const last = sheet.getLastRow();
  if (last > 1) {
    const prev = sheet.getRange(last, 1, 1, 2).getValues()[0];
    if (prev[1] === text && new Date() - new Date(prev[0]) < 60 * 1000) return { ok: true };
  }
  sheet.appendRow([new Date(), safe_(text), d.lang === "ko" ? "ko" : "ja", true]);
  sheet.getRange(sheet.getLastRow(), 4, 1, 1).insertCheckboxes();
  return { ok: true };
}

function readGuestbook_() {
  const sheet = ensureSheet_(GB_SHEET, GB_HEADERS);
  const last = sheet.getLastRow();
  if (last < 2) return [];
  return sheet
    .getRange(2, 1, last - 1, 4)
    .getValues()
    .filter((r) => r[3] === true && String(r[1]).trim())
    .reverse()
    .slice(0, GB_MAX_ENTRIES)
    .map((r) => ({ t: String(r[1]), d: Utilities.formatDate(new Date(r[0]), TZ, "yyyy.MM.dd") }));
}

/* ---------- 도우미 ---------- */
function ensureSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}
// 문자열로 바꾸고, 제어 문자 제거, 앞뒤 공백 제거, 길이 제한
function clean_(v, max) {
  return String(v == null ? "" : v)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);
}
// = + - @ 로 시작하는 글이 스프레드시트에서 "수식"으로 실행되지 않게 막음
function safe_(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function int_(v, min, max) {
  const n = Math.floor(Number(v));
  return isNaN(n) ? min : Math.min(max, Math.max(min, n));
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
