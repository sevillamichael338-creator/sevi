import React, {useEffect, useState} from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Presentation,
  X,
} from 'lucide-react';
import {
  PRESENTATION_SLIDES,
  type PresentationCardItem,
} from '../data/presentationSlides';
import {downloadAppPresentationPptx} from '../services/presentationService';

interface PresentationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CARD_PASTEL_TONES: Record<
  PresentationCardItem['tone'],
  {bg: string; border: string; title: string}
> = {
  lavender: {
    bg: 'bg-[#F3EFFE]',
    border: 'border-[#D7C9FC]',
    title: 'text-[#422E7A]',
  },
  sky: {
    bg: 'bg-[#EFF7FE]',
    border: 'border-[#C5E0FA]',
    title: 'text-[#1E4A73]',
  },
  mint: {
    bg: 'bg-[#EAF8F1]',
    border: 'border-[#BDE7D1]',
    title: 'text-[#1D5E43]',
  },
  peach: {
    bg: 'bg-[#FFF4E8]',
    border: 'border-[#FCE2C4]',
    title: 'text-[#733C17]',
  },
};

const BAR_COLORS = ['#7CB9E8', '#A78BFA', '#74C69D', '#F2B279', '#5D6FB3'];

export const PresentationModal: React.FC<PresentationModalProps> = ({isOpen, onClose}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setSlideIndex((prev) => Math.min(PRESENTATION_SLIDES.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setSlideIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const slide = PRESENTATION_SLIDES[slideIndex];
  const hasRightMedia = Boolean(slide.image || slide.table || slide.chartPreview);

  const handleDownloadPptx = async () => {
    setDownloading(true);
    setDownloadError(null);
    setDownloadSuccess(false);
    try {
      await downloadAppPresentationPptx();
      setDownloadSuccess(true);
      window.setTimeout(() => setDownloadSuccess(false), 4500);
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? err.message
          : 'No se pudo generar el archivo PowerPoint. Intenta nuevamente.'
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#232A3B]/55 p-3 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="presentation-modal-title"
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#E6E0D8] bg-[#FAF7F4] shadow-2xl">
        {/* Top Presentation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E0D8] bg-[#FFFDFB] px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF1FC] text-[#4D5E9E]">
              <Presentation className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="presentation-modal-title"
                className="font-editorial text-base font-semibold text-[#232A3B] sm:text-lg"
              >
                Presentación de la Plataforma (PowerPoint)
              </h2>
              <p className="text-[11px] text-[#5E687E]">
                Recorrido completo por las funciones · Diapositiva {slideIndex + 1} de{' '}
                {PRESENTATION_SLIDES.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPptx}
              disabled={downloading}
              className="inline-flex items-center gap-2 rounded-lg bg-[#5D6FB3] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4B5C9E] disabled:opacity-60 whitespace-nowrap"
            >
              {downloading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Generando .pptx...</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span>Descargar PowerPoint (.pptx)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E6E0D8] bg-[#FFFDFB] p-2 text-[#5E687E] hover:bg-[#F3EFE9] hover:text-[#232A3B]"
              aria-label="Cerrar presentación"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Download feedback */}
        {(downloadSuccess || downloadError) && (
          <div
            className={`border-b px-6 py-2.5 text-xs font-medium ${
              downloadSuccess
                ? 'border-[#BCEAD5] bg-[#EAF8F1] text-[#1D5E43]'
                : 'border-[#F2C9D0] bg-[#FDF1F3] text-[#8B2C3B]'
            }`}
          >
            {downloadSuccess ? (
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#2E8B63]" />
                Presentación descargada como{' '}
                <span className="font-mono">
                  Presentacion_Entrenamiento_Docente_Miguel_Sevilla.pptx
                </span>
                .
              </span>
            ) : (
              <span>{downloadError}</span>
            )}
          </div>
        )}

        {/* Active Slide Stage (16:9 feel inside scrollable container) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <article className="mx-auto max-w-5xl overflow-hidden rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] shadow-xs">
            {/* Top accent strip */}
            <div className="h-1.5 w-full bg-[#5D6FB3]" />

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#5D6FB3]">
                  {slide.tag}
                </span>
                <span className="font-mono text-xs tabular-nums text-[#6E778B]">
                  {String(slideIndex + 1).padStart(2, '0')} /{' '}
                  {String(PRESENTATION_SLIDES.length).padStart(2, '0')}
                </span>
              </div>

              <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#232A3B] sm:text-[1.75rem]">
                {slide.title}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#465066]">{slide.subtitle}</p>
              <p className="mt-3 max-w-4xl text-sm leading-relaxed text-[#3C465C]">
                {slide.summary}
              </p>

              {/* Main Slide Grid */}
              <div
                className={`mt-6 grid gap-5 ${
                  hasRightMedia ? 'lg:grid-cols-12' : 'grid-cols-1'
                }`}
              >
                {/* Cards Column */}
                <div
                  className={
                    hasRightMedia
                      ? 'space-y-3 lg:col-span-6'
                      : 'grid gap-4 sm:grid-cols-2'
                  }
                >
                  {slide.cards.map((card, cIdx) => {
                    const tone = CARD_PASTEL_TONES[card.tone];
                    return (
                      <div
                        key={cIdx}
                        className={`rounded-xl border p-4 ${tone.bg} ${tone.border}`}
                      >
                        <p className={`text-sm font-semibold ${tone.title}`}>{card.title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#293040]">
                          {card.detail}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Right Media Column (Image / Table / Chart) */}
                {hasRightMedia && (
                  <div className="flex flex-col justify-center lg:col-span-6">
                    {slide.image && (
                      <figure className="overflow-hidden rounded-xl border border-[#E6E0D8] bg-[#FAF7F2]">
                        {!imgFailed[slide.id] ? (
                          <img
                            src={slide.image.src}
                            alt={slide.image.alt}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setImgFailed((prev) => ({...prev, [slide.id]: true}))
                            }
                            className="h-60 w-full object-cover sm:h-72"
                          />
                        ) : (
                          <div className="flex h-60 items-center justify-center bg-[#EEF1FC] p-6 text-center text-xs text-[#4D5E9E]">
                            {slide.image.caption}
                          </div>
                        )}
                        <figcaption className="border-t border-[#E6E0D8] bg-[#FFFDFB] px-4 py-2.5 text-xs text-[#5E687E]">
                          {slide.image.caption}
                        </figcaption>
                      </figure>
                    )}

                    {slide.table && (
                      <div className="rounded-xl border border-[#E6E0D8] bg-[#FAF7F2] p-4">
                        <p className="mb-3 text-xs font-semibold text-[#232A3B]">
                          {slide.table.caption}
                        </p>
                        <div className="overflow-x-auto rounded-lg border border-[#E6E0D8] bg-[#FFFDFB]">
                          <table className="w-full text-left text-xs">
                            <thead className="border-b border-[#E6E0D8] bg-[#F3EFE9] font-semibold text-[#232A3B]">
                              <tr>
                                {slide.table.headers.map((h, hIdx) => (
                                  <th key={hIdx} className="px-3.5 py-2.5">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EDE7DE]">
                              {slide.table.rows.map((row, rIdx) => (
                                <tr key={rIdx}>
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className={`px-3.5 py-2.5 ${
                                        cIdx === 0
                                          ? 'font-medium text-[#232A3B]'
                                          : 'font-mono tabular-nums text-[#3C465C]'
                                      }`}
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {slide.chartPreview && (() => {
                      const maxVal = Math.max(...slide.chartPreview.values, 1);
                      return (
                        <div className="rounded-xl border border-[#E6E0D8] bg-[#FAF7F2] p-5">
                          <p className="text-xs font-semibold text-[#232A3B]">
                            {slide.chartPreview.title}
                          </p>
                          <div className="mt-4 space-y-3">
                            {slide.chartPreview.labels.map((lbl, lIdx) => {
                              const val = slide.chartPreview!.values[lIdx];
                              const pct = Math.round((val / maxVal) * 100);
                              return (
                                <div key={lIdx}>
                                  <div className="flex items-center justify-between text-xs">
                                    <span className="font-medium text-[#293040]">{lbl}</span>
                                    <span className="font-mono font-semibold tabular-nums text-[#232A3B]">
                                      {val}
                                      {slide.chartPreview!.unit || ''}
                                    </span>
                                  </div>
                                  <div className="mt-1 h-3 w-full overflow-hidden rounded-full bg-[#ECE6DD]">
                                    <div
                                      className="h-full rounded-full transition-all"
                                      style={{
                                        width: `${pct}%`,
                                        backgroundColor:
                                          BAR_COLORS[lIdx % BAR_COLORS.length],
                                      }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* Highlights Strip */}
              {slide.highlights.length > 0 && (
                <div className="mt-6 rounded-lg border border-[#D8E0F7] bg-[#F2F5FD] px-4 py-3 text-xs leading-relaxed text-[#28336B]">
                  {slide.highlights.map((h, i) => (
                    <p key={i} className={i > 0 ? 'mt-1' : ''}>
                      • {h}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </article>
        </div>

        {/* Bottom Controls & Slide Selector */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E6E0D8] bg-[#FFFDFB] px-5 py-3.5 sm:flex-row sm:px-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {PRESENTATION_SLIDES.map((sl, idx) => (
              <button
                key={sl.id}
                type="button"
                onClick={() => setSlideIndex(idx)}
                title={sl.title}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold tabular-nums transition-colors ${
                  idx === slideIndex
                    ? 'bg-[#5D6FB3] text-white'
                    : 'border border-[#E6E0D8] bg-[#FAF7F2] text-[#465066] hover:bg-[#EFEAE2]'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={slideIndex === 0}
              onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DBD3C8] bg-[#FFFDFB] px-3.5 py-1.5 text-xs font-semibold text-[#232A3B] hover:bg-[#F5F1EA] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Anterior</span>
            </button>
            <button
              type="button"
              disabled={slideIndex === PRESENTATION_SLIDES.length - 1}
              onClick={() =>
                setSlideIndex((i) => Math.min(PRESENTATION_SLIDES.length - 1, i + 1))
              }
              className="inline-flex items-center gap-1 rounded-lg bg-[#5D6FB3] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4B5C9E] disabled:opacity-40"
            >
              <span>Siguiente</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
