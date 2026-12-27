"use client";

import { useParams } from "next/navigation";
import { dict } from "@/lib/i18n-dict";

export default function NotFound() {
  const { lang } = useParams();
  const l = dict[lang] ? lang : "en";
  const t = dict[l];
  return (
    <main className="oops">
      <a className="brand" href={`/${l}`}>
        <img src="/gd-mark.png" alt="" width={30} height={21} />
        <span>
          GexDash <i>The Hub</i>
        </span>
      </a>
      <h1>{t.notFoundTitle}</h1>
      <p>{t.notFoundText}</p>
      <a className="btn light" href={`/${l}#lessons`}>
        {t.choose}
      </a>
    </main>
  );
}
