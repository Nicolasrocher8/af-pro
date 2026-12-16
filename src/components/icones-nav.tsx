// Petites icônes de la barre de navigation : traits simples, couleur = celle du texte (currentColor).
// Chaque icône est dessinée dans un carré de 24 x 24.

type Props = { taille?: number };

function Icone({ taille = 24, children }: Props & { children: React.ReactNode }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function IconeCarnet(props: Props) {
  return (
    <Icone {...props}>
      <path d="M6 3h12v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
      <path d="M9 8h6M9 12h6" />
    </Icone>
  );
}

export function IconeResultats(props: Props) {
  return (
    <Icone {...props}>
      <path d="M5 20v-8M12 20V5M19 20V9" />
    </Icone>
  );
}

export function IconeProgramme(props: Props) {
  return (
    <Icone {...props}>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M4 10h16M9 3v4M15 3v4" />
    </Icone>
  );
}

export function IconeCours(props: Props) {
  return (
    <Icone {...props}>
      <path d="M3 8l9-4 9 4-9 4z" />
      <path d="M7 10.5V15c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5" />
    </Icone>
  );
}

export function IconeAnglais(props: Props) {
  return (
    <Icone {...props}>
      <path d="M4 5h16v11H9l-5 4z" />
    </Icone>
  );
}

export function IconeProfil(props: Props) {
  return (
    <Icone {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" />
    </Icone>
  );
}

export function IconeAdmin(props: Props) {
  return (
    <Icone {...props}>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
    </Icone>
  );
}

export function IconeCopilote(props: Props) {
  return (
    <Icone {...props}>
      <path d="M5 13a7 7 0 0 1 14 0" />
      <rect x="3" y="12" width="4" height="6" rx="1.5" />
      <rect x="17" y="12" width="4" height="6" rx="1.5" />
      <path d="M19 18c0 2-2 3-5 3h-1" />
    </Icone>
  );
}
