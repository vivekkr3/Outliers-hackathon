const crypto = require('crypto');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const folder = process.env.CLOUDINARY_FOLDER || 'onboardiq';

/**
 * Uploads a file buffer to Cloudinary using authenticated delivery.
 * Uses completely random public IDs to prevent personal data exposure.
 */
async function uploadToCloudinary(fileBuffer, originalName, mimeType) {
  if (!isCloudinaryConfigured()) {
    console.warn('Cloudinary is not configured in .env. Storing asset reference in local mock mode.');
    const mockId = `mock_${crypto.randomBytes(8).toString('hex')}`;
    return {
      publicId: `${folder}/${mockId}`,
      assetId: `asset_${mockId}`,
      resourceType: mimeType === 'application/pdf' ? 'raw' : 'image',
      format: originalName.split('.').pop() || 'png',
      bytes: fileBuffer.length,
      deliveryType: 'authenticated',
      secureUrl: `https://mock.cloudinary.com/${folder}/${mockId}`
    };
  }

  const randomName = crypto.randomBytes(16).toString('hex');
  const isPdf = mimeType === 'application/pdf';
  const resourceType = isPdf ? 'raw' : 'image';

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: randomName,
        resource_type: resourceType,
        type: 'authenticated', // Security: authenticated asset delivery
        overwrite: false
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary stream upload error:', error);
          return reject(error);
        }
        resolve({
          publicId: result.public_id,
          assetId: result.asset_id,
          resourceType: result.resource_type,
          format: result.format || (isPdf ? 'pdf' : 'jpg'),
          bytes: result.bytes,
          deliveryType: result.type,
          secureUrl: result.secure_url
        });
      }
    );

    uploadStream.end(fileBuffer);
  });
}

/**
 * Generates an authorized, time-limited signed download URL.
 */
function generateSignedDownloadUrl(publicId, resourceType = 'image', format = 'png', expiresInSeconds = 300) {
  if (!isCloudinaryConfigured()) {
    return `https://mock.cloudinary.com/download/${publicId}?expires=${Date.now() + expiresInSeconds * 1000}`;
  }

  try {
    const url = cloudinary.utils.private_download_url(publicId, format, {
      resource_type: resourceType,
      type: 'authenticated',
      expires_at: Math.floor(Date.now() / 1000) + expiresInSeconds
    });
    return url;
  } catch (err) {
    console.error('Failed to generate private download URL:', err);
    // Fallback to signed url
    return cloudinary.url(publicId, {
      resource_type: resourceType,
      type: 'authenticated',
      sign_url: true,
      expires_at: Math.floor(Date.now() / 1000) + expiresInSeconds
    });
  }
}

/**
 * Removes asset from Cloudinary when document deletion succeeds.
 */
async function deleteFromCloudinary(publicId, resourceType = 'image') {
  if (!isCloudinaryConfigured()) {
    return { result: 'ok', mock: true };
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      type: 'authenticated'
    });
    return result;
  } catch (err) {
    console.error('Cloudinary deletion failed:', err);
    throw err;
  }
}

module.exports = {
  uploadToCloudinary,
  generateSignedDownloadUrl,
  deleteFromCloudinary
};
