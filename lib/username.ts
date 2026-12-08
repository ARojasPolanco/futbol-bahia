export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;
export const USERNAME_PATTERN = /^[a-z0-9_]+$/;

export const DEFAULT_HASHTAG = "FUTB";
export const HASHTAG_PATTERN = /^[A-Z0-9]{4}$/;

export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeHashtag(value: string): string {
  return value.trim().replace(/^#/, "").toUpperCase();
}

export function validateUsername(value: string): string | null {
  const username = normalizeUsername(value);

  if (!username) {
    return "Ingresá un nombre de usuario.";
  }

  if (username.length < USERNAME_MIN_LENGTH) {
    return `El nombre de usuario debe tener al menos ${USERNAME_MIN_LENGTH} caracteres.`;
  }

  if (username.length > USERNAME_MAX_LENGTH) {
    return `El nombre de usuario no puede superar los ${USERNAME_MAX_LENGTH} caracteres.`;
  }

  if (!USERNAME_PATTERN.test(username)) {
    return "Solo se permiten letras minúsculas, números y guión bajo.";
  }

  return null;
}

export function validateHashtag(value: string): string | null {
  const hashtag = normalizeHashtag(value);

  if (!hashtag) {
    return null;
  }

  if (!HASHTAG_PATTERN.test(hashtag)) {
    return "El hashtag debe tener 4 caracteres: letras o números.";
  }

  return null;
}

export function resolveHashtag(value: string): string {
  return normalizeHashtag(value) || DEFAULT_HASHTAG;
}
