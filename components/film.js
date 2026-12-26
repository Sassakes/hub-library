"use client";

import { useEffect, useRef } from "react";
import { mountFilm } from "@/lib/film-player";

/** Le film en tête d'une leçon. Son HTML vient de lib/films.js, comme celui des films de chapitre. */
export default function Film({ film, html, title }) {
  const ref = useRef(null);
  useEffect(() => mountFilm(ref.current, film), [film]);
  return <figure className={film.app ? "film app" : "film"} ref={ref} aria-label={title} dangerouslySetInnerHTML={{ __html: html }} />;
}
