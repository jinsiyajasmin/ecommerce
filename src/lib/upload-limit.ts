// Vercel rejects requests above about 4.5 MB, so each photo is sent alone and kept under 4 MB.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
