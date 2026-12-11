import type { Metadata } from "next";
import Link from "next/link";
import { InvitationPremium } from "@/components/premium";
import { tirerAuSort } from "@/lib/contenus/quiz";
import { accesPremium } from "@/lib/premium/donnees";
import { getUtilisateur } from "@/lib/supabase/server";
import { Quiz, type QuestionQuiz } from "./quiz";

export const metadata: Metadata = { title: "Quiz de culture aéronautique" };
export const dynamic = "force-dynamic";

export default async function PageQuiz() {
  const [{ supabase, user }, premium] = await Promise.all([getUtilisateur(), accesPremium()]);
  const { data } = supabase && user
    ? await supabase.from("quiz_questions").select("id, enonce, choix, contenus(slug, titre)").limit(1000)
    : { data: null };
  const questions: QuestionQuiz[] = tirerAuSort(data ?? [], 10).map((q) => {
    const fiche = q.contenus as unknown as { slug: string; titre: string } | null;
    return { id: q.id, enonce: q.enonce, choix: q.choix as string[], fiche: fiche ?? null };
  });

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <Link href="/cours/culture" className="text-sm text-doux underline underline-offset-2">
          Culture aéronautique
        </Link>
        <h1 className="font-serif text-3xl font-medium leading-tight sm:text-4xl">Quiz</h1>
        <p className="max-w-prose text-base leading-7">
          {questions.length} questions tirées des fiches publiées. Chaque réponse est corrigée tout de suite, avec sa fiche
          source.
        </p>
      </header>
      {premium ? null : <InvitationPremium>Sans Premium, le quiz porte sur les deux fiches de culture gratuites.</InvitationPremium>}
      {questions.length ? <Quiz questions={questions} /> : <p className="text-sm text-doux">Aucune question disponible pour l&apos;instant.</p>}
    </section>
  );
}
