export function maskPhoneNumber(phone?: string): string {
  if (!phone) return '';

  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7) return '*'.repeat(digits.length);

  if (digits.length === 12) {
    return `+${digits.slice(0, 3)} ${digits.slice(3, 6)} *** ${digits.slice(-3)}`;
  }

  if (digits.length === 10) {
    return `${digits.slice(0, 4)}***${digits.slice(-3)}`;
  }

  if (digits.length === 9) {
    return `${digits.slice(0, 3)}***${digits.slice(-3)}`;
  }

  return `${digits.slice(0, 3)}***${digits.slice(-3)}`;
}

export function maskEmail(email?: string): string {
  if (!email) return '';
  const [name, domain] = email.trim().split('@');
  if (!name || !domain) return '***@***';
  const visible = name.length <= 2 ? name.slice(0, 1) : name.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(name.length - visible.length, 3))}@${domain}`;
}
