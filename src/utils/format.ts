/**
 * Display-only currency (INR) and date formatting utilities.
 * Never performs floating-point money math.
 */

export interface FormatINROptions {
  prefix?: string;
  fallback?: string;
}

/**
 * Formats an integer/decimal string or number into Indian numbering format:
 * e.g. 123456 -> "Rs. 1,23,456"
 */
export function formatINR(
  amount: number | string | null | undefined,
  options: FormatINROptions = {},
): string {
  const { prefix = 'Rs. ', fallback = 'Rs. 0' } = options;

  if (amount === null || amount === undefined || amount === '') {
    return fallback;
  }

  const raw = String(amount).trim().replace(/,/g, '');
  if (!/^-?\d+(\.\d+)?$/.test(raw)) {
    return fallback;
  }

  const negative = raw.startsWith('-');
  const unsigned = negative ? raw.slice(1) : raw;
  const [intPart, decPart] = unsigned.split('.');

  let formattedInt: string;
  if (intPart.length <= 3) {
    formattedInt = intPart;
  } else {
    const lastThree = intPart.slice(-3);
    const rest = intPart.slice(0, -3);
    const groupedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    formattedInt = `${groupedRest},${lastThree}`;
  }

  const hasNonZeroDecimals = decPart && /[1-9]/.test(decPart);
  const decimalSuffix = hasNonZeroDecimals ? `.${decPart.slice(0, 2)}` : '';
  const sign = negative ? '-' : '';

  return `${sign}${prefix}${formattedInt}${decimalSuffix}`;
}

export interface FormatDateOptions {
  includeTime?: boolean;
  fallback?: string;
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatDate(
  value: string | number | Date | null | undefined,
  options: FormatDateOptions = {},
): string {
  const { includeTime = false, fallback = '—' } = options;
  if (value === null || value === undefined || value === '') {
    return fallback;
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return fallback;
  }

  const day = String(date.getDate()).padStart(2, '0');
  const month = MONTHS[date.getMonth()];
  const year = date.getFullYear();

  if (!includeTime) {
    return `${day} ${month} ${year}`;
  }

  const hours24 = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;

  return `${day} ${month} ${year}, ${hours12}:${minutes} ${ampm}`;
}
