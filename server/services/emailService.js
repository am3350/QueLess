const nodemailer = require('nodemailer');

/**
 * Utility to send email alerts. Falls back to console log if SMTP credentials are not set.
 * @param {Object} options - { to, subject, text, html }
 */
const sendEmail = async ({ to, subject, text, html }) => {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;

  if (!emailUser || !emailPass) {
    console.log('\n✉️  ================ MOCK EMAIL SENT ================');
    console.log(`TO:      ${to}`);
    console.log(`SUBJECT: ${subject}`);
    console.log(`TEXT:    ${text}`);
    console.log('================================================== ✉️\n');
    return { mock: true, messageId: 'mock-id-' + Date.now() };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: emailUser,
        pass: emailPass
      }
    });

    const mailOptions = {
      from: `"QueueLess Alerts" <${emailUser}>`,
      to,
      subject,
      text,
      html: html || text.replace(/\n/g, '<br>')
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email successfully sent to ${to}: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('Failed to send email:', error);
    // Suppress error to avoid crashing core flows if SMTP settings are broken
    return { error: true, message: error.message };
  }
};

module.exports = {
  sendEmail
};
