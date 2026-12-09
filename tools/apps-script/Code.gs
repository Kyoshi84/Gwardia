/**
 * Szkarłatna Gwardia – zgłoszenia na wydarzenia (Google Apps Script).
 * Wklej do projektu Apps Script powiązanego z arkuszem "Gwardia – zgłoszenia na wydarzenia"
 * i wdróż jako Aplikację internetową (Wykonuj jako: Ja, Dostęp: Wszyscy).
 *
 * Publicznie zwraca TYLKO imię, kategorię i ID wydarzenia. Nazwisko i kontakt zostają w arkuszu.
 */
var SHEET_NAME = 'Zgłoszenia';
var NOTIFY_EMAIL = 'unclekyoshi@gmail.com';      // dokąd wysyłać powiadomienia
var ALLOWED_CATEGORIES = ['Członek Gwardii', 'Rekrut', 'Cywil i wsparcie'];
var MIN_FILL_SECONDS = 3;                        // formularz wypełniony szybciej = bot
var MAX_PER_EVENT = 200;

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function clean_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}
function sheet_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
}

/** GET ?action=list  → {"ok":true,"zgloszenia":{"<id-wydarzenia>":[{"imie":"Jan","kategoria":"Rekrut"}]}} */
function doGet(e) {
  var cache = CacheService.getScriptCache();
  var cached = cache.get('list');
  if (cached) return ContentService.createTextOutput(cached).setMimeType(ContentService.MimeType.JSON);
  var rows = sheet_().getDataRange().getValues();
  var out = {};
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (!r[1] || String(r[8]).toLowerCase() === 'nie') continue;
    (out[r[1]] = out[r[1]] || []).push({ imie: String(r[3]), kategoria: String(r[5]) });
  }
  var text = JSON.stringify({ ok: true, zgloszenia: out });
  cache.put('list', text, 60);
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.JSON);
}

/** POST (text/plain z JSON): {event_id, event_name, imie, nazwisko, kategoria, kontakt, zgoda, hp, t} */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    // pułapka na boty: ukryte pole i zbyt szybkie wypełnienie
    if (d.hp) return json_({ ok: true });
    if (Number(d.t) < MIN_FILL_SECONDS) return json_({ ok: false, error: 'Spróbuj jeszcze raz za chwilę.' });

    var ev = clean_(d.event_id, 80), evName = clean_(d.event_name, 160);
    var imie = clean_(d.imie, 40), nazwisko = clean_(d.nazwisko, 60);
    var kat = clean_(d.kategoria, 30), kontakt = clean_(d.kontakt, 160);
    if (!ev || !imie || !nazwisko || !kontakt) return json_({ ok: false, error: 'Uzupełnij imię, nazwisko i kontakt.' });
    if (ALLOWED_CATEGORIES.indexOf(kat) < 0) return json_({ ok: false, error: 'Wybierz kategorię.' });
    if (d.zgoda !== true) return json_({ ok: false, error: 'Zgoda na przetwarzanie danych jest wymagana.' });
    if (!/@/.test(kontakt) && !/facebook\.com|fb\.com|fb\.me|messenger\.com/i.test(kontakt) && kontakt.length < 3)
      return json_({ ok: false, error: 'Podaj kontakt: e-mail lub link do profilu na Facebooku.' });

    lock.waitLock(10000);
    var sh = sheet_();
    var rows = sh.getDataRange().getValues();
    var count = 0;
    for (var i = 1; i < rows.length; i++) {
      if (rows[i][1] !== ev) continue;
      count++;
      if (String(rows[i][3]).toLowerCase() === imie.toLowerCase() &&
          String(rows[i][4]).toLowerCase() === nazwisko.toLowerCase())
        return json_({ ok: true, duplicate: true });          // już zgłoszony
    }
    if (count >= MAX_PER_EVENT) return json_({ ok: false, error: 'Lista jest pełna. Napisz do Kapitana.' });

    var when = Utilities.formatDate(new Date(), 'Europe/Warsaw', 'yyyy-MM-dd HH:mm');
    // apostrof na początku chroni przed zamianą na formułę lub datę
    sh.appendRow([when, ev, evName, imie, nazwisko, kat, "'" + kontakt, true, 'tak']);
    CacheService.getScriptCache().remove('list');

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: 'Gwardia: nowe zgłoszenie – ' + evName,
      body: imie + ' ' + nazwisko + ' (' + kat + ')\nKontakt: ' + kontakt + '\nWydarzenie: ' + evName
          + '\n\nArkusz: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
    });
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'Nie udało się zapisać zgłoszenia. Spróbuj ponownie.' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/** Uruchom raz ręcznie z edytora, aby nadać uprawnienia (arkusz, e-mail). */
function autoryzacja() {
  sheet_().getName();
  MailApp.getRemainingDailyQuota();
}
