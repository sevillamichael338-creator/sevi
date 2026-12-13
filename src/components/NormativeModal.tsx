import React from 'react';
import {X} from 'lucide-react';
import {CARGOS_CONCURSO, NORMATIVE_PILLARS} from '../data/normativa';

interface NormativeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PILLAR_PASTEL_THEMES = [
  {card: 'border-[#E2DAFC] bg-[#F6F4FF]', label: 'text-[#4D3F85]'},
  {card: 'border-[#D5E8FA] bg-[#EFF7FE]', label: 'text-[#27557D]'},
  {card: 'border-[#CDEEDB] bg-[#EEFBF4]', label: 'text-[#1D5E43]'},
  {card: 'border-[#FCE2C4] bg-[#FFF7EE]', label: 'text-[#7D4923]'},
];

export const NormativeModal: React.FC<NormativeModalProps> = ({isOpen, onClose}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#232A3B]/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="normativa-modal-title"
    >
      <div className="max-h-[88vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-6 shadow-xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#E6E0D8] pb-4">
          <div>
            <p className="text-xs font-medium text-[#5E687E]">
              Marco Técnico · Procesos de Selección 2917 a 3006 (CNSC – MEN)
            </p>
            <h2
              id="normativa-modal-title"
              className="mt-1 font-editorial text-2xl font-semibold text-[#232A3B]"
            >
              Estructura del Concurso Público de Méritos Docente
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar marco normativo"
            className="rounded-lg border border-[#E6E0D8] p-2 text-[#5E687E] transition-colors hover:bg-[#F3EFE9] hover:text-[#232A3B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {NORMATIVE_PILLARS.map((pillar, idx) => {
            const theme = PILLAR_PASTEL_THEMES[idx % PILLAR_PASTEL_THEMES.length];
            return (
              <div key={pillar.title} className={`rounded-lg border p-4 ${theme.card}`}>
                <p className={`text-xs font-mono font-medium ${theme.label}`}>
                  0{idx + 1}. Lineamiento oficial
                </p>
                <h3 className="mt-1 text-sm font-semibold text-[#232A3B]">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#465066]">{pillar.detail}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-8">
          <h3 className="text-sm font-semibold text-[#232A3B]">
            Resumen de Umbrales y Ponderaciones por Perfil
          </h3>
          <div className="mt-3 overflow-x-auto rounded-lg border border-[#E6E0D8]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E6E0D8] bg-[#F7F4EE] text-xs font-semibold text-[#5E687E]">
                <tr>
                  <th className="px-4 py-3">Categoría de empleo</th>
                  <th className="px-4 py-3 text-right">Mínimo eliminatorio</th>
                  <th className="px-4 py-3 text-right">Aptitudes</th>
                  <th className="px-4 py-3 text-right">Psicotécnica</th>
                  <th className="px-4 py-3 text-right">Antecedentes</th>
                  <th className="px-4 py-3 text-right">Entrevista</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2] bg-[#FFFDFB]">
                <tr>
                  <td className="px-4 py-3 font-medium text-[#232A3B]">
                    Docentes de Aula y Docente Orientador
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-[#232A3B]">
                    60,00 / 100
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[#465066]">55%</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[#465066]">5%</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[#465066]">30%</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[#465066]">10%</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-[#232A3B]">
                    Directivos Docentes (Rector, Director Rural, Coordinador)
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-[#232A3B]">
                    70,00 / 100
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[#465066]">55%</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[#465066]">10%</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[#465066]">25%</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[#465066]">10%</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#5E687E]">
            Referentes normativos integrados: Decreto Ley 1278 de 2002 · Ley 115 de 1994 · Ley 715
            de 2001 · Decreto 1075 de 2015 · Resolución 018035 de 2021 · Resolución 003842 de 2022 ·
            Total de empleos/cargos disponibles en plataforma: {CARGOS_CONCURSO.length}.
          </p>
        </div>
      </div>
    </div>
  );
};
