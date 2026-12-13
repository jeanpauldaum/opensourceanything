import { createHash, generateKeyPairSync, sign, verify } from 'node:crypto';
import type { ComputeSubmissionPayload, SignedComputeSubmission } from './types.js';

export interface NodeIdentityKeypair {
  nodeId: string;
  publicKeyPem: string;
  privateKeyPem: string;
}

export function sha256Hex(input: string): string {
  return createHash('sha256').update(input, 'utf8').digest('hex');
}

export function hashSubnet(ipAddress: string): string {
  // Normalize IPv4 /24 or IPv6 prefix so two workers on the same home LAN cannot fake independent quorum
  const cleaned = ipAddress.replace('::ffff:', '');
  const parts = cleaned.split('.');
  const prefix = parts.length === 4 ? `${parts[0]}.${parts[1]}.${parts[2]}.0/24` : cleaned.slice(0, 16);
  return sha256Hex(`osa-subnet:${prefix}`).slice(0, 16);
}

export function canonicalizePayload(payload: ComputeSubmissionPayload): string {
  return JSON.stringify(payload, Object.keys(payload).sort());
}

export function generateEd25519Identity(): NodeIdentityKeypair {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519', {
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
  });
  const nodeId = `node-${sha256Hex(publicKey).slice(0, 12)}`;
  return { nodeId, publicKeyPem: publicKey, privateKeyPem: privateKey };
}

export function signComputeSubmission(
  payload: ComputeSubmissionPayload,
  privateKeyPem: string
): SignedComputeSubmission {
  const canonical = canonicalizePayload(payload);
  const payloadSha256 = sha256Hex(canonical);
  const signatureBuffer = sign(null, Buffer.from(payloadSha256, 'utf8'), privateKeyPem);
  return {
    payload,
    payloadSha256,
    signatureBase64: signatureBuffer.toString('base64')
  };
}

export function verifySignedSubmission(submission: SignedComputeSubmission): {
  valid: boolean;
  reason?: string;
} {
  if (!submission.payload.dcoAccepted) {
    return { valid: false, reason: 'Developer Certificate of Origin (DCO) & Clean-Room pledge not accepted.' };
  }
  const expectedNodeId = `node-${sha256Hex(submission.payload.publicKeyPem).slice(0, 12)}`;
  if (submission.payload.nodeId !== expectedNodeId) {
    return { valid: false, reason: 'nodeId does not match Ed25519 public key fingerprint.' };
  }
  const canonical = canonicalizePayload(submission.payload);
  const computedHash = sha256Hex(canonical);
  if (computedHash !== submission.payloadSha256) {
    return { valid: false, reason: 'Payload SHA-256 mismatch.' };
  }
  try {
    const ok = verify(
      null,
      Buffer.from(computedHash, 'utf8'),
      submission.payload.publicKeyPem,
      Buffer.from(submission.signatureBase64, 'base64')
    );
    return ok ? { valid: true } : { valid: false, reason: 'Invalid Ed25519 signature.' };
  } catch (err) {
    return { valid: false, reason: `Signature verification error: ${(err as Error).message}` };
  }
}
