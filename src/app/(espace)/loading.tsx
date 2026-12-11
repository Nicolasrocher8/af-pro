// Affiché dès qu'on touche un lien, pendant que la page arrive : l'appli répond tout de suite.
export default function Chargement() {
  return (
    <div className="flex animate-pulse flex-col gap-6" role="status" aria-label="Chargement">
      <div className="h-9 w-2/3 rounded bg-filet/60" />
      <div className="h-36 rounded-lg bg-filet/40" />
      <div className="h-24 rounded-lg bg-filet/40" />
      <div className="h-24 rounded-lg bg-filet/30" />
    </div>
  );
}
