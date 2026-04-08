/**
 * Normalizes a phone number to the xxx-xxx-xxxx format used by NPWD.
 *
 * Players sometimes dial without hyphens (e.g. "5555551212") which the
 * system would not match against the stored "555-555-1212" format. This
 * function converts the raw input so calls and messages always resolve
 * correctly (issue #1104).
 *
 * Only 10-digit all-numeric strings are transformed; anything else is
 * returned unchanged so existing formatted numbers and edge cases are
 * unaffected.
 */
export function normalizePhoneNumber(input: string): string {
  if (!input) return input;
  const stripped = input.replace(/-/g, '').trim();
  if (/^\d{10}$/.test(stripped)) {
    return `${stripped.slice(0, 3)}-${stripped.slice(3, 6)}-${stripped.slice(6)}`;
  }
  return input.trim();
}
