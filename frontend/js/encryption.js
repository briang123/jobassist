/**
 * Frontend Encryption Service
 * Handles API key encryption before transmission to backend
 */

class EncryptionService {
  constructor() {
    this.publicKey = null;
    this.cryptoKey = null;
  }

  /**
   * Initialize encryption service by fetching public key from server
   */
  async initialize() {
    try {
      const response = await fetch('/api/chat/encryption-key');
      const data = await response.json();

      if (data.success) {
        this.publicKey = data.public_key;
        return true;
      } else {
        console.error('Failed to get encryption key:', data.error);
        return false;
      }
    } catch (error) {
      console.error('Error initializing encryption service:', error);
      return false;
    }
  }

  /**
   * Encrypt API key using server's public key
   * @param {string} apiKey - The API key to encrypt
   * @returns {string} - Base64 encoded encrypted data
   */
  async encryptApiKey(apiKey) {
    if (!this.publicKey) {
      throw new Error('Encryption service not initialized');
    }

    try {
      // Convert public key to bytes
      const keyBytes = this._hexToBytes(this.publicKey);

      // Generate a random IV
      const iv = crypto.getRandomValues(new Uint8Array(12));

      // Import the key
      const cryptoKey = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, [
        'encrypt',
      ]);

      // Encrypt the API key
      const encodedApiKey = new TextEncoder().encode(apiKey);
      const encryptedData = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: iv },
        cryptoKey,
        encodedApiKey,
      );

      // Get the tag from the encrypted data
      const encryptedArray = new Uint8Array(encryptedData);
      const tag = encryptedArray.slice(-16); // Last 16 bytes are the tag
      const ciphertext = encryptedArray.slice(0, -16); // Rest is ciphertext

      // Combine IV, ciphertext, and tag (matching backend format)
      const combined = new Uint8Array(iv.length + ciphertext.length + tag.length);
      combined.set(iv);
      combined.set(ciphertext, iv.length);
      combined.set(tag, iv.length + ciphertext.length);

      // Return base64 encoded result
      return btoa(String.fromCharCode(...combined));
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Failed to encrypt API key');
    }
  }

  /**
   * Convert hex string to bytes
   * @param {string} hex - Hex string
   * @returns {Uint8Array} - Byte array
   */
  _hexToBytes(hex) {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < hex.length; i += 2) {
      bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
    }
    return bytes;
  }

  /**
   * Decrypt API key using server's public key
   * @param {string} encryptedData - Base64 encoded encrypted data
   * @returns {string} - Decrypted API key
   */
  async decryptApiKey(encryptedData) {
    if (!this.publicKey) {
      throw new Error('Encryption service not initialized');
    }

    try {
      // Convert public key to bytes
      const keyBytes = this._hexToBytes(this.publicKey);

      // Decode base64
      const combined = new Uint8Array(
        atob(encryptedData)
          .split('')
          .map((char) => char.charCodeAt(0)),
      );

      // Extract IV, ciphertext, and tag
      const iv = combined.slice(0, 12);
      const tag = combined.slice(-16);
      const ciphertext = combined.slice(12, -16);

      // Import the key
      const cryptoKey = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, [
        'decrypt',
      ]);

      // Combine ciphertext and tag for decryption
      const encryptedArray = new Uint8Array(ciphertext.length + tag.length);
      encryptedArray.set(ciphertext);
      encryptedArray.set(tag, ciphertext.length);

      // Decrypt the API key
      const decryptedData = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv },
        cryptoKey,
        encryptedArray,
      );

      // Convert back to string
      return new TextDecoder().decode(decryptedData);
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Failed to decrypt API key');
    }
  }

  /**
   * Check if encryption is available
   * @returns {boolean} - True if encryption is available
   */
  isAvailable() {
    return this.publicKey !== null;
  }

  /**
   * Get encryption status
   * @returns {Object} - Status information
   */
  getStatus() {
    return {
      available: this.isAvailable(),
      publicKey: this.publicKey ? 'loaded' : 'not loaded',
    };
  }
}

// Create global instance
window.EncryptionService = new EncryptionService();
