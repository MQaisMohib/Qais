export function formatPKR(amount: number): string {
  const rounded = Math.round(amount);
  return `Rs. ${rounded.toLocaleString("en-PK")}`;
}

export function toUrduDigits(input: string | number): string {
  const map: Record<string, string> = {
    "0": "۰",
    "1": "۱",
    "2": "۲",
    "3": "۳",
    "4": "۴",
    "5": "۵",
    "6": "۶",
    "7": "۷",
    "8": "۸",
    "9": "۹",
  };
  return String(input).replace(/[0-9]/g, (d) => map[d] ?? d);
}

export function calculateCommission(pricePkr: number, commissionPercent: number) {
  const commission = Math.round((pricePkr * commissionPercent) / 100);
  const poetEarning = pricePkr - commission;
  return { commission, poetEarning };
}
