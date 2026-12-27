/**
 * Mohit & Anushree · Wedding RSVP endpoint (Google Apps Script)
 *
 * Receives POST requests containing JSON sent as text/plain (to avoid CORS
 * pre-flight requests from static wedding sites), validates every field,
 * drops bot honeypot hits silently, and appends one row per reply to the
 * active Google Sheet.
 *
 * No secrets live in the browser code. Attach this script to a private
 * Google Sheet following apps-script/SETUP.md.
 */

var SHEET_NAME = 'RSVPs';
var MAX_MESSAGE_LENGTH = 800;
var MAX_FIELD_LENGTH = 240;

var HEADERS = [
  'Timestamp',
  'Full Name',
  'Phone / WhatsApp',
  'Email',
  'Attending',
  'Days Joining',
  'Guest Count',
  'Other Guests',
  'Side',
  'Dietary Needs',
  'Arrival Day',
  'Departure Day',
  'Message'
];

var ALLOWED_ATTENDING = {
  'Joyfully accepts': true,
  'Regretfully declines': true
};

var ALLOWED_SIDES = {
  'Bhargava family and friends': true,
  'Tayade family and friends': true
};

/**
 * Simple health-check endpoint so you can open the Web App URL in a browser
 * and confirm the deployment is live. Does not expose any guest data.
 */
function doGet() {
  return jsonResponse({
    ok: true,
    service: 'Mohit & Anushree RSVP endpoint'
  });
}

/**
 * Main RSVP handler.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (lockErr) {
    return jsonResponse({ ok: false, error: 'Busy right now — please retry in a few seconds.' });
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Missing request body.' });
    }

    var data;
    try {
      data = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse({ ok: false, error: 'Invalid JSON payload.' });
    }

    if (!data || typeof data !== 'object') {
      return jsonResponse({ ok: false, error: 'Invalid payload structure.' });
    }

    // Honeypot: silently accept bot submissions without writing to the sheet
    if (String(data.website || '').trim() !== '') {
      return jsonResponse({ ok: true });
    }

    var fullName = cleanText(data.fullName, MAX_FIELD_LENGTH);
    var phone = cleanText(data.phone, 40);
    var email = cleanText(data.email, 160);
    var attending = cleanText(data.attending, 40);
    var message = cleanText(data.message, MAX_MESSAGE_LENGTH);

    if (fullName.length < 2) {
      return jsonResponse({ ok: false, error: 'Please enter your full name.' });
    }

    var phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      return jsonResponse({ ok: false, error: 'Please enter a valid phone or WhatsApp number.' });
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ ok: false, error: 'Email address looks invalid.' });
    }

    if (!ALLOWED_ATTENDING[attending]) {
      return jsonResponse({ ok: false, error: 'Please choose Joyfully accepts or Regretfully declines.' });
    }

    var isAccepting = attending === 'Joyfully accepts';
    var daysList = [];
    var guestCount = 0;
    var otherNames = '';
    var side = '';
    var dietary = '';
    var arrivalDay = '';
    var departureDay = '';

    if (isAccepting) {
      if (Array.isArray(data.days)) {
        daysList = data.days
          .slice(0, 5)
          .map(function (item) { return cleanText(item, 140); })
          .filter(function (item) { return item !== ''; });
      }
      if (!daysList.length) {
        return jsonResponse({ ok: false, error: 'Please select Day 1, Day 2, or both.' });
      }

      guestCount = parseInt(data.guestCount, 10);
      if (isNaN(guestCount) || guestCount < 1 || guestCount > 10) {
        return jsonResponse({ ok: false, error: 'Guest count must be between 1 and 10.' });
      }

      side = cleanText(data.side, 60);
      if (!ALLOWED_SIDES[side]) {
        return jsonResponse({ ok: false, error: 'Please choose a family side.' });
      }

      otherNames = cleanText(data.otherNames, 600);
      dietary = cleanText(data.dietary, MAX_FIELD_LENGTH);
      arrivalDay = cleanText(data.arrivalDay, 80);
      departureDay = cleanText(data.departureDay, 80);
    }

    var sheet = getOrCreateSheet();
    var row = [
      new Date(),
      safeCell(fullName),
      safeCell(phone),
      safeCell(email),
      safeCell(attending),
      safeCell(daysList.join(' | ')),
      guestCount,
      safeCell(otherNames),
      safeCell(side),
      safeCell(dietary),
      safeCell(arrivalDay),
      safeCell(departureDay),
      safeCell(message)
    ];

    sheet.appendRow(row);
    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: 'Could not save RSVP right now.' });
  } finally {
    lock.releaseLock();
  }
}

function getOrCreateSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function cleanText(value, maxLen) {
  if (value === undefined || value === null) return '';
  return String(value).replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

/**
 * Prevent spreadsheet formula injection (leading =, +, -, @, tab, CR).
 * In Google Sheets, a leading single quote displays the literal value cleanly.
 */
function safeCell(value) {
  var text = String(value || '');
  if (/^[=+\-@\t\r]/.test(text)) {
    return "'" + text;
  }
  return text;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
