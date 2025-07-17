/**
 * Test script to demonstrate encryption functionality in the browser console
 * Run this in the browser console to see encryption in action
 */

async function testEncryptionInApp() {
  console.log('🔐 Testing Encryption in the App');
  console.log('='.repeat(50));

  try {
    // Step 1: Initialize encryption service
    console.log('1. Initializing encryption service...');
    const initialized = await window.EncryptionService.initialize();

    if (initialized) {
      console.log('✅ Encryption service initialized');
      console.log('Public key loaded:', window.EncryptionService.publicKey);
    } else {
      console.log('❌ Failed to initialize encryption service');
      return;
    }

    // Step 2: Test encryption
    console.log('\n2. Testing API key encryption...');
    const testApiKey = 'test-api-key-12345';
    console.log('Original API key:', testApiKey);

    const encryptedKey = await window.EncryptionService.encryptApiKey(testApiKey);
    console.log('Encrypted API key:', encryptedKey);

    // Step 3: Check encryption status
    console.log('\n3. Encryption service status:');
    const status = window.EncryptionService.getStatus();
    console.log('Status:', status);

    // Step 4: Test with actual API call
    console.log('\n4. Testing with actual API call...');

    const response = await fetch('/api/chat/validate-key', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        encrypted_api_key: encryptedKey,
      }),
    });

    const result = await response.json();
    console.log('API validation result:', result);

    if (result.valid) {
      console.log('✅ Encrypted API key validation successful!');
    } else {
      console.log('❌ Encrypted API key validation failed:', result.message);
    }

    console.log('\n🎉 Encryption test completed successfully!');
  } catch (error) {
    console.error('❌ Encryption test failed:', error);
  }
}

// Function to test encryption with different keys
async function testMultipleKeys() {
  console.log('\n🔄 Testing multiple API keys...');

  const testKeys = ['test-key-1', 'gemini-api-key-12345', 'another-test-key'];

  for (const key of testKeys) {
    try {
      const encrypted = await window.EncryptionService.encryptApiKey(key);
      console.log(`Key: ${key} -> Encrypted: ${encrypted.substring(0, 20)}...`);
    } catch (error) {
      console.error(`Failed to encrypt ${key}:`, error);
    }
  }
}

// Function to show encryption details
function showEncryptionDetails() {
  console.log('\n📊 Encryption Service Details:');
  console.log('Available:', window.EncryptionService.isAvailable());
  console.log(
    'Public Key Length:',
    window.EncryptionService.publicKey ? window.EncryptionService.publicKey.length : 'N/A',
  );
  console.log(
    'Public Key (first 16 chars):',
    window.EncryptionService.publicKey
      ? window.EncryptionService.publicKey.substring(0, 16) + '...'
      : 'N/A',
  );
}

// Two-way encryption test function
async function testTwoWayEncryption() {
  console.log('🔐 Testing Two-Way Encryption');
  console.log('='.repeat(50));

  try {
    // Step 1: Initialize encryption service
    console.log('1. Initializing encryption service...');
    const initialized = await window.EncryptionService.initialize();

    if (!initialized) {
      console.log('❌ Failed to initialize encryption service');
      return;
    }
    console.log('✅ Encryption service initialized');

    // Step 2: Test frontend encryption
    console.log('\n2. Testing frontend encryption...');
    const testApiKey = 'AIzaSyTestKey123456789';
    console.log('Original API key:', testApiKey);

    const encryptedKey = await window.EncryptionService.encryptApiKey(testApiKey);
    console.log('Frontend encrypted:', encryptedKey);

    // Step 3: Test frontend decryption
    console.log('\n3. Testing frontend decryption...');
    const decryptedKey = await window.EncryptionService.decryptApiKey(encryptedKey);
    console.log('Frontend decrypted:', decryptedKey);

    if (decryptedKey === testApiKey) {
      console.log('✅ Frontend encryption/decryption test passed!');
    } else {
      console.log('❌ Frontend encryption/decryption test failed!');
      return;
    }

    // Step 4: Test backend encrypted development key
    console.log('\n4. Testing backend encrypted development key...');
    const response = await fetch('/api/chat/encrypted-development-key');

    if (response.ok) {
      const data = await response.json();
      if (data.success && data.encrypted_key) {
        console.log('✅ Backend encrypted key received');
        console.log('Encrypted key:', data.encrypted_key.substring(0, 20) + '...');

        // Step 5: Test frontend decryption of backend encrypted key
        console.log('\n5. Testing frontend decryption of backend key...');
        const backendDecryptedKey = await window.EncryptionService.decryptApiKey(
          data.encrypted_key,
        );
        console.log(
          'Backend key decrypted:',
          backendDecryptedKey ? backendDecryptedKey.substring(0, 10) + '...' : 'null',
        );

        if (backendDecryptedKey && backendDecryptedKey.startsWith('AIza')) {
          console.log('✅ Backend key decryption successful!');
        } else {
          console.log('❌ Backend key decryption failed!');
        }
      } else {
        console.log('❌ Backend encrypted key not available');
      }
    } else {
      console.log('❌ Failed to get backend encrypted key');
    }

    // Step 6: Test the global decryption function
    console.log('\n6. Testing global decryption function...');
    const globalDecryptedKey = await window.getDecryptedDevelopmentKey();
    console.log('Global function result:', globalDecryptedKey ? 'Available' : 'Not available');

    console.log('\n🎉 Two-way encryption test completed!');
  } catch (error) {
    console.error('❌ Two-way encryption test failed:', error);
  }
}

