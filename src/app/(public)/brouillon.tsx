import { Message } from "@/components/ui";

/** Bandeau des pages juridiques tant qu'un juriste ne les a pas relues. */
export function Brouillon() {
  return (
    <Message>
      Brouillon en attente de relecture juridique : ce texte n&apos;est pas encore définitif. Les éléments entre crochets
      restent à compléter.
    </Message>
  );
}
