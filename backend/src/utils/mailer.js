import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!env.smtp.host) return null;

  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
  });
  return transporter;
}

export async function sendNotification({ to, subject, text }) {
  if (!to) return false;
  const mailer = getTransporter();

  if (!mailer) {
    if (env.nodeEnv !== "test") {
      console.info(`[MAIL-DEV] Para: ${to} | Asunto: ${subject}\n${text}\n---`);
    }
    return true;
  }

  try {
    await mailer.sendMail({
      from: env.smtp.from,
      to,
      subject,
      text,
    });
    return true;
  } catch (err) {
    console.error("Error enviando correo:", err.message);
    return false;
  }
}
