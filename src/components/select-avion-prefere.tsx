import { AVION_PREFERE_AUCUN, GROUPES_AVIONS_LIGNE } from "@/lib/profil/avions-ligne";

export function SelectAvionPrefere({ value = AVION_PREFERE_AUCUN }: { value?: string }) {
  return (
    <label htmlFor="avionPrefere" className="flex flex-col gap-1.5">
      <span className="text-sm text-doux">Ton avion de ligne préféré</span>
      <select
        id="avionPrefere"
        name="avionPrefere"
        defaultValue={value}
        required
        className="min-h-11 border-0 border-b border-encre bg-transparent px-0 py-2 text-base text-encre outline-none focus:border-vert"
      >
        <option value={AVION_PREFERE_AUCUN}>Je n’ai pas encore de préféré</option>
        {GROUPES_AVIONS_LIGNE.map((groupe) => (
          <optgroup key={groupe.constructeur} label={groupe.constructeur}>
            {groupe.avions.map(([id, nom]) => <option key={id} value={id}>{nom}</option>)}
          </optgroup>
        ))}
      </select>
    </label>
  );
}
