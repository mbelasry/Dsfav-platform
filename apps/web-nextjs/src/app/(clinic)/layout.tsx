import Link from "next/link";
import type { ReactNode } from "react";

const NAV = [
  { href: "/dashboard", label: "Tableau de bord" },
  { href: "/capture", label: "Capture" },
  { href: "/patients", label: "Patients" },
  { href: "/training-bench", label: "Banc d'entraînement" },
  { href: "/devices", label: "Appareils" },
  { href: "/settings/clinical", label: "Paramètres cliniques" },
];

export default function ClinicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col md:flex-row">
      <nav aria-label="Navigation principale" className="border-b p-4 md:w-56 md:border-b-0 md:border-r">
        <ul className="flex flex-wrap gap-4 md:flex-col">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="underline">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex-1">{children}</div>
    </div>
  );
}
