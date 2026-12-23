// Servie quand une page n'a pas pu se fabriquer (le stockage n'a pas répondu à sa
// toute première visite). Next n'utilise pas app/error.js dans ce cas. Autonome :
// ni feuille ni police du site, et la langue vient de l'adresse.
import Head from "next/head";
import { useEffect, useState } from "react";
import { dict } from "@/lib/i18n-dict";

const page = { minHeight: "100dvh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", gap: 14, maxWidth: 608, margin: "0 auto", padding: 24, boxSizing: "border-box", color: "#f4f4f5", font: "400 16px/1.6 system-ui, sans-serif" };
const button = { minHeight: 46, marginTop: 12, padding: "0 20px", border: 0, borderRadius: 8, background: "#ededf0", color: "#0a0a0c", font: "500 15px system-ui, sans-serif", cursor: "pointer" };

export default function ServerError() {
  const [lang, setLang] = useState("en");
  useEffect(() => {
    const l = window.location.pathname.split("/")[1];
    if (dict[l]) setLang(l);
  }, []);
  const t = dict[lang];
  return (
    <>
      <Head>
        <title>The Hub</title>
        <meta name="robots" content="noindex" />
        <style>{"html,body{margin:0;background:#07070a;color-scheme:dark}"}</style>
      </Head>
      <main style={page}>
        <img src="/gd-mark.png" alt="GexDash" width={43} height={30} />
        <h1 style={{ margin: "20px 0 0", fontSize: "clamp(28px,5vw,42px)", lineHeight: 1.1, fontWeight: 500, letterSpacing: "-0.04em" }}>{t.errorTitle}</h1>
        <p style={{ margin: 0, color: "#a9a9b3" }}>{t.errorText}</p>
        <button type="button" style={button} onClick={() => window.location.reload()}>
          {t.retry}
        </button>
      </main>
    </>
  );
}
