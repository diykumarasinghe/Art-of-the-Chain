import nodemailer from 'nodemailer';

const host = process.env.EMAIL_HOST || 'smtp.mailtrap.io';
const port = parseInt(process.env.EMAIL_PORT || '2525');
const user = process.env.EMAIL_USER || 'dummy_user';
const pass = process.env.EMAIL_PASS || 'dummy_pass';

export const transporter = nodemailer.createTransport({
  host,
  port,
  secure: port === 465, // Use SSL/TLS for port 465
  auth: {
    user,
    pass,
  },
});

export default transporter;
