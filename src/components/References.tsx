'use client'

import { useMemo, useRef, useState } from 'react'
import { useInView } from '@/lib/useInView'

type Testimonial = {
  quote: string
  author: string
  role: string
}

type Case = {
  /** Absent pour les projets confidentiels. */
  name?: string
  url?: string
  category: string
  sector: string
  focus: string
  scope: string[]
  image: string
  delay: string
  testimonial?: Testimonial
}

const CASES: Case[] = [
  {
    name: 'Doxamed',
    url: 'https://doxamed.com',
    category: 'Santé',
    sector: 'Santé / prévention en entreprise',
    focus: 'Site vitrine & présentation des programmes',
    scope: ['Site vitrine', 'Back-office de gestion des contenus', 'Prise de contact'],
    image: '/photos/ref-doxamed.jpg',
    delay: '12 jours',
    testimonial: {
      quote:
        'Merci à TheOtter pour cet accompagnement dans la refonte de notre site Internet. Le studio qui “casse les codes” a toujours été à l’écoute, réactif, efficace et disponible. Son expertise et son sens du détail ont permis de nous doter d’un site à la hauteur de nos ambitions.',
      author: 'Frédéric Hervé',
      role: 'Directeur des Opérations et de la Qualité, Doxamed',
    },
  },
  {
    name: 'Teledok',
    url: 'https://teledok.fr',
    category: 'Santé',
    sector: 'Téléconsultation médicale',
    focus: 'Site vitrine & parcours de soins',
    scope: ['Site vitrine', 'Back-office de gestion des contenus', 'Prise de contact'],
    image: '/photos/ref-teledok.jpg',
    delay: '8 jours',
    testimonial: {
      quote:
        'TheOtter a compris nos problématiques et a parfaitement répondu à notre cahier des charges… dans un délai plus qu’optimal ! Aujourd’hui, Teledok dispose d’une plateforme moderne et fidèle à son identité. Le résultat est parfaitement adapté à nos enjeux.',
      author: 'Dr Stéphane Illouz',
      role: 'Cofondateur de Teledok',
    },
  },
  {
    name: 'Les Extensions Nouvelles',
    url: 'https://lesextensionsnouvelles.fr',
    category: 'Habitat',
    sector: 'Extension & rénovation de maison',
    focus: 'Site vitrine + générateur d’images IA',
    scope: ['Site vitrine', 'Générateur d’images IA', 'Prise de contact'],
    image: '/photos/ref-extensions.jpg',
    delay: '8 jours',
  },
  {
    category: 'Habitat',
    sector: 'Agence immobilière',
    focus: 'Vente, location & gestion locative',
    scope: ['Site vitrine', 'Estimation en ligne', 'Barème d’honoraires'],
    image: '/photos/agence-immobiliere-web.jpg',
    delay: '5 jours',
  },
  {
    name: 'H&F Gonder — Avocats Associés',
    url: 'https://www.gonder-associes.fr',
    category: 'Avocats',
    sector: 'Cabinet d’avocats',
    focus: 'Droit immobilier & recouvrement',
    scope: ['Site vitrine', 'Prise de contact', 'SEO local'],
    image: '/photos/ref-gonder.jpg',
    delay: '2 jours',
  },
  {
    name: 'Maître Abdoul Kader Bitie',
    url: 'https://akbitie-avocat.com',
    category: 'Avocats',
    sector: 'Cabinet d’avocats',
    focus: 'Droit des affaires, fiscalité & droit minier',
    scope: ['Site vitrine', 'Back-office de gestion des contenus', 'Ressources juridiques'],
    image: '/photos/ref-bitie.jpg',
    delay: '2 jours',
  },
  {
    category: 'Avocats',
    sector: 'Cabinet d’avocats',
    focus: 'Droit pénal',
    scope: ['Site vitrine', 'Prise de RDV', 'Contenus & mentions légales'],
    delay: '3 jours',
    image: '/photos/avocat-penal-web.jpg',
  },
  {
    category: 'Avocats',
    sector: 'Cabinet d’avocats',
    focus: 'Droit des affaires & fiscalité',
    scope: ['Site vitrine', 'Grille d’honoraires', 'Ressources juridiques'],
    delay: '3 jours',
    image: '/photos/avocat-affaires-web.jpg',
  },
  {
    category: 'Avocats',
    sector: 'Cabinet d’avocats',
    focus: 'Droit médical & dommage corporel',
    scope: ['Site vitrine', 'Avis clients', 'Ressources juridiques'],
    delay: '2 jours',
    image: '/photos/avocat-sante-web.jpg',
  },
  {
    category: 'Avocats',
    sector: 'Cabinet d’avocats',
    focus: 'Droit du travail & sécurité sociale',
    scope: ['Site vitrine', 'Prise de RDV', 'Ressources juridiques'],
    delay: '2 jours',
    image: '/photos/avocat-travail-web.jpg',
  },
  {
    category: 'Avocats',
    sector: 'Cabinet d’avocats',
    focus: 'Droit de la famille & successions',
    scope: ['Site vitrine', 'Ressources juridiques', 'Prise de contact'],
    delay: '3 jours',
    image: '/photos/avocat-famille-web.jpg',
  },
  {
    category: 'Avocats',
    sector: 'Cabinet d’avocats',
    focus: 'Droit des étrangers & de la famille',
    scope: ['Site vitrine', 'Grille d’honoraires', 'Ressources juridiques'],
    delay: '3 jours',
    image: '/photos/avocat-etrangers-web.jpg',
  },
]

