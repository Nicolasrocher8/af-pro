"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { PersonnagePilote } from "@/components/personnage-pilote";
import { SUGGESTIONS, repondreGuide, type Lien } from "@/lib/copilote/guide";

type Message = { role: "user" | "assistant"; content: string; liens?: Lien[] };

const ACCUEIL: Message = {
  role: "assistant",
  content: "Salut, je suis ton copilote ! Je reste à côté de toi pendant toute ta préparation. Pose-moi une question sur l'appli, ton programme ou tes résultats.",
};

const PAGES_CONNUES = ["/resultats", "/programme", "/cours", "/anglais", "/communaute", "/profil", "/tarifs", "/installer", "/confidentialite", "/copilote"];

const sAbonnerRien = () => () => {};

function lireStockage(cle: string) {
  try {
    return localStorage.getItem(cle);
  } catch {
    return null;
  }
}

function lireMessages(brut: string | null): Message[] {
  if (!brut) return [];
  try {
    const liste = JSON.parse(brut) as unknown;
    return Array.isArray(liste) ? (liste as Message[]) : [];
  } catch {
    return [];
  }
}

/** Conversation gardée sur l'appareil seulement (jamais en base). */
function useConversation(cle: string, ia: boolean) {
  const stocke = useSyncExternalStore(sAbonnerRien, () => lireStockage(cle), () => null);
  const [modifies, setModifies] = useState<Message[] | null>(null);
  const messages = useMemo<Message[]>(() => modifies ?? lireMessages(stocke), [modifies, stocke]);
  const setMessages = useCallback(
    (f: Message[] | ((m: Message[]) => Message[])) => setModifies((avant) => (typeof f === "function" ? f(avant ?? lireMessages(stocke)) : f)),
    [stocke],
  );
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    if (modifies === null) return;
    try {
      localStorage.setItem(cle, JSON.stringify(modifies.slice(-30)));
    } catch {
      /* stockage indisponible : la conversation reste en mémoire */
    }
  }, [cle, modifies]);

  const envoyer = useCallback(
    async (texte: string) => {
      const question = texte.trim().slice(0, 1200);
      if (!question || enCours) return;
      const historique: Message[] = [...messages, { role: "user", content: question }];
      setMessages(historique);
      setEnCours(true);

      const repondreEnGuide = () => {
        const r = repondreGuide(question);
        setMessages((m) => [...m, { role: "assistant", content: r.texte, liens: r.liens }]);
      };

      if (!ia) {
        await new Promise((ok) => setTimeout(ok, 450));
        repondreEnGuide();
        setEnCours(false);
        return;
      }

      try {
        const reponse = await fetch("/api/copilote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: historique.slice(-12).map(({ role, content }) => ({ role, content })) }),
        });
        if (reponse.status === 429) {
          setMessages((m) => [...m, { role: "assistant", content: "Tu as beaucoup échangé avec moi aujourd'hui : je repasse en mode guide jusqu'à demain." }]);
          repondreEnGuide();
          return;
        }
        if (!reponse.ok || !reponse.body) {
          repondreEnGuide();
          return;
        }
        setMessages((m) => [...m, { role: "assistant", content: "" }]);
        const lecteur = reponse.body.getReader();
        const decodeur = new TextDecoder();
        for (;;) {
          const { done, value } = await lecteur.read();
          if (done) break;
          const morceau = decodeur.decode(value, { stream: true });
          setMessages((m) => {
            const copie = m.slice();
            const dernier = copie[copie.length - 1];
            copie[copie.length - 1] = { ...dernier, content: dernier.content + morceau };
            return copie;
          });
        }
      } catch {
        repondreEnGuide();
      } finally {
        setEnCours(false);
      }
    },
    [enCours, ia, messages, setMessages],
  );

  const effacer = useCallback(() => setMessages([]), [setMessages]);
  return { messages, envoyer, enCours, effacer };
}

