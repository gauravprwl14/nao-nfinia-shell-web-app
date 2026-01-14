/**
 * @fileoverview Provides functions for JWE token decryption, validation, and header verification.
 * @version 1.0.0
 * @since 2025-01-14
 * @description This module handles the decryption side of JWE tokens with comprehensive validation,
 * including protected header verification, JWT claims validation, and proper error handling.
 * @security Production-ready with strict validation and error handling.
 */

import 'dotenv/config';

import * as jose from "jose";
import { logInfo, logError } from "./logger";

/**
 * @typedef {Object} KeyLike
 * @description Type definition representing cryptographic keys used in JOSE operations.
 * @summary Represents CryptoKey or Uint8Array key representations.
 */
type KeyLike = jose.CryptoKey | Uint8Array;

/**
 * @interface EncryptionAlgorithms
 * @description Centralized encryption algorithm configuration for validation.
 * @property {string} jweKeyAlgorithm - JWE key encryption algorithm (e.g., RSA-OAEP-256)
 * @property {string} jweContentAlgorithm - JWE content encryption algorithm (e.g., A256GCM)
 * @property {string} jwsAlgorithm - JWS/JWT signing algorithm (e.g., HS256)
 */
interface EncryptionAlgorithms {
  jweKeyAlgorithm: string;
  jweContentAlgorithm: string;
  jwsAlgorithm: string;
}

/**
 * @interface JweHeader
 * @description Validated JWE protected header structure.
 * @property {string} alg - Key encryption algorithm
 * @property {string} enc - Content encryption algorithm
 * @property {string} apiKey - Client ID from JWT header
 */
interface JweHeader {
  alg: string;
  enc: string;
  apiKey: string;
  [key: string]: unknown;
}

/**
 * @interface DecryptionOptions
 * @description Options for JWE decryption and validation.
 * @property {string} jweToken - The JWE token to decrypt
 * @property {KeyLike | string} privateKey - The private key for JWE decryption (KeyLike object or PEM string)
 * @property {string} apiSecret - The symmetric key for JWT verification
 * @property {string} clientId - The expected client ID
 * @property {EncryptionAlgorithms} algorithms - The encryption algorithms configuration
 */
interface DecryptionOptions {
  jweToken: string;
  privateKey: KeyLike | string;
  apiSecret: string;
  clientId: string;
  algorithms: EncryptionAlgorithms;
}

/**
 * @interface DecryptionResult
 * @description Result of successful JWE decryption and validation.
 * @property {any} payload - The decoded and validated JWT payload
 * @property {JweHeader} header - The validated JWE protected header
 * @property {Record<string, any>} jwtClaims - The standard JWT claims (iat, exp, sub, iss, etc.)
 */
interface DecryptionResult {
  payload: unknown;
  header: JweHeader;
  jwtClaims: {
    iat?: number;
    exp?: number;
    sub?: string;
    iss?: string;
    nbf?: number;
    jti?: string;
    [key: string]: unknown;
  };
}

// --- Helper: Sanitize Sensitive Data for Logging ---
/**
 * @function sanitizeForLogging
 * @description Sanitizes sensitive data from objects before logging.
 * @description Prevents accidental exposure of secrets in logs and log aggregation systems.
 * @param {unknown} obj - The object to sanitize.
 * @returns {unknown} The sanitized object with sensitive fields redacted.
 * @privateRemarks Redacts fields containing: secret, password, token, key, ciphertext, plaintext.
 */
const sanitizeForLogging = (obj: unknown): unknown => {
  const sensitiveFields = [
    "secret",
    "password",
    "token",
    "apiSecret",
    "privateKey",
    "clientSecret",
    "key",
    "ciphertext",
    "plaintext",
  ];

  if (typeof obj !== "object" || obj === null) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeForLogging(item));
  }

  const sanitized: Record<string, unknown> = { ...obj as Record<string, unknown> };

  for (const field in sanitized) {
    if (
      sensitiveFields.some((sensitive) =>
        field.toLowerCase().includes(sensitive.toLowerCase())
      )
    ) {
      sanitized[field] = "***REDACTED***";
    } else if (typeof sanitized[field] === "object") {
      sanitized[field] = sanitizeForLogging(sanitized[field]);
    }
  }

  return sanitized;
};

