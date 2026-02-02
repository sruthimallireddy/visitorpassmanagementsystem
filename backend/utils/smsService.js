import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Twilio client
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

/**
 * Send appointment approval SMS
 */
export const sendAppointmentApprovalSMS = async (visitorPhone, visitorName, appointmentDate) => {
  try {
    const message = await client.messages.create({
      body: `Hi ${visitorName}, your appointment has been approved for ${new Date(appointmentDate).toLocaleDateString()}. Please bring your valid ID proof. Thank you!`,
      from: process.env.TWILIO_PHONE,
      to: visitorPhone,
    });

    console.log('Appointment approval SMS sent:', message.sid);
    return true;
  } catch (error) {
    console.error('Error sending appointment approval SMS:', error);
    return false;
  }
};

/**
 * Send appointment rejection SMS
 */
export const sendAppointmentRejectionSMS = async (visitorPhone, visitorName) => {
  try {
    const message = await client.messages.create({
      body: `Hi ${visitorName}, unfortunately your appointment request has been rejected. Please contact the host for more information.`,
      from: process.env.TWILIO_PHONE,
      to: visitorPhone,
    });

    console.log('Appointment rejection SMS sent:', message.sid);
    return true;
  } catch (error) {
    console.error('Error sending appointment rejection SMS:', error);
    return false;
  }
};

/**
 * Send pass issued SMS
 */
export const sendPassIssuedSMS = async (visitorPhone, visitorName, passNumber) => {
  try {
    const message = await client.messages.create({
      body: `Hi ${visitorName}, your visitor pass #${passNumber} has been issued. Please show this SMS at the gate. Thank you!`,
      from: process.env.TWILIO_PHONE,
      to: visitorPhone,
    });

    console.log('Pass issued SMS sent:', message.sid);
    return true;
  } catch (error) {
    console.error('Error sending pass issued SMS:', error);
    return false;
  }
};

/**
 * Send check-in notification SMS
 */
export const sendCheckInSMS = async (visitorPhone, visitorName, checkInTime, hostName) => {
  try {
    const message = await client.messages.create({
      body: `Welcome ${visitorName}! You have been checked in at ${new Date(checkInTime).toLocaleTimeString()}. Hosted by ${hostName}.`,
      from: process.env.TWILIO_PHONE,
      to: visitorPhone,
    });

    console.log('Check-in SMS sent:', message.sid);
    return true;
  } catch (error) {
    console.error('Error sending check-in SMS:', error);
    return false;
  }
};

/**
 * Send check-out confirmation SMS
 */
export const sendCheckOutSMS = async (visitorPhone, visitorName, checkOutTime) => {
  try {
    const message = await client.messages.create({
      body: `Thank you ${visitorName}! You have been checked out at ${new Date(checkOutTime).toLocaleTimeString()}. We look forward to your next visit!`,
      from: process.env.TWILIO_PHONE,
      to: visitorPhone,
    });

    console.log('Check-out SMS sent:', message.sid);
    return true;
  } catch (error) {
    console.error('Error sending check-out SMS:', error);
    return false;
  }
};

/**
 * Send appointment reminder SMS
 */
export const sendAppointmentReminderSMS = async (visitorPhone, visitorName, appointmentDate) => {
  try {
    const message = await client.messages.create({
      body: `Hi ${visitorName}, reminder: your appointment is on ${new Date(appointmentDate).toLocaleDateString()}. Please bring your valid ID proof. Thank you!`,
      from: process.env.TWILIO_PHONE,
      to: visitorPhone,
    });

    console.log('Appointment reminder SMS sent:', message.sid);
    return true;
  } catch (error) {
    console.error('Error sending appointment reminder SMS:', error);
    return false;
  }
};

export default {
  sendAppointmentApprovalSMS,
  sendAppointmentRejectionSMS,
  sendPassIssuedSMS,
  sendCheckInSMS,
  sendCheckOutSMS,
  sendAppointmentReminderSMS,
};
