import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";

const MAX_FILE_SIZE = 4 * 1024 * 1024;
const LOCAL_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

async function saveLocalImage(file: File, folder: string): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("INVALID_FILE_TYPE");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("FILE_TOO_LARGE");
  }

  const extension = LOCAL_EXTENSIONS[file.type];

  if (!extension) {
    throw new Error("INVALID_FILE_TYPE");
  }

  const directory = path.join(process.cwd(), "public", "uploads", folder);

  await mkdir(directory, { recursive: true });
  const fileName = `${randomUUID()}.${extension}`;

  await writeFile(
    path.join(directory, fileName),
    Buffer.from(await file.arrayBuffer()),
  );

  return `/uploads/${folder}/${fileName}`;
}

export async function uploadImage(
  file: File,
  folder: string,
  transformation: Record<string, unknown>[],
): Promise<string> {
  if (!isCloudinaryConfigured()) {
    throw new Error("CLOUDINARY_NOT_CONFIGURED");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("INVALID_FILE_TYPE");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("FILE_TOO_LARGE");
  }

  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  const buffer = Buffer.from(await file.arrayBuffer());

  return new Promise((resolve, reject) => {
    const upload = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation,
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("UPLOAD_FAILED"));
          return;
        }

        resolve(result.secure_url);
      },
    );

    upload.end(buffer);
  });
}

export function uploadProfilePhoto(file: File): Promise<string> {
  if (!isCloudinaryConfigured()) {
    return saveLocalImage(file, "profiles");
  }

  return uploadImage(file, "futbol-bahia/profiles", [
    {
      width: 512,
      height: 512,
      crop: "fill",
      gravity: "face",
    },
  ]);
}

export function uploadTeamLogo(file: File): Promise<string> {
  if (!isCloudinaryConfigured()) {
    return saveLocalImage(file, "teams");
  }

  return uploadImage(file, "futbol-bahia/teams", [
    {
      width: 512,
      height: 512,
      crop: "fill",
      gravity: "center",
    },
  ]);
}

export function uploadDisputeEvidence(file: File): Promise<string> {
  if (!isCloudinaryConfigured()) {
    return saveLocalImage(file, "disputes");
  }

  return uploadImage(file, "futbol-bahia/disputes", [
    {
      width: 1600,
      height: 1600,
      crop: "limit",
    },
  ]);
}

export function uploadReportEvidence(file: File): Promise<string> {
  if (!isCloudinaryConfigured()) {
    return saveLocalImage(file, "reports");
  }

  return uploadImage(file, "futbol-bahia/reports", [
    {
      width: 1600,
      height: 1600,
      crop: "limit",
    },
  ]);
}
