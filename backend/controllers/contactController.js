const nodemailer = require('nodemailer');
const ContactMessage = require('../models/ContactMessage');

const isConfigured = (val) => {
  if (!val) return false;
  const trimmed = String(val).trim();
  if (!trimmed) return false;
  return (
    !trimmed.startsWith('YOUR_') &&
    !trimmed.startsWith('replace_with_') &&
    !trimmed.includes('<')
  );
};

const escapeHtml = (str) =>
  String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const isSmtpReady = () =>
  isConfigured(process.env.CONTACT_EMAIL) &&
  isConfigured(process.env.SMTP_HOST) &&
  isConfigured(process.env.SMTP_PORT) &&
  isConfigured(process.env.SMTP_USER) &&
  isConfigured(process.env.SMTP_PASS);

/**
 * @desc    Get non-sensitive public business contact details from environment variables
 * @route   GET /api/contact/info
 * @access  Public
 */
const getContactInfo = (req, res) => {
  const validHttpUrl = (val) => {
    if (!isConfigured(val)) return null;
    const trimmed = String(val).trim();
    return /^https?:\/\/.+/i.test(trimmed) ? trimmed : null;
  };

  const socials = {};
  const instagram = validHttpUrl(process.env.SOCIAL_INSTAGRAM);
  const youtube = validHttpUrl(process.env.SOCIAL_YOUTUBE);
  const x = validHttpUrl(process.env.SOCIAL_X);
  const facebook = validHttpUrl(process.env.SOCIAL_FACEBOOK);
  if (instagram) socials.instagram = instagram;
  if (youtube) socials.youtube = youtube;
  if (x) socials.x = x;
  if (facebook) socials.facebook = facebook;

  return res.status(200).json({
    success: true,
    data: {
      email: isConfigured(process.env.CONTACT_EMAIL) ? process.env.CONTACT_EMAIL.trim() : null,
      phone: isConfigured(process.env.BUSINESS_PHONE) ? process.env.BUSINESS_PHONE.trim() : null,
      address: isConfigured(process.env.BUSINESS_ADDRESS)
        ? process.env.BUSINESS_ADDRESS.trim()
        : null,
      hours: isConfigured(process.env.BUSINESS_HOURS) ? process.env.BUSINESS_HOURS.trim() : null,
      socials,
      smtpConfigured: isSmtpReady()
    }
  });
};

/**
 * Send email notification to the configured business email via Nodemailer SMTP
 */
const sendInquiryNotification = async (savedMessage) => {
  const port = Number(process.env.SMTP_PORT) || 587;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST.trim(),
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER.trim(),
      pass: process.env.SMTP_PASS.trim()
    }
  });

  await transporter.verify();

  const formattedDate = new Date(savedMessage.submittedAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata'
  });

  const phoneLine = savedMessage.phone ? savedMessage.phone : 'Not provided';

  const textBody = [
    'New Customer Inquiry – BIKE WORLD',
    '----------------------------------------',
    `Customer Name:   ${savedMessage.name}`,
    `Customer Email:  ${savedMessage.email}`,
    `Phone Number:    ${phoneLine}`,
    `Subject:         ${savedMessage.subject}`,
    `Submission Date: ${formattedDate}`,
    '',
    'Message:',
    savedMessage.message
  ].join('\n');

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 620px; margin: 0 auto; background: #0b0d12; color: #f8fafc; padding: 28px; border-radius: 12px; border: 1px solid #252a38;">
      <div style="border-bottom: 2px solid #ff4d00; padding-bottom: 14px; margin-bottom: 20px;">
        <h2 style="margin: 0; color: #ffffff; letter-spacing: 1px;">BIKE <span style="color: #ff4d00;">WORLD</span></h2>
        <p style="margin: 4px 0 0; color: #a8b1c2; font-size: 13px;">New Customer Inquiry Notification</p>
      </div>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr><td style="padding: 8px 0; color: #a8b1c2; width: 150px;"><strong>Customer Name:</strong></td><td style="padding: 8px 0; color: #ffffff;">${escapeHtml(savedMessage.name)}</td></tr>
        <tr><td style="padding: 8px 0; color: #a8b1c2;"><strong>Customer Email:</strong></td><td style="padding: 8px 0; color: #ff6e2e;">${escapeHtml(savedMessage.email)}</td></tr>
        <tr><td style="padding: 8px 0; color: #a8b1c2;"><strong>Phone Number:</strong></td><td style="padding: 8px 0; color: #ffffff;">${escapeHtml(phoneLine)}</td></tr>
        <tr><td style="padding: 8px 0; color: #a8b1c2;"><strong>Subject:</strong></td><td style="padding: 8px 0; color: #ffffff;">${escapeHtml(savedMessage.subject)}</td></tr>
        <tr><td style="padding: 8px 0; color: #a8b1c2;"><strong>Submitted On:</strong></td><td style="padding: 8px 0; color: #ffffff;">${escapeHtml(formattedDate)}</td></tr>
      </table>
      <div style="margin-top: 20px; padding: 16px; background: #141722; border-radius: 8px; border-left: 3px solid #ff4d00;">
        <div style="font-size: 12px; text-transform: uppercase; color: #a8b1c2; margin-bottom: 8px;">Customer Message</div>
        <div style="color: #f8fafc; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(savedMessage.message)}</div>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"BIKE WORLD Contact Desk" <${process.env.SMTP_USER.trim()}>`,
    to: process.env.CONTACT_EMAIL.trim(),
    replyTo: savedMessage.email,
    subject: 'New Customer Inquiry – BIKE WORLD',
    text: textBody,
    html: htmlBody
  });
};

/**
 * @desc    Save a contact form inquiry to MongoDB and send SMTP email notification
 * @route   POST /api/contact
 * @access  Public
 */
const submitContact = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message, bw_hp_check } = req.body;

    // Basic honeypot spam protection
    if (bw_hp_check && String(bw_hp_check).trim().length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid submission detected.'
      });
    }

    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = String(phone || '').trim();
    const cleanSubject = String(subject || '').trim();
    const cleanMessage = String(message || '').trim();

    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required fields: Full Name, Email Address, Subject, and Message.'
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    if (cleanPhone && !/^[+\d\s().-]{7,25}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid phone number.'
      });
    }

    const savedMessage = await ContactMessage.create({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      subject: cleanSubject,
      message: cleanMessage,
      submittedAt: new Date()
    });

    if (!isSmtpReady()) {
      return res.status(201).json({
        success: true,
        emailSent: false,
        message:
          'Thank you! Your inquiry has been saved in our database. Email notifications are not active yet because SMTP credentials have not been configured.',
        data: savedMessage
      });
    }

    try {
      await sendInquiryNotification(savedMessage);
      savedMessage.emailSent = true;
      await savedMessage.save();

      return res.status(201).json({
        success: true,
        emailSent: true,
        message:
          'Thank you for reaching out to BIKE WORLD! Your message has been saved and forwarded to our team.',
        data: savedMessage
      });
    } catch (mailError) {
      console.error('[MAIL ERROR]', mailError.message);
      return res.status(502).json({
        success: false,
        emailSent: false,
        message:
          'Your inquiry was saved, but email notification failed to send. Please check SMTP configuration or try again later.',
        data: savedMessage
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = { getContactInfo, submitContact };
