"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const CLE_INSTALLATION = "af-pro-installation-confirmee";

function estEnModeInstalle() {
  const navigateur = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches || navigateur.standalone === true;
}

export function InvitationInstallation() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let installationConfirmee = estEnModeInstalle();
    try {
      installationConfirmee ||= window.localStorage.getItem(CLE_INSTALLATION) === "oui";
      if (installationConfirmee) window.localStorage.setItem(CLE_INSTALLATION, "oui");
    } catch {
      // Le stockage peut être indisponible dans certains contextes privés.
    }
    setVisible(!installationConfirmee);

    const memoriserInstallation = () => {
      try {
        window.localStorage.setItem(CLE_INSTALLATION, "oui");
      } catch {
        // La détection en mode autonome reste disponible sans stockage.
      }
      setVisible(false);
    };

    window.addEventListener("appinstalled", memoriserInstallation);
    return () => window.removeEventListener("appinstalled", memoriserInstallation);
  }, []);

  if (!visible) return null;

  return (
    <Link href="/installer" className="flex flex-col gap-1 rounded-lg border border-filet bg-carte p-4 hover:border-encre">
      <span className="font-serif text-lg font-medium">Installer MyCadet sur ton écran d&apos;accueil</span>
      <span className="text-sm text-doux">Le tutoriel pas à pas, pour iPhone, Android et ordinateur</span>
    </Link>
  );
}
