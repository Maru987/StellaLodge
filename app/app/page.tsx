import { Entete, Accueil, Bouton, Photo } from "./navigation";
import Demande from "./demande";
import { duree, montant, pluriel } from "./tarifs";
import { lirePrises, lireReglages } from "./reglages";
import { aujourdHui } from "./dates";
import { Disponibilites } from "./disponibilites";
export const dynamic = "force-dynamic";
export default async function Page() {
  const [reglages, prises] = await Promise.all([lireReglages(), lirePrises()]);
  const { tarifs, menage } = reglages;
  const base = tarifs[0]?.prix ?? 0;
  const dernier = tarifs.at(-1)?.max;
  return (
    <>
      <Entete />
      <main>
        <Accueil />

        <section className="zone presentation" aria-label="Présentation">
          <p>
            Stella Lodge est une maison simple et confortable, à Tahiti. On y
            vient en couple, en famille ou entre amis, pour se reposer au jardin
            et rayonner dans l’île.
          </p>
          <dl>
            <div>
              <dt>Chambres</dt>
              <dd>2</dd>
            </div>
            <div>
              <dt>Salle de bain</dt>
              <dd>1</dd>
            </div>
            <div>
              <dt>Voyageurs</dt>
              <dd>Jusqu’à {reglages.capacite}</dd>
            </div>
          </dl>
        </section>

        <section className="zone visite" id="maison">
          <h2>La maison</h2>
          <div className="espace">
            <h3>Le jardin et la terrasse</h3>
            <div className="rang">
              <Photo index={0} />
              <Photo index={1} />
            </div>
          </div>
          <div className="espace">
            <h3>Le salon et la cuisine</h3>
            <div className="rang">
              <Photo index={2} />
              <Photo index={3} />
            </div>
          </div>
          <div className="espace">
            <h3>Les chambres</h3>
            <div className="rang">
              <Photo index={4} />
              <Photo index={5} />
            </div>
          </div>
          <div className="espace duo">
            <div>
              <h3>La salle de bain</h3>
              <div className="rang">
                <Photo index={6} />
              </div>
            </div>
            <div>
              <h3>Équipements</h3>
              <dl className="equipements">
                <div>
                  <dt>Cuisine</dt>
                  <dd>
                    Gazinière, four, micro-ondes, réfrigérateur, ustensiles,
                    machine à café, bouilloire, cuiseur à riz
                  </dd>
                </div>
                <div>
                  <dt>Linge</dt>
                  <dd>Machine à laver</dd>
                </div>
                <div>
                  <dt>Confort</dt>
                  <dd>Climatisation, jardin privé, terrasse</dd>
                </div>
                <div>
                  <dt>Internet et télévision</dt>
                  <dd>
                    Fibre, Wi-Fi dans toutes les pièces, télévision connectée
                    avec Netflix
                  </dd>
                </div>
                <div>
                  <dt>Stationnement</dt>
                  <dd>
                    Garage privé, places supplémentaires, portail électrique
                  </dd>
                </div>
                <div>
                  <dt>Entretien</dt>
                  <dd>Outils et produits à disposition</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section className="zone colonnes" id="quartier">
          <div className="intro">
            <h2>Le quartier</h2>
            <p>
              De quoi manger et faire quelques courses à pied. Le reste se
              rejoint vite en voiture, et des plages sont à proximité.
            </p>
            <a
              className="lien"
              href="https://www.google.com/maps?q=-17.527361,-149.559583&z=15&hl=fr"
              target="_blank"
              rel="noopener"
            >
              Voir sur Google Maps
            </a>
          </div>
          <ul className="trajets">
            <li>
              <b>
                3 min<span>à pied</span>
              </b>
              <p>Restauration, épicerie</p>
            </li>
            <li>
              <b>
                3 min<span>en voiture</span>
              </b>
              <p>
                Pharmacie, supermarché Auchan, marché de Pirae, cinéma Majestic,
                Snack Lagon Bleu
              </p>
            </li>
            <li>
              <b>
                5 min<span>en voiture</span>
              </b>
              <p>Centre-ville, marché de Papeete, cathédrale, hôpital</p>
            </li>
            <li>
              <b>
                8 min<span>en voiture</span>
              </b>
              <p>Carrefour</p>
            </li>
          </ul>
        </section>

        <section className="zone colonnes" id="tarifs">
          <div className="intro">
            <h2>Tarifs</h2>
            <p>
              Tous les équipements de la maison sont inclus.
              {tarifs.some((t) => t.prix < base) &&
                ` Les réductions sont calculées sur la base de ${montant(base)} par nuit.`}
            </p>
            <Bouton />
          </div>
          <div>
            <table>
              <caption>Tarifs selon la durée du séjour</caption>
              <tbody>
                {tarifs.map(({ min, max, prix }) => (
                  <tr key={min}>
                    <th scope="row">
                      {duree({ min, max, prix })}{" "}
                      {prix < base && (
                        <>
                          <small>
                            −{Math.round(100 * (1 - prix / base))} %
                          </small>
                          <span>
                            {montant((base - prix) * min)} économisés sur{" "}
                            {pluriel(min, "nuit")}
                          </span>
                        </>
                      )}
                    </th>
                    <td>
                      <b>{montant(prix)}</b>
                      {max !== 1 && <span>par nuit</span>}
                    </td>
                  </tr>
                ))}
                {dernier !== null && (
                  <tr>
                    <th scope="row">
                      {dernier === undefined
                        ? "Tous les séjours"
                        : `${pluriel(dernier + 1, "nuit")} ou plus`}
                      <span>Tarif négociable selon la durée</span>
                    </th>
                    <td>
                      <b>Sur demande</b>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <dl className="equipements conditions">
              <div>
                <dt>Ménage</dt>
                <dd>
                  {menage === null
                    ? "Montant sur demande"
                    : `${montant(menage)} par séjour`}
                </dd>
              </div>
              <div>
                <dt>Horaires</dt>
                <dd>
                  {menage === null
                    ? "Précisés par l’hôte"
                    : `Arrivée à ${reglages.heureArrivee.replace(/ /g, "\u00a0")}, départ à ${reglages.heureDepart.replace(/ /g, "\u00a0")}`}
                </dd>
              </div>
              <div>
                <dt>Acompte</dt>
                <dd>La réservation est confirmée à sa réception</dd>
              </div>
              <div>
                <dt>Dépôt de garantie</dt>
                <dd>
                  Selon le séjour, rendu à la fin en l’absence de dégradation ou
                  de perte
                </dd>
              </div>
              <div>
                <dt>Dans la maison</dt>
                <dd>Non-fumeur, animaux non acceptés</dd>
              </div>
              <div>
                <dt>Accessibilité</dt>
                <dd>
                  Le logement ne convient pas aux personnes à mobilité réduite
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="zone colonnes" id="disponibilites">
          <div className="intro">
            <h2>Disponibilités</h2>
            <p>
              Les dates en rouge sont déjà réservées. L’hôte confirme les autres
              quand il répond à votre demande.
            </p>
            <Bouton />
          </div>
          {prises ? (
            <Disponibilites prises={prises} jour={aujourdHui()} />
          ) : (
            <p>
              Le calendrier ne s’affiche pas pour le moment. Envoyez vos dates,
              l’hôte vous répondra.
            </p>
          )}
        </section>

        <section className="zone colonnes" id="questions">
          <div className="intro">
            <h2>Questions fréquentes</h2>
          </div>
          <div>
            <details open>
              <summary>Ma demande vaut-elle réservation&nbsp;?</summary>
              <p>
                Non. L’hôte vérifie vos dates, puis vous répond. La réservation
                est confirmée une fois l’acompte reçu.
              </p>
            </details>
            <details>
              <summary>Y a-t-il une piscine&nbsp;?</summary>
              <p>
                Non. La maison a un jardin avec deux transats et une terrasse
                couverte.
              </p>
            </details>
            <details>
              <summary>Faut-il une voiture&nbsp;?</summary>
              <p>
                L’épicerie et de quoi manger sont à trois minutes à pied. Une
                voiture est utile pour le centre-ville et le reste de l’île.
              </p>
            </details>
            <details>
              <summary>Où se garer&nbsp;?</summary>
              <p>
                Dans le garage privé, derrière un portail électrique. Il y a
                aussi des places supplémentaires.
              </p>
            </details>
            <details>
              <summary>Peut-on rester un mois&nbsp;?</summary>
              <p>
                Oui, sur demande. Indiquez vos dates dans le formulaire, l’hôte
                vous proposera un tarif.
              </p>
            </details>
          </div>
        </section>

        <section className="zone colonnes" id="contact">
          <div className="intro">
            <h2>Nous contacter</h2>
            <p>
              Une question avant de demander vos dates&nbsp;? Appelez-nous ou
              écrivez-nous, comme vous préférez.
            </p>
          </div>
          <ul className="contacts">
            <li>
              <a href="tel:+68987306279">
                <span>Téléphone</span>
                <b>87&nbsp;30&nbsp;62&nbsp;79</b>
              </a>
            </li>
            <li>
              <a
                href="https://www.facebook.com/profile.php?id=61571972866642"
                target="_blank"
                rel="noopener"
              >
                <span>Facebook</span>
                <b>Stella Lodge sur Facebook</b>
              </a>
            </li>
            <li>
              <a href="mailto:kimitetemaruarii@gmail.com">
                <span>E-mail</span>
                <b>kimitetemaruarii@gmail.com</b>
              </a>
            </li>
          </ul>
        </section>
      </main>
      <div className="fin">
        <div className="zone">
          <h2>Quand venez-vous&nbsp;?</h2>
          <Bouton />
          <footer>
            <span>Stella Lodge, Papeete, Tahiti</span>
            <a
              href="https://instagram.com/stellalodgetahiti"
              target="_blank"
              rel="noopener"
            >
              Instagram
            </a>
          </footer>
        </div>
      </div>
      {/* Sans base configurée, le visiteur envoie lui-même son message. */}
      <Demande
        reglages={reglages}
        prises={prises ?? []}
        direct={!!process.env.SUPABASE_URL && !!process.env.ALERTE_RESEND_KEY}
      />
    </>
  );
}
