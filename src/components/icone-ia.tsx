export function IconeIA({ className = "size-5" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-grid shrink-0 place-items-center rounded-full bg-jaune/60 text-bleu ${className}`}>
      <svg viewBox="0 0 24 24" fill="none" className="size-[65%]" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z" />
        <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
      </svg>
    </span>
  );
}
