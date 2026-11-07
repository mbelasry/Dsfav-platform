export interface ProtocolCardProps {
  className?: string;
}

export function ProtocolCard({ className = "" }: ProtocolCardProps) {
  return (
    <div
      className={`bg-[#FDF6DF] text-text-primary rounded-[28px] p-6 flex flex-col justify-between shadow-[0_1px_2px_rgba(20,27,52,0.04)] min-h-[220px] ${className}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-11 h-11 rounded-full bg-warning-tint text-warning-text flex items-center justify-center shrink-0">
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" />
            <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2" />
            <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8" />
            <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
          </svg>
        </div>
        <span className="text-xs font-semibold text-warning-text uppercase tracking-wider">
          Protocole FAV
        </span>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center gap-2.5 text-xs font-medium text-text-primary">
          <span className="w-4 h-4 rounded-full bg-normal-tint text-normal-text flex items-center justify-center shrink-0">
            <svg
              className="w-2.5 h-2.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          <span>Contact cutané seul</span>
        </div>

        <div className="flex items-center gap-2.5 text-xs font-medium text-text-primary">
          <span className="w-4 h-4 rounded-full bg-normal-tint text-normal-text flex items-center justify-center shrink-0">
            <svg
              className="w-2.5 h-2.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          <span>20 à 30 secondes</span>
        </div>

        <div className="flex items-center gap-2.5 text-xs font-medium text-text-primary">
          <span className="w-4 h-4 rounded-full bg-normal-tint text-normal-text flex items-center justify-center shrink-0">
            <svg
              className="w-2.5 h-2.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          <span>Boîtier désinfecté</span>
        </div>
      </div>

      <div className="pt-2 text-[11px] text-text-secondary border-t border-warning-text/15">
        Appui stable 1,0 s requis avant le top départ
      </div>
    </div>
  );
}
