import path from 'path';
import crypto from 'crypto';
import { getSupabase } from './supabase';

export interface UploadOptions {
  filename: string;
  fileData: string; // base64 or data URL
  bucket?: 'product-images' | 'gallery-images' | 'custom-designs';
  userId?: string;
  customOrderId?: string;
  isPrivate?: boolean;
}

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf',
];

const DISALLOWED_EXTENSIONS = ['.exe', '.js', '.html', '.php', '.sh', '.bat', '.py', '.cmd', '.vbs'];

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export async function uploadFileToStorage(options: UploadOptions): Promise<{ url: string; path: string }> {
  const { filename, fileData, bucket = 'custom-designs', userId, customOrderId, isPrivate = false } = options;

  let buffer: Buffer;
  let mimeType = 'image/png';

  if (fileData.startsWith('data:')) {
    const matches = fileData.match(/^data:(.+);base64,(.+)$/);
    if (!matches) {
      throw new Error('Invalid base64 data format.');
    }
    mimeType = matches[1];
    buffer = Buffer.from(matches[2], 'base64');
  } else {
    buffer = Buffer.from(fileData, 'base64');
  }

  const rawExt = path.extname(filename).toLowerCase();
  if (DISALLOWED_EXTENSIONS.includes(rawExt)) {
    throw new Error('Executable and script file uploads are strictly forbidden.');
  }

  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    throw new Error(`File type ${mimeType} is not permitted. Allowed types: JPG, PNG, WEBP, PDF.`);
  }

  if (buffer.length > MAX_FILE_SIZE_BYTES) {
    throw new Error('File size exceeds maximum limit of 10MB.');
  }

  const ext = rawExt || (mimeType === 'application/pdf' ? '.pdf' : '.png');
  const safeHash = crypto.randomBytes(12).toString('hex');
  const sanitizedFilename = `${Date.now()}_${safeHash}${ext}`;

  const supabase = getSupabase();
  if (!supabase) {
    throw new Error('Storage service unavailable. Supabase credentials not configured.');
  }

  // Construct safe storage path
  let storagePath = sanitizedFilename;
  if (userId && customOrderId) {
    storagePath = `${userId}/${customOrderId}/${sanitizedFilename}`;
  } else if (userId) {
    storagePath = `${userId}/${sanitizedFilename}`;
  }

  const { error } = await supabase.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType: mimeType,
      upsert: true,
    });

  if (error) {
    console.error(`Supabase storage upload error in bucket ${bucket}:`, error);
    throw new Error(`Failed to upload file to storage: ${error.message}`);
  }

  if (isPrivate || bucket === 'custom-designs') {
    const { data } = await supabase.storage.from(bucket).createSignedUrl(storagePath, 3600 * 24); // 24 hour expiry
    return {
      url: data?.signedUrl || storagePath,
      path: storagePath,
    };
  } else {
    const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
    return {
      url: data.publicUrl,
      path: storagePath,
    };
  }
}

export async function getSignedUrlForCustomFile(storagePath: string): Promise<string> {
  const supabase = getSupabase();
  if (!supabase) {
    throw new Error('Storage service unavailable.');
  }

  const { data, error } = await supabase.storage
    .from('custom-designs')
    .createSignedUrl(storagePath, 3600);

  if (error || !data?.signedUrl) {
    throw new Error('Unable to generate signed URL for private custom design file.');
  }

  return data.signedUrl;
}
