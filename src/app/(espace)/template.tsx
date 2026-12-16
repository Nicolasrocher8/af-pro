// Chaque écran de l'espace connecté entre en douceur quand on change d'onglet (rien avec « réduire les animations »).
export default function TemplateEspace({ children }: { children: React.ReactNode }) {
  return <div className="entree-page flex flex-1 flex-col gap-8">{children}</div>;
}
