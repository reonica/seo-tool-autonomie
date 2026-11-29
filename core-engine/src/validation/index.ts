import { readFileSync } from 'node:fs';
import { Ajv, type ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';
import type { MarketPreset, Order, StageOutput, WebsiteProfile } from '../contracts/index.js';
import { AppError } from '../errors.js';
const ajv = new Ajv({ allErrors: true, strict: true, coerceTypes: false, removeAdditional: false });
addFormats.default(ajv);
function load(name: string): ValidateFunction {
  return ajv.compile(JSON.parse(readFileSync(new URL(`../../schemas/${name}.schema.json`, import.meta.url), 'utf8')));
}
const website = load('website'); const order = load('order'); const artifact = load('artifact');
const preset = load('preset');
function check(validator: ValidateFunction, input: unknown): void {
  if (!validator(input)) {
    // Report field/rule, never echo user values (which may be credentials).
    throw new AppError('VALIDATION_ERROR', validator.errors?.map(e => `${e.instancePath || '/'}: ${e.keyword}`).join('; ') ?? 'Invalid input');
  }
}
export function validateProfile(input: unknown): WebsiteProfile {
  check(website, input); const profile = input as WebsiteProfile;
  const url = new URL(profile.domain);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new AppError('INVALID_DOMAIN', 'Domain phải là HTTPS origin, không chứa credentials, path, query hoặc fragment.');
  }
  try { new Intl.DateTimeFormat('en', { timeZone: profile.timezone }); profile.locales.forEach(l => new Intl.Locale(l)); }
  catch { throw new AppError('INVALID_LOCALE', 'Locale hoặc timezone không hợp lệ.'); }
  return structuredClone(profile);
}
export function validateOrder(input: unknown): Order { check(order, input); return structuredClone(input as Order); }
export function validatePreset(input: unknown): MarketPreset {
  check(preset, input); const value = input as MarketPreset;
  try { new Intl.Locale(value.locale); new Intl.DateTimeFormat('en', { timeZone: value.timezone }); }
  catch { throw new AppError('INVALID_LOCALE', 'Locale hoặc timezone không hợp lệ.'); }
  return structuredClone(value);
}
export function validateOutput(input: unknown): StageOutput {
  check(artifact, input);
  let serialized: string | undefined;
  try { serialized = JSON.stringify(input); } catch { throw new AppError('INVALID_ARTIFACT', 'Artifact phải là JSON.'); }
  if (!serialized || Buffer.byteLength(serialized) > 2_000_000) throw new AppError('INVALID_ARTIFACT', 'Artifact vượt giới hạn 2 MB.');
  const roundTrip = JSON.parse(serialized) as StageOutput;
  // Reject values silently omitted/coerced by JSON.stringify: undefined, NaN, functions, etc.
  const inspect = (v: unknown): void => {
    if (v === null || typeof v === 'string' || typeof v === 'boolean') return;
    if (typeof v === 'number' && Number.isFinite(v)) return;
    if (Array.isArray(v)) { v.forEach(inspect); return; }
    if (typeof v === 'object' && v && Object.getPrototypeOf(v) === Object.prototype) { Object.values(v).forEach(inspect); return; }
    throw new AppError('INVALID_ARTIFACT', 'Artifact chỉ nhận giá trị JSON hữu hạn.');
  };
  inspect(input); return roundTrip;
}
