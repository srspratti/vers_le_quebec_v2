// Stockage des fichiers audio et pièces jointes.
// - Avec S3 (ou compatible : R2, Tigris sur Fly.io, MinIO) : production.
// - Sans S3 : écrit dans public/uploads (dev local seulement).
// Ceci remplace les écritures locales du repo Bilingue — point à configurer avant le déploiement.
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";

export async function saveUpload(file: File): Promise<string> {
  const bytes = Buffer.from(await file.arrayBuffer());
  const safeName = (file.name || "audio.webm").replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
  const key = `uploads/${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safeName}`;

  if (process.env.S3_BUCKET) {
    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const s3 = new S3Client({
      region: process.env.S3_REGION || "us-east-1",
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: !!process.env.S3_ENDPOINT,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
      },
    });
    await s3.send(new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: key,
      Body: bytes,
      ContentType: file.type || "application/octet-stream",
    }));
    const base = process.env.S3_PUBLIC_URL || `https://${process.env.S3_BUCKET}.s3.amazonaws.com`;
    return `${base}/${key}`;
  }

  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const fname = key.replace("uploads/", "");
  await writeFile(path.join(dir, fname), bytes);
  return `/uploads/${fname}`;
}
