import path from "node:path";

const ALLOWED_FOLDERS = new Set([
  "profiles",
  "teams",
  "reports",
  "disputes",
]);

const SAFE_SEGMENT = /^[a-zA-Z0-9._-]+$/;

export function resolveUploadFile(
  segments: string[],
  root = process.cwd(),
): string | null {
  if (segments.length < 2) {
    return null;
  }

  const [folder, ...rest] = segments;

  if (!ALLOWED_FOLDERS.has(folder)) {
    return null;
  }

  if (
    rest.length !== 1 ||
    rest.some((segment) => !SAFE_SEGMENT.test(segment) || segment === "..")
  ) {
    return null;
  }

  const uploadsRoot = path.join(root, "public", "uploads");
  const filePath = path.join(uploadsRoot, folder, ...rest);

  if (!filePath.startsWith(uploadsRoot + path.sep)) {
    return null;
  }

  return filePath;
}

export function getUploadContentType(fileName: string): string {
  const extension = path.extname(fileName).toLowerCase();

  if (extension === ".png") {
    return "image/png";
  }

  if (extension === ".webp") {
    return "image/webp";
  }

  if (extension === ".gif") {
    return "image/gif";
  }

  return "image/jpeg";
}
