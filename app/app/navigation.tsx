"use client";
import { useState, useRef, useEffect } from "react";
import { photos } from "./photos";
export function Bouton() {
  return (
    <button
      className="bouton"
      type="button"
      data-demande
      aria-haspopup="dialog"
      onClick={() =>
        document.querySelector<HTMLDialogElement>("#demande")?.showModal()
      }
    >
      Demander un séjour
    </button>
  );
}
export function Entete() {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const update = () => {
      const h = ref.current!;
      h.classList.toggle("apres", scrollY > innerHeight * 0.45);
      h.classList.toggle("plein", open || scrollY > 24);
    };
    const escape = (e: KeyboardEvent) => {
      if (open && e.key === "Escape") {
        setOpen(false);
        menu.current?.focus();
      }
    };
    update();
    window.addEventListener("scroll", update);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <header
      ref={ref}
      className={open ? "entete-site ouvert" : "entete-site"}
      onClick={(e) => {
        if (e.target !== menu.current) setOpen(false);
      }}
    >
      <a className="marque" href="#accueil">
        Stella Lodge
      </a>
      <nav className="liens" id="liens" aria-label="Navigation">
        <a href="#maison">La maison</a>
        <a href="#quartier">Le quartier</a>
        <a href="#tarifs">Tarifs</a>
        <a href="#disponibilites">Disponibilités</a>
        <a href="#questions">Questions</a>
        <a href="#contact">Contact</a>
      </nav>
      <Bouton />
      <button
        className="menu"
        type="button"
        ref={menu}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="liens"
      >
        {open ? "Fermer" : "Menu"}
      </button>
    </header>
  );
}
export function Accueil() {
  const video = useRef<HTMLVideoElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const [pause, setPause] = useState(true);
  useEffect(() => {
    const v = video.current!,
      cadre = scene.current!,
      calme = matchMedia("(prefers-reduced-motion:reduce)");
    const base = matchMedia("(max-width:800px)").matches
      ? "/media/jardin-mobile"
      : "/media/jardin";
    v.poster = base + ".jpg";
    v.src = base + ".mp4";
    setPause(calme.matches);
    const update = () => {
      const distance = cadre.parentElement!.offsetHeight - cadre.offsetHeight;
      const x =
        calme.matches || distance <= 0
          ? 0
          : Math.min(1, Math.max(0, scrollY / distance));
      cadre.style.setProperty("--p", String(x));
      cadre
        .querySelectorAll<HTMLElement>(".mots,.pause")
        .forEach((el) => (el.inert = x > 0.4));
    };
    const change = () => {
      setPause(calme.matches);
      update();
    };
    update();
    window.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    calme.addEventListener("change", change);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      calme.removeEventListener("change", change);
    };
  }, []);
  useEffect(() => {
    const v = video.current!;
    let active = true;
    const obs = new IntersectionObserver(([e]) => {
      if (!pause && e.isIntersecting)
        v.play().catch((err) => {
          if (active && err.name !== "AbortError") setPause(true);
        });
      else v.pause();
    });
    obs.observe(v);
    return () => {
      active = false;
      obs.disconnect();
    };
  }, [pause]);
  return (
    <section className="accueil" id="accueil">
      <div ref={scene} className="scene">
        <div className="media">
          <video
            ref={video}
            preload="none"
            muted
            loop
            playsInline
            aria-hidden="true"
          ></video>
        </div>
        <div className="mots">
          <h1>
            Une maison <span>au calme,</span> <span>à Papeete</span>
          </h1>
          <p>
            Un jardin, une terrasse, et le centre-ville à cinq minutes en
            voiture.
          </p>
          <Bouton />
        </div>
        <button
          className="pause"
          type="button"
          onClick={() => setPause(!pause)}
          aria-pressed={pause}
          aria-label={pause ? "Lire la vidéo" : "Mettre la vidéo en pause"}
        >
          <svg width="18" height="18" fill="currentColor">
            <path className="p" d="M4 2h3v14H4zM11 2h3v14h-3z" />
            <path className="l" d="M4 1.5v15L16 9z" />
          </svg>
        </button>
      </div>
    </section>
  );
}
export function Photo({ index }: { index: number }) {
  const item = photos[index];
  return (
    <button
      className="photo"
      style={{ "--r": item.r } as React.CSSProperties}
      aria-label={"Agrandir : " + item.alt}
      onClick={() =>
        window.dispatchEvent(new CustomEvent("photo:ouvrir", { detail: index }))
      }
    >
      <img src={item.src} alt={item.alt} loading="lazy" />
    </button>
  );
}
export function Galerie() {
  const ref = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const move = (step: number) =>
    setIndex((n) => ((n ?? 0) + step + photos.length) % photos.length);
  useEffect(() => {
    const show = (e: Event) => {
      setIndex((e as CustomEvent<number>).detail);
      ref.current?.showModal();
    };
    window.addEventListener("photo:ouvrir", show);
    return () => window.removeEventListener("photo:ouvrir", show);
  }, []);
  return (
    <dialog
      id="visionneuse"
      ref={ref}
      aria-label="Photo agrandie"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
    >
      {index !== null && (
        <img src={photos[index].src} alt={photos[index].alt} />
      )}
      <div className="barre">
        <p aria-live="polite">{index !== null && photos[index].alt}</p>
        <button data-pas="-1" onClick={() => move(-1)}>
          Précédente
        </button>
        <button data-pas="1" onClick={() => move(1)}>
          Suivante
        </button>
        <button data-fermer onClick={() => ref.current?.close()}>
          Fermer
        </button>
      </div>
    </dialog>
  );
}