// --- Helper: Validate JWE Protected Header ---
/**
 * @function validateJweHeader
 * @description Validates the JWE protected header for expected structure and values.
 * @description Ensures header matches configuration and expected client ID.
 * @param {JweHeader} header - The decoded JWE protected header.
 * @param {string} expectedClientId - The expected client ID.
 * @param {EncryptionAlgorithms} algorithms - The expected encryption algorithms.
 * @throws {Error} If header validation fails.
 * @description Validates:
 * - Key encryption algorithm matches configuration
 * - Content encryption algorithm matches configuration
 * - Client ID (apiKey) matches expected client ID
 */
const validateJweHeader = (
  header: JweHeader,
  expectedClientId: string,
  algorithms: EncryptionAlgorithms
): void => {
  logInfo("Validating JWE protected header", {
    clientId: expectedClientId,
  });

  // Validate key encryption algorithm
  if (header.alg !== algorithms.jweKeyAlgorithm) {
    const errorMsg = `Invalid JWE key encryption algorithm: expected ${algorithms.jweKeyAlgorithm}, got ${header.alg}`;
    logError("Algorithm mismatch in JWE header", new Error(errorMsg), {
      expected: algorithms.jweKeyAlgorithm,
      received: header.alg,
    });
    throw new Error(errorMsg);
  }

  // Validate content encryption algorithm
  if (header.enc !== algorithms.jweContentAlgorithm) {
    const errorMsg = `Invalid JWE content encryption algorithm: expected ${algorithms.jweContentAlgorithm}, got ${header.enc}`;
    logError("Content algorithm mismatch in JWE header", new Error(errorMsg), {
      expected: algorithms.jweContentAlgorithm,
      received: header.enc,
    });
    throw new Error(errorMsg);
  }

  // Validate client ID in custom apiKey header
  if (header.apiKey !== expectedClientId) {
    const errorMsg = `Client ID mismatch in JWE header: expected ${expectedClientId}, got ${header.apiKey}`;
    logError("Client ID mismatch in JWE header", new Error(errorMsg), {
      expected: expectedClientId,
      received: header.apiKey,
    });
    throw new Error(errorMsg);
  }

  logInfo("JWE header validation passed", { clientId: expectedClientId });
};

// --- Helper: Extract JWT Claims ---
/**
 * @function extractJwtClaims
 * @description Extracts standard JWT claims from the payload.
 * @param {Record<string, unknown>} payload - The JWT payload object.
 * @returns {Record<string, unknown>} Object containing standard JWT claims.
 */
const extractJwtClaims = (payload: Record<string, unknown>): Record<string, unknown> => {
  return {
    iat: payload.iat,
    exp: payload.exp,
    sub: payload.sub,
    iss: payload.iss,
    nbf: payload.nbf,
    jti: payload.jti,
  };
};

// --- Main Decryption Function ---
/**
 * @function decryptAndValidateJwe
 * @description Decrypts and validates a JWE token through a three-step process:
 * @description 1. Decrypts the JWE using the private key to extract the signed JWT
 * @description 2. Validates the JWE protected header for algorithm and client ID consistency
 * @description 3. Verifies the JWT signature and claims using the API secret
 * @param {DecryptionOptions} options - The decryption options including token, keys, and configuration.
 * @returns {Promise<DecryptionResult>} A promise resolving to the decryption result containing payload, header, and claims.
 * @throws {Error} If decryption, validation, or verification fails with descriptive error messages.
 * @security Implements strict validation at all stages including:
 * - Protected header verification (algorithm and client ID matching)
 * - JWT claims validation (issuer, subject, expiration, clock skew tolerance)
 * - Comprehensive error handling with specific error categorization
 * @example
 * const result = await decryptAndValidateJwe({
 *   jweToken: encryptedToken,
 *   privateKey: privKey,
 *   apiSecret: secret,
 *   clientId: 'client-123',
 *   algorithms: {
 *     jweKeyAlgorithm: 'RSA-OAEP-256',
 *     jweContentAlgorithm: 'A256GCM',
 *     jwsAlgorithm: 'HS256'
 *   }
 * });
 * console.log(result.payload); // The decoded payload
 */
