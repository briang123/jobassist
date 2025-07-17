import os
import base64
import hashlib
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
import secrets
from typing import Optional

class EncryptionService:
    def __init__(self):
        self.secret_key = self._get_or_create_secret()
    
    def _get_or_create_secret(self) -> bytes:
        """Get existing secret or create new one (always 32 raw bytes for AES-256)"""
        import base64
        secret_file = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'encryption_secret.key')

        # In production, use environment variable
        if os.getenv('FLASK_ENV') == 'production':
            env_secret = os.getenv('ENCRYPTION_SECRET')
            if env_secret:
                return self._derive_key_from_secret(env_secret)

        # In development, use file-based secret
        if os.path.exists(secret_file):
            with open(secret_file, 'rb') as f:
                secret = f.read()
            # If not 32 bytes, try to decode from base64 (legacy Fernet key)
            if len(secret) != 32:
                try:
                    decoded = base64.urlsafe_b64decode(secret)
                    if len(decoded) == 32:
                        secret = decoded
                    else:
                        # Not valid, regenerate
                        secret = secrets.token_bytes(32)
                        with open(secret_file, 'wb') as f:
                            f.write(secret)
                except Exception:
                    # Not valid base64, regenerate
                    secret = secrets.token_bytes(32)
                    with open(secret_file, 'wb') as f:
                        f.write(secret)
            return secret
        else:
            # Generate new secret
            secret = secrets.token_bytes(32)
            os.makedirs(os.path.dirname(secret_file), exist_ok=True)
            with open(secret_file, 'wb') as f:
                f.write(secret)
            return secret
    
    def _derive_key_from_secret(self, secret: str) -> bytes:
        """Derive encryption key from secret string"""
        salt = b'jobassist_salt'  # Fixed salt for consistency
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,
            salt=salt,
            iterations=100000,
        )
        derived_key = kdf.derive(secret.encode())
        # Ensure we have exactly 32 bytes for AES-256
        return derived_key[:32]
    
    def encrypt(self, data: str) -> str:
        """Encrypt data and return base64 encoded string"""
        # Generate random IV
        iv = secrets.token_bytes(12)
        
        # Create cipher
        cipher = Cipher(algorithms.AES(self.secret_key), modes.GCM(iv))
        encryptor = cipher.encryptor()
        
        # Encrypt data
        ciphertext = encryptor.update(data.encode()) + encryptor.finalize()
        
        # Combine IV, ciphertext, and tag
        combined = iv + ciphertext + encryptor.tag
        
        # Return base64 encoded result
        return base64.urlsafe_b64encode(combined).decode()
    
    def decrypt(self, encrypted_data: str) -> str:
        """Decrypt base64 encoded encrypted data"""
        try:
            # Decode base64
            combined = base64.urlsafe_b64decode(encrypted_data.encode())
            
            # Extract IV, ciphertext, and tag
            iv = combined[:12]
            tag = combined[-16:]
            ciphertext = combined[12:-16]
            
            # Create cipher
            cipher = Cipher(algorithms.AES(self.secret_key), modes.GCM(iv, tag))
            decryptor = cipher.decryptor()
            
            # Decrypt data
            plaintext = decryptor.update(ciphertext) + decryptor.finalize()
            
            return plaintext.decode()
        except Exception as e:
            raise ValueError(f"Failed to decrypt data: {str(e)}")
    
    def get_public_key(self) -> str:
        """Get public key for frontend encryption"""
        # Return the secret key as hex for frontend use
        return self.secret_key.hex()
    
    def validate_encrypted_data(self, encrypted_data: str) -> bool:
        """Validate that encrypted data can be decrypted"""
        try:
            self.decrypt(encrypted_data)
            return True
        except:
            return False 