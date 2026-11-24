import React, { useState, useRef, useCallback, useEffect } from 'react';
import Tesseract from 'tesseract.js';
import { 
  FileText, 
  Upload, 
  Copy, 
  Check, 
  Download, 
  RotateCcw, 
  Sparkles, 
  Cpu, 
  AlertCircle, 
  Layers, 
  Eye, 
  EyeOff, 
  CheckCircle2, 
  Clock, 
  FileCheck,
  ShieldCheck,
  Zap,
  Info,
  Table2,
  Code2,
  CheckSquare,
  Square,
  PenTool,
  ArrowUpRight,
  FileCode
} from 'lucide-react';
import {
  ChandraOcrResult,
  ChandraStatusResponse,
  callChandraOcr,
  fetchChandraStatus,
  chandraResultToNBRData,
  generateChandraMushakOrNbrScript
} from '../utils/chandraOcrClient';
import { NBRDocumentData } from '../utils/nbrScriptGenerator';

interface OcrToolProps {
  language?: 'en' | 'bn';
  onSendToNbrHub?: (markdown: string, nbrData: NBRDocumentData) => void;
}

type OcrEngineMode = 'standard' | 'enhanced' | 'chandra';
type ChandraOutputTab = 'markdown' | 'tables' | 'json' | 'checkboxes';

