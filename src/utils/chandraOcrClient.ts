import {
  NBRDocumentData,
  ChallanEntry,
  formatNBRDate,
  parseMarkItDownToNBRData
} from './nbrScriptGenerator';
import { normalizeBengaliDigits } from './clientOcrEngine';

export type ChandraEngineTier =
  | 'datalab-chandra-api'
  | 'chandra-local-cli'
  | 'chandra-vision-hybrid';

export interface ChandraCheckbox {
  label: string;
  checked: boolean;
  section?: string;
}

export interface ChandraFormField {
  key: string;
  value: string;
  isHandwritten?: boolean;
  confidence?: number;
}

export interface ChandraTable {
  title?: string;
  headers: string[];
  rows: string[][];
}

export interface ChandraHandwritingSpan {
  text: string;
  language: 'bn' | 'en' | 'mixed';
  fieldHint?: string;
}

export interface ChandraVatItem {
  invoice_number: string;
  vendor_name: string;
  date: string;
  subtotal: number;
  vat_amount: number;
  total_amount: number;
  bin?: string;
  isHandwritten?: boolean;
}

export interface ChandraNbrPayload {
  documentType?: string;
  taxpayerName?: string;
  vendorName?: string;
  tin?: string;
  bin?: string;
  assessmentYear?: string;
  incomeYear?: string;
  taxZone?: string;
  taxCircle?: string;
  depositingAuthority?: string;
  challans?: ChallanEntry[];
  vatItems?: ChandraVatItem[];
  totalSubtotal?: number;
  totalVat?: number;
  grandTotal?: number;
}

export interface ChandraOcrResult {
  success: boolean;
  engineUsed: ChandraEngineTier;
  engineLabel: string;
  filename: string;
  documentType: string;
  markdown: string;
  html: string;
  json: {
    tables: ChandraTable[];
    formFields: ChandraFormField[];
    checkboxes: ChandraCheckbox[];
    handwritingSpans: ChandraHandwritingSpan[];
    nbrPayload: ChandraNbrPayload;
  };
  stats: {
    tableCount: number;
    checkboxCount: number;
    handwrittenCount: number;
    fieldCount: number;
  };
  error?: string;
}

export interface ChandraStatusResponse {
  datalabApiConfigured: boolean;
  localCliAvailable: boolean;
  visionHybridReady: boolean;
  activePrimaryTier: ChandraEngineTier;
  repoUrl: string;
}

export interface ChandraOcrOptions {
  documentType?: 'auto' | 'mushak_6_3' | 'mushak_9_1' | 'challan' | 'salary_certificate';
  detectCheckboxes?: boolean;
  recognizeHandwriting?: boolean;
  outputFormat?: 'all' | 'markdown' | 'html' | 'json';
}

export async function fetchChandraStatus(): Promise<ChandraStatusResponse | null> {
  try {
    const res = await fetch('/api/ocr/chandra/status');
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function callChandraOcr(
  file: File,
  options: ChandraOcrOptions = {}
): Promise<ChandraOcrResult> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('documentType', options.documentType || 'auto');
  formData.append('detectCheckboxes', String(options.detectCheckboxes ?? true));
  formData.append('recognizeHandwriting', String(options.recognizeHandwriting ?? true));
  formData.append('outputFormat', options.outputFormat || 'all');

  const res = await fetch('/api/ocr/chandra', {
    method: 'POST',
    body: formData
  });

  let data: any = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await res.json().catch(() => null);
  } else {
    const rawText = await res.text().catch(() => '');
    try {
      data = JSON.parse(rawText);
    } catch {
      data = null;
    }
  }

  if (!res.ok || !data?.success) {
    throw new Error(
      data?.error || `Datalab Chandra OCR failed (HTTP ${res.status})`
    );
  }

  return data as ChandraOcrResult;
}

/**
 * Converts a Chandra OCR structured output into NBRDocumentData compatible with
 * NBRMarkupScriptHub and NBR e-Tax / TRMS / Salary Ledger automation scripts.
 */
