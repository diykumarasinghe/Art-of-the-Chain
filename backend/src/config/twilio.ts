import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID || 'ACdummytwilioaccountsid12345678';
const authToken = process.env.TWILIO_AUTH_TOKEN || 'dummyauthkey123456789';

export const twilioClient = twilio(accountSid, authToken);
export default twilioClient;