export default function OcrTool({ language = 'bn', onSendToNbrHub }: OcrToolProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [preprocessedUrl, setPreprocessedUrl] = useState<string | null>(null);
  const [showPreprocessed, setShowPreprocessed] = useState<boolean>(false);
  
  const [engineMode, setEngineMode] = useState<OcrEngineMode>('chandra');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  
  const [extractedText, setExtractedText] = useState<string>('');
  const [activeEngineUsed, setActiveEngineUsed] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedScript, setCopiedScript] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Datalab Chandra OCR specific state
  const [chandraDocType, setChandraDocType] = useState<'auto' | 'mushak_6_3' | 'mushak_9_1' | 'challan' | 'salary_certificate'>('auto');
  const [chandraDetectCheckboxes, setChandraDetectCheckboxes] = useState<boolean>(true);
  const [chandraRecognizeHandwriting, setChandraRecognizeHandwriting] = useState<boolean>(true);
  const [chandraResult, setChandraResult] = useState<ChandraOcrResult | null>(null);
  const [chandraOutputTab, setChandraOutputTab] = useState<ChandraOutputTab>('markdown');
  const [chandraStatus, setChandraStatus] = useState<ChandraStatusResponse | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchChandraStatus().then((st) => {
      if (st) setChandraStatus(st);
    });
  }, []);

  // Preprocess image on HTML Canvas: Grayscale + High Contrast for enhanced Bengali script accuracy
  const preprocessImage = useCallback(async (imageSrc: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(imageSrc);
            return;
          }

          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          ctx.drawImage(img, 0, 0);

          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgData.data;

          // Contrast multiplier factor (contrast value = 50)
          const contrast = 50;
          const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));

          for (let i = 0; i < data.length; i += 4) {
            // Perceptual Luminance formula for Bengali handwriting & print ink
            const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            
            // Contrast stretching
            const contrasted = factor * (gray - 128) + 128;
            const clamped = Math.min(255, Math.max(0, contrasted));

            data[i] = clamped;     // Red
            data[i + 1] = clamped; // Green
            data[i + 2] = clamped; // Blue
          }

          ctx.putImageData(imgData, 0, 0);
          resolve(canvas.toDataURL('image/png'));
        } catch (e) {
          console.warn('Canvas preprocessing fallback:', e);
          resolve(imageSrc);
        }
      };
      img.onerror = () => resolve(imageSrc);
      img.src = imageSrc;
    });
  }, []);

  // Handle file selection & validation
  const handleFileChange = useCallback(async (file: File) => {
    setErrorMessage(null);
    setWarningMessage(null);
    setExtractedText('');
    setChandraResult(null);
    setActiveEngineUsed(null);
    setProgress(0);
    setStatusMessage('');

    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    const validImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    const isImage = validImageTypes.includes(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);

    if (!isImage && !isPdf) {
      setErrorMessage(
        language === 'bn' 
          ? 'শুধুমাত্র ছবি (JPG, PNG, WebP) অথবা PDF ফাইল সমর্থন করে।' 
          : 'Only image files (JPG, PNG, WebP) or PDF files are supported.'
      );
      return;
    }

    // 20MB limit for Chandra/PDF, 5MB for standard browser image
    const MAX_SIZE = isPdf || engineMode === 'chandra' ? 20 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setErrorMessage(
        language === 'bn'
          ? `ফাইলের সাইজ সীমা (${isPdf || engineMode === 'chandra' ? '২০MB' : '৫MB'}) অতিক্রম করেছে।`
          : `File size exceeds limit (${isPdf || engineMode === 'chandra' ? '20MB' : '5MB'}).`
      );
      return;
    }

    if (isPdf && engineMode !== 'chandra') {
      setEngineMode('chandra');
      setWarningMessage(
        language === 'bn'
          ? 'PDF ডকুমেন্টের জন্য স্বয়ংক্রিয়ভাবে Datalab Chandra OCR (datalab-to/chandra) মোড সক্রিয় করা হয়েছে।'
          : 'Automatically switched to Datalab Chandra OCR for PDF document layout extraction.'
      );
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);

    if (isImage) {
      try {
        const processed = await preprocessImage(objectUrl);
        setPreprocessedUrl(processed);
      } catch {
        setPreprocessedUrl(objectUrl);
      }
    } else {
      setPreprocessedUrl(null);
    }
  }, [language, preprocessImage, engineMode]);

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  // Run Client-Side Tesseract OCR
  const runTesseractOcr = async (imageInput: string): Promise<string> => {
    setStatusMessage(
      language === 'bn' 
        ? 'ব্রাউজারে Tesseract ওসিআর ইঞ্জিন লোড হচ্ছে (বাংলা + ইংরেজি)...' 
        : 'Loading Tesseract engine in browser (Bangla + English)...'
    );
    setProgress(15);

    const result = await Tesseract.recognize(
      imageInput,
      'ben+eng',
      {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            const pct = Math.round((m.progress || 0) * 100);
            setProgress(Math.max(15, pct));
            setStatusMessage(
              language === 'bn'
                ? `টেক্সট শনাক্তকরণ চলছে (${pct}%)...`
                : `Recognizing text (${pct}%)...`
            );
          } else if (m.status === 'loading tesseract core') {
            setProgress(25);
            setStatusMessage(language === 'bn' ? 'ওসিআর কোর ইঞ্জিন চালু হচ্ছে...' : 'Initializing OCR core...');
          } else if (m.status === 'loading language traineddata') {
            setProgress(40);
            setStatusMessage(language === 'bn' ? 'বাংলা ও ইংরেজি ভাষা ডাটা লোড হচ্ছে...' : 'Loading language models...');
          }
        }
      }
    );

    setProgress(100);
    return result.data.text || '';
  };

  // Main OCR Execution Handler
  const handleStartOcr = async () => {
    if (!selectedFile || !previewUrl) {
      setErrorMessage(
        language === 'bn'
          ? 'অনুগ্রহ করে প্রথমে একটি ছবি আপলোড করুন।'
          : 'Please select or upload an image first.'
      );
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);
    setWarningMessage(null);
    setChandraResult(null);
    setProgress(10);

    const isPdf = selectedFile.type === 'application/pdf' || /\.pdf$/i.test(selectedFile.name);

    if (engineMode === 'chandra') {
      setStatusMessage(
        language === 'bn'
          ? 'Datalab Chandra OCR (datalab-to/chandra) দিয়ে টেবিল, চেকবক্স ও হাতের লেখা বিশ্লেষণ চলছে...'
          : 'Extracting Markdown, HTML tables, checkboxes & handwriting via Datalab Chandra OCR...'
      );
      setProgress(35);

      try {
        const result = await callChandraOcr(selectedFile, {
          documentType: chandraDocType,
          detectCheckboxes: chandraDetectCheckboxes,
          recognizeHandwriting: chandraRecognizeHandwriting,
          outputFormat: 'all'
        });

        setProgress(100);
        setChandraResult(result);
        setExtractedText(result.markdown || '');
        setActiveEngineUsed(result.engineLabel);
        setChandraOutputTab('markdown');
        setStatusMessage(
          language === 'bn'
            ? 'Datalab Chandra OCR সফলভাবে সম্পন্ন হয়েছে!'
            : 'Datalab Chandra OCR completed successfully!'
        );
        setIsProcessing(false);
        return;
      } catch (chandraErr: any) {
        console.warn('Chandra OCR failed:', chandraErr);
        if (isPdf) {
          setErrorMessage(
            chandraErr?.message ||
              (language === 'bn'
                ? 'Chandra OCR PDF প্রসেস করতে ব্যর্থ হয়েছে।'
                : 'Chandra OCR failed to process PDF.')
          );
          setIsProcessing(false);
          return;
        }
        setWarningMessage(
          language === 'bn'
            ? `Chandra OCR সার্ভার ব্যর্থ হয়েছে (${chandraErr?.message || 'ত্রুটি'})। স্বয়ংক্রিয়ভাবে ব্রাউজার Tesseract ওসিআরে রূপান্তর করা হচ্ছে...`
            : `Chandra OCR failed (${chandraErr?.message || 'error'}). Falling back to browser Tesseract OCR...`
        );
        try {
          const targetPreprocessedFallback = preprocessedUrl || (await preprocessImage(previewUrl));
          const fallbackText = await runTesseractOcr(targetPreprocessedFallback);
          setExtractedText(fallbackText);
          setActiveEngineUsed('Standard Tesseract.js (Chandra Fallback)');
        } catch (tessErr: any) {
          setErrorMessage(tessErr?.message || 'OCR failed');
        }
        setIsProcessing(false);
        return;
      }
    }

    setStatusMessage(language === 'bn' ? 'ছবি প্রিপ্রসেস করা হচ্ছে...' : 'Preprocessing image in canvas...');

    // Always use preprocessed image if available for better OCR contrast
    const targetPreprocessed = preprocessedUrl || (await preprocessImage(previewUrl));

    if (engineMode === 'enhanced') {
      // Enhanced OCR (AI: Gemini 2.5 Flash via /api/ocr)
      setStatusMessage(
        language === 'bn' 
          ? 'এআই ভিশন ইঞ্জিনের (Gemini 2.5 Flash) কাছে পাঠানো হচ্ছে...' 
          : 'Sending to Enhanced AI OCR (Gemini 2.5 Flash)...'
      );
      setProgress(30);

      try {
        const formData = new FormData();
        formData.append('image', selectedFile);

        const response = await fetch('/api/ocr', {
          method: 'POST',
          body: formData,
        });

        let data: any = null;
        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          data = await response.json().catch(() => null);
        } else {
          const rawText = await response.text().catch(() => '');
          try {
            data = JSON.parse(rawText);
          } catch {
            data = null;
          }
        }

        if (response.ok && data?.success && data?.text) {
          setProgress(100);
          setStatusMessage(language === 'bn' ? 'এআই ওসিআর সফলভাবে সম্পন্ন!' : 'AI OCR completed successfully!');
          setExtractedText(data.text);
          setActiveEngineUsed('Enhanced (Gemini 2.5 Flash)');
          setIsProcessing(false);
          return;
        } else {
          // Rate limit reached (429) or other AI server failure:
          // Requirement 6: "If the limit is hit or the call fails, show a friendly Bengali message and automatically fall back to Tesseract."
          const friendlyMessage = data?.limitExceeded || response.status === 429
            ? (language === 'bn'
                ? '⚠️ এআই ওসিআরের দৈনিক লিমিট (১০ বার) শেষ হয়েছে। স্বয়ংক্রিয়ভাবে ক্লায়েন্ট-সাইড ফ্রি স্ট্যান্ডার্ড ওসিআর (Tesseract) দিয়ে রূপান্তর করা হচ্ছে...'
                : '⚠️ Daily AI OCR quota reached (10/day). Automatically falling back to Free Standard OCR (Tesseract)...')
            : (language === 'bn'
                ? `⚠️ এআই সার্ভার সাড়া দেয়নি (${data?.error || 'ব্যর্থতা'})। ফ্রি স্ট্যান্ডার্ড ওসিআরে স্বয়ংক্রিয়ভাবে রূপান্তর করা হচ্ছে...`
                : `⚠️ AI OCR failed (${data?.error || 'error'}). Automatically falling back to Standard OCR...`);

          setWarningMessage(friendlyMessage);
          // Fall back to Tesseract
          const fallbackText = await runTesseractOcr(targetPreprocessed);
          setExtractedText(fallbackText);
          setActiveEngineUsed('Standard Tesseract.js (Auto Fallback)');
          setStatusMessage(
            language === 'bn' 
              ? 'স্ট্যান্ডার্ড ওসিআরের মাধ্যমে রূপান্তর সম্পন্ন হয়েছে!' 
              : 'Completed via Standard OCR fallback!'
          );
        }
      } catch (err: any) {
        console.warn('AI OCR call error, falling back to Tesseract:', err);
        setWarningMessage(
          language === 'bn'
            ? '⚠️ এআই রিকোয়েস্ট ব্যর্থ হয়েছে। স্বয়ংক্রিয়ভাবে ক্লায়েন্ট-সাইড ফ্রি ওসিআর (Tesseract) দিয়ে রূপান্তর করা হচ্ছে...'
            : '⚠️ AI call failed. Automatically falling back to client-side Standard OCR...'
        );

        // Fall back to Tesseract
        try {
          const fallbackText = await runTesseractOcr(targetPreprocessed);
          setExtractedText(fallbackText);
          setActiveEngineUsed('Standard Tesseract.js (Auto Fallback)');
          setStatusMessage(
            language === 'bn' 
              ? 'স্ট্যান্ডার্ড ওসিআরের মাধ্যমে রূপান্তর সম্পন্ন হয়েছে!' 
              : 'Completed via Standard OCR fallback!'
          );
        } catch (tessErr: any) {
          setErrorMessage(
            language === 'bn'
              ? `ওসিআর ব্যর্থ হয়েছে: ${tessErr.message || 'অপ্রত্যাশিত সমস্যা'}`
              : `OCR failed: ${tessErr.message || 'Unexpected error'}`
          );
        }
      }
    } else {
      // Standard OCR (Tesseract.js in browser with ben+eng)
      try {
        const text = await runTesseractOcr(targetPreprocessed);
        setExtractedText(text);
        setActiveEngineUsed('Standard Tesseract.js (Client-Side, ben+eng)');
        setStatusMessage(
          language === 'bn' 
            ? 'ওসিআর সফলভাবে সম্পন্ন হয়েছে!' 
            : 'OCR completed successfully!'
        );
      } catch (err: any) {
        console.error('Tesseract Error:', err);
        setErrorMessage(
          language === 'bn'
            ? `ওসিআর ব্যর্থ হয়েছে: ${err.message || 'টেক্সট পড়া সম্ভব হয়নি'}`
            : `OCR recognition failed: ${err.message || 'Unable to recognize text'}`
        );
      }
    }

    setIsProcessing(false);
  };

  // Copy to clipboard
  const handleCopyText = async () => {
    if (!extractedText) return;
    try {
      await navigator.clipboard.writeText(extractedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = extractedText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  // Download active format (.md / .json / .txt)
  const handleDownloadTxt = () => {
    const isJsonTab = chandraResult && chandraOutputTab === 'json';
    const content = isJsonTab
      ? JSON.stringify(chandraResult.json, null, 2)
      : extractedText;
    if (!content) return;
    const ext = isJsonTab ? 'json' : chandraResult ? 'md' : 'txt';
    const mime = isJsonTab ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const baseName = selectedFile?.name ? selectedFile.name.replace(/\.[^/.]+$/, "") : 'ocr_extracted';
    link.download = `${baseName}_${chandraResult ? 'chandra' : 'bangla_ocr'}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyChandraScript = async () => {
    if (!chandraResult) return;
    const script = generateChandraMushakOrNbrScript(chandraResult);
    try {
      await navigator.clipboard.writeText(script);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = script;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2500);
  };

  const handlePushToNbrHub = () => {
    if (!chandraResult && !extractedText) return;
    const md = chandraResult?.markdown || extractedText;
    const nbrData: NBRDocumentData = chandraResult
      ? chandraResultToNBRData(chandraResult)
      : { challans: [] };
    if (onSendToNbrHub) {
      onSendToNbrHub(md, nbrData);
    } else {
      window.dispatchEvent(
        new CustomEvent('openNbrScriptWithChandra', {
          detail: { markdown: md, data: nbrData }
        })
      );
    }
  };

  // Reset tool
  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setPreprocessedUrl(null);
    setShowPreprocessed(false);
    setExtractedText('');
    setChandraResult(null);
    setActiveEngineUsed(null);
    setErrorMessage(null);
    setWarningMessage(null);
    setProgress(0);
    setStatusMessage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const charCount = extractedText.length;
  const wordCount = extractedText.trim() ? extractedText.trim().split(/\s+/).length : 0;
  const lineCount = extractedText ? extractedText.split('\n').length : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-zinc-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider">
              <Zap size={14} className="animate-pulse" />
              {language === 'bn' ? 'সম্পূর্ণ ফ্রি বাংলা ও ইংরেজি ওসিআর' : 'Free Bengali & English OCR'}
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              <FileText className="text-emerald-400" size={32} />
              {language === 'bn' ? 'বাংলা ওসিআর রূপান্তরকারী (OCR Tool)' : 'Bengali OCR Digitizer'}
            </h1>
            <p className="text-sm text-emerald-100/80 max-w-2xl leading-relaxed">
              {language === 'bn'
                ? 'কাগজের চালান, ভ্যাট রসিদ, ট্যাক্স ডকুমেন্ট বা যেকোনো বাংলা ও ইংরেজি ছবি আপলোড করে মুহূর্তেই ডিজিটাল টেক্সটে রূপান্তর করুন। ক্লায়েন্ট-সাইড ব্রাউজার প্রসেসিং—সম্পূর্ণ নিরাপদ ও ফ্রি।'
                : 'Convert scanned receipts, tax certificates, challans, or documents in Bengali and English into editable digital text. Zero server cost, unlimited, and 100% private.'}
            </p>
          </div>

          {/* Engine Selector Toggle */}
          <div className="bg-white/10 backdrop-blur-md p-1.5 rounded-2xl border border-white/20 flex flex-wrap gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setEngineMode('chandra')}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                engineMode === 'chandra'
                  ? 'bg-amber-400 text-zinc-950 shadow-md'
                  : 'text-zinc-200 hover:text-white hover:bg-white/5'
              }`}
            >
              <Layers size={15} />
              <span>{language === 'bn' ? 'Chandra OCR (টেবিল ও চেকবক্স)' : 'Chandra OCR (datalab-to)'}</span>
            </button>
            <button
              type="button"
              onClick={() => setEngineMode('standard')}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                engineMode === 'standard'
                  ? 'bg-emerald-500 text-white shadow-md'
                  : 'text-zinc-200 hover:text-white hover:bg-white/5'
              }`}
            >
              <Cpu size={15} />
              <span>{language === 'bn' ? 'স্ট্যান্ডার্ড (ফ্রি)' : 'Standard (Free)'}</span>
            </button>
            <button
              type="button"
              onClick={() => setEngineMode('enhanced')}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                engineMode === 'enhanced'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-zinc-200 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sparkles size={15} className="text-amber-300" />
              <span>{language === 'bn' ? 'এনহ্যান্সড এআই' : 'Enhanced AI'}</span>
            </button>
          </div>
        </div>

        {/* Engine Explanation Sub-bar */}
        <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between text-xs text-emerald-200/80 gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
            <span>
              {engineMode === 'chandra'
                ? (language === 'bn'
                    ? 'সক্রিয় ইঞ্জিন: Datalab Chandra OCR (datalab-to/chandra) — জটিল টেবিল, মূসক চেকবক্স, হাতের লেখা চালান ও Markdown/HTML/JSON এক্সট্র্যাকশন।'
                    : 'Active Engine: Datalab Chandra OCR (datalab-to/chandra) — Complex tables, NBR checkboxes, handwritten challans & Markdown/HTML/JSON output.')
                : engineMode === 'standard'
                  ? (language === 'bn' 
                      ? 'বর্তমান ইঞ্জিন: Tesseract.js (বাংলা + ইংরেজি) — সরাসরি ব্রাউজারে চলবে, কোনো সার্ভার খরচ নেই।' 
                      : 'Active Engine: Tesseract.js (ben+eng) — Runs client-side in browser, zero server cost.')
                  : (language === 'bn'
                      ? 'বর্তমান ইঞ্জিন: Gemini AI (প্রতি আইপিতে দৈনিক সর্বোচ্চ ১০ বার, শেষ হলে অটো-ফলব্যাক)।'
                      : 'Active Engine: Gemini AI (Max 10 calls/IP/day, automatic Tesseract fallback).')}
            </span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300 font-medium">
            <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
            {engineMode === 'chandra' && chandraStatus ? (
              <span className="font-mono text-[11px]">
                {chandraStatus.datalabApiConfigured
                  ? 'Tier 1: Datalab Cloud API'
                  : chandraStatus.localCliAvailable
                    ? 'Tier 2: Local chandra-ocr CLI'
                    : 'Tier 3: Chandra Vision Hybrid'}
              </span>
            ) : (
              <span>{language === 'bn' ? 'ক্যানভাস প্রিপ্রসেসিং সক্রিয় (গ্রেস্কেল + হাই কনট্রাস্ট)' : 'Canvas Grayscale & Contrast Active'}</span>
            )}
          </div>
        </div>

        {/* Chandra OCR Specific Controls */}
        {engineMode === 'chandra' && (
          <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <label className="text-emerald-200 font-semibold">
                {language === 'bn' ? 'ডকুমেন্টের ধরন:' : 'Document Type:'}
              </label>
              <select
                value={chandraDocType}
                onChange={(e) => setChandraDocType(e.target.value as any)}
                className="bg-zinc-900/80 border border-white/20 text-white rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="auto">{language === 'bn' ? 'স্বয়ংক্রিয় শনাক্তকরণ (Auto)' : 'Auto Detect'}</option>
                <option value="mushak_6_3">{language === 'bn' ? 'মূসক ৬.৩ (ভ্যাট চালান)' : 'Mushak 6.3 (VAT Challan)'}</option>
                <option value="mushak_9_1">{language === 'bn' ? 'মূসক ৯.১ (ভ্যাট রিটার্ন)' : 'Mushak 9.1 (VAT Return)'}</option>
                <option value="challan">{language === 'bn' ? 'ট্রেজারি চালান (হাতে লেখা/প্রিন্টেড)' : 'Treasury Challan (Handwritten/Printed)'}</option>
                <option value="salary_certificate">{language === 'bn' ? 'স্যালারি ট্যাক্স সার্টিফিকেট (ধারা ৮৬)' : 'Salary TDS Certificate (u/s 86)'}</option>
              </select>
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-zinc-200 font-medium">
              <input
                type="checkbox"
                checked={chandraDetectCheckboxes}
                onChange={(e) => setChandraDetectCheckboxes(e.target.checked)}
                className="rounded border-white/30 text-amber-400 focus:ring-amber-400"
              />
              <span>{language === 'bn' ? 'চেকবক্স ও ফর্ম ফিল্ড শনাক্তকরণ' : 'Checkbox & Form Field Detection'}</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-zinc-200 font-medium">
              <input
                type="checkbox"
                checked={chandraRecognizeHandwriting}
                onChange={(e) => setChandraRecognizeHandwriting(e.target.checked)}
                className="rounded border-white/30 text-amber-400 focus:ring-amber-400"
              />
              <span>{language === 'bn' ? 'হাতে লেখা বাংলা/ইংরেজি চালান' : 'Handwritten Bengali/English Challan'}</span>
            </label>
          </div>
        )}
      </div>

      {/* Warnings & Notices */}
      {warningMessage && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-amber-900 text-sm shadow-sm animate-fadeIn">
          <AlertCircle size={20} className="text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold">{language === 'bn' ? 'বিজ্ঞপ্তি / স্বয়ংক্রিয় পরিবর্তন:' : 'Notice / Automatic Fallback:'}</p>
            <p className="text-xs text-amber-800 mt-0.5">{warningMessage}</p>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-rose-900 text-sm shadow-sm animate-fadeIn">
          <AlertCircle size={20} className="text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold">{language === 'bn' ? 'সমস্যা হয়েছে:' : 'Error:'}</p>
            <p className="text-xs text-rose-800 mt-0.5">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Image Upload & Preview (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-zinc-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-zinc-900 text-base flex items-center gap-2">
                <Upload size={18} className="text-emerald-600" />
                {language === 'bn' ? 'ছবি আপলোড করুন' : 'Upload Image'}
              </h3>
              {selectedFile && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs font-bold text-zinc-500 hover:text-rose-600 flex items-center gap-1 transition-colors"
                >
                  <RotateCcw size={14} />
                  {language === 'bn' ? 'নতুন ছবি' : 'Reset'}
                </button>
              )}
            </div>

            {/* Drag & Drop Area */}
            {!previewUrl ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 ${
                  isDragging
                    ? 'border-emerald-500 bg-emerald-50/50 scale-[1.01]'
                    : 'border-zinc-300 hover:border-emerald-400 hover:bg-zinc-50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png, image/jpeg, image/webp, image/jpg, application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileChange(e.target.files[0]);
                    }
                  }}
                />
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-inner">
                  <Upload size={28} />
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-zinc-800 text-sm">
                    {language === 'bn' ? 'এখানে ছবি বা PDF ড্র্যাগ করুন বা ক্লিক করুন' : 'Drag & drop image or PDF here or click'}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {language === 'bn'
                      ? 'সমর্থিত: JPG, PNG, WebP এবং PDF (Chandra মোডে ২০MB পর্যন্ত)'
                      : 'Supports JPG, PNG, WebP & PDF (up to 20MB in Chandra mode)'}
                  </p>
                </div>
                <div className="text-[11px] font-semibold text-zinc-500 flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-emerald-500" />
                  <span>{language === 'bn' ? 'মূসক ৬.৩ · মূসক ৯.১ · হাতে লেখা চালান · স্যালারি সার্টিফিকেট' : 'Mushak 6.3 · Mushak 9.1 · Handwritten Challans · Salary TDS'}</span>
                </div>
              </div>
            ) : (
              /* Image / PDF Preview Area */
              <div className="space-y-3">
                <div className="relative rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-950 aspect-[4/3] flex items-center justify-center group">
                  {selectedFile?.type === 'application/pdf' || /\.pdf$/i.test(selectedFile?.name || '') ? (
                    <div className="text-center p-6 space-y-2 text-zinc-200">
                      <FileText size={44} className="mx-auto text-amber-400" />
                      <p className="font-bold text-sm truncate max-w-[260px]">{selectedFile?.name}</p>
                      <p className="text-xs text-zinc-400">
                        {language === 'bn'
                          ? 'PDF ডকুমেন্ট Chandra OCR-এর জন্য প্রস্তুত'
                          : 'PDF document ready for Datalab Chandra OCR'}
                      </p>
                    </div>
                  ) : (
                    <img
                      src={showPreprocessed && preprocessedUrl ? preprocessedUrl : previewUrl}
                      alt="Document Preview"
                      className="max-h-full max-w-full object-contain"
                    />
                  )}

                  {/* Preprocessed View Toggle Overlay */}
                  {preprocessedUrl && (
                    <button
                      type="button"
                      onClick={() => setShowPreprocessed(!showPreprocessed)}
                      className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-zinc-900/80 backdrop-blur-md text-white text-xs font-bold border border-white/20 hover:bg-zinc-800 flex items-center gap-1.5 shadow-lg transition-all"
                      title={language === 'bn' ? 'প্রি-প্রসেসড ক্যানভাস রূপান্তর দেখুন' : 'Toggle canvas preprocessed image'}
                    >
                      {showPreprocessed ? <EyeOff size={14} /> : <Eye size={14} />}
                      <span>{showPreprocessed ? (language === 'bn' ? 'মূল ছবি' : 'Original') : (language === 'bn' ? 'ক্যানভাস প্রিপ্রসেসড' : 'Preprocessed')}</span>
                    </button>
                  )}

                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-sm text-[11px] font-bold text-white flex items-center gap-1.5">
                    <FileCheck size={12} className="text-emerald-400" />
                    <span>
                      {selectedFile?.type === 'application/pdf'
                        ? 'PDF Document'
                        : showPreprocessed
                          ? (language === 'bn' ? 'গ্রেস্কেল ও হাই-কনট্রাস্ট' : 'Grayscale + Contrast')
                          : (language === 'bn' ? 'মূল ছবি' : 'Original Image')}
                    </span>
                  </div>
                </div>

                {/* File Details */}
                {selectedFile && (
                  <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200/70 flex items-center justify-between text-xs text-zinc-600">
                    <div className="truncate max-w-[200px]">
                      <span className="font-bold text-zinc-800 truncate block">{selectedFile.name}</span>
                      <span className="text-[11px] text-zinc-400 font-mono tabular-nums">{(selectedFile.size / 1024).toFixed(1)} KB · {selectedFile.type || 'document'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-emerald-700 hover:text-emerald-800 font-bold px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 transition-colors"
                    >
                      {language === 'bn' ? 'ফাইল পরিবর্তন' : 'Change'}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png, image/jpeg, image/webp, image/jpg, application/pdf"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFileChange(e.target.files[0]);
                        }
                      }}
                    />
                  </div>
                )}

                {/* Start OCR Button */}
                <button
                  type="button"
                  onClick={handleStartOcr}
                  disabled={isProcessing}
                  className={`w-full py-3.5 px-6 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer ${
                    isProcessing
                      ? 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                      : engineMode === 'chandra'
                        ? 'bg-amber-500 hover:bg-amber-600 text-zinc-950 shadow-amber-200 hover:scale-[1.01]'
                        : engineMode === 'enhanced'
                          ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200 hover:scale-[1.01]'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200 hover:scale-[1.01]'
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-zinc-400 border-t-zinc-700 rounded-full animate-spin" />
                      <span>{language === 'bn' ? 'ওসিআর প্রক্রিয়াধীন...' : 'Processing OCR...'}</span>
                    </>
                  ) : (
                    <>
                      {engineMode === 'chandra' ? <Layers size={18} /> : engineMode === 'enhanced' ? <Sparkles size={18} /> : <Cpu size={18} />}
                      <span>
                        {language === 'bn'
                          ? engineMode === 'chandra'
                            ? 'Datalab Chandra OCR শুরু করুন'
                            : `${engineMode === 'enhanced' ? 'এআই দিয়ে' : 'স্ট্যান্ডার্ড ফ্রি'} ওসিআর শুরু করুন`
                          : engineMode === 'chandra'
                            ? 'Run Datalab Chandra OCR'
                            : `Start ${engineMode === 'enhanced' ? 'Enhanced AI' : 'Standard Free'} OCR`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Quick Guide & Features Card */}
          <div className="bg-emerald-50/60 rounded-3xl p-5 border border-emerald-100 space-y-3">
            <h4 className="font-bold text-emerald-950 text-xs uppercase tracking-wider flex items-center gap-2">
              <Info size={16} className="text-emerald-600" />
              {language === 'bn' ? 'বাংলা ওসিআরের বৈশিষ্ট্য ও সুবিধা' : 'Features & Bengali Preprocessing'}
            </h4>
            <ul className="text-xs text-emerald-900 space-y-2 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                <span><strong>ক্যানভাস অপটিমাইজেশন:</strong> ওসিআর চালানোর আগে স্বয়ংক্রিয়ভাবে ছবিটিকে গ্রেস্কেল ও হাই-কনট্রাস্ট করা হয়, যা বাংলা অক্ষরের সূক্ষ্ম মাত্রা ও ফলা সহজে পড়তে সাহায্য করে।</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                <span><strong>দ্বিভাষিক সমর্থন:</strong> বাংলা ও ইংরেজি উভয় ভাষার মিশ্র লেখা (যেমন ইনভয়েস, ভ্যাট চালান ও মেমো) একসাথে সঠিকভাবে শনাক্ত করে।</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                <span><strong>সম্পূর্ণ আনলিমিটেড:</strong> স্ট্যান্ডার্ড মোডে ব্রাউজারে চলে, ফলে ইন্টারনেটের গতি কম থাকলেও বা কোনো সার্ভার খরচ ছাড়াই যেকোনো সময় ব্যবহারযোগ্য।</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column: Processing Status, Result Textarea & Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-zinc-200/80 shadow-sm flex flex-col h-full min-h-[560px]">
            {/* Header with Title and Copy/Download Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-zinc-100">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-zinc-900 text-base">
                    {language === 'bn' ? 'শনাক্তকৃত টেক্সট ফলাফল' : 'Extracted Text Result'}
                  </h3>
                  {activeEngineUsed && (
                    <span className="px-2 py-0.5 bg-zinc-100 text-zinc-700 font-bold text-[10px] rounded-md border border-zinc-200">
                      {activeEngineUsed}
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500">
                  {language === 'bn' ? 'ফলাফলটি প্রয়োজন অনুযায়ী সম্পাদনা (Edit) করতে পারবেন।' : 'Editable text area. You can modify before copying or downloading.'}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {chandraResult && (
                  <>
                    <button
                      type="button"
                      onClick={handlePushToNbrHub}
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-zinc-950 transition-all flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
                    >
                      <ArrowUpRight size={14} />
                      <span>{language === 'bn' ? 'NBR স্ক্রিপ্ট হাবে পাঠান' : 'Send to NBR Script Hub'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyChandraScript}
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-zinc-900 hover:bg-zinc-800 text-white transition-all flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
                    >
                      {copiedScript ? <Check size={14} className="text-emerald-400" /> : <FileCode size={14} className="text-emerald-400" />}
                      <span>
                        {copiedScript
                          ? (language === 'bn' ? 'স্ক্রিপ্ট কপি হয়েছে!' : 'Script Copied!')
                          : (language === 'bn' ? '১-ক্লিক এনবিআর/মূসক স্ক্রিপ্ট' : '1-Click NBR Script')}
                      </span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={handleCopyText}
                  disabled={!extractedText}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    copied
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : extractedText
                        ? 'bg-zinc-100 hover:bg-zinc-200 text-zinc-800 cursor-pointer'
                        : 'bg-zinc-50 text-zinc-300 cursor-not-allowed'
                  }`}
                  title={language === 'bn' ? 'টেক্সট কপি করুন' : 'Copy text to clipboard'}
                >
                  {copied ? <Check size={14} className="text-white" /> : <Copy size={14} />}
                  <span>{copied ? (language === 'bn' ? 'কপি হয়েছে!' : 'Copied!') : (language === 'bn' ? 'কপি' : 'Copy')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  disabled={!extractedText}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    extractedText
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer'
                      : 'bg-zinc-50 text-zinc-300 cursor-not-allowed'
                  }`}
                >
                  <Download size={14} />
                  <span>
                    {chandraResult && chandraOutputTab === 'json'
                      ? 'JSON'
                      : chandraResult
                        ? '.md'
                        : '.txt'}
                  </span>
                </button>
              </div>
            </div>

            {/* Chandra Structured Intelligence Bar & Format Switcher */}
            {chandraResult && (
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5">
                  <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                    <span className="font-bold text-zinc-900">{chandraResult.documentType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{chandraResult.stats.tableCount} {language === 'bn' ? 'টেবিল' : 'tables'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{chandraResult.stats.checkboxCount} {language === 'bn' ? 'চেকবক্স' : 'checkboxes'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{chandraResult.stats.handwrittenCount} {language === 'bn' ? 'হাতের লেখা' : 'handwritten'}</span>
                  </div>
                  <div className="flex items-center gap-1 bg-zinc-200/70 p-1 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setChandraOutputTab('markdown')}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                        chandraOutputTab === 'markdown' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      Markdown
                    </button>
                    <button
                      type="button"
                      onClick={() => setChandraOutputTab('tables')}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                        chandraOutputTab === 'tables' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      <Table2 size={12} />
                      <span>{language === 'bn' ? 'HTML টেবিল' : 'HTML Tables'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setChandraOutputTab('checkboxes')}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                        chandraOutputTab === 'checkboxes' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      <CheckSquare size={12} />
                      <span>{language === 'bn' ? 'চেকবক্স ও হাতের লেখা' : 'Forms & Ink'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setChandraOutputTab('json')}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold transition whitespace-nowrap cursor-pointer flex items-center gap-1 ${
                        chandraOutputTab === 'json' ? 'bg-white text-zinc-900 shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      <Code2 size={12} />
                      <span>JSON</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Progress Bar (while processing) */}
            {isProcessing && (
              <div className="py-4 space-y-2 animate-fadeIn">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-emerald-700 flex items-center gap-1.5">
                    <Clock size={14} className="animate-spin text-emerald-600" />
                    {statusMessage || (language === 'bn' ? 'ওসিআর প্রক্রিয়াকরণ চলছে...' : 'Processing OCR...')}
                  </span>
                  <span className="text-zinc-600 font-mono tabular-nums">{progress}%</span>
                </div>
                <div className="w-full h-3 bg-zinc-100 rounded-full overflow-hidden border border-zinc-200 p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-600 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Dynamic Output Area */}
            <div className="flex-1 mt-4 relative flex flex-col">
              {chandraResult && chandraOutputTab === 'tables' ? (
                <div className="flex-1 min-h-[360px] max-h-[520px] overflow-y-auto space-y-4 p-4 bg-zinc-50 rounded-2xl border border-zinc-200">
                  {chandraResult.json.tables.length > 0 ? (
                    chandraResult.json.tables.map((tbl, tIdx) => (
                      <div key={tIdx} className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
                        {tbl.title && (
                          <div className="px-3.5 py-2 bg-zinc-100 border-b border-zinc-200 text-xs font-bold text-zinc-800">
                            {tbl.title}
                          </div>
                        )}
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse font-mono tabular-nums">
                            <thead>
                              <tr className="bg-zinc-50 border-b border-zinc-200 text-zinc-700 font-bold">
                                {tbl.headers.map((h, hIdx) => (
                                  <th key={hIdx} className="py-2 px-3 whitespace-nowrap">{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-200">
                              {tbl.rows.map((row, rIdx) => (
                                <tr key={rIdx} className="hover:bg-emerald-50/40">
                                  {row.map((cell, cIdx) => (
                                    <td key={cIdx} className="py-2 px-3 text-zinc-800">{cell}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-xs text-zinc-500">
                      {language === 'bn'
                        ? 'এই ডকুমেন্টে কোনো স্ট্রাকচার্ড টেবিল পাওয়া যায়নি। Markdown ট্যাবে সম্পূর্ণ টেক্সট দেখুন।'
                        : 'No structured tables detected in this document. View full output in the Markdown tab.'}
                    </div>
                  )}
                </div>
              ) : chandraResult && chandraOutputTab === 'checkboxes' ? (
                <div className="flex-1 min-h-[360px] max-h-[520px] overflow-y-auto space-y-4 p-4 bg-zinc-50 rounded-2xl border border-zinc-200 text-xs">
                  {/* Detected Checkboxes */}
                  <div className="bg-white p-4 rounded-xl border border-zinc-200 space-y-2.5">
                    <h4 className="font-bold text-zinc-900 flex items-center gap-2">
                      <CheckSquare size={15} className="text-emerald-600" />
                      <span>{language === 'bn' ? 'শনাক্তকৃত চেকবক্সসমূহ (NBR ফর্ম)' : 'Detected Form Checkboxes'}</span>
                    </h4>
                    {chandraResult.json.checkboxes.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {chandraResult.json.checkboxes.map((cb, idx) => (
                          <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-zinc-50 border border-zinc-200">
                            {cb.checked ? (
                              <CheckSquare size={15} className="text-emerald-600 shrink-0" />
                            ) : (
                              <Square size={15} className="text-zinc-400 shrink-0" />
                            )}
                            <span className={cb.checked ? 'font-bold text-zinc-900' : 'text-zinc-600'}>
                              {cb.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-zinc-500">{language === 'bn' ? 'কোনো চেকবক্স শনাক্ত হয়নি।' : 'No checkboxes detected.'}</p>
                    )}
                  </div>

                  {/* Detected Form Fields */}
                  <div className="bg-white p-4 rounded-xl border border-zinc-200 space-y-2.5">
                    <h4 className="font-bold text-zinc-900 flex items-center gap-2">
                      <FileCheck size={15} className="text-indigo-600" />
                      <span>{language === 'bn' ? 'ফর্ম ফিল্ড ও এনবিআর তথ্য' : 'Extracted Form Fields & NBR Entities'}</span>
                    </h4>
                    {chandraResult.json.formFields.length > 0 ? (
                      <div className="divide-y divide-zinc-100">
                        {chandraResult.json.formFields.map((f, idx) => (
                          <div key={idx} className="py-1.5 flex items-center justify-between gap-4">
                            <span className="text-zinc-600 font-medium">{f.key}</span>
                            <span className="font-mono tabular-nums font-bold text-zinc-900 flex items-center gap-1.5">
                              {f.value}
                              {f.isHandwritten && (
                                <span title="Handwritten" className="inline-flex items-center">
                                  <PenTool size={12} className="text-amber-600" />
                                </span>
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-zinc-500">{language === 'bn' ? 'কোনো ফর্ম ফিল্ড পাওয়া যায়নি।' : 'No key-value form fields extracted.'}</p>
                    )}
                  </div>

                  {/* Handwritten Challan Spans */}
                  <div className="bg-white p-4 rounded-xl border border-zinc-200 space-y-2.5">
                    <h4 className="font-bold text-zinc-900 flex items-center gap-2">
                      <PenTool size={15} className="text-amber-600" />
                      <span>{language === 'bn' ? 'হাতে লেখা বাংলা ও ইংরেজি চালান অংশ' : 'Handwritten Bengali & English Spans'}</span>
                    </h4>
                    {chandraResult.json.handwritingSpans.length > 0 ? (
                      <div className="space-y-2">
                        {chandraResult.json.handwritingSpans.map((hw, idx) => (
                          <div key={idx} className="p-2.5 bg-amber-50/70 border border-amber-200 rounded-lg flex items-center justify-between gap-2">
                            <span className="font-semibold text-zinc-900">{hw.text}</span>
                            <span className="text-[11px] font-mono text-amber-800">
                              {hw.fieldHint ? `${hw.fieldHint} · ` : ''}{hw.language.toUpperCase()}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-zinc-500">{language === 'bn' ? 'কোনো হাতে লেখা অংশ শনাক্ত হয়নি।' : 'No handwritten spans detected.'}</p>
                    )}
                  </div>
                </div>
              ) : chandraResult && chandraOutputTab === 'json' ? (
                <pre className="w-full flex-1 min-h-[360px] max-h-[520px] overflow-auto p-4 bg-zinc-950 text-emerald-300 rounded-2xl border border-zinc-800 font-mono text-xs leading-relaxed">
                  {JSON.stringify(chandraResult.json, null, 2)}
                </pre>
              ) : (
                <textarea
                  value={extractedText}
                  onChange={(e) => setExtractedText(e.target.value)}
                  placeholder={
                    language === 'bn'
                      ? 'ছবি বা PDF আপলোড করে "Datalab Chandra OCR শুরু করুন" বাটনে ক্লিক করুন। এখানে টেবিল, চেকবক্স ও বাংলা/ইংরেজি ফলাফল প্রদর্শিত হবে...'
                      : 'Upload an image or PDF and start OCR. Extracted Markdown, tables, checkboxes, and Bengali/English text will appear here...'
                  }
                  className="w-full flex-1 min-h-[360px] p-4 bg-zinc-50/60 hover:bg-zinc-50 focus:bg-white rounded-2xl border border-zinc-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all font-mono text-sm text-zinc-800 leading-relaxed resize-none outline-none"
                />
              )}

              {/* Text Statistics Footer */}
              <div className="mt-3 pt-3 border-t border-zinc-100 flex flex-wrap items-center justify-between text-xs text-zinc-500 gap-2">
                <div className="flex items-center gap-4 font-mono tabular-nums">
                  <span><strong>{charCount}</strong> {language === 'bn' ? 'বর্ণ' : 'characters'}</span>
                  <span><strong>{wordCount}</strong> {language === 'bn' ? 'শব্দ' : 'words'}</span>
                  <span><strong>{lineCount}</strong> {language === 'bn' ? 'লাইন' : 'lines'}</span>
                </div>

                {extractedText && (
                  <div className="flex items-center gap-3">
                    {!chandraResult && (
                      <button
                        type="button"
                        onClick={handlePushToNbrHub}
                        className="text-emerald-700 hover:text-emerald-800 font-bold transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowUpRight size={13} />
                        <span>{language === 'bn' ? 'NBR স্ক্রিপ্ট হাবে পাঠান' : 'Send to NBR Script Hub'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setExtractedText('');
                        setChandraResult(null);
                      }}
                      className="text-zinc-400 hover:text-rose-600 font-bold transition-colors cursor-pointer"
                    >
                      {language === 'bn' ? 'টেক্সট মুছুন' : 'Clear text'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