// Test encrypted storage functionality
async function testEncryptedStorage() {
  console.log('🔐 Testing Encrypted Storage');
  console.log('='.repeat(50));

  try {
    // Step 1: Initialize encryption service
    console.log('1. Initializing encryption service...');
    const initialized = await window.EncryptionService.initialize();

    if (!initialized) {
      console.log('❌ Failed to initialize encryption service');
      return;
    }
    console.log('✅ Encryption service initialized');

    // Step 2: Test saving encrypted API key
    console.log('\n2. Testing encrypted storage...');
    const testApiKey = 'AIzaSyTestStorageKey123456789';
    console.log('Original API key:', testApiKey);

    // Save the API key (this should encrypt it)
    await StorageManager.saveApiKey(testApiKey, 'sessionStorage');
    console.log('✅ API key saved (encrypted)');

    // Step 3: Test retrieving decrypted API key
    console.log('\n3. Testing encrypted retrieval...');
    const retrievedKey = await StorageManager.getApiKey();
    console.log('Retrieved API key:', retrievedKey);

    if (retrievedKey === testApiKey) {
      console.log('✅ Encrypted storage/retrieval test passed!');
    } else {
      console.log('❌ Encrypted storage/retrieval test failed!');
      console.log('Expected:', testApiKey);
      console.log('Got:', retrievedKey);
    }

    // Step 4: Test memory storage
    console.log('\n4. Testing memory storage...');
    await StorageManager.saveApiKey(testApiKey, 'memory');
    const memoryKey = await StorageManager.getApiKey();
    console.log('Memory storage test:', memoryKey === testApiKey ? '✅ Passed' : '❌ Failed');

    // Step 5: Check sessionStorage (should be encrypted)
    console.log('\n5. Checking sessionStorage...');
    const sessionStorageKey = sessionStorage.getItem('gemini_api_key');
    console.log(
      'SessionStorage key (encrypted):',
      sessionStorageKey ? sessionStorageKey.substring(0, 20) + '...' : 'null',
    );
    console.log(
      'Is encrypted:',
      sessionStorageKey && sessionStorageKey !== testApiKey ? '✅ Yes' : '❌ No',
    );

    console.log('\n🎉 Encrypted storage test completed!');
  } catch (error) {
    console.error('❌ Encrypted storage test failed:', error);
  }
}

// Export functions to global scope for easy access
window.testEncryptionInApp = testEncryptionInApp;
window.testMultipleKeys = testMultipleKeys;
window.showEncryptionDetails = showEncryptionDetails;
window.testTwoWayEncryption = testTwoWayEncryption;
window.testEncryptedStorage = testEncryptedStorage;

console.log('🔐 Encryption test functions loaded!');
console.log('Available functions:');
console.log('- testEncryptionInApp() - Run full encryption test');
console.log('- testMultipleKeys() - Test multiple API keys');
console.log('- showEncryptionDetails() - Show encryption service details');
console.log('- testTwoWayEncryption() - Test two-way encryption/decryption');
console.log('- testEncryptedStorage() - Test encrypted storage functionality');
