import nodemailer from "nodemailer";
import { config } from "../config/index.js";

let transporter = null;

const isMailEnabled = () => {
  return config.mail.enabled && config.mail.host && config.mail.port;
};

const getTransporter = () => {
  if (!isMailEnabled()) {
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.mail.host,
      port: config.mail.port,
      secure: config.mail.secure,
      auth: config.mail.user
        ? {
            user: config.mail.user,
            pass: config.mail.pass,
          }
        : undefined,
    });
  }

  return transporter;
};

export const mailService = {
  async sendVerificationCode(email, code) {
    const activeTransporter = getTransporter();

    if (!activeTransporter) {
      if (process.env.NODE_ENV !== "test") {
        console.log(`Mail not configured. Verification code for ${email}: ${code}`);
      }

      return {
        skipped: true,
      };
    }

    await activeTransporter.sendMail({
      from: config.mail.from,
      to: email,
      subject: "Your BildyApp verification code",
      text: `Your verification code is ${code}.`,
      html: `<p>Your BildyApp verification code is <strong>${code}</strong>.</p>`,
    });

    return {
      skipped: false,
    };
  },
};
