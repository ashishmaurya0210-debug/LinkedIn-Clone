const cloudinary = require('../config/cloudinary');
const ExpressError = require('./ExpressError');

/*
 * Uploads a file from memory and returns it in the shape our models store.
 *
 * This sends the request itself instead of using cloudinary.uploader, because
 * the library hides the reason when Cloudinary answers "403 not allowed".
 */
module.exports.uploadImage = async (fileBuffer, folder) => {
    const { cloud_name, api_key, api_secret, upload_prefix } = cloudinary.config();
    const signed = { folder, timestamp: Math.floor(Date.now() / 1000) };

    const form = new FormData();
    form.append('file', new Blob([fileBuffer]), 'image');
    form.append('api_key', api_key ?? '');
    form.append('folder', signed.folder);
    form.append('timestamp', String(signed.timestamp));

    try {
        form.append('signature', cloudinary.utils.api_sign_request(signed, api_secret));

        const host = upload_prefix || 'https://api.cloudinary.com';
        const response = await fetch(`${host}/v1_1/${cloud_name}/image/upload`, {
            method: 'POST',
            body: form,
            signal: AbortSignal.timeout(60_000)
        });
        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            const reason = result.error?.message || response.headers.get('x-cld-error') || 'no reason given';
            throw new Error(`${response.status} - ${reason}`);
        }

        return { url: result.secure_url, filename: result.public_id };
    } catch (err) {
        console.error('Cloudinary upload failed:', err.message);
        const error = new ExpressError(502, 'Your photo could not be uploaded. Please try again later.');
        error.showMessage = true;
        throw error;
    }
};
