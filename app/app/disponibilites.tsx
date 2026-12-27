"use client";
import { useState } from "react";
import { nuitPrise, type Periode } from "./dates";

const semaine = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
const DERNIER = 23;
const nomMois = new Intl.DateTimeFormat("fr-FR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function Mois({
  mois,
  jour,
  prises,
}: {
  mois: Date;
  jour: string;
  prises: Periode[];
}) {
  const [a, m] = [mois.getUTCFullYear(), mois.getUTCMonth()];
  const vides = (mois.getUTCDay() + 6) % 7;
  const nb = new Date(Date.UTC(a, m + 1, 0)).getUTCDate();
  const cases = Array.from(
    { length: Math.ceil((vides + nb) / 7) * 7 },
    (_, i) => (i < vides || i >= vides + nb ? 0 : i - vides + 1),
  );
  return (
    <div className="mois">
      <h3>{nomMois.format(mois)}</h3>
      <table>
        <caption>Disponibilités, {nomMois.format(mois)}</caption>
        <thead>
          <tr>
            {semaine.map((j) => (
              <th scope="col" key={j}>
                {j}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: cases.length / 7 }, (_, s) => (
            <tr key={s}>
              {cases.slice(s * 7, s * 7 + 7).map((n, i) => {
                if (!n) return <td key={i} />;
                const d = new Date(Date.UTC(a, m, n))
                  .toISOString()
                  .slice(0, 10);
                const etat =
                  d < jour ? "passe" : nuitPrise(prises, d) ? "pris" : "";
                return (
                  <td
                    key={i}
                    className={etat}
                    aria-current={d === jour ? "date" : undefined}
                  >
                    {n}
                    {etat === "pris" && <small> réservé</small>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Disponibilites({
  prises,
  jour,
}: {
  prises: Periode[];
  jour: string;
}) {
  const [pas, setPas] = useState(0);
  const mois = (n: number) =>
    new Date(Date.UTC(+jour.slice(0, 4), +jour.slice(5, 7) - 1 + n, 1));
  return (
    <div className="calendrier">
      <div className="defiler">
        <button type="button" disabled={!pas} onClick={() => setPas(pas - 1)}>
          Mois précédent
        </button>
        <button
          type="button"
          disabled={pas >= DERNIER}
          onClick={() => setPas(pas + 1)}
        >
          Mois suivant
        </button>
      </div>
      <div className="deux-mois" aria-live="polite">
        <Mois mois={mois(pas)} jour={jour} prises={prises} />
        <Mois mois={mois(pas + 1)} jour={jour} prises={prises} />
      </div>
      <ul className="legende">
        <li>
          <i /> Libre
        </li>
        <li>
          <i className="pris" /> Réservé
        </li>
      </ul>
    </div>
  );
}
