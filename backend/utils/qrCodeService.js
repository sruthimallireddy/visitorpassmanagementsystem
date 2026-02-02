import QRCode from 'qrcode';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Create uploads directory if it doesn't exist
 */
const ensureUploadsDir = () => {
  const uploadsDir = path.join(__dirname, '../uploads');
  const qrcodesDir = path.join(uploadsDir, 'qrcodes');
  const badgesDir = path.join(uploadsDir, 'badges');

  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  if (!fs.existsSync(qrcodesDir)) {
    fs.mkdirSync(qrcodesDir, { recursive: true });
  }
  if (!fs.existsSync(badgesDir)) {
    fs.mkdirSync(badgesDir, { recursive: true });
  }

  return { uploadsDir, qrcodesDir, badgesDir };
};

/**
 * Generate QR code image file
 */
export const generateQRCode = async (passNumber, passData) => {
  try {
    ensureUploadsDir();
    const { qrcodesDir } = ensureUploadsDir();
    
    const qrCodePath = path.join(qrcodesDir, `${passNumber}.png`);
    
    // Generate QR code with the pass data
    const qrCodeData = JSON.stringify({
      passNumber,
      ...passData,
      generatedAt: new Date().toISOString(),
    });

    await QRCode.toFile(qrCodePath, qrCodeData, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    console.log(`QR code generated: ${qrCodePath}`);
    return qrCodePath;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw error;
  }
};

/**
 * Generate QR code as data URL
 */
export const generateQRCodeDataURL = async (passData) => {
  try {
    const qrCodeData = JSON.stringify({
      ...passData,
      generatedAt: new Date().toISOString(),
    });

    const dataUrl = await QRCode.toDataURL(qrCodeData, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    return dataUrl;
  } catch (error) {
    console.error('Error generating QR code data URL:', error);
    throw error;
  }
};

/**
 * Generate PDF badge
 */
export const generatePDFBadge = async (
  passNumber,
  visitorName,
  organizationName,
  hostName,
  visitDate,
  validFrom,
  validUpto,
  qrCodePath
) => {
  try {
    ensureUploadsDir();
    const { badgesDir } = ensureUploadsDir();
    
    const badgePath = path.join(badgesDir, `${passNumber}_badge.pdf`);

    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: [400, 250], // Badge size in points (approximately 5.5" x 3.5")
          margin: 20,
        });

        const stream = fs.createWriteStream(badgePath);
        doc.pipe(stream);

        // Header
        doc
          .fontSize(16)
          .font('Helvetica-Bold')
          .text('VISITOR PASS', { align: 'center' })
          .moveDown(0.5);

        // Pass Number
        doc
          .fontSize(10)
          .font('Helvetica')
          .text(`Pass #: ${passNumber}`, { align: 'left' })
          .moveDown(0.3);

        // Visitor Name
        doc
          .fontSize(12)
          .font('Helvetica-Bold')
          .text(`Name: ${visitorName}`)
          .moveDown(0.2);

        // Organization
        doc
          .fontSize(10)
          .font('Helvetica')
          .text(`Organization: ${organizationName}`)
          .moveDown(0.2);

        // Host
        doc
          .fontSize(10)
          .font('Helvetica')
          .text(`Hosted by: ${hostName}`)
          .moveDown(0.2);

        // Visit Date
        doc
          .fontSize(10)
          .font('Helvetica')
          .text(`Visit Date: ${new Date(visitDate).toLocaleDateString()}`)
          .moveDown(0.2);

        // Valid Period
        doc
          .fontSize(10)
          .font('Helvetica')
          .text(`Valid: ${new Date(validFrom).toLocaleDateString()} - ${new Date(validUpto).toLocaleDateString()}`)
          .moveDown(0.5);

        // Add QR code if it exists
        if (qrCodePath && fs.existsSync(qrCodePath)) {
          doc.image(qrCodePath, { width: 80, align: 'center' });
        }

        // Security note
        doc
          .fontSize(8)
          .font('Helvetica')
          .text('Please present this badge at security gate', { align: 'center' })
          .moveDown(0.2)
          .text('Valid only on specified date', { align: 'center' });

        doc.end();

        stream.on('finish', () => {
          console.log(`PDF badge generated: ${badgePath}`);
          resolve(badgePath);
        });

        stream.on('error', (error) => {
          reject(error);
        });
      } catch (error) {
        reject(error);
      }
    });
  } catch (error) {
    console.error('Error generating PDF badge:', error);
    throw error;
  }
};

/**
 * Verify QR code data
 */
export const verifyQRCode = async (qrCodePath) => {
  try {
    // In a real scenario, you would decode the QR code
    // For now, we just check if the file exists
    if (fs.existsSync(qrCodePath)) {
      console.log('QR code verified:', qrCodePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error verifying QR code:', error);
    return false;
  }
};

/**
 * Get QR code file path
 */
export const getQRCodePath = (passNumber) => {
  const { qrcodesDir } = ensureUploadsDir();
  return path.join(qrcodesDir, `${passNumber}.png`);
};

/**
 * Get badge file path
 */
export const getBadgePath = (passNumber) => {
  const { badgesDir } = ensureUploadsDir();
  return path.join(badgesDir, `${passNumber}_badge.pdf`);
};

/**
 * Delete QR code file
 */
export const deleteQRCode = async (passNumber) => {
  try {
    const qrCodePath = getQRCodePath(passNumber);
    if (fs.existsSync(qrCodePath)) {
      fs.unlinkSync(qrCodePath);
      console.log('QR code deleted:', qrCodePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting QR code:', error);
    return false;
  }
};

/**
 * Delete badge file
 */
export const deleteBadge = async (passNumber) => {
  try {
    const badgePath = getBadgePath(passNumber);
    if (fs.existsSync(badgePath)) {
      fs.unlinkSync(badgePath);
      console.log('Badge deleted:', badgePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting badge:', error);
    return false;
  }
};

export default {
  generateQRCode,
  generateQRCodeDataURL,
  generatePDFBadge,
  verifyQRCode,
  getQRCodePath,
  getBadgePath,
  deleteQRCode,
  deleteBadge,
  ensureUploadsDir,
};
