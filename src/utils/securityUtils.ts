import CryptoJS from 'crypto-js';

export function generateHash(text: string, algorithm: string): string {
  switch (algorithm) {
    case 'md5': return CryptoJS.MD5(text).toString();
    case 'sha1': return CryptoJS.SHA1(text).toString();
    case 'sha256': return CryptoJS.SHA256(text).toString();
    case 'sha512': return CryptoJS.SHA512(text).toString();
    default: return CryptoJS.SHA256(text).toString();
  }
}

export function generatePassword(length: number = 16, options: { uppercase?: boolean; lowercase?: boolean; numbers?: boolean; symbols?: boolean } = {}): string {
  const { uppercase = true, lowercase = true, numbers = true, symbols = true } = options;
  
  let chars = '';
  if (uppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (lowercase) chars += 'abcdefghijklmnopqrstuvwxyz';
  if (numbers) chars += '0123456789';
  if (symbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
  
  if (!chars) chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  
  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

export function generateUUID(): string {
  return crypto.randomUUID();
}

export function encryptText(text: string, key: string): string {
  return CryptoJS.AES.encrypt(text, key).toString();
}

export function decryptText(encrypted: string, key: string): string {
  try {
    const decrypted = CryptoJS.AES.decrypt(encrypted, key);
    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch {
    throw new Error('Falha ao descriptografar. Chave inválida.');
  }
}

export function base64Encode(text: string): string {
  return btoa(unescape(encodeURIComponent(text)));
}

export function base64Decode(text: string): string {
  try {
    return decodeURIComponent(escape(atob(text)));
  } catch {
    throw new Error('Base64 inválido');
  }
}

export function urlEncode(text: string): string {
  return encodeURIComponent(text);
}

export function urlDecode(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    throw new Error('URL encoded inválido');
  }
}

export function decodeJWT(token: string) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Token JWT inválido');

    const decodeBase64UrlJson = (part: string) => {
      const normalized = part.replace(/-/g, '+').replace(/_/g, '/');
      const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
      return JSON.parse(base64Decode(padded));
    };

    const header = decodeBase64UrlJson(parts[0]);
    const payload = decodeBase64UrlJson(parts[1]);
    
    return { header, payload, valid: true };
  } catch (e: any) {
    return { valid: false, error: e.message };
  }
}
