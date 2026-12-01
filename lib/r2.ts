// lib/r2.ts
// Cloudflare R2 storage client (tương thích S3 API)
// Dùng để lưu audio thay vì Supabase Storage → tiết kiệm ~80% chi phí
// Free tier: 10GB/tháng + 1M Class A ops + 10M Class B ops

import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

/**
 * Upload file audio lên R2
 * @param key  - path trong bucket, vd: "audio/ja/ありがとう.mp3"
 * @param body - Buffer của file
 * @returns    Public URL (nếu bucket public)
 */
export async function uploadAudio(
  key: string,
  body: Buffer,
  contentType = 'audio/mpeg'
): Promise<string> {
  await r2.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: 'public, max-age=604800', // Cache 7 ngày
    })
  );
  return `${process.env.R2_PUBLIC_URL}/${key}`;
}

/**
 * Tạo presigned URL để upload trực tiếp từ client
 * (tránh proxy qua server – giảm băng thông)
 */
export async function getUploadUrl(key: string, contentType: string): Promise<string> {
  return getSignedUrl(
    r2,
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
      ContentType: contentType,
    }),
    { expiresIn: 300 } // URL hết hạn sau 5 phút
  );
}

/** Xóa file khỏi R2 */
export async function deleteFile(key: string): Promise<void> {
  await r2.send(
    new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
    })
  );
}
