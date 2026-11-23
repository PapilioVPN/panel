const persianDigits = '۰۱۲۳۴۵۶۷۸۹'
const arabicDigits = '٠١٢٣٤٥٦٧٨٩'

export function asciiDigits(value: string) {
  return value
    .replace(/[۰-۹]/g, digit => String(persianDigits.indexOf(digit)))
    .replace(/[٠-٩]/g, digit => String(arabicDigits.indexOf(digit)))
}

export function localizeDigits(value: string, locale: string) {
  return locale === 'fa' ? value.replace(/[0-9]/g, digit => persianDigits.charAt(Number(digit))) : value
}
