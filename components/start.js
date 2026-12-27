import { Arrow } from "@/components/shell";

/** Le bouton du haut de page : commencer, ou reprendre là où cet appareil s'est arrêté. */
export default function Start({ href, label, resume, children }) {
  return (
    <div className="start">
      {href && (
        <a className="btn light start-new" href={href}>
          {label}
          <Arrow />
        </a>
      )}
      <a className="btn light start-back" href={href} data-resume="" hidden suppressHydrationWarning>
        <span>{resume}</span>
        {/* écrit par lib/progress.js avant que React n'arrive : il n'y regarde pas */}
        <span className="start-what" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "<b></b>" }} />
        <Arrow />
      </a>
      {children}
    </div>
  );
}
