"use client";
import { useState, useRef, useEffect } from "react";
import { Galerie } from "./navigation";
import { estimer, montant, type Reglages } from "./tarifs";
import { aujourdHui, chevauche, type Periode } from "./dates";
const champs = [
  ["arrivee", "Arrivée", "date", "tiers date"],
  ["depart", "Départ", "date", "tiers date"],
  ["voyageurs", "Voyageurs", "number", "tiers"],
  ["nom", "Nom", "text", "plein", "name"],
  ["courriel", "E-mail", "email", "", "email"],
  ["telephone", "Téléphone", "tel", "", "tel"],
] as const;
const initial = {
  arrivee: "",
  depart: "",
  voyageurs: "2",
  nom: "",
  courriel: "",
  telephone: "",
};
const date = (s: string) => s.split("-").reverse().join("/");
export default function Demande({
  direct,
  reglages,
  prises,
}: {
  direct: boolean;
  reglages: Reglages;
  prises: Periode[];
}) {
  const { menage, capacite } = reglages;
  const dialog = useRef<HTMLDialogElement>(null);
  const recu = useRef<HTMLDivElement>(null);
  const confirme = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState(initial);
  const [today, setToday] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");
  const [copie, setCopie] = useState("");
  const [preview, setPreview] = useState(false);
  const [envoi, setEnvoi] = useState<"" | "cours" | "recu" | "echec">("");
  useEffect(() => setToday(aujourdHui()), []);
  useEffect(() => {
    if (preview) (confirme.current ?? recu.current)?.focus();
  }, [preview]);
  const { arrivee, depart, voyageurs, nom, courriel, telephone } = values;
  const errors = {
    arrivee: !arrivee
      ? "Choisissez une date d’arrivée."
      : arrivee < today
        ? "Cette date est déjà passée."
        : "",
    depart: !depart
      ? "Choisissez une date de départ."
      : depart <= arrivee
        ? "Le départ doit suivre l’arrivée."
        : chevauche(prises, arrivee, depart)
          ? "Ces dates sont déjà réservées, au moins en partie."
          : "",
    voyageurs:
      /^\d+$/.test(voyageurs) && +voyageurs >= 1 && +voyageurs <= capacite
        ? ""
        : `Indiquez de 1 à ${capacite} voyageurs.`,
    nom: nom.trim() ? "" : "Indiquez votre nom.",
    courriel: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(courriel.trim())
      ? ""
      : "Vérifiez votre adresse e-mail.",
    telephone:
      /^[+()0-9 .-]+$/.test(telephone) &&
      /^\d{6,15}$/.test(telephone.replace(/\D/g, ""))
        ? ""
        : "Vérifiez votre numéro de téléphone.",
  };
  const devis =
    errors.arrivee || errors.depart ? null : estimer(reglages, arrivee, depart);
  async function verifier(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (envoi === "cours") return;
    setSubmitted(true);
    const invalid = champs.find(([key]) => errors[key]);
    if (invalid) {
      document.getElementById(invalid[0])?.focus();
      return;
    }
    const saisie = new FormData(e.currentTarget);
    const note = String(saisie.get("message") || "").trim();
    setMessage(
      [
        "Bonjour Stella Lodge, avez-vous des disponibilités du " +
          date(arrivee) +
          " au " +
          date(depart) +
          " pour " +
          voyageurs +
          " personne" +
          (voyageurs === "1" ? "" : "s") +
          " ?",
        note,
        nom.trim(),
        telephone.trim(),
        courriel.trim(),
      ]
        .filter(Boolean)
        .join("\n"),
    );
    setCopie("");
    if (direct) {
      setEnvoi("cours");
      const recu = await fetch("/api/demande", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.fromEntries(saisie)),
        signal: AbortSignal.timeout(12000),
      }).then(
        (r) => r.ok,
        () => false,
      );
      // En cas d’échec, le message prêt à envoyer prend le relais.
      setEnvoi(recu ? "recu" : "echec");
    }
    setPreview(true);
  }
  return (
    <>
      <Galerie />
      <dialog
        ref={dialog}
        id="demande"
        aria-labelledby="titre-demande"
        onClose={() => setPreview(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="fenetre">
          <div className="entete">
            <h2 id="titre-demande">Demander un séjour</h2>
            <button
              className="fermer"
              type="button"
              aria-label="Fermer"
              onClick={() => dialog.current?.close()}
            >
              <svg
                width="26"
                height="26"
                viewBox="0 0 26 26"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <path d="m5 5 16 16M21 5 5 21" />
              </svg>
            </button>
          </div>
          <p>
            L’hôte lit chaque demande et vous répond pour confirmer les dates.
          </p>
          <form
            className="grid grid-cols-6"
            hidden={preview}
            noValidate
            onSubmit={verifier}
          >
            {champs.map(([key, label, type, classe, auto]) => (
              <div className={"champ " + classe} key={key}>
                <label htmlFor={key}>{label}</label>
                <input
                  type={type}
                  required
                  name={key}
                  id={key}
                  value={values[key]}
                  autoComplete={auto}
                  min={
                    key === "arrivee"
                      ? today
                      : key === "depart"
                        ? arrivee
                        : key === "voyageurs"
                          ? 1
                          : undefined
                  }
                  max={key === "voyageurs" ? capacite : undefined}
                  aria-invalid={submitted && !!errors[key]}
                  aria-describedby={key + "-erreur"}
                  onChange={(e) =>
                    setValues({ ...values, [key]: e.target.value })
                  }
                />
                <span className="erreur" id={key + "-erreur"}>
                  {submitted && errors[key]}
                </span>
              </div>
            ))}
            <output className="plein estimation" aria-live="polite">
              {devis &&
                (devis.total === null ? (
                  devis.nuits +
                  " nuits · Contactez l’hôte pour connaître le tarif."
                ) : (
                  <>
                    Total estimé · {montant(devis.total)}
                    <span>
                      {devis.nuits} {devis.nuits === 1 ? "nuit" : "nuits"} ×{" "}
                      {montant(devis.prix!)} + {montant(menage ?? 0)} de ménage
                    </span>
                  </>
                ))}
            </output>
            <div className="champ plein">
              <label htmlFor="message">
                Message <span>(facultatif)</span>
              </label>
              <textarea id="message" name="message" rows={3} />
            </div>
            <div className="plein">
              {direct && (
                <input
                  className="hidden"
                  name="site"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden
                />
              )}
              <p className="apercu">
                {direct
                  ? "Vos coordonnées servent seulement à vous répondre."
                  : "Préparez votre message, puis envoyez-le par e-mail, SMS ou Facebook."}
              </p>
              <button className="bouton" aria-disabled={envoi === "cours"}>
                {!direct
                  ? "Préparer ma demande"
                  : envoi === "cours"
                    ? "Envoi en cours…"
                    : "Envoyer ma demande"}
              </button>
            </div>
          </form>
          {preview && envoi === "recu" && (
            <div className="recu" role="status" ref={confirme} tabIndex={-1}>
              <strong>Votre demande est envoyée</strong>
              <p>
                Du {date(arrivee)} au {date(depart)}, {voyageurs}{" "}
                {voyageurs === "1" ? "voyageur" : "voyageurs"}. L’hôte vous
                répondra pour confirmer. Rien n’est réservé pour le moment.
              </p>
              <button
                type="button"
                className="bouton mt-4"
                onClick={() => dialog.current?.close()}
              >
                Fermer
              </button>
            </div>
          )}
          <div
            className="recu"
            role="status"
            ref={recu}
            tabIndex={-1}
            hidden={!preview || envoi === "recu"}
          >
            <strong>
              {envoi === "echec"
                ? "L’envoi n’a pas abouti, votre message est prêt"
                : "Votre message est prêt"}
            </strong>
            <p>
              Ouvrez votre messagerie, puis appuyez sur Envoyer. Les dates
              restent à confirmer par l’hôte.
            </p>
            <textarea
              className="my-4 w-full"
              aria-label="Message à envoyer"
              readOnly
              rows={6}
              value={message}
              onFocus={(e) => e.target.select()}
            />
            <div className="flex flex-wrap gap-3 items-center">
              <a
                className="bouton no-underline"
                href={
                  "mailto:kimitetemaruarii@gmail.com?subject=Demande%20de%20s%C3%A9jour%20%E2%80%94%20Stella%20Lodge&body=" +
                  encodeURIComponent(message)
                }
              >
                Ouvrir ma messagerie
              </a>
              <a href={"sms:+68987306279?body=" + encodeURIComponent(message)}>
                Ouvrir les SMS
              </a>
              <button
                className="underline bg-transparent border-0"
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(message);
                    setCopie("Message copié.");
                  } catch {
                    setCopie("Sélectionnez et copiez le texte ci-dessus.");
                  }
                }}
              >
                Copier le message
              </button>
              <a
                href="https://www.facebook.com/profile.php?id=61571972866642"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ouvrir Facebook
              </a>
              <a href="tel:+68987306279">Appeler le 87 30 62 79</a>
            </div>
            <p aria-live="polite">{copie}</p>
            <button
              type="button"
              className="bouton mt-4"
              data-modifier
              onClick={() => {
                setPreview(false);
                requestAnimationFrame(() =>
                  document.getElementById("arrivee")?.focus(),
                );
              }}
            >
              Modifier ma demande
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
