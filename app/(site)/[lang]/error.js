"use client";

import { useParams } from "next/navigation";
import { dict } from "@/lib/i18n-dict";

export default function ErrorPage() {
  const { lang } = useParams();
  const t = dict[lang] || dict.en;
  return (
    <main className="oops">
      <h1>{t.errorTitle}</h1>
      <p>{t.errorText}</p>
      <button type="button" className="btn light" onClick={() => window.location.reload()}>
        {t.retry}
      </button>
    </main>
  );
}