export function chandraResultToNBRData(result: ChandraOcrResult): NBRDocumentData {
  const normalizedMd = normalizeBengaliDigits(result.markdown || '');
  const mdParsed = normalizedMd ? parseMarkItDownToNBRData(normalizedMd) : { challans: [] };
  const payload = result.json?.nbrPayload || {};

  const payloadChallans: ChallanEntry[] = (payload.challans || []).map((c, idx) => ({
    sl: c.sl ?? idx + 1,
    month: c.month || '',
    depositingAuthority: c.depositingAuthority || payload.depositingAuthority || payload.vendorName || '',
    paymentDocType: c.paymentDocType || 'Challan',
    challanRefNo: normalizeBengaliDigits(c.challanRefNo || c.challanNo || ''),
    challanDate: formatNBRDate(normalizeBengaliDigits(c.challanDate || c.date || '')),
    challanAmount: Number(c.challanAmount) || 0,
    claimedAmount: Number(c.claimedAmount) || Number(c.challanAmount) || 0,
    bankName: c.bankName || '',
    branchName: c.branchName || '',
    remarks: c.remarks || ''
  }));

  const mergedChallans =
    payloadChallans.length > 0 ? payloadChallans : (mdParsed.challans || []);

  return {
    ...mdParsed,
    documentType: payload.documentType || result.documentType || mdParsed.documentType,
    taxpayerName: payload.taxpayerName || mdParsed.taxpayerName,
    vendorName: payload.vendorName || mdParsed.vendorName,
    depositingAuthority: payload.depositingAuthority || mdParsed.depositingAuthority,
    tin: normalizeBengaliDigits(payload.tin || mdParsed.tin || '') || undefined,
    bin: normalizeBengaliDigits(payload.bin || mdParsed.bin || '') || undefined,
    assessmentYear: normalizeBengaliDigits(payload.assessmentYear || mdParsed.assessmentYear || '') || undefined,
    incomeYear: normalizeBengaliDigits(payload.incomeYear || mdParsed.incomeYear || '') || undefined,
    zone: payload.taxZone || mdParsed.zone,
    circle: payload.taxCircle || mdParsed.circle,
    totalAmount: payload.grandTotal ?? mdParsed.totalAmount,
    taxAmount: payload.totalVat ?? mdParsed.taxAmount,
    challans: mergedChallans
  };
}

/**
 * Converts Chandra OCR extracted VAT items, challans, or tables into InvoiceItem[] rows
 * for AllInOneInvoiceOCR batch editor.
 */
export function chandraResultToInvoiceItems(result: ChandraOcrResult): ChandraVatItem[] {
  const payload = result.json?.nbrPayload;
  if (payload?.vatItems && payload.vatItems.length > 0) {
    return payload.vatItems.map((item) => {
      const subtotal = Number(item.subtotal) || 0;
      const vat = Number(item.vat_amount) || 0;
      const total = Number(item.total_amount) || Math.round((subtotal + vat) * 100) / 100;
      return {
        invoice_number: normalizeBengaliDigits(item.invoice_number || ''),
        vendor_name: item.vendor_name || payload.vendorName || payload.depositingAuthority || result.filename,
        date: formatNBRDate(normalizeBengaliDigits(item.date || '')),
        subtotal,
        vat_amount: vat,
        total_amount: total,
        bin: item.bin || payload.bin,
        isHandwritten: item.isHandwritten
      };
    });
  }

  // Fallback to challans if the scanned document is a Treasury / VAT Challan
  if (payload?.challans && payload.challans.length > 0) {
    return payload.challans.map((c, idx) => {
      const amt = Number(c.challanAmount) || Number(c.claimedAmount) || 0;
      return {
        invoice_number: normalizeBengaliDigits(c.challanRefNo || c.challanNo || `CH-${idx + 1}`),
        vendor_name: c.depositingAuthority || payload.depositingAuthority || payload.taxpayerName || result.filename,
        date: formatNBRDate(normalizeBengaliDigits(c.challanDate || c.date || '')),
        subtotal: 0,
        vat_amount: amt,
        total_amount: amt,
        bin: payload.bin
      };
    });
  }

  // Final structured fallback from totals / formFields
  const subtotal = Number(payload?.totalSubtotal) || 0;
  const vat = Number(payload?.totalVat) || 0;
  const total = Number(payload?.grandTotal) || Math.round((subtotal + vat) * 100) / 100;
  const vendor =
    payload?.vendorName ||
    payload?.depositingAuthority ||
    payload?.taxpayerName ||
    result.filename.replace(/\.[^/.]+$/, '');

  return [
    {
      invoice_number: `CHANDRA-${Date.now().toString().slice(-4)}`,
      vendor_name: vendor,
      date: formatNBRDate(new Date().toISOString().slice(0, 10)),
      subtotal,
      vat_amount: vat,
      total_amount: total,
      bin: payload?.bin
    }
  ];
}

