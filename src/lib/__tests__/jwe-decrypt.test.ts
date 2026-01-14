/**
 * @fileoverview Test suite for JWE decryption and validation functionality.
 * @version 1.0.0
 * @since 2025-01-14
 * @description Provides comprehensive tests for the jwe-decrypt module including:
 * - Full encryption/decryption round-trip tests
 * - Header validation tests
 * - JWT claims verification tests
 * - Error handling tests
 */

import {
  decryptAndValidateJwe,
  decryptJweOnly,
  importPrivateKeyFromPem,
} from "../jwe-decrypt";
import { generateSignedAndEncryptedToken } from "../jwe";
import { EnvironmentConfig } from "@/types/config";
import { CombinedPayload } from "@/types/payload";
import * as jose from "jose";

/**
 * @function generateTestKeyPair
 * @description Generates an RSA key pair for testing purposes.
 * @returns {Promise<{publicKey: string, privateKey: string}>} Object containing PEM-formatted public and private keys.
 * @throws {Error} If key generation fails.
 */
async function generateTestKeyPair(): Promise<{
  publicKey: string;
  privateKey: string;
}> {
  const { publicKey, privateKey } = await jose.generateKeyPair("RSA-OAEP-256", {
    modulusLength: 2048,
  });

  const publicKeyPem = await jose.exportSPKI(publicKey);
  const privateKeyPem = await jose.exportPKCS8(privateKey);

  return {
    publicKey: publicKeyPem,
    privateKey: privateKeyPem,
  };
}

/**
 * @function setupTestEnvironment
 * @description Sets up the complete test environment with keys and configuration.
 * @returns {Promise<{config: EnvironmentConfig, privateKey: string}>} Complete test configuration object and private key.
 */
async function setupTestEnvironment(): Promise<{
  config: EnvironmentConfig;
  privateKey: string;
}> {
  console.log("\nSetting up test environment...\n");

  const keyPair = await generateTestKeyPair();
  const testClientSecret = "test-secret-key-for-hmac-signing-12345678";

  const config: EnvironmentConfig = {
    name: "test",
    childDomain: "test.example.com",
    clientId: "test-client-123",
    clientSecret: testClientSecret,
    sharedSecret: testClientSecret,
    keys: {
      sig: {
        publicKey: keyPair.publicKey,
      },
      enc: {
        publicKey: keyPair.publicKey,
      },
    },
    keyEncryptionAlgorithm: "RSA-OAEP-256",
    contentEncryptionAlgorithm: "A256GCM",
    signAlgorithm: "HS256",
    expiredTime: "15m",
  };

  console.log("Test environment ready");
  console.log("   Client ID: " + config.clientId);
  console.log("   JWE Algorithm: " + config.keyEncryptionAlgorithm);
  console.log("   Content Algorithm: " + config.contentEncryptionAlgorithm);
  console.log("   Sign Algorithm: " + config.signAlgorithm + "\n");

  return { config, privateKey: keyPair.privateKey };
}

/**
 * @function testSuccessfulDecryption
 * @description Tests the complete encryption/decryption round-trip with valid data.
 * @param {EnvironmentConfig} config - The test configuration.
 * @param {string} privateKey - The private key for decryption.
 * @returns {Promise<void>}
 * @throws {Error} If test fails.
 */
