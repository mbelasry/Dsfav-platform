import Link from "next/link";

export default function NotFound() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Page introuvable</h1>
      <Link href="/dashboard" className="underline">
        Retour au tableau de bord
      </Link>
    </main>
  );
}
