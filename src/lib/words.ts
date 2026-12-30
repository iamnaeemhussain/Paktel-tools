/* ------------------------------------------------------------------ number to words */
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']

export function below1000(n: number): string {
  const parts: string[] = []
  if (n >= 100) {
    parts.push(`${ONES[Math.floor(n / 100)]} hundred`)
    n %= 100
  }
  if (n >= 20) {
    parts.push(TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ''))
  } else if (n > 0) {
    parts.push(ONES[n])
  }
  return parts.join(' ')
}

export function toWords(n: number): string {
  if (n === 0) return 'zero'
  if (n < 0) return `minus ${toWords(-n)}`
  const groups: { value: number; name: string }[] = [
    { value: 1_000_000_000, name: 'billion' },
    { value: 1_000_000, name: 'million' },
    { value: 1000, name: 'thousand' },
    { value: 1, name: '' },
  ]
  const parts: string[] = []
  let rest = Math.floor(n)
  for (const g of groups) {
    const count = Math.floor(rest / g.value)
    if (count) {
      parts.push(`${below1000(count)}${g.name ? ` ${g.name}` : ''}`)
      rest %= g.value
    }
  }
  return parts.join(' ')
}

export function southAsian(n: number): string {
  if (n === 0) return 'zero'
  const crore = Math.floor(n / 10_000_000)
  const lakh = Math.floor((n % 10_000_000) / 100_000)
  const thousand = Math.floor((n % 100_000) / 1000)
  const rest = n % 1000
  const parts: string[] = []
  if (crore) parts.push(`${toWords(crore)} crore`)
  if (lakh) parts.push(`${toWords(lakh)} lakh`)
  if (thousand) parts.push(`${toWords(thousand)} thousand`)
  if (rest) parts.push(below1000(rest))
  return parts.join(' ')
}

