import type { MediaUploadGrant } from '../contracts/generated/gapp-api-v1.ts';
import type { Path, Transport } from './transport.ts';

/**
 * How a chosen photo's bytes reach the store, by one grant. `refused` never says why: a late upload and
 * a changed one look alike to a store. The real one's adapter, with its credential, takes the place of
 * the form below and of nothing else (AC2's brief, D7; P11).
 */
export type Upload = (grant: MediaUploadGrant, bytes: Uint8Array<ArrayBuffer>) => Promise<'sent' | 'refused' | 'no_answer'>;

/** The proof's `composed-serve` takes it there, in development alone. No part of Glow's server does. */
export const UPLOAD_PATH: Path = '/photo-upload';
export const GRANT_HEADER = 'X-Glow-Upload-Grant';
/** One `PUT` of the bytes, with no access token. The grant's reference is a secret, so it is in a header of its own and never in an address. */
export const developmentUpload = (transport: Transport): Upload => async (grant, bytes) => {
  const status = await transport.put(UPLOAD_PATH, { 'Content-Type': 'image/png', [GRANT_HEADER]: grant.grant_ref }, bytes);
  // After a fault of the store's nobody knows whether it has the photo.
  return status === null || status >= 500 ? 'no_answer' : status >= 200 && status < 300 ? 'sent' : 'refused';
};
