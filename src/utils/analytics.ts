/**
 * VATX.BD Google Analytics 4 (GA4) Key Events Suite
 * Measurement ID: G-M5NGB5BX67
 */

declare global {
  interface Window {
    dataLayer: any[];
    gtag?: (...args: any[]) => void;
  }
}

export function trackEvent(name: string, params: Record<string, string | number | boolean> = {}): void {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', name, params);
    }
  } catch (err) {
    console.debug('[Analytics] Event tracking skipped:', name);
  }
}

/**
 * Key Event 1: VAT Calculation
 */
export function trackVatCalculation(amount: number, vatRate: number, vatAmount: number): void {
  trackEvent('vat_calculation', {
    amount: Math.round(amount),
    vat_rate: vatRate,
    vat_amount: Math.round(vatAmount)
  });
}

/**
 * Key Event 2: Salary Treasury Challan Generation
 */
export function trackSalaryChallanGenerate(grade: string, taxDeducted: number): void {
  trackEvent('salary_challan_generate', {
    grade: grade,
    tax_deducted: Math.round(taxDeducted)
  });
}

/**
 * Key Event 3: Mushak 9.1 Export or View
 */
export function trackMushak91Export(section: string): void {
  trackEvent('mushak_91_export', {
    section: section
  });
}

/**
 * Key Event 4: Legal / Tax Consultation Click (WhatsApp / Chamber Call)
 */
export function trackConsultationClick(channel: 'whatsapp' | 'phone' | 'email'): void {
  trackEvent('consultation_click', {
    channel: channel,
    location: 'Chittagong'
  });
}

/**
 * Key Event 5: OCR Document Extraction
 */
export function trackOcrUpload(docType: string): void {
  trackEvent('ocr_upload', {
    doc_type: docType
  });
}
