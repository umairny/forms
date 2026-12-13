import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, Wand2, X } from 'lucide-react';
import {
  GeneratedKitPayloadSchema,
  type GeneratedKitPayload,
} from '../types/kit';

interface AiKitGeneratorModalProps {
  open: boolean;
  onClose: () => void;
  onGenerated: (payload: GeneratedKitPayload) => void;
}

const NICHE_EXAMPLES = [
  { niche: 'Medspa Botox & Filler', studio: 'Atelier Lumière Medspa' },
  { niche: 'Pet Grooming Studio', studio: 'Velvet Paw Grooming Co.' },
  { niche: 'Tattoo & Piercing Parlor', studio: 'Nocturne Fine Line Atelier' },
  { niche: 'Holistic Facial & Esthetics', studio: 'Solis Skin Sanctuary' },
];

const AESTHETIC_STYLES = [
  'Quiet Luxury Neutral',
  'Modern Clinical',
  'Bold Editorial',
  'Sage Botanical',
  'Soft Blush Minimal',
];

export function AiKitGeneratorModal({
  open,
  onClose,
  onGenerated,
}: AiKitGeneratorModalProps) {
  const [niche, setNiche] = useState('Medspa Botox & Filler');
  const [aestheticStyle, setAestheticStyle] = useState('Modern Clinical');
  const [studioName, setStudioName] = useState('Atelier Lumière Medspa');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isGenerating) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isGenerating, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!niche.trim() || !aestheticStyle.trim() || !studioName.trim()) {
      setErrorMessage('Please complete all three fields before generating.');
      return;
    }

    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/generate-kit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          niche: niche.trim(),
          aestheticStyle: aestheticStyle.trim(),
          studioName: studioName.trim(),
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const serverErr =
          data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
            ? data.error
            : `Request failed with status ${response.status}.`;
        setErrorMessage(serverErr);
        return;
      }

      // Strict client-side Zod validation before touching canvas state
      const validated = GeneratedKitPayloadSchema.safeParse(data);
      if (!validated.success) {
        const firstIssue = validated.error.issues[0];
        setErrorMessage(
          `Received malformed kit payload (${firstIssue?.path.join('.') || 'root'}: ${firstIssue?.message ?? 'invalid structure'}). Canvas state was preserved safely.`,
        );
        return;
      }

      onGenerated(validated.data);
      onClose();
    } catch {
      setErrorMessage(
        'Unable to reach the generation endpoint. Please verify the server is running and try again.',
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B1714]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-generator-title"
      onClick={() => {
        if (!isGenerating) onClose();
      }}
    >
      <div
        className="w-full max-w-xl bg-[#FBF9F6] border border-[#2B2420]/20 shadow-[0_24px_64px_rgba(20,16,12,0.28)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#2B2420]/12 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="ai-generator-title"
              className="text-2xl font-medium text-[#2B2420] leading-tight"
              style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
            >
              AI Studio Kit Generator
            </h2>
            <p className="text-xs text-[#7A6F68] leading-relaxed">
              Generate a complete 4-document BrandKit (intake, waiver, care cards, menu, delivery sheet) plus a ready-to-paste Etsy Listing SEO Pack.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            aria-label="Close modal"
            className="p-1.5 text-[#7A6F68] hover:text-[#2B2420] disabled:opacity-35 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {/* Niche / Business Type */}
          <div className="space-y-2">
            <label
              htmlFor="ai-niche-input"
              className="block text-xs font-medium text-[#2B2420]"
            >
              Niche / Business Type
            </label>
            <input
              id="ai-niche-input"
              type="text"
              required
              disabled={isGenerating}
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder='e.g. "Medspa Botox & Filler", "Pet Grooming Studio"'
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#2B2420]/20 text-[#2B2420] focus:outline-none focus:border-[#2B2420] disabled:opacity-60"
            />
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {NICHE_EXAMPLES.map((ex) => {
                const active = niche === ex.niche;
                return (
                  <button
                    key={ex.niche}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => {
                      setNiche(ex.niche);
                      setStudioName(ex.studio);
                    }}
                    className={`px-2.5 py-1 text-xs border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                      active
                        ? 'border-[#2B2420] bg-[#EFEAE2] text-[#2B2420] font-medium'
                        : 'border-[#2B2420]/15 bg-white text-[#7A6F68] hover:text-[#2B2420] hover:border-[#2B2420]/35'
                    }`}
                  >
                    {ex.niche}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Aesthetic Style */}
          <div className="space-y-2">
            <label
              htmlFor="ai-style-input"
              className="block text-xs font-medium text-[#2B2420]"
            >
              Aesthetic Style
            </label>
            <input
              id="ai-style-input"
              type="text"
              required
              disabled={isGenerating}
              value={aestheticStyle}
              onChange={(e) => setAestheticStyle(e.target.value)}
              placeholder='e.g. "Quiet Luxury Neutral", "Modern Clinical", "Bold Editorial"'
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#2B2420]/20 text-[#2B2420] focus:outline-none focus:border-[#2B2420] disabled:opacity-60"
            />
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {AESTHETIC_STYLES.map((style) => {
                const active = aestheticStyle === style;
                return (
                  <button
                    key={style}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setAestheticStyle(style)}
                    className={`px-2.5 py-1 text-xs border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                      active
                        ? 'border-[#2B2420] bg-[#EFEAE2] text-[#2B2420] font-medium'
                        : 'border-[#2B2420]/15 bg-white text-[#7A6F68] hover:text-[#2B2420] hover:border-[#2B2420]/35'
                    }`}
                  >
                    {style}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Studio Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="ai-studio-input"
              className="block text-xs font-medium text-[#2B2420]"
            >
              Target Studio Name
            </label>
            <input
              id="ai-studio-input"
              type="text"
              required
              disabled={isGenerating}
              value={studioName}
              onChange={(e) => setStudioName(e.target.value)}
              placeholder="e.g. Atelier Lumière Medspa"
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#2B2420]/20 text-[#2B2420] focus:outline-none focus:border-[#2B2420] disabled:opacity-60"
            />
          </div>

          {/* Error Feedback */}
          {errorMessage && (
            <div className="p-3.5 bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-900">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" strokeWidth={1.75} />
              <span className="leading-relaxed">{errorMessage}</span>
            </div>
          )}

          {/* Generating Progress Hint */}
          {isGenerating && (
            <div className="p-3.5 bg-[#EFEAE2] border border-[#2B2420]/15 flex items-center gap-3 text-xs text-[#2B2420]">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={1.75} />
              <span>
                Crafting custom palette, 10 niche studio pages, and 13-tag Etsy SEO pack — validating output with Zod…
              </span>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-[#2B2420]/12 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="px-4 py-2 text-xs font-medium text-[#7A6F68] hover:text-[#2B2420] transition-colors cursor-pointer disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#2B2420] text-[#F8F5F0] hover:bg-[#3F352F] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" strokeWidth={1.75} />
                  Generating Studio Kit…
                </>
              ) : (
                <>
                  <Wand2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  Generate Brand Kit &amp; SEO Pack
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
