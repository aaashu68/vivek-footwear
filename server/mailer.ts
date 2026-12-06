import nodemailer from 'nodemailer';
import { getEffectiveStoreSettings } from './storage.ts';
import type { EmailDeliveryStatus, EnquiryRecord } from './storage.ts';
import { escapeHtml } from './security.ts';

export interface EmailDispatchResult {
  customerStatus: EmailDeliveryStatus;
  ownerStatus: EmailDeliveryStatus;
  errorMessage?: string;
}

async function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim() || '';
  const port = Number(process.env.SMTP_PORT || '587');
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER?.trim() || '';
  const pass = process.env.SMTP_PASS?.trim() || '';
  const from =
    process.env.SMTP_FROM?.trim() ||
    (user ? `"Vivek Footwear Concierge" <${user}>` : '');
  const settings = await getEffectiveStoreSettings();
  const ownerEmail = process.env.OWNER_EMAIL?.trim() || settings.email || '';

  return { host, port, secure, user, pass, from, ownerEmail };
}

export async function getMailConfigStatus(): Promise<{
  smtpConfigured: boolean;
  ownerEmailConfigured: boolean;
}> {
  const cfg = await getSmtpConfig();
  return {
    smtpConfigured: Boolean(cfg.host && cfg.user && cfg.pass && cfg.from),
    ownerEmailConfigured: Boolean(cfg.ownerEmail),
  };
}

export async function sendEnquiryEmails(
  enquiry: EnquiryRecord
): Promise<EmailDispatchResult> {
  const cfg = await getSmtpConfig();
  const smtpReady = Boolean(cfg.host && cfg.user && cfg.pass && cfg.from);

  if (!smtpReady) {
    return {
      customerStatus: 'not_configured',
      ownerStatus: 'not_configured',
    };
  }

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  });

  const safeName = escapeHtml(enquiry.fullName);
  const safeEmail = escapeHtml(enquiry.email);
  const safePhone = escapeHtml(enquiry.phone);
  const safeSubject = escapeHtml(enquiry.subject);
  const safeMessage = escapeHtml(enquiry.message).replace(/\n/g, '<br />');
  const refCode = `#VF-${String(enquiry.id).padStart(4, '0')}`;

  let customerStatus: EmailDeliveryStatus = 'failed';
  let ownerStatus: EmailDeliveryStatus = cfg.ownerEmail
    ? 'failed'
    : 'not_configured';
  const errors: string[] = [];

  try {
    await transporter.sendMail({
      from: cfg.from,
      to: enquiry.email,
      subject: `Vivek Footwear — Enquiry Acknowledgement (${refCode})`,
      text: [
        `Dear ${enquiry.fullName},`,
        '',
        `Thank you for contacting Vivek Footwear. We have received your enquiry (${refCode}) regarding "${enquiry.subject}".`,
        'Our store concierge will review your note and respond within one business day.',
        '',
        'Summary of your enquiry:',
        `Subject: ${enquiry.subject}`,
        `Phone: ${enquiry.phone}`,
        `Message: ${enquiry.message}`,
        '',
        'Warm regards,',
        'Vivek Footwear Atelier',
      ].join('\n'),
      html: `
        <div style="font-family: Georgia, serif; color: #111110; max-width: 600px; margin: 0 auto; padding: 32px; background-color: #FAF8F5; border: 1px solid #E3DACB;">
          <p style="font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #9E7E49; margin: 0 0 12px;">Vivek Footwear · Bespoke Luxury Footwear</p>
          <h1 style="font-size: 26px; font-weight: 500; margin: 0 0 16px;">Enquiry Acknowledgement (${refCode})</h1>
          <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6; color: #4A443D;">
            Dear ${safeName},<br /><br />
            Thank you for reaching out to Vivek Footwear. Our store team has received your enquiry regarding <strong>${safeSubject}</strong> and will respond within one business day.
          </p>
          <div style="margin: 24px 0; padding: 16px; background: #FFFFFF; border: 1px solid #E3DACB; font-family: sans-serif; font-size: 13px; color: #111110;">
            <p style="margin: 0 0 8px;"><strong>Reference:</strong> ${refCode}</p>
            <p style="margin: 0 0 8px;"><strong>Phone:</strong> ${safePhone}</p>
            <p style="margin: 0;"><strong>Message:</strong><br />${safeMessage}</p>
          </div>
          <p style="font-family: sans-serif; font-size: 12px; color: #6E665C; margin-top: 24px;">
            Vivek Footwear · Luxury Footwear Showcase
          </p>
        </div>
      `,
    });
    customerStatus = 'sent';
  } catch (err) {
    errors.push(err instanceof Error ? err.message : 'Customer email failed');
  }

  if (cfg.ownerEmail) {
    try {
      await transporter.sendMail({
        from: cfg.from,
        to: cfg.ownerEmail,
        replyTo: enquiry.email,
        subject: `[New Enquiry ${refCode}] ${enquiry.subject} — ${enquiry.fullName}`,
        text: [
          `New footwear brand enquiry received (${refCode})`,
          '',
          `Name: ${enquiry.fullName}`,
          `Email: ${enquiry.email}`,
          `Phone: ${enquiry.phone}`,
          `Subject: ${enquiry.subject}`,
          `Submitted: ${enquiry.createdAt}`,
          '',
          'Message:',
          enquiry.message,
        ].join('\n'),
        html: `
          <div style="font-family: sans-serif; color: #111110; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #E3DACB;">
            <h2 style="margin: 0 0 12px;">New Enquiry Received (${refCode})</h2>
            <p style="margin: 0 0 6px;"><strong>Full Name:</strong> ${safeName}</p>
            <p style="margin: 0 0 6px;"><strong>Email:</strong> ${safeEmail}</p>
            <p style="margin: 0 0 6px;"><strong>Phone:</strong> ${safePhone}</p>
            <p style="margin: 0 0 12px;"><strong>Subject:</strong> ${safeSubject}</p>
            <div style="padding: 14px; background: #FAF8F5; border: 1px solid #E3DACB;">
              ${safeMessage}
            </div>
          </div>
        `,
      });
      ownerStatus = 'sent';
    } catch (err) {
      errors.push(err instanceof Error ? err.message : 'Owner email failed');
    }
  }

  return {
    customerStatus,
    ownerStatus,
    errorMessage: errors.length > 0 ? errors.join('; ') : undefined,
  };
}
