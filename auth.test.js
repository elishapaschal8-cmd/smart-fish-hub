const test = require('node:test');
const assert = require('node:assert/strict');
const Database = require('better-sqlite3');

// Exercise the actual schema and migration without touching the application database.
const db = new Database(':memory:');
db.exec(`CREATE TABLE password_resets (
  id INTEGER PRIMARY KEY, simu TEXT, otp_hash TEXT, expires_at TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);
require.cache[require.resolve('better-sqlite3')].exports = function () { return db; };
require('./database');
let code;
require('./sms').sendSMS = async (_, message) => {
  code = message.match(/\d{6}/)[0];
};
const phone = 'test-user';

test('startup requires a JWT secret', () => {
  for (const secret of ['', '  ']) {
    process.env.JWT_SECRET = secret;
    assert.throws(() => require('./auth'), /JWT_SECRET/);
  }
});

test('reset attempts, cooldown, expiry and single use', async () => {
  process.env.JWT_SECRET = require('node:crypto').randomBytes(32).toString('hex');
  const auth = require('./auth');
  auth.sajili('Test', phone, 'original', 'mfugaji');
  const verify = otp => auth.verifyPasswordReset(phone, otp, 'changed');
  await auth.requestPasswordReset(phone);
  for (let i = 0; i < 4; i++) assert.throws(() => verify('000000'), /si sahihi/);
  assert.throws(() => verify('000000'), /mara nyingi/);
  assert.throws(() => verify(code), /mara nyingi/);
  await assert.rejects(auth.requestPasswordReset(phone), /tayari/);
  assert.equal(auth.thibitisha(auth.ingia(phone, 'original').token).simu, phone);
  db.exec("UPDATE password_resets SET expires_at = '2000-01-01'");
  assert.throws(() => verify(code), /imekwisha/);
  await auth.requestPasswordReset(phone);
  assert.throws(() => verify('000000'), /si sahihi/);
  assert.equal(verify(code), true);
  assert.throws(() => verify(code), /Hakuna/);
  assert.ok(auth.ingia(phone, 'changed').token);
  assert.throws(() => auth.ingia(phone, 'original'));
  db.close();
});