async function testSuccessfulDecryption(
  config: EnvironmentConfig,
  privateKey: string
): Promise<void> {
  console.log("Test 1: Successful Decryption & Validation");
  console.log("--------------------------------------------------");

  try {
    const now = Math.floor(Date.now() / 1000);
    const testPayload: CombinedPayload = {
      session: {
        id: "session-123",
        issuedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      },
      identityKey: "test-identity-key-456",
      customers: [
        {
          customerId: "customer-789",
          name: {
            first: "John",
            last: "Doe",
          },
          dateOfBirth: "1990-01-01",
          taxId: "123-45-6789",
          ssn: "123456789",
          email: [],
          addresses: [],
          telephones: [],
          tyfoneExtension: {
            nfiniaId: "nfinia-123",
            ownership: "Primary",
            eligibility: {
              type: "CORPORATE_PARTNER",
              employer: "Test Corporation",
            },
            employment: [
              {
                employerName: "Test Corporation",
              },
            ],
            secretIdentifier: "secret-test-123",
            kycDocuments: [],
          },
        },
      ],
      iat: now,
      exp: now + 900,
    };

    console.log("Test payload created with proper structure");

    console.log("\nEncrypting payload...");
    const encryptedToken = await generateSignedAndEncryptedToken({
      payload: testPayload,
      config,
    });

    console.log("Token generated (" + encryptedToken.length + " chars)");
    console.log("   Preview: " + encryptedToken.substring(0, 50) + "...");

    console.log("\nImporting private key...");
    const privKey = await importPrivateKeyFromPem(
      privateKey,
      config.keyEncryptionAlgorithm!
    );
    console.log("Private key imported");

    console.log("\nDecrypting and validating token...");
    const result = await decryptAndValidateJwe({
      jweToken: encryptedToken,
      privateKey: privKey,
      apiSecret: config.clientSecret,
      clientId: config.clientId,
      algorithms: {
        jweKeyAlgorithm: config.keyEncryptionAlgorithm!,
        jweContentAlgorithm: config.contentEncryptionAlgorithm!,
        jwsAlgorithm: config.signAlgorithm,
      },
    });

    console.log("Token decrypted successfully");
    console.log("\nDecrypted payload preview:");
    console.log("   Session ID: " + result.payload.session.id);
    console.log("   Identity Key: " + result.payload.identityKey);
    console.log("   Customer Count: " + result.payload.customers.length);
    console.log("\nJWT Claims:");
    console.log("   Issuer: " + result.jwtClaims.iss);
    console.log("   Subject: " + result.jwtClaims.sub);
    console.log("   Issued At: " + new Date((result.jwtClaims.iat || 0) * 1000).toISOString());
    console.log("   Expires At: " + new Date((result.jwtClaims.exp || 0) * 1000).toISOString());
    console.log("   JWT ID: " + result.jwtClaims.jti);

    console.log("\nTest 1 PASSED\n");
  } catch (error) {
    console.error("\nTest 1 FAILED");
    console.error("Error:", error instanceof Error ? error.message : String(error));
    throw error;
  }
}

/**
 * @function testInvalidClientId
 * @description Tests decryption with mismatched client ID.
 * @param {EnvironmentConfig} config - The test configuration.
 * @param {string} privateKey - The private key for decryption.
 * @param {string} encryptedToken - Pre-encrypted token for testing.
 * @returns {Promise<void>}
 */
async function testInvalidClientId(
  config: EnvironmentConfig,
  privateKey: string,
  encryptedToken: string
): Promise<void> {
  console.log("Test 2: Invalid Client ID");
  console.log("--------------------------------------------------");

  try {
    const privKey = await importPrivateKeyFromPem(
      privateKey,
      config.keyEncryptionAlgorithm!
    );

    await decryptAndValidateJwe({
      jweToken: encryptedToken,
      privateKey: privKey,
      apiSecret: config.clientSecret,
      clientId: "wrong-client-id",
      algorithms: {
        jweKeyAlgorithm: config.keyEncryptionAlgorithm!,
        jweContentAlgorithm: config.contentEncryptionAlgorithm!,
        jwsAlgorithm: config.signAlgorithm,
      },
    });

    console.error("\nTest 2 FAILED - Should have thrown error\n");
    throw new Error("Expected validation to fail with invalid client ID");
  } catch (error) {
    if (error instanceof Error && error.message.includes("Client ID mismatch")) {
      console.log("Correctly rejected invalid client ID");
      console.log("   Error: " + error.message);
      console.log("\nTest 2 PASSED\n");
    } else {
      console.error("\nTest 2 FAILED - Wrong error type");
      throw error;
    }
  }
}

/**
 * @function testInvalidApiSecret
 * @description Tests decryption with incorrect API secret.
 * @param {EnvironmentConfig} config - The test configuration.
 * @param {string} privateKey - The private key for decryption.
 * @param {string} encryptedToken - Pre-encrypted token for testing.
 * @returns {Promise<void>}
 */
