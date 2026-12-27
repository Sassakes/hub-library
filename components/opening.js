"use client";

import { useEffect, useRef } from "react";
import { mountFilm } from "@/lib/film-player";

/**
 * Le film de l'accueil : même lecteur que les leçons (lib/film-player.js), mais une seule phrase
 * à la fois, comme un sous-titre. Les quatre se lisent d'un bloc avec un lecteur d'écran.
 */
export default function Opening({ film, html, title, children }) {
  const ref = useRef(null);
  useEffect(() => mountFilm(ref.current, film), [film]);
  return (
    <figure className="film open" ref={ref} aria-label={title}>
      <div className="open-film" dangerouslySetInnerHTML={{ __html: html }} />
      <figcaption>{children}</figcaption>
    </figure>
  );
}