export const decryptAndValidateJwe = async (
  options: DecryptionOptions
): Promise<DecryptionResult> => {
  const { jweToken, privateKey, apiSecret, clientId, algorithms } = options;
  const operation = "decryptAndValidateJwe";

  try {
    logInfo(`Starting ${operation}`, { clientId });

    // Convert PEM string to KeyLike if needed
    const privateKeyObj: KeyLike = typeof privateKey === 'string'
      ? await importPrivateKeyFromPem(privateKey, algorithms.jweKeyAlgorithm)
      : privateKey;

    // === Step 1: Decode and Validate Protected Header ===
    logInfo("Decoding JWE protected header for validation", { clientId });

    let protectedHeader: JweHeader;
    try {
      protectedHeader = jose.decodeProtectedHeader(jweToken) as JweHeader;

      logInfo("Protected header decoded successfully", {
        clientId,
        header: sanitizeForLogging(protectedHeader),
      });

      // Validate header structure and values
      validateJweHeader(protectedHeader, clientId, algorithms);
    } catch (headerError) {
      const errorMsg =
        headerError instanceof Error ? headerError.message : String(headerError);

      logError("JWE header validation failed", headerError, {
        clientId,
        operation: "header-validation",
      });

      throw new Error(`JWE header validation failed: ${errorMsg}`);
    }

    // === Step 2: Decrypt JWE to Extract Signed JWT ===
    logInfo("Decrypting JWE token to extract signed JWT", { clientId });

    let plaintext: Uint8Array;
    try {
      const decryptResult = await jose.compactDecrypt(jweToken, privateKeyObj);
      plaintext = decryptResult.plaintext;

      logInfo("JWE decryption successful", {
        clientId,
        plaintextSize: plaintext.length,
      });
    } catch (decryptError) {
      const errorMsg =
        decryptError instanceof Error
          ? decryptError.message
          : String(decryptError);
      const errorCode =
        decryptError instanceof Error && "code" in decryptError
          ? String((decryptError as Record<string, unknown>).code)
          : "ERR_JWE_DECRYPTION_FAILED";

      logError("JWE decryption failed", decryptError, {
        clientId,
        operation: "decryption",
        errorCode,
      });

      if (errorCode === "ERR_JWE_DECRYPTION_FAILED") {
        throw new Error("JWE decryption failed: Invalid token or key");
      }

      throw new Error(`JWE decryption failed: ${errorMsg}`);
    }

    // Decode plaintext to JWT string
    const jwt = new TextDecoder().decode(plaintext);

    logInfo("JWT extracted from decrypted JWE", {
      clientId,
      jwtLength: jwt.length,
    });

    // === Step 3: Verify JWT Signature and Claims ===
    logInfo("Verifying JWT signature and validating claims", { clientId });

    let payload: Record<string, unknown>;
    try {
      const verifyResult = await jose.jwtVerify(
        jwt,
        new TextEncoder().encode(apiSecret),
        {
          issuer: clientId,
          subject: clientId,
          clockTolerance: 60, // Allow 60 seconds clock skew
        }
      );

      payload = verifyResult.payload;

      const expiresAt = payload.exp && typeof payload.exp === 'number'
        ? new Date(payload.exp * 1000).toISOString()
        : "N/A";

      logInfo("JWT verified successfully with valid claims", {
        clientId,
        expiresAt,
      });
    } catch (verifyError) {
      const errorMsg =
        verifyError instanceof Error
          ? verifyError.message
          : String(verifyError);
      const errorCode =
        verifyError instanceof Error && "code" in verifyError
          ? String((verifyError as Record<string, unknown>).code)
          : "UNKNOWN";

      logError("JWT verification failed", verifyError, {
        clientId,
        operation: "verification",
        errorCode,
      });

      // Provide specific error messages for common JWT errors
      if (errorCode === "ERR_JWT_EXPIRED") {
        throw new Error("JWT token has expired");
      } else if (errorCode === "ERR_JWS_SIGNATURE_VERIFICATION_FAILED") {
        throw new Error(
          "JWT signature verification failed: Invalid API secret or token"
        );
      } else if (
        errorCode === "ERR_JWT_CLAIM_VALIDATION_FAILED" ||
        errorMsg.includes("issuer")
      ) {
        throw new Error(`JWT claim validation failed: ${errorMsg}`);
      }

      throw new Error(`JWT verification failed: ${errorMsg}`);
    }

    // Extract standard JWT claims for the result
    const jwtClaims = extractJwtClaims(payload);

    logInfo(`${operation} completed successfully`, {
      clientId,
      hasPayload: !!payload,
    });

    return {
      payload,
      header: protectedHeader,
      jwtClaims,
    };
  } catch (error) {
    const errorMsg =
      error instanceof Error ? error.message : String(error);

    logError(`${operation} failed with unexpected error`, error, {
      clientId,
    });

    // Re-throw if already a proper error, otherwise wrap it
    if (error instanceof Error) {
      throw error;
    }

    throw new Error(`${operation} failed: ${errorMsg}`);
  }
};

