import { Capacitor, registerPlugin } from '@capacitor/core'

interface PrintPlugin {
  print(options: { name: string }): Promise<void>
}

/** Native side lives in android/…/PrintPlugin.java (WebView ignores window.print()). */
const NativePrint = registerPlugin<PrintPlugin>('Print')

/**
 * Opens the print dialog for the current page; @media print CSS picks what is printed.
 * In the Android app this is the system dialog, which also offers "Save as PDF".
 */
export async function printPage(jobName: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await NativePrint.print({ name: jobName })
    return
  }
  window.print()
}
