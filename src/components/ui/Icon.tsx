import {
  Image,
  Images,
  Scaling,
  Minimize2,
  Replace,
  FileImage,
  Contact,
  FileArchive,
  FileText,
  FilePlus2,
  FileOutput,
  Combine,
  Scissors,
  RotateCw,
  AlignLeft,
  TextCursorInput,
  Braces,
  CaseSensitive,
  QrCode,
  Cake,
  Percent,
  CalendarRange,
  Wallet,
  HandCoins,
  Zap,
  Type,
  Calculator,
  Flag,
  Square,
} from 'lucide-react'
import type { LucideProps } from 'lucide-react'
import type { ComponentType } from 'react'

/**
 * Explicit icon registry. Importing `* as lucide` pulls the entire icon set
 * (over 1 MB) into the bundle, so only the icons actually used are registered.
 */
const ICONS: Record<string, ComponentType<LucideProps>> = {
  Image,
  Images,
  Scaling,
  Minimize2,
  Replace,
  FileImage,
  Contact,
  FileArchive,
  FileText,
  FilePlus2,
  FileOutput,
  Combine,
  Scissors,
  RotateCw,
  AlignLeft,
  TextCursorInput,
  Braces,
  CaseSensitive,
  QrCode,
  Cake,
  Percent,
  CalendarRange,
  Wallet,
  HandCoins,
  Zap,
  Type,
  Calculator,
  Flag,
}

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Cmp = ICONS[name] ?? Square
  return <Cmp {...props} />
}
