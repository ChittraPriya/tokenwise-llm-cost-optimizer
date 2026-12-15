import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Lock, Share2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useTokenWise } from '../context/TokenWiseContext';
import { createShareableReport } from '../services/api';
import type { WorkloadInput } from '../shared/types';
import { GradientButton } from './GradientButton';

interface ShareReportDialogProps {
  open: boolean;
  onClose: () => void;
  workloads: WorkloadInput[];
  reportName: string;
}

export const ShareReportDialog: React.FC<ShareReportDialogProps> = ({
  open,
  onClose,
  workloads,
  reportName,
}) => {
  const navigate = useNavigate();
  const { pushToast } = useTokenWise();
  const [isPublishing, setIsPublishing] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [sharePath, setSharePath] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerateLink = async () => {
    setIsPublishing(true);
    try {
      const { id } = await createShareableReport(workloads, reportName);
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify({ workloads, reportName }))));
      const path = `/report/${id}?d=${encodeURIComponent(encoded)}`;
      const fullUrl = `${window.location.origin}${path}`;
      setSharePath(path);
      setShareUrl(fullUrl);
      pushToast({
        type: 'success',
        title: 'Shareable report link ready',
        message: 'Private details such as emails and company names are automatically excluded.',
      });
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Could not publish report',
        message: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setIsPublishing(false);
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    pushToast({ type: 'success', title: 'Report URL copied to clipboard' });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-dialog-title"
            className="relative z-10 w-full max-w-lg rounded-[20px] tw-glass-elevated p-6 space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#8057FF]/18 border border-[#8057FF]/40 flex items-center justify-center text-[#C4B0FF]">
                  <Share2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 id="share-dialog-title" className="font-display text-lg font-bold text-[#F4F7FF]">
                    Share optimization report
                  </h2>
                  <p className="text-xs text-[#A7B4CC]">
                    Generate a clean read-only URL for engineering or finance review.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close share dialog"
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#71809D] hover:text-[#F4F7FF] hover:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-[#080D1B]/75 border border-white/8 p-3.5 flex items-start gap-2.5 text-xs text-[#A7B4CC]">
              <Lock className="w-4 h-4 text-[#27D9A0] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Public reports never display email addresses, API keys, or company identifiers.
              </span>
            </div>

            {!shareUrl ? (
              <div className="flex justify-end gap-3 pt-1">
                <GradientButton variant="secondary" onClick={onClose}>
                  Cancel
                </GradientButton>
                <GradientButton loading={isPublishing} onClick={handleGenerateLink}>
                  Create public report link
                </GradientButton>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    aria-label="Shareable public report link"
                    className="flex-1 h-11 rounded-[12px] bg-[#080D1B] border border-white/12 px-3 text-xs font-mono-num text-[#F4F7FF]"
                  />
                  <GradientButton size="sm" onClick={handleCopy}>
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </GradientButton>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <GradientButton
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      onClose();
                      if (sharePath) navigate(sharePath);
                    }}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Preview public report
                  </GradientButton>
                  <GradientButton variant="ghost" size="sm" onClick={onClose}>
                    Done
                  </GradientButton>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
