const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./database');
const { sendSMS } = require('./sms');

const SECRET = process.env.JWT_SECRET;
if (!SECRET?.trim()) throw new Error('JWT_SECRET is required');
const MAX_OTP_ATTEMPTS = 5;

function sajili(jina, simu, nywila, role) {
  const hashed = bcrypt.hashSync(nywila, 10);
  try {
    const stmt = db.prepare(`INSERT INTO users (jina, simu, nywila, role) VALUES (?, ?, ?, ?)`);
    const result = stmt.run(jina, simu, hashed, role);
    return { user_id: result.lastInsertRowid, jina, simu, role };
  } catch(err) {
    if (err.message.includes('UNIQUE')) {
      throw new Error('Namba ya simu hii tayari imesajiliwa!');
    }
    throw err;
  }
}

function ingia(simu, nywila) {
  const user = db.prepare(`SELECT * FROM users WHERE simu = ?`).get(simu);
  if (!user) throw new Error('Namba ya simu haijapatikana!');
  const sawa = bcrypt.compareSync(nywila, user.nywila);
  if (!sawa) throw new Error('Nywila si sahihi!');
  const token = jwt.sign(
    { user_id: user.user_id, jina: user.jina, role: user.role, simu: user.simu },
    SECRET,
    { expiresIn: '7d' }
  );
  return { token, jina: user.jina, role: user.role, user_id: user.user_id };
}

function thibitisha(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch (err) {
    return null;
  }
}

async function requestPasswordReset(simu) {
  // Ensure user exists
  const user = db.prepare(`SELECT * FROM users WHERE simu = ?`).get(simu);
  if (!user) throw new Error('Namba ya simu haijapatikana!');

  // Rate limit: don't send if an unexpired OTP exists (15 minutes)
  const nowISO = new Date().toISOString();
  const existing = db.prepare(`SELECT * FROM password_resets WHERE simu = ? AND expires_at > ? ORDER BY created_at DESC LIMIT 1`).get(simu, nowISO);
  if (existing) {
    throw new Error('OTP tayari imetumwa hivi karibuni. Subiri dakika chache kabla ya kujaribu tena.');
  }

  const otp = require('node:crypto').randomInt(100000, 1000000).toString();
  const otpHash = bcrypt.hashSync(otp, 10);
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 minutes

  const stmt = db.prepare(`INSERT INTO password_resets (simu, otp_hash, expires_at) VALUES (?, ?, ?)`);
  const { lastInsertRowid } = stmt.run(simu, otpHash, expiresAt);
  try {
    await sendSMS(simu, `AquaPhase password reset code: ${otp} (inatumika dakika 15).`);
  } catch {
    db.prepare('DELETE FROM password_resets WHERE id = ?').run(lastInsertRowid);
    throw new Error('SMS haijatumwa. Tafadhali jaribu tena.');
  }
  return true;
}

// Commit failed attempts before reporting errors to the route.
const consumeReset = db.transaction((simu, otp, newPassword) => {
  const nowISO = new Date().toISOString();
  const row = db.prepare(`SELECT * FROM password_resets WHERE simu = ? AND expires_at > ? ORDER BY created_at DESC LIMIT 1`).get(simu, nowISO);
  if (!row) return 'Hakuna OTP au imekwisha muda. Tafadhali omba OTP tena.';
  const locked = 'Umejaribu mara nyingi. Subiri muda wa OTP uishe kabla ya kuomba nyingine.';
  if (row.failed_attempts >= MAX_OTP_ATTEMPTS) return locked;

  if (typeof otp !== 'string' || !/^\d{6}$/.test(otp) || !bcrypt.compareSync(otp, row.otp_hash)) {
    db.prepare('UPDATE password_resets SET failed_attempts = failed_attempts + 1 WHERE id = ?').run(row.id);
    return row.failed_attempts + 1 >= MAX_OTP_ATTEMPTS ? locked : 'OTP si sahihi.';
  }

  const hashed = bcrypt.hashSync(newPassword, 10);
  db.prepare(`UPDATE users SET nywila = ? WHERE simu = ?`).run(hashed, simu);
  db.prepare(`DELETE FROM password_resets WHERE simu = ?`).run(simu);

  return null;
});

function verifyPasswordReset(simu, otp, newPassword) {
  const error = consumeReset.immediate(simu, otp, newPassword);
  if (error) throw new Error(error);
  return true;
}

module.exports = { sajili, ingia, thibitisha, requestPasswordReset, verifyPasswordReset };