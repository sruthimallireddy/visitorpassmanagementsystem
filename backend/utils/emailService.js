import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create email transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

// Test connection
transporter.verify((error, success) => {
  if (error) {
    console.log('Email service error:', error);
  } else {
    console.log('Email service ready:', success);
  }
});

/**
 * Send appointment approval email
 */
export const sendAppointmentApprovalEmail = async (visitorEmail, visitorName, appointmentDate, hostName) => {
  try {
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: visitorEmail,
      subject: 'Your Appointment Has Been Approved',
      html: `
        <h2>Appointment Approved!</h2>
        <p>Dear ${visitorName},</p>
        <p>Your appointment has been approved by ${hostName}.</p>
        <p><strong>Appointment Date:</strong> ${new Date(appointmentDate).toLocaleDateString()}</p>
        <p>Please bring your valid ID proof on the day of visit.</p>
        <p>Thank you!</p>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Appointment approval email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending appointment approval email:', error);
    return false;
  }
};

/**
 * Send appointment rejection email
 */
export const sendAppointmentRejectionEmail = async (visitorEmail, visitorName, reason) => {
  try {
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: visitorEmail,
      subject: 'Your Appointment Has Been Rejected',
      html: `
        <h2>Appointment Rejected</h2>
        <p>Dear ${visitorName},</p>
        <p>Unfortunately, your appointment request has been rejected.</p>
        ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
        <p>Please contact the host if you have any questions.</p>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Appointment rejection email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending appointment rejection email:', error);
    return false;
  }
};

/**
 * Send pass issued email
 */
export const sendPassIssuedEmail = async (visitorEmail, visitorName, passNumber, passQRCode) => {
  try {
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: visitorEmail,
      subject: 'Your Visitor Pass Has Been Issued',
      html: `
        <h2>Visitor Pass Issued!</h2>
        <p>Dear ${visitorName},</p>
        <p>Your visitor pass has been issued and is ready for use.</p>
        <p><strong>Pass Number:</strong> ${passNumber}</p>
        <p>Please present this pass at the security gate. You can also show the QR code attached to this email at the scanner.</p>
        <p>Thank you for visiting!</p>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Pass issued email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending pass issued email:', error);
    return false;
  }
};

/**
 * Send check-in notification email
 */
export const sendCheckInEmail = async (visitorEmail, visitorName, checkInTime, hostName) => {
  try {
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: visitorEmail,
      subject: 'Check-In Confirmed',
      html: `
        <h2>Welcome!</h2>
        <p>Dear ${visitorName},</p>
        <p>You have been checked in successfully.</p>
        <p><strong>Check-In Time:</strong> ${new Date(checkInTime).toLocaleString()}</p>
        <p><strong>Hosted by:</strong> ${hostName}</p>
        <p>Please proceed to the reception desk.</p>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Check-in email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending check-in email:', error);
    return false;
  }
};

/**
 * Send check-out confirmation email
 */
export const sendCheckOutEmail = async (visitorEmail, visitorName, checkOutTime, duration) => {
  try {
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: visitorEmail,
      subject: 'Check-Out Confirmed',
      html: `
        <h2>Thank You for Your Visit!</h2>
        <p>Dear ${visitorName},</p>
        <p>You have been checked out successfully.</p>
        <p><strong>Check-Out Time:</strong> ${new Date(checkOutTime).toLocaleString()}</p>
        <p><strong>Visit Duration:</strong> ${duration} minutes</p>
        <p>We hope you had a great experience. Please visit us again!</p>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Check-out email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending check-out email:', error);
    return false;
  }
};

/**
 * Send appointment reminder email
 */
export const sendAppointmentReminderEmail = async (visitorEmail, visitorName, appointmentDate) => {
  try {
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: visitorEmail,
      subject: 'Appointment Reminder',
      html: `
        <h2>Appointment Reminder</h2>
        <p>Dear ${visitorName},</p>
        <p>This is a reminder about your upcoming appointment.</p>
        <p><strong>Appointment Date:</strong> ${new Date(appointmentDate).toLocaleDateString()}</p>
        <p>Please arrive 5-10 minutes early. Don't forget to bring your valid ID proof.</p>
        <p>Thank you!</p>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Appointment reminder email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending appointment reminder email:', error);
    return false;
  }
};

export default {
  sendAppointmentApprovalEmail,
  sendAppointmentRejectionEmail,
  sendPassIssuedEmail,
  sendCheckInEmail,
  sendCheckOutEmail,
  sendAppointmentReminderEmail,
};