// --- Convenience Function: Decrypt Only (Without Claims Validation) ---
/**
 * @function decryptJweOnly
 * @description Decrypts a JWE token without verifying the inner JWT signature or claims.
 * @description Useful for inspecting token contents or debugging, but SHOULD NOT be used in production.
 * @param {string} jweToken - The JWE token to decrypt.
 * @param {jose.KeyLike} privateKey - The private key for decryption.
 * @param {EncryptionAlgorithms} algorithms - The encryption algorithms configuration for header validation.
 * @param {string} clientId - The expected client ID.
 * @returns {Promise<{plaintext: string, header: JweHeader}>} The decrypted JWT string and header.
 * @throws {Error} If decryption or header validation fails.
 * @warning This function does NOT verify JWT signature or claims. Use only for debugging/inspection.
 * Always use decryptAndValidateJwe() in production environments.
 */
export const decryptJweOnly = async (
  jweToken: string,
  privateKey: KeyLike,
  algorithms: EncryptionAlgorithms,
  clientId: string
): Promise<{ plaintext: string; header: JweHeader }> => {
  const operation = "decryptJweOnly";

  try {
    logInfo(`Starting ${operation} (debug/inspection only)`, { clientId });

    // Decode and validate header
    const protectedHeader = jose.decodeProtectedHeader(jweToken) as JweHeader;

    logInfo("Protected header decoded", {
      clientId,
      header: sanitizeForLogging(protectedHeader),
    });

    validateJweHeader(protectedHeader, clientId, algorithms);

    // Decrypt JWE
    const { plaintext } = await jose.compactDecrypt(jweToken, privateKey);
    const jwt = new TextDecoder().decode(plaintext);

    logInfo(`${operation} completed`, {
      clientId,
      jwtLength: jwt.length,
    });

    return {
      plaintext: jwt,
      header: protectedHeader,
    };
  } catch (error) {
    const errorMsg =
      error instanceof Error ? error.message : String(error);

    logError(`${operation} failed`, error, { clientId });

    throw new Error(`${operation} failed: ${errorMsg}`);
  }
};

// --- Convenience Function: Import Private Key from PEM ---
/**
 * @function importPrivateKeyFromPem
 * @description Imports a private key from PEM format for use in JWE decryption.
 * @param {string} privateKeyPem - The private key in PEM format.
 * @param {string} algorithm - The algorithm to use with the key (e.g., RSA-OAEP-256).
 * @returns {Promise<KeyLike>} The imported private key.
 * @throws {Error} If key import fails.
 * @example
 * const privateKey = await importPrivateKeyFromPem(pemString, 'RSA-OAEP-256');
 */
export const importPrivateKeyFromPem = async (
  privateKeyPem: string,
  algorithm: string
): Promise<KeyLike> => {
  try {
    logInfo("Importing private key from PEM format", { algorithm });

    const privateKey = await jose.importPKCS8(privateKeyPem, algorithm);

    logInfo("Private key imported successfully", { algorithm });

    return privateKey;
  } catch (error) {
    const errorMsg =
      error instanceof Error ? error.message : String(error);

    logError("Failed to import private key from PEM", error, {
      algorithm,
    });

    throw new Error(
      `Failed to import private key from PEM: ${errorMsg}. Ensure it's in valid PKCS8 format.`
    );
  }
};



const AWS_SECRET = JSON.parse(process.env.NEXT_PUBLIC_AWS_SECRET || '{}')



const encryptedToken = process.env.NEXT_PUBLIC_ENCRYPTED_TOKEN || '';
const privKey = AWS_SECRET.keys?.enc?.privateKey || '';
const secret = AWS_SECRET?.clientSecret
const clientId = AWS_SECRET?.clientId || 'client-123';

async function testDecrypt() {

    const result = await decryptAndValidateJwe({
      jweToken: encryptedToken,
      privateKey: privKey,
      apiSecret: secret,
      clientId: clientId,
      algorithms: {
        jweKeyAlgorithm: 'RSA-OAEP-256',
        jweContentAlgorithm: 'A256GCM',
        jwsAlgorithm: 'HS256'
      }
    });
    console.log(result.payload); // The decoded payload
}


testDecrypt();


