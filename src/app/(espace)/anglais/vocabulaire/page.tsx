import type { Metadata } from "next";
import { InvitationPremium } from "@/components/premium";
import { CARTES, sessionDuJour, type Revision } from "@/lib/anglais/vocabulaire";
import { accesPremium } from "@/lib/premium/donnees";
import { jourParis } from "@/lib/programme/programme";
import { getUtilisateur } from "@/lib/supabase/server";
import { EnteteAnglais } from "../entete";
import { Revisions } from "./revisions";

export const metadata: Metadata = { title: "Vocabulaire aéronautique" };
export const dynamic = "force-dynamic";

export default async function Vocabulaire() {
  const { supabase, user } = await getUtilisateur();
  if (!(await accesPremium())) {
    return (
      <section className="flex flex-col gap-6">
        <EnteteAnglais titre="Vocabulaire aéronautique">
          <p>{CARTES.length} mots et expressions de l&apos;aviation en révisions espacées, des bases aux notions avancées.</p>
        </EnteteAnglais>
        <InvitationPremium>Le vocabulaire fait partie de Premium.</InvitationPremium>
      </section>
    );
  }
  const { data } = supabase && user ? await supabase.from("anglais_revisions").select("carte, boite, prochaine_le") : { data: null };
  const s = sessionDuJour((data ?? []) as Revision[], jourParis(new Date()));
  return (
    <section className="flex flex-col gap-6">
      <EnteteAnglais titre="Vocabulaire aéronautique">
        <p>
          Chaque mot revient au bon moment : le lendemain si tu l&apos;as oublié, puis de plus en plus tard quand tu le sais
          (2, 4, 8, 16 puis 32 jours). Aujourd&apos;hui : {s.dues.length} à revoir et {s.nouvelles.length} nouveau
          {s.nouvelles.length > 1 ? "x" : ""}.
        </p>
      </EnteteAnglais>
      <Revisions cartes={[...s.dues, ...s.nouvelles]} />
    </section>
  );
}
