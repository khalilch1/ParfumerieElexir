import { isEmpty } from "./isEmpty"

type ConvertToLocaleParams = {
  amount: number
  currency_code: string
  minimumFractionDigits?: number
  maximumFractionDigits?: number
  locale?: string
}

/** Format monétaire français : « 1 890 MAD » (décimales uniquement si nécessaires). */
export const convertToLocale = ({
  amount,
  currency_code,
  minimumFractionDigits,
  maximumFractionDigits,
  locale = "fr-FR",
}: ConvertToLocaleParams) => {
  if (!currency_code || isEmpty(currency_code)) return amount.toString()
  const whole = Number.isInteger(amount)
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currency_code,
    currencyDisplay: currency_code.toLowerCase() === "mad" ? "code" : "symbol",
    minimumFractionDigits: minimumFractionDigits ?? (whole ? 0 : 2),
    maximumFractionDigits: maximumFractionDigits ?? 2,
  })
    .format(amount)
    .replace(/\u202f|\u00a0/g, " ")
}
