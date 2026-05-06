import 'react-native-get-random-values';
import nacl from 'tweetnacl';
import naclUtil from 'tweetnacl-util';
import { HKDF } from '@stablelib/hkdf';
import { SHA256 } from '@stablelib/sha256';

const KEY_INFO = 'wellcare-v1-note-encryption';

let cachedKey = null;
let cachedKeyUserId = null;

function utf8ToBytes(s) {
  return naclUtil.decodeUTF8(s);
}

function bytesToUtf8(b) {
  return naclUtil.encodeUTF8(b);
}

function bytesToBase64(b) {
  return naclUtil.encodeBase64(b);
}

function base64ToBytes(s) {
  return naclUtil.decodeBase64(s);
}

export function deriveKey(userId) {
  if (!userId) throw new Error('deriveKey: userId required');
  if (cachedKey && cachedKeyUserId === userId) return cachedKey;

  const ikm = utf8ToBytes(userId);
  const salt = utf8ToBytes('wellcare-v1-salt:' + userId);
  const info = utf8ToBytes(KEY_INFO);

  const hkdf = new HKDF(SHA256, ikm, salt, info);
  const key = hkdf.expand(nacl.secretbox.keyLength);

  cachedKey = key;
  cachedKeyUserId = userId;
  return key;
}

export function clearCachedKey() {
  cachedKey = null;
  cachedKeyUserId = null;
}

export function encryptString(key, plaintext) {
  if (plaintext == null || plaintext === '') return { ciphertext: null, nonce: null };
  const nonce = nacl.randomBytes(nacl.secretbox.nonceLength);
  const box = nacl.secretbox(utf8ToBytes(plaintext), nonce, key);
  return { ciphertext: bytesToBase64(box), nonce: bytesToBase64(nonce) };
}

export function decryptString(key, ciphertextB64, nonceB64) {
  if (!ciphertextB64 || !nonceB64) return null;
  try {
    const box = base64ToBytes(ciphertextB64);
    const nonce = base64ToBytes(nonceB64);
    const plain = nacl.secretbox.open(box, nonce, key);
    if (!plain) {
      console.warn('[crypto] decryptString: secretbox.open returned null (auth failure or wrong key)');
      return null;
    }
    return bytesToUtf8(plain);
  } catch (e) {
    console.warn('[crypto] decryptString failed', e);
    return null;
  }
}
