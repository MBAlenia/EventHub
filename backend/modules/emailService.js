const nodemailer = require('nodemailer');

// Create a transporter object using the default SMTP transport
// In a production environment, you would use actual SMTP credentials
let transporter;

// Try to create transporter, but make it optional
try {
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.ethereal.email',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER || 'your-email@example.com',
      pass: process.env.EMAIL_PASS || 'your-password'
    }
  });
  
  // Verify transporter configuration
  transporter.verify((error, success) => {
    if (error) {
      console.log('Email transporter configuration error:', error);
      console.log('Email service will be disabled due to configuration issues');
      transporter = null; // Disable email service if configuration fails
    } else {
      console.log('Email transporter is ready to send messages');
    }
  });
} catch (error) {
  console.log('Failed to initialize email transporter:', error.message);
  console.log('Email service will be disabled');
  transporter = null; // Disable email service if initialization fails
}

// Function to send email notifications
const sendEmailNotification = async (to, subject, text, html) => {
  // If transporter is not available, skip sending email
  if (!transporter) {
    console.log('Email service is disabled, skipping email notification to:', to);
    return { messageId: 'email-disabled' };
  }
  
  try {
    // Define email options
    const mailOptions = {
      from: process.env.EMAIL_FROM || '"EventHub" <no-reply@eventhub.com>',
      to: to,
      subject: subject,
      text: text,
      html: html
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully to:', to, 'Message ID:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email to:', to, error.message);
    // Don't throw error to prevent app crash, just log it
    return { error: error.message };
  }
};

// Function to send event creation notification
const sendEventCreationNotification = async (userEmail, eventTitle, eventDate, eventLocation) => {
  // If transporter is not available, skip sending email
  if (!transporter) {
    console.log('Email service is disabled, skipping event creation notification to:', userEmail);
    return { messageId: 'email-disabled' };
  }
  
  const subject = `New Event Created: ${eventTitle}`;
  const text = `A new event "${eventTitle}" has been created for ${eventDate} at ${eventLocation}.`;
  const html = `
    <h2>New Event Created</h2>
    <p>A new event <strong>"${eventTitle}"</strong> has been created.</p>
    <p><strong>Date:</strong> ${eventDate}</p>
    <p><strong>Location:</strong> ${eventLocation}</p>
    <p>Please log in to EventHub to view more details.</p>
  `;

  return await sendEmailNotification(userEmail, subject, text, html);
};

// Function to send event registration confirmation
const sendRegistrationConfirmation = async (userEmail, eventTitle, eventDate, eventLocation) => {
  // If transporter is not available, skip sending email
  if (!transporter) {
    console.log('Email service is disabled, skipping registration confirmation to:', userEmail);
    return { messageId: 'email-disabled' };
  }
  
  const subject = `Registration Confirmed: ${eventTitle}`;
  const text = `Your registration for "${eventTitle}" on ${eventDate} at ${eventLocation} has been confirmed.`;
  const html = `
    <h2>Registration Confirmed</h2>
    <p>Your registration for <strong>"${eventTitle}"</strong> has been confirmed.</p>
    <p><strong>Date:</strong> ${eventDate}</p>
    <p><strong>Location:</strong> ${eventLocation}</p>
    <p>We look forward to seeing you at the event!</p>
  `;

  return await sendEmailNotification(userEmail, subject, text, html);
};

// Function to send event cancellation notification
const sendEventCancellationNotification = async (userEmail, eventTitle, cancellationReason) => {
  // If transporter is not available, skip sending email
  if (!transporter) {
    console.log('Email service is disabled, skipping event cancellation notification to:', userEmail);
    return { messageId: 'email-disabled' };
  }
  
  const subject = `Event Cancelled: ${eventTitle}`;
  const text = `The event "${eventTitle}" has been cancelled. Reason: ${cancellationReason}`;
  const html = `
    <h2>Event Cancelled</h2>
    <p>The event <strong>"${eventTitle}"</strong> has been cancelled.</p>
    <p><strong>Reason:</strong> ${cancellationReason}</p>
    <p>We apologize for any inconvenience this may cause.</p>
  `;

  return await sendEmailNotification(userEmail, subject, text, html);
};

// Function to send event reminder
const sendEventReminder = async (userEmail, eventTitle, eventDate, eventLocation) => {
  // If transporter is not available, skip sending email
  if (!transporter) {
    console.log('Email service is disabled, skipping event reminder to:', userEmail);
    return { messageId: 'email-disabled' };
  }
  
  const subject = `Reminder: ${eventTitle} is coming up soon`;
  const text = `This is a reminder that "${eventTitle}" is scheduled for ${eventDate} at ${eventLocation}.`;
  const html = `
    <h2>Event Reminder</h2>
    <p>This is a reminder that <strong>"${eventTitle}"</strong> is coming up soon.</p>
    <p><strong>Date:</strong> ${eventDate}</p>
    <p><strong>Location:</strong> ${eventLocation}</p>
    <p>Please make sure to attend the event on time.</p>
  `;

  return await sendEmailNotification(userEmail, subject, text, html);
};

module.exports = {
  sendEmailNotification,
  sendEventCreationNotification,
  sendRegistrationConfirmation,
  sendEventCancellationNotification,
  sendEventReminder
};