import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { FileText, FlaskConical, Lock, Sparkles, Trash2, Upload } from 'lucide-react';
import {
  deriveAuditQueryFromWhitepaper,
  formatPdfByteSize,
  validateWhitepaperPdfPayload,
  type WhitepaperPdfUploadPayload
} from '../data/whitepaperAndFissionAudit.ts';
import {
  MAX_AUDIT_SEARCH_CHARS,
  clampSearchBarDraft,
  validateStrictSearchTickerQuery
} from '../data/inputGuardrails.ts';

interface WhitepaperAuditPanelProps {
  isAuthenticated: boolean;
  userEmail: string | null;
  isAdminSession: boolean;
  authBusy: boolean;
  isAuditing: boolean;
  strictCreditLock: boolean;
  dailyQuotaRemaining: number;
  dailyQuotaUnlimited: boolean;
  onSignIn: () => void;
  onLaunchWhitepaperAudit: (params: {
    query: string;
    whitepaperPdf: WhitepaperPdfUploadPayload;
    sandbox: true;
  }) => void;
}

export function WhitepaperAuditPanel({
  isAuthenticated,
  userEmail,
  isAdminSession,
  authBusy,
  isAuditing,
  strictCreditLock,
  dailyQuotaRemaining,
  dailyQuotaUnlimited,
  onSignIn,
  onLaunchWhitepaperAudit
}: WhitepaperAuditPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedPdf, setSelectedPdf] = useState<WhitepaperPdfUploadPayload | null>(null);
  const [tickerHint, setTickerHint] = useState('');
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [readingFile, setReadingFile] = useState(false);

  const handleFileObject = (file: File | null | undefined) => {
    if (!file) return;
    setFileError(null);

    if (file.size > 15 * 1024 * 1024) {
      const mb = (file.size / (1024 * 1024)).toFixed(1);
      setSelectedPdf(null);
      setFileError(`PDF whitepaper is ${mb} MB — maximum allowed size is 15.0 MB.`);
      return;
    }

    setReadingFile(true);
    const reader = new FileReader();
    reader.onload = () => {
      setReadingFile(false);
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const validation = validateWhitepaperPdfPayload({
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        base64Data: dataUrl
      });

      if (!validation.ok) {
        setSelectedPdf(null);
        setFileError(validation.error);
        return;
      }

      setSelectedPdf({
        fileName: validation.sanitizedFileName,
        mimeType: 'application/pdf',
        sizeBytes: validation.estimatedBytes,
        base64Data: validation.cleanBase64
      });
    };
    reader.onerror = () => {
      setReadingFile(false);
      setSelectedPdf(null);
      setFileError('Unable to read the selected PDF file. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handleFileObject(file);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    handleFileObject(file);
  };

  const isLockedByCreditShield = strictCreditLock && !isAdminSession;
  const isOutOfQuota = !dailyQuotaUnlimited && !isAdminSession && dailyQuotaRemaining <= 0;

  const handleSubmit = () => {
    if (!isAuthenticated || !selectedPdf || isAuditing || isLockedByCreditShield || isOutOfQuota) {
      return;
    }
    const trimmedHint = tickerHint.trim();
    if (trimmedHint.length > 0) {
      const hintCheck = validateStrictSearchTickerQuery(trimmedHint);
      if (!hintCheck.ok) {
        setFileError(
          hintCheck.error ||
            `Ticker hint must be at most ${MAX_AUDIT_SEARCH_CHARS} characters (instructions disabled).`
        );
        return;
      }
    }
    const resolvedQuery = deriveAuditQueryFromWhitepaper(trimmedHint, selectedPdf.fileName);
    onLaunchWhitepaperAudit({
      query: resolvedQuery,
      whitepaperPdf: selectedPdf,
      sandbox: true
    });
  };

  if (!isAuthenticated) {
    return (
      <div
        data-testid="whitepaper-audit-locked"
        className="p-4 rounded-2xl bg-[#0B0C0E] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <div className="font-mono text-xs font-bold text-white flex flex-wrap items-center gap-2">
            <FileText className="w-4 h-4 text-[#49EACB]" />
            <span>Builder Sandbox — PDF Whitepaper Audit</span>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/12 border border-amber-400/35 font-mono text-[10px] text-amber-300 flex items-center gap-1">
              <FlaskConical className="w-3 h-3" />
              <span>SIMULATED AS-IF-LIVE</span>
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[10px] text-neutral-300 flex items-center gap-1">
              <Lock className="w-3 h-3 text-[#FACC15]" />
              <span>SIGNED-IN MEMBERS ONLY</span>
            </span>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Upload any unreleased or draft protocol whitepaper (
            <span className="font-mono text-neutral-300">.pdf</span>, up to 15 MB). Simulates the
            design <strong className="text-neutral-200">as if it is alive and running</strong>{' '}
            against all 6 thermodynamic invariants and places it in your Builder Sandbox so you can
            tighten weak points before mainnet release.
          </p>
        </div>

        <button
          type="button"
          disabled={authBusy}
          onClick={onSignIn}
          className="px-4 py-2 rounded-full bg-[#49EACB]/15 hover:bg-[#49EACB]/25 text-[#49EACB] border border-[#49EACB]/45 font-mono text-xs font-bold shrink-0 transition disabled:opacity-50"
        >
          {authBusy ? 'Authenticating...' : 'Sign In to Audit PDF'}
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="whitepaper-audit-unlocked"
      className="p-4 rounded-2xl bg-[#0B0C0E] border border-[#49EACB]/25 space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-mono text-xs font-bold text-white flex flex-wrap items-center gap-2">
            <FileText className="w-4 h-4 text-[#49EACB]" />
            <span>Builder Sandbox — Audit a Protocol PDF Whitepaper</span>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/12 border border-amber-400/35 font-mono text-[10px] text-amber-300 inline-flex items-center gap-1">
              <FlaskConical className="w-3 h-3" />
              <span>SIMULATED AS-IF-LIVE • SANDBOX</span>
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-0.5">
            Signed in as <span className="text-neutral-200 font-mono">{userEmail || 'Member'}</span>
            {' • '}Audits your whitepaper specification as if live and running in production and
            places it in the Builder Sandbox so you can stress-test and tighten unreleased designs.
          </p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        id="whitepaper-pdf-file-input"
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleFileInputChange}
        className="sr-only"
      />

      {!selectedPdf ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragOver(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragOver(false);
          }}
          onDrop={handleDrop}
          className={`rounded-2xl border border-dashed px-4 py-4 transition flex flex-col sm:flex-row items-center justify-between gap-3 ${
            isDragOver
              ? 'border-[#49EACB] bg-[#49EACB]/10'
              : 'border-white/15 bg-[#121418]/70 hover:border-white/25'
          }`}
        >
          <div className="flex items-center gap-3 text-left">
            <div className="w-9 h-9 rounded-xl bg-[#49EACB]/12 border border-[#49EACB]/30 flex items-center justify-center shrink-0">
              <Upload className="w-4 h-4 text-[#49EACB]" />
            </div>
            <div>
              <div className="font-mono text-xs font-semibold text-neutral-100">
                {readingFile
                  ? 'Reading PDF whitepaper...'
                  : 'Drop a protocol whitepaper PDF here, or browse'}
              </div>
              <div className="font-mono text-[11px] text-neutral-400">
                Standard .pdf up to 15.0 MB • Raw PDF is analyzed in memory &amp; never stored raw in
                Firestore
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={readingFile || isAuditing}
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 rounded-full bg-[#121418] hover:bg-[#191E26] border border-white/15 font-mono text-xs font-bold text-[#49EACB] shrink-0 transition disabled:opacity-50"
          >
            Choose PDF Whitepaper
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#121418] border border-[#49EACB]/35 px-3.5 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-4 h-4 text-[#49EACB] shrink-0" />
            <div className="min-w-0">
              <div className="font-mono text-xs font-bold text-white truncate">
                {selectedPdf.fileName}
              </div>
              <div className="font-mono text-[10.5px] text-neutral-400">
                {formatPdfByteSize(selectedPdf.sizeBytes || 0)} • Ready for 6-Invariant Radial
                Fission Audit
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Remove selected PDF whitepaper"
            onClick={() => {
              setSelectedPdf(null);
              setFileError(null);
            }}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}

      {fileError && (
        <div
          role="alert"
          className="px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/30 font-mono text-xs text-red-300"
        >
          {fileError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center pt-0.5">
        <div className="sm:col-span-5">
          <label htmlFor="whitepaper-ticker-hint" className="sr-only">
            Optional ticker or protocol name
          </label>
          <input
            id="whitepaper-ticker-hint"
            type="text"
            maxLength={MAX_AUDIT_SEARCH_CHARS}
            value={tickerHint}
            onChange={(e) => {
              if (fileError) setFileError(null);
              setTickerHint(clampSearchBarDraft(e.target.value));
            }}
            placeholder="Optional ticker hint (max 20 chars)"
            className="w-full rounded-xl bg-[#121418] border border-white/12 px-3 py-2 font-mono text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#49EACB]/60"
          />
        </div>

        <div
          data-testid="whitepaper-sandbox-auto-pill"
          title="PDF whitepaper audits are automatically placed in your local Builder Sandbox and simulated as-if-live without publishing to the shared public archive."
          className="sm:col-span-4 flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-amber-500/10 border border-amber-400/30 font-mono text-[10.5px] text-amber-300 select-none"
        >
          <FlaskConical className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate font-semibold">Auto-Placed in Builder Sandbox</span>
        </div>

        <div className="sm:col-span-3 flex justify-end">
          <button
            type="button"
            disabled={
              !selectedPdf ||
              readingFile ||
              isAuditing ||
              isLockedByCreditShield ||
              isOutOfQuota
            }
            onClick={handleSubmit}
            className="w-full sm:w-auto px-4 py-2 rounded-full bg-[#49EACB] text-[#041713] font-mono text-xs font-bold hover:brightness-110 transition flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {isLockedByCreditShield
                ? 'Unlock Shield First'
                : isOutOfQuota
                ? 'Daily Limit Reached'
                : 'Audit Whitepaper PDF'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