/** Transforme les chemins de l'appli cités par l'IA (/resultats…) en liens. */
function TexteAvecLiens({ texte, liensActifs }: { texte: string; liensActifs: boolean }) {
  if (!liensActifs) return <>{texte}</>;
  const morceaux = texte.split(/(\/[a-z]+(?:\/[a-z0-9-]+)?)/g);
  return (
    <>
      {morceaux.map((m, i) =>
        PAGES_CONNUES.some((p) => m === p || m.startsWith(p + "/")) ? (
          <Link key={i} href={m} className="font-semibold text-vert underline underline-offset-2">
            {m}
          </Link>
        ) : (
          <Fragment key={i}>{m}</Fragment>
        ),
      )}
    </>
  );
}

function Pastille({ taille = "size-9" }: { taille?: string }) {
  return (
    <span className={`copilote-pastille ${taille}`}>
      <PersonnagePilote pilote="homme" teint="clair_moyen" casque buste />
    </span>
  );
}

type PropsConversation = { ia: boolean; demo?: boolean; grand?: boolean; cle: string; autoFocus?: boolean };

function Conversation({ ia, demo = false, grand = false, cle, autoFocus = false }: PropsConversation) {
  const { messages, envoyer, enCours, effacer } = useConversation(cle, ia);
  const [saisie, setSaisie] = useState("");
  const fil = useRef<HTMLDivElement>(null);
  const champ = useRef<HTMLTextAreaElement>(null);
  const affiches = [ACCUEIL, ...messages];

  useEffect(() => {
    fil.current?.scrollTo({ top: fil.current.scrollHeight, behavior: "smooth" });
  }, [messages, enCours]);

  useEffect(() => {
    if (autoFocus && window.matchMedia("(min-width: 768px)").matches) champ.current?.focus();
  }, [autoFocus]);

  const soumettre = (texte: string) => {
    if (!texte.trim()) return;
    void envoyer(texte);
    setSaisie("");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={fil} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {affiches.map((m, i) =>
          m.role === "user" ? (
            <p key={i} className="copilote-bulle copilote-bulle--moi max-w-[85%] self-end rounded-2xl rounded-br-md bg-bleu px-3.5 py-2.5 text-sm leading-6 whitespace-pre-line text-white">
              {m.content}
            </p>
          ) : (
            <div key={i} className="copilote-bulle flex max-w-[92%] items-end gap-2 self-start">
              <Pastille taille="size-8 shrink-0" />
              <div className="flex flex-col gap-2 rounded-2xl rounded-bl-md bg-surligneur px-3.5 py-2.5 text-sm leading-6 text-encre">
                <p className="whitespace-pre-line">
                  {m.content ? <TexteAvecLiens texte={m.content} liensActifs={!demo} /> : <Points />}
                </p>
                {m.liens?.length && !demo ? (
                  <div className="flex flex-wrap gap-1.5">
                    {m.liens.map((l) => (
                      <Link key={l.href + l.libelle} href={l.href} className="rounded-full bg-carte px-3 py-1 text-xs font-semibold text-vert ring-1 ring-filet hover:ring-bleu">
                        {l.libelle} →
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ),
        )}
        {enCours && affiches[affiches.length - 1]?.role === "user" ? (
          <div className="flex items-end gap-2 self-start">
            <Pastille taille="size-8 shrink-0" />
            <span className="rounded-2xl rounded-bl-md bg-surligneur px-3.5 py-3"><Points /></span>
          </div>
        ) : null}
        {messages.length === 0 ? (
          <div className="mt-1 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => soumettre(s)} className="rounded-full border border-filet bg-carte px-3 py-1.5 text-left text-xs font-medium text-encre hover:border-bleu">
                {s}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <form
        className="flex items-end gap-2 border-t border-filet bg-carte px-3 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          soumettre(saisie);
        }}
      >
        <label htmlFor={`question-${cle}`} className="sr-only">Ta question au copilote</label>
        <textarea
          id={`question-${cle}`}
          ref={champ}
          rows={grand ? 2 : 1}
          value={saisie}
          maxLength={1200}
          onChange={(e) => setSaisie(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              soumettre(saisie);
            }
          }}
          placeholder="Pose ta question…"
          className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl border border-filet bg-papier px-3.5 py-2.5 text-base leading-6 outline-none focus:border-bleu sm:text-sm"
        />
        <button type="submit" disabled={!saisie.trim() || enCours} aria-label="Envoyer" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-bleu text-white transition disabled:opacity-40">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h13M13 6l6 6-6 6" />
          </svg>
        </button>
      </form>
      <div className="flex items-center justify-between gap-3 bg-carte px-4 pb-3 text-[11px] leading-4 text-doux">
        <span>{ia ? "Réponses générées par IA : vérifie dans les fiches Cours." : "Mode guide : réponses tirées de l'appli."}</span>
        {messages.length ? (
          <button type="button" onClick={effacer} className="shrink-0 underline underline-offset-2 hover:text-encre">
            Effacer
          </button>
        ) : null}
      </div>
    </div>
  );
}

function Points() {
  return (
    <span className="copilote-points" aria-label="Le copilote écrit">
      <span /> <span /> <span />
    </span>
  );
}

/** Bulle toujours présente en bas à droite, avec son panneau de discussion. */
export function CopiloteFlottant({ ia, demo = false }: { ia: boolean; demo?: boolean }) {
  const chemin = usePathname();
  // Mémorise la page où le panneau a été ouvert : changer de page le referme.
  const [ouvertSur, setOuvertSur] = useState<string | null>(null);
  const ouvert = ouvertSur === chemin;
  const setOuvert = useCallback((x: boolean | ((o: boolean) => boolean)) => {
    setOuvertSur((avant) => {
      const etait = avant === chemin;
      return (typeof x === "function" ? x(etait) : x) ? chemin : null;
    });
  }, [chemin]);

  useEffect(() => {
    if (!ouvert) return;
    const fermer = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    window.addEventListener("keydown", fermer);
    return () => window.removeEventListener("keydown", fermer);
  }, [ouvert, setOuvert]);

  if (chemin === "/copilote") return null;

  return (
    <>
      {ouvert ? (
        <div
          role="dialog"
          aria-label="Copilote"
          className="copilote-panneau fixed inset-x-2 bottom-[calc(env(safe-area-inset-bottom)+5.25rem)] z-40 flex h-[min(34rem,calc(100dvh-8rem))] flex-col overflow-hidden rounded-3xl border border-filet bg-carte shadow-2xl md:inset-x-auto md:right-6 md:bottom-24 md:h-[min(36rem,calc(100dvh-8rem))] md:w-[24rem]"
        >
          <header className="flex items-center gap-3 bg-encre px-4 py-3 text-white">
            <Pastille taille="size-10" />
            <div className="min-w-0 flex-1">
              <p className="font-serif text-lg leading-5">Ton copilote</p>
              <p className="text-xs text-white/70">{ia ? "Assistant IA de ta formation" : "Toujours là pour tes questions"}</p>
            </div>
            {!demo ? (
              <Link href="/copilote" className="rounded-full px-2 py-1 text-xs text-white/80 underline underline-offset-2 hover:text-white">
                Agrandir
              </Link>
            ) : null}
            <button type="button" onClick={() => setOuvert(false)} aria-label="Fermer le copilote" className="flex size-9 items-center justify-center rounded-full hover:bg-white/10">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </header>
          <Conversation ia={ia} demo={demo} cle={demo ? "mycadet-copilote-demo" : "mycadet-copilote"} autoFocus />
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-label={ouvert ? "Fermer le copilote" : "Ouvrir le copilote"}
        className={`copilote-bouton fixed right-3 bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] z-40 md:right-6 md:bottom-6 ${ouvert ? "max-md:hidden" : ""}`}
      >
        <Pastille taille="size-14" />
        {!ouvert ? <span className="copilote-bouton__signal" aria-hidden="true" /> : null}
      </button>
    </>
  );
}

/** Version pleine page, pour la section Copilote. */
export function CopilotePage({ ia }: { ia: boolean }) {
  return (
    <div className="flex h-[calc(100dvh-13rem)] min-h-[28rem] flex-col overflow-hidden rounded-3xl border border-filet bg-carte md:h-[calc(100dvh-14rem)]">
      <Conversation ia={ia} grand cle="mycadet-copilote" autoFocus />
    </div>
  );
}