/** Nombre de projets affichés avant le bouton « Voir toutes les références ». */
const INITIAL_COUNT = 6
const ALL = 'Tous'

const ArrowUpRight = ({ size = 11 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17L17 7M8 7h9v9" />
  </svg>
)

export default function References() {
  const { ref, isInView } = useInView<HTMLElement>({ threshold: 0.1 })
  const [category, setCategory] = useState(ALL)
  const [expanded, setExpanded] = useState(false)
  const quotesRef = useRef<HTMLDivElement>(null)

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const c of CASES) counts.set(c.category, (counts.get(c.category) ?? 0) + 1)
    return [[ALL, CASES.length] as const, ...[...counts.entries()].sort((a, b) => b[1] - a[1])]
  }, [])

  const filtered = category === ALL ? CASES : CASES.filter((c) => c.category === category)
  const visible = expanded ? filtered : filtered.slice(0, INITIAL_COUNT)
  const testimonials = CASES.filter((c) => c.testimonial)

  const scrollQuotes = (direction: 1 | -1) => {
    const track = quotesRef.current
    if (!track) return
    const card = track.querySelector<HTMLElement>('[data-quote]')
    track.scrollBy({ left: direction * ((card?.offsetWidth ?? track.clientWidth) + 24), behavior: 'smooth' })
  }

  return (
    <section id="references" ref={ref} className="bg-[var(--color-paper-dim)] py-24 sm:py-32">
      <div className="max-w-6xl mx-auto px-6">
        <div className={`max-w-2xl mb-12 reveal ${isInView ? 'is-visible' : ''}`}>
          <span className="text-xs uppercase tracking-[0.2em] text-[var(--color-copper-dark)]">
            Références
          </span>
          <h2 className="font-display text-3xl sm:text-4xl leading-tight mt-4 text-balance">
            Des projets réels, livrés en jours, pas en mois.
          </h2>
          <p className="text-[var(--color-mist)] leading-relaxed mt-5">
            Certains clients nous autorisent à partager leur nom, d&rsquo;autres
            préfèrent rester discrets. Dans ce cas, le projet est présenté
            sans identification&nbsp;; nous vous en montrons volontiers le
            détail sur demande.
          </p>
        </div>

        {/* ---------- Filtres ---------- */}
        {categories.length > 2 && (
          <div
            role="group"
            aria-label="Filtrer les références par secteur"
            className={`flex flex-wrap gap-2 mb-8 reveal ${isInView ? 'is-visible' : ''}`}
            style={{ '--reveal-delay': '100ms' } as React.CSSProperties}
          >
            {categories.map(([label, count]) => {
              const active = label === category
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setCategory(label)
                    setExpanded(false)
                  }}
                  className={`text-sm px-4 py-1.5 rounded-full transition-colors ${
                    active
                      ? 'bg-[var(--color-ink)] text-[var(--color-paper)] border border-[var(--color-ink)]'
                      : 'text-[var(--color-ink)] border border-[var(--color-line)] hover:border-[var(--color-copper-dark)] hover:text-[var(--color-copper-dark)]'
                  }`}
                >
                  {label}
                  <span className={`ml-1.5 text-xs ${active ? 'opacity-60' : 'text-[var(--color-mist)]'}`}>{count}</span>
                </button>
              )
            })}
          </div>
        )}

        {/* ---------- Grille de projets ---------- */}
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((c, i) => {
            const isNamed = Boolean(c.url)
            const Wrapper = isNamed ? 'a' : 'div'
            return (
              <li
                key={(c.name ?? '') + c.sector + c.focus}
                className={`reveal ${isInView ? 'is-visible' : ''}`}
                style={{ '--reveal-delay': `${Math.min(i, 5) * 80}ms` } as React.CSSProperties}
              >
                <Wrapper
                  {...(isNamed ? { href: c.url, target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="ref-card group flex flex-col h-full rounded-2xl overflow-hidden bg-[var(--color-paper)]"
                  style={{ border: '1px solid var(--color-line)' }}
                >
                  <div className="aspect-[16/9] relative overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.image}
                      alt={isNamed ? `Aperçu du site ${c.name}` : 'Aperçu du projet (image floutée par confidentialité)'}
                      width={900}
                      height={506}
                      loading="lazy"
                      className="w-full h-full object-cover object-left-top"
                    />
                    {!isNamed && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src="/brand/theotter-confidentiel.png"
                        alt="Projet confidentiel"
                        width={1234}
                        height={479}
                        loading="lazy"
                        className="absolute inset-0 m-auto h-12 w-auto opacity-95 pointer-events-none"
                      />
                    )}
                    <span
                      className="absolute top-3 right-3 text-xs px-2.5 py-1 rounded-full text-[var(--color-ink)]"
                      style={{ background: 'rgba(248,246,241,0.92)' }}
                    >
                      Livré en {c.delay}
                    </span>
                  </div>
                  <div className="flex flex-col flex-1 p-5">
                    <span className="text-[11px] uppercase tracking-wide text-[var(--color-copper-dark)]">{c.sector}</span>
                    <h3 className="font-display text-base leading-snug mt-1">{c.name ?? c.focus}</h3>
                    {isNamed && <p className="text-sm text-[var(--color-mist)] mt-0.5">{c.focus}</p>}
                    <p className="text-xs text-[var(--color-mist)] mt-3 leading-relaxed">{c.scope.join(' · ')}</p>
                    <div className="mt-auto pt-4 flex items-center justify-between gap-3 text-xs">
                      {c.testimonial ? (
                        <span className="flex items-center gap-1.5 text-[var(--color-mist)]">
                          <span className="font-display text-base leading-none text-[var(--color-copper)]">«</span>
                          Témoignage ci-dessous
                        </span>
                      ) : (
                        <span />
                      )}
                      {isNamed ? (
                        <span className="shrink-0 flex items-center gap-1 text-[var(--color-copper-dark)]">
                          Voir le site <ArrowUpRight />
                        </span>
                      ) : (
                        <span className="shrink-0 text-[var(--color-mist)]">Projet confidentiel</span>
                      )}
                    </div>
                  </div>
                </Wrapper>
              </li>
            )
          })}
        </ul>

        {filtered.length > INITIAL_COUNT && (
          <div className="flex justify-center mt-10">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="btn-outline-dark text-sm px-6 py-2.5 rounded-full"
            >
              {expanded ? 'Afficher moins' : `Voir toutes les références (${filtered.length})`}
            </button>
          </div>
        )}

        {/* ---------- Témoignages ---------- */}
        {testimonials.length > 0 && (
          <div className="mt-20 sm:mt-24">
            <div className="flex items-end justify-between gap-6 mb-8">
              <h3 className="font-display text-2xl sm:text-3xl leading-tight">Ils en parlent</h3>
              {testimonials.length > 2 && (
                <div className="hidden sm:flex gap-3">
                  {([-1, 1] as const).map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => scrollQuotes(dir)}
                      aria-label={dir === -1 ? 'Témoignage précédent' : 'Témoignage suivant'}
                      className="w-10 h-10 rounded-full flex items-center justify-center border border-[var(--color-line)] text-[var(--color-ink)] hover:border-[var(--color-copper-dark)] hover:text-[var(--color-copper-dark)] transition-colors"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={dir === -1 ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
                      </svg>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div ref={quotesRef} className="flex gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-6 px-6">
              {testimonials.map((c) => {
                const t = c.testimonial!
                return (
                  <figure
                    key={t.author}
                    data-quote
                    className="snap-start shrink-0 w-[88%] md:w-[calc(50%-12px)] flex flex-col rounded-2xl p-8 sm:p-10 bg-[var(--color-navy)] text-[var(--color-paper)]"
                  >
                    <span aria-hidden="true" className="font-display text-5xl leading-none text-[var(--color-copper-light)]">
                      «
                    </span>
                    <blockquote className="mt-4 text-[15px] sm:text-base leading-relaxed text-[rgba(248,246,241,0.9)]">
                      {t.quote}
                    </blockquote>
                    <figcaption className="mt-auto pt-8 flex items-center justify-between gap-4">
                      <div>
                        <div className="font-medium text-sm">{t.author}</div>
                        <div className="text-xs text-[rgba(248,246,241,0.6)] mt-0.5">{t.role}</div>
                      </div>
                      {c.url && (
                        <a
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 text-xs flex items-center gap-1 text-[var(--color-copper-light)] hover:underline"
                        >
                          {c.name} <ArrowUpRight />
                        </a>
                      )}
                    </figcaption>
                  </figure>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