async function testInvalidApiSecret(
  config: EnvironmentConfig,
  privateKey: string,
  encryptedToken: string
): Promise<void> {
  console.log("Test 3: Invalid API Secret");
  console.log("--------------------------------------------------");

  try {
    const privKey = await importPrivateKeyFromPem(
      privateKey,
      config.keyEncryptionAlgorithm!
    );

    await decryptAndValidateJwe({
      jweToken: encryptedToken,
      privateKey: privKey,
      apiSecret: "wrong-secret-key-that-will-fail-verification",
      clientId: config.clientId,
      algorithms: {
        jweKeyAlgorithm: config.keyEncryptionAlgorithm!,
        jweContentAlgorithm: config.contentEncryptionAlgorithm!,
        jwsAlgorithm: config.signAlgorithm,
      },
    });

    console.error("\nTest 3 FAILED - Should have thrown error\n");
    throw new Error("Expected validation to fail with invalid API secret");
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("signature verification failed")
    ) {
      console.log("Correctly rejected invalid API secret");
      console.log("   Error: " + error.message);
      console.log("\nTest 3 PASSED\n");
    } else {
      console.error("\nTest 3 FAILED - Wrong error type");
      throw error;
    }
  }
}

/**
 * @function testDecryptOnly
 * @description Tests the decrypt-only function (without JWT verification).
 * @param {EnvironmentConfig} config - The test configuration.
 * @param {string} privateKey - The private key for decryption.
 * @param {string} encryptedToken - Pre-encrypted token for testing.
 * @returns {Promise<void>}
 */
async function testDecryptOnly(
  config: EnvironmentConfig,
  privateKey: string,
  encryptedToken: string
): Promise<void> {
  console.log("Test 4: Decrypt Only (No JWT Verification)");
  console.log("--------------------------------------------------");

  try {
    const privKey = await importPrivateKeyFromPem(
      privateKey,
      config.keyEncryptionAlgorithm!
    );

    const result = await decryptJweOnly(
      encryptedToken,
      privKey,
      {
        jweKeyAlgorithm: config.keyEncryptionAlgorithm!,
        jweContentAlgorithm: config.contentEncryptionAlgorithm!,
        jwsAlgorithm: config.signAlgorithm,
      },
      config.clientId
    );

    console.log("JWE decrypted (JWT not verified)");
    console.log("   JWT length: " + result.plaintext.length + " chars");
    console.log("   JWT preview: " + result.plaintext.substring(0, 50) + "...");
    console.log("\nProtected Header:", JSON.stringify(result.header, null, 2));

    console.log("\nTest 4 PASSED\n");
  } catch (error) {
    console.error("\nTest 4 FAILED");
    console.error("Error:", error instanceof Error ? error.message : String(error));
    throw error;
  }
}

/**
 * @function runAllTests
 * @description Executes all test cases in sequence.
 * @returns {Promise<void>}
 */
async function runAllTests(): Promise<void> {
  console.log("\n==================================================");
  console.log("  JWE DECRYPTION TEST SUITE");
  console.log("==================================================\n");

  try {
    const { config, privateKey } = await setupTestEnvironment();

    const now = Math.floor(Date.now() / 1000);
    const testPayload: CombinedPayload = {
      session: {
        id: "session-123",
        issuedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      },
      identityKey: "test-identity-key-456",
      customers: [
        {
          customerId: "customer-789",
          name: {
            first: "John",
            last: "Doe",
          },
          dateOfBirth: "1990-01-01",
          taxId: "123-45-6789",
          ssn: "123456789",
          email: [],
          addresses: [],
          telephones: [],
          tyfoneExtension: {
            nfiniaId: "nfinia-123",
            ownership: "Primary",
            eligibility: {
              type: "CORPORATE_PARTNER",
              employer: "Test Corporation",
            },
            employment: [
              {
                employerName: "Test Corporation",
              },
            ],
            secretIdentifier: "secret-test-123",
            kycDocuments: [],
          },
        },
      ],
      iat: now,
      exp: now + 900,
    };

    const encryptedToken = await generateSignedAndEncryptedToken({
      payload: testPayload,
      config,
    });

    await testSuccessfulDecryption(config, privateKey);
    await testInvalidClientId(config, privateKey, encryptedToken);
    await testInvalidApiSecret(config, privateKey, encryptedToken);
    await testDecryptOnly(config, privateKey, encryptedToken);

    console.log("==================================================");
    console.log("  ALL TESTS PASSED");
    console.log("==================================================\n");
  } catch (error) {
    console.log("\n==================================================");
    console.log("  TEST SUITE FAILED");
    console.log("==================================================");
    console.error("\nError:", error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

runAllTests();
