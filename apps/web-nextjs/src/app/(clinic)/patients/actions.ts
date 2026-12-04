"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getApiBaseUrl } from "@/libs/http/backend-proxy";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/libs/auth/session";
import type { CreatePatientState } from "@/features/patients/model/types";

export async function createPatientAction(
  _previous: CreatePatientState,
  formData: FormData,
): Promise<CreatePatientState> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? verifySessionToken(token) : null;

  if (session?.role !== "NURSE" && session?.role !== "NEPHROLOGIST") {
    return { error: "Accès réservé à l’équipe de soins.", success: null };
  }

  const idPseudo = String(formData.get("idPseudo") ?? "").trim().toUpperCase();
  const fistulaType = String(formData.get("fistulaType") ?? "");
  const armSide = String(formData.get("armSide") ?? "");

  if (!/^[A-Z0-9-]{1,64}$/.test(idPseudo)) {
    return { error: "Utilisez un code pseudonyme composé de lettres, chiffres ou tirets.", success: null };
  }
  if (!["RADIO_CEPHALIC", "BRACHIO_CEPHALIC", "BRACHIO_BASILIC"].includes(fistulaType)) {
    return { error: "Sélectionnez le type de fistule.", success: null };
  }
  if (armSide !== "LEFT" && armSide !== "RIGHT") {
    return { error: "Sélectionnez le côté de la fistule.", success: null };
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}/patients`, {
      method: "POST",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ idPseudo, fistulaType, armSide }),
    });

    if (response.status === 409) {
      return { error: "Ce code patient existe déjà.", success: null };
    }
    if (!response.ok) {
      return { error: "La création du patient a échoué. Vérifiez les informations et réessayez.", success: null };
    }

    revalidatePath("/patients");
    return { error: null, success: `Le dossier ${idPseudo} a été créé.` };
  } catch {
    return { error: "Impossible de joindre le serveur de la clinique.", success: null };
  }
}