/**
 * Generates a 1-click browser console script for NBR Mushak 9.1 / e-VAT or e-Tax
 * directly from Chandra OCR structured fields, checkboxes, and tables.
 */
export function generateChandraMushakOrNbrScript(result: ChandraOcrResult): string {
  const payload = result.json?.nbrPayload || {};
  const checkboxes = result.json?.checkboxes || [];
  const formFields = result.json?.formFields || [];
  const serialized = JSON.stringify(
    {
      source: 'Datalab Chandra OCR (datalab-to/chandra)',
      engineUsed: result.engineUsed,
      documentType: result.documentType,
      nbrPayload: payload,
      formFields,
      checkboxes
    },
    null,
    2
  );

  return `// ============================================================================
// VATX.BD — Datalab Chandra OCR Auto-Fill Script (NBR e-Tax / Mushak 9.1 / VAT)
// Engine: ${result.engineLabel} (${result.engineUsed})
// Source Repo Pattern: https://github.com/datalab-to/chandra
// ============================================================================
(function() {
  const chandra = ${serialized};
  const payload = chandra.nbrPayload || {};

  function setInput(el, val) {
    if (!el || val === undefined || val === null || val === '') return false;
    el.focus();
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (setter) setter.call(el, String(val));
    else el.value = String(val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
    return true;
  }

  let filledCount = 0;
  const fieldMatchers = [
    { regex: /tin|etin/i, value: payload.tin },
    { regex: /bin|vat.*reg/i, value: payload.bin },
    { regex: /taxpayer|assessee|name/i, value: payload.taxpayerName || payload.vendorName },
    { regex: /assessment.*year/i, value: payload.assessmentYear },
    { regex: /authority|employer|vendor|supplier/i, value: payload.depositingAuthority || payload.vendorName },
    { regex: /subtotal|assessable|value/i, value: payload.totalSubtotal },
    { regex: /vat.*amount|tax.*amount/i, value: payload.totalVat },
    { regex: /grand.*total|total.*amount/i, value: payload.grandTotal }
  ];

  document.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]), textarea').forEach((el) => {
    const sig = [el.name, el.id, el.placeholder, el.getAttribute('aria-label')].filter(Boolean).join(' ');
    for (const m of fieldMatchers) {
      if (m.value && m.regex.test(sig)) {
        if (setInput(el, m.value)) filledCount++;
        break;
      }
    }
  });

  // Apply detected Chandra checkboxes to matching portal checkboxes
  (chandra.checkboxes || []).forEach((cb) => {
    const labelText = (cb.label || '').toLowerCase();
    if (!labelText) return;
    document.querySelectorAll('input[type="checkbox"]').forEach((box) => {
      const parentText = (box.closest('label')?.textContent || box.parentElement?.textContent || '').toLowerCase();
      if (parentText.includes(labelText.slice(0, 18))) {
        if (box.checked !== Boolean(cb.checked)) {
          box.click();
          filledCount++;
        }
      }
    });
  });

  console.log('Chandra OCR Auto-Fill complete:', { filledCount, chandra });
  alert('Datalab Chandra OCR Script applied (' + filledCount + ' fields/checkboxes matched). Verify values before submitting.');
})();`;
}
