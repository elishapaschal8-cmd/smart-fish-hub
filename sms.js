require('dotenv').config();

async function sendSMS(to, body) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM;

  // If Twilio env vars are present and twilio SDK is installed, use it.
  if (sid && token && from) {
    try {
      const client = require('twilio')(sid, token);
      await client.messages.create({ body, from, to });
      return true;
    } catch (err) {
      console.error('Failed to send SMS via Twilio:', err.message);
      throw err;
    }
  }

  throw new Error('SMS delivery is not configured');
}

module.exports = { sendSMS };