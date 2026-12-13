import React, {useEffect} from 'react';
import {Scale, ShieldCheck, UserCheck, X} from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({isOpen, onClose}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#232A3B]/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <div className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#E6E0D8] bg-[#FFFDFB] p-6 shadow-xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#E6E0D8] pb-4">
          <div>
            <p className="text-xs font-medium text-[#5E687E]">
              República de Colombia · Ley Estatutaria 1581 de 2012 y Decreto 1377 de 2013
            </p>
            <h2
              id="privacy-modal-title"
              className="mt-1 font-editorial text-2xl font-semibold text-[#232A3B]"
            >
              Uso y Tratamiento de Datos Personales
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar política de datos personales"
            className="rounded-lg border border-[#E6E0D8] p-2 text-[#5E687E] transition-colors hover:bg-[#F3EFE9] hover:text-[#232A3B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-[#D5E8FA] bg-[#EFF7FE] p-4 text-sm leading-relaxed text-[#233D5A]">
          El uso, recolección, almacenamiento, circulación y supresión de datos personales en la
          plataforma <strong>Entrenamiento Élite Carrera Docente 2026–2027 · Consultoría Miguel Sevilla</strong>{' '}
          está sujeto estrictamente a las normas y leyes vigentes en Colombia sobre protección de la
          información personal, en especial el <strong>Artículo 15 de la Constitución Política</strong>,
          la <strong>Ley Estatutaria 1581 de 2012</strong>, el{' '}
          <strong>Decreto Reglamentario 1377 de 2013</strong> y el{' '}
          <strong>Decreto Único Reglamentario 1074 de 2015</strong>.
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E2DAFC] bg-[#F6F4FF] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#4D3F85]">
              <Scale className="h-4 w-4" />
              <span>01. Marco Legal Colombiano</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#465066]">
              Toda la información suministrada por aspirantes y tutores recibe tratamiento conforme
              a los principios rectores de legalidad, finalidad, libertad, veracidad, transparencia,
              acceso y circulación restringida, seguridad y confidencialidad establecidos en la
              Ley 1581 de 2012.
            </p>
          </div>

          <div className="rounded-xl border border-[#CDEEDB] bg-[#EEFBF4] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1D5E43]">
              <UserCheck className="h-4 w-4" />
              <span>02. Finalidad Exclusivamente Académica</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#465066]">
              Los datos registrados (nombre completo, número de identificación, cargo objetivo,
              cohorte, contacto opcional e historial de simulacros) se utilizan únicamente para
              autenticación de acceso, control anti-repetición de reactivos, diagnóstico
              psicométrico y seguimiento pedagógico. No se venden ni ceden a terceros.
            </p>
          </div>

          <div className="rounded-xl border border-[#FCE2C4] bg-[#FFF7EE] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#7D4923]">
              <ShieldCheck className="h-4 w-4" />
              <span>03. Derechos del Titular (Habeas Data)</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#465066]">
              Como titular de los datos personales, tienes derecho a conocer, actualizar,
              rectificar y solicitar la supresión definitiva de tu información personal e historial
              de simulacros cuando no exista un deber legal o contractual que impida su
              eliminación.
            </p>
          </div>

          <div className="rounded-xl border border-[#D8E0F7] bg-[#F2F5FD] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#28336B]">
              <ShieldCheck className="h-4 w-4" />
              <span>04. Permanencia y Eliminación Manual</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#465066]">
              Los registros de evaluados y resultados permanecen resguardados de forma continua y
              solo se eliminan cuando el titular o el Tutor Administrador ejecuta manualmente la
              opción de borrado definitivo dentro de la plataforma.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E0D8] pt-4 text-xs text-[#5E687E]">
          <span>
            Responsable del tratamiento: Consultoría Pedagógica Miguel Sevilla · Colombia
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#5D6FB3] px-4 py-2 font-semibold text-white transition-colors hover:bg-[#4B5C9E]"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
