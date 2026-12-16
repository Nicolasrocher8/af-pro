"use client";

import { useEffect, useState } from "react";

function cleApplicationServer(base64Url: string) {
  const remplie = `${base64Url}${"=".repeat((4 - base64Url.length % 4) % 4)}`;
  const binaire = atob(remplie.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binaire, (caractere) => caractere.charCodeAt(0)) as BufferSource;
}

export function ReglagesNotifications({ initialActif }: { initialActif: boolean }) {
  const [actif, setActif] = useState(initialActif);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    let annule = false;
    void navigator.serviceWorker?.getRegistration("/")
      .then((registration) => registration?.pushManager.getSubscription())
      .then((subscription) => {
        if (!annule) setActif(Boolean(subscription));
      })
      .catch(() => undefined);
    return () => { annule = true; };
  }, []);

  async function activer() {
    setErreur("");
    setInfo("");
    if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      setErreur("Les notifications push ne sont pas disponibles dans ce navigateur.");
      return;
    }

    const nav = navigator as Navigator & { standalone?: boolean };
    const iPhoneOuIPad = /iPhone|iPad|iPod/.test(navigator.userAgent)
      || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const appInstallee = window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
    if (iPhoneOuIPad && !appInstallee) {
      setErreur("Sur iPhone ou iPad, ajoute d’abord MyCadet à l’écran d’accueil (Partager → Ajouter à l’écran d’accueil), puis ouvre l’app depuis son icône.");
      return;
    }

    setEnCours(true);
    try {
      // Safari iOS exige que la demande d’autorisation parte directement de ce clic.
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setErreur(permission === "denied"
          ? "Les notifications sont bloquées dans les réglages de ton navigateur ou de ton appareil."
          : "Autorise les notifications pour activer les rappels.");
        return;
      }

      const cleResponse = await fetch("/api/push/vapid", { cache: "no-store" });
      if (!cleResponse.ok) throw new Error("Le service de rappels n’est pas encore configuré.");
      const { publicKey } = await cleResponse.json() as { publicKey: string };
      const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      await navigator.serviceWorker.ready;
      const existant = await registration.pushManager.getSubscription();
      const subscription = existant ?? await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: cleApplicationServer(publicKey),
      });
      const response = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null) as { erreur?: string } | null;
        throw new Error(body?.erreur ?? "Les rappels n’ont pas pu être activés.");
      }
      setActif(true);
      setInfo("C’est activé. Tu recevras un petit rappel après trois jours sans entraînement.");
    } catch (e) {
      setErreur((e as Error).message || "Les notifications n’ont pas pu être activées.");
    } finally {
      setEnCours(false);
    }
  }

  async function desactiver() {
    setErreur("");
    setInfo("");
    setEnCours(true);
    try {
      const registration = await navigator.serviceWorker.getRegistration("/");
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        const response = await fetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        if (!response.ok) throw new Error("Les rappels n’ont pas pu être désactivés.");
        await subscription.unsubscribe();
      }
      setActif(false);
      setInfo("Les rappels sont désactivés sur cet appareil.");
    } catch (e) {
      setErreur((e as Error).message || "Les rappels n’ont pas pu être désactivés.");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <section className="flex max-w-2xl flex-col gap-3 rounded-lg border border-filet bg-carte p-4" aria-labelledby="titre-rappels">
      <div>
        <h2 id="titre-rappels" className="font-serif text-xl font-medium">Rappels d’entraînement</h2>
        <p className="mt-1 text-sm leading-6 text-doux">Reçois de petits messages variés après trois jours sans séance ni import de résultats. Ils s’arrêtent quand tu reprends l’entraînement. Tu peux les désactiver ici à tout moment.</p>
        <p className="mt-1 text-xs leading-5 text-doux">Sur iPhone ou iPad, MyCadet doit d’abord être ajouté à l’écran d’accueil. L’autorisation des notifications est demandée uniquement quand tu appuies sur le bouton.</p>
      </div>
      {actif ? (
        <button type="button" onClick={desactiver} disabled={enCours} className="min-h-11 self-start rounded-full border border-filet px-5 text-sm font-semibold text-encre disabled:opacity-60">
          {enCours ? "Mise à jour…" : "Désactiver les rappels sur cet appareil"}
        </button>
      ) : (
        <button type="button" onClick={activer} disabled={enCours} className="min-h-11 self-start rounded-full bg-bleu px-5 text-sm font-semibold text-white disabled:opacity-60">
          {enCours ? "Activation…" : "Activer les rappels sur mon téléphone"}
        </button>
      )}
      {erreur ? <p role="alert" className="text-sm text-erreur">{erreur}</p> : null}
      {info ? <p role="status" className="text-sm text-vert">{info}</p> : null}
    </section>
  );
}
