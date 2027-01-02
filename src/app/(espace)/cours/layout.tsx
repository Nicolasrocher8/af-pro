import { IndicesCours } from "@/components/indices-cours";
import { chargerStats } from "@/lib/stats/donnees";

export default async function CoursLayout({ children }: { children: React.ReactNode }) {
  const stats = await chargerStats();
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_18rem] xl:gap-7">
      <aside className="xl:order-2 xl:sticky xl:top-5 xl:self-start">
        <IndicesCours phases={stats?.indice.phases ?? null} />
      </aside>
      <div className="min-w-0 xl:order-1">{children}</div>
    </div>
  );
}
