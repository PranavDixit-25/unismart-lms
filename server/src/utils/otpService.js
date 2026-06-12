import nodemailer from 'nodemailer';

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

let transporter = null;

const getTransporter = () => {
  if (!transporter && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
};

export const sendOTP = async (email, otp, role) => {
  const isDev = process.env.NODE_ENV === 'development';

  if (isDev || !process.env.EMAIL_USER) {
    // Development mode: log to console
    console.log(`\n🔐 [DEV MODE] OTP for ${email} (${role}): ${otp}\n`);
    return { devMode: true, otp };
  }

  const mailOptions = {
    from: `"UniSmart Platform" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'UniSmart – Your One-Time Access Code',
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 0;">
        <div style="text-align: center; margin-bottom: 32px;">
          <div style="width: 48px; height: 48px; background: #3525cd; border-radius: 12px; margin: 0 auto 16px; display: flex; align-items: center; justify-content: center;">
            <span style="font-size: 28px;">🎓</span>
          </div>
          <h1 style="color: #151c27; font-size: 24px; font-weight: 700; margin: 0;">UniSmart</h1>
          <p style="color: #464555; font-size: 14px; margin-top: 4px;">Academic Excellence Platform</p>
        </div>

        <div style="background: #f9f9ff; border: 1px solid #c7c4d8; border-radius: 16px; padding: 32px;">
          <h2 style="color: #151c27; font-size: 20px; margin-bottom: 8px;">Your Access Code</h2>
          <p style="color: #464555; font-size: 15px; margin-bottom: 24px;">
            Use the following 6-digit code to complete your sign-in. This code expires in 10 minutes.
          </p>
          <div style="background: white; border: 2px solid #3525cd; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
            <span style="font-size: 40px; font-weight: 700; letter-spacing: 10px; color: #3525cd; font-family: monospace;">${otp}</span>
          </div>
          <p style="color: #777587; font-size: 13px; text-align: center;">
            If you didn't request this code, please ignore this email. Do not share this code with anyone.
          </p>
        </div>

        <p style="text-align: center; color: #777587; font-size: 12px; margin-top: 24px;">
          © 2024 UniSmart Institutional Technologies. All rights reserved.
        </p>
      </div>
    `,
  };

  await getTransporter().sendMail(mailOptions);
  return { devMode: false };
};

export { generateOTP };
