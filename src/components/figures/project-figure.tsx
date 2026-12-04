import { lazy, Suspense, useId, useState } from 'react'
import { useIntl } from 'react-intl'
import type { Localised } from '@/data'
import { useLocale } from '@/i18n/use-locale'

const ProjectHairline = lazy(() => import('./project-hairline'))
const drawings = {
  'design-library': lazy(() => import('./generated/design-library.gen')),
  kalunza: lazy(() => import('./generated/kalunza.gen')),
  asm: lazy(() => import('./generated/asm.gen')),
  'people-lens': lazy(() => import('./generated/people-lens.gen')),
  parley: lazy(() => import('./generated/parley.gen')),
} satisfies Record<ProjectFigureId, React.ComponentType<{ selected: number }>>
const HAIRLINE_LAYOUT = 'aspect-[5/4] w-24 shrink-0 sm:w-32'

type Part = { label: Localised; detail: Localised }
type Figure = {
  title: Localised
  hairlineLabel: Localised
  parts: [Part, Part, Part]
}

const PROJECT_FIGURES = {
  'design-library': {
    title: { en: 'From brief to install', fr: 'Du brief à l’installation' },
    hairlineLabel: { en: 'An interface in four layers', fr: 'Une interface en quatre couches' },
    parts: [
      {
        label: { en: 'Brief', fr: 'Brief' },
        detail: {
          en: 'The original prompt stays beside the design, so its constraints can be reviewed and changed.',
          fr: 'Le prompt d’origine accompagne la maquette. Ses contraintes peuvent être relues et modifiées.',
        },
      },
      {
        label: { en: 'Component', fr: 'Composant' },
        detail: {
          en: 'The generated interface is stored as source files that can be reviewed with its brief.',
          fr: 'L’interface générée est conservée sous forme de fichiers source que l’on peut relire avec le brief.',
        },
      },
      {
        label: { en: 'Registry', fr: 'Registre' },
        detail: {
          en: 'A registry entry gives shadcn the files and dependencies it needs to install the component.',
          fr: 'L’entrée du registre indique à shadcn les fichiers et dépendances nécessaires pour installer le composant.',
        },
      },
    ],
  },
  kalunza: {
    title: { en: 'From catalog to storefront', fr: 'Du catalogue à la boutique' },
    hairlineLabel: {
      en: 'A document being formatted',
      fr: 'Un document en cours de mise en forme',
    },
    parts: [
      {
        label: { en: 'Catalog input', fr: 'Données source' },
        detail: {
          en: 'The same source data gives the Python scripts a repeatable catalog import.',
          fr: 'À partir des mêmes données source, les scripts Python reproduisent le même import catalogue.',
        },
      },
      {
        label: { en: 'Development store', fr: 'Boutique de test' },
        detail: {
          en: 'The import runs in a development store where the product and pages can be reviewed.',
          fr: 'L’import s’exécute dans une boutique de test où le produit et les pages peuvent être vérifiés.',
        },
      },
      {
        label: { en: 'Live catalog', fr: 'Catalogue en ligne' },
        detail: {
          en: 'A CSV export of the live catalog makes manual edits visible when compared with the source.',
          fr: 'L’export CSV du catalogue en ligne révèle les modifications manuelles quand on le compare aux données source.',
        },
      },
    ],
  },
  asm: {
    title: {
      en: 'What changed since the last run?',
      fr: 'Qu’est-ce qui a changé depuis le dernier relevé ?',
    },
    hairlineLabel: { en: 'A cabinet of stored records', fr: 'Une armoire de relevés archivés' },
    parts: [
      {
        label: { en: 'Previous snapshot', fr: 'Relevé précédent' },
        detail: {
          en: 'This example starts with three records already present in the local inventory.',
          fr: 'Dans cet exemple, trois entrées figurent déjà dans l’inventaire local.',
        },
      },
      {
        label: { en: 'Current snapshot', fr: 'Relevé actuel' },
        detail: {
          en: 'The current snapshot has four records. The three known entries get a newer last-seen timestamp.',
          fr: 'Le relevé actuel contient quatre entrées. La date de dernière observation des trois entrées connues est mise à jour.',
        },
      },
      {
        label: { en: 'Reported change', fr: 'Changement signalé' },
        detail: {
          en: 'The report contains the one record whose first-seen timestamp belongs to the current run.',
          fr: 'Le rapport contient la seule entrée dont la première observation date du relevé actuel.',
        },
      },
    ],
  },
  'people-lens': {
    title: { en: 'How a finding earns a verdict', fr: 'Comment un constat est évalué' },
    hairlineLabel: {
      en: 'An isometric chart with movable bars',
      fr: 'Un graphique isométrique à barres mobiles',
    },
    parts: [
      {
        label: { en: 'Blind review', fr: 'Revue à l’aveugle' },
        detail: {
          en: 'The reviewer sees the surrounding thread and labels the finding before seeing the model’s decision.',
          fr: 'La personne chargée de la revue lit le fil et qualifie le constat avant de voir la décision du modèle.',
        },
      },
      {
        label: { en: 'Calibration', fr: 'Calibration' },
        detail: {
          en: 'The labelled sample is compared with the model’s output to measure precision and recall per detector.',
          fr: 'Les annotations sont comparées aux résultats du modèle pour mesurer la précision et le rappel de chaque détecteur.',
        },
      },
      {
        label: { en: 'Human verdict', fr: 'Verdict humain' },
        detail: {
          en: 'A human decision to accept or reject a finding takes precedence on later passes.',
          fr: 'La décision humaine d’accepter ou de rejeter un constat prévaut lors des passages suivants.',
        },
      },
    ],
  },
  parley: {
    title: { en: 'Two inputs, one timeline', fr: 'Deux entrées, une chronologie' },
    hairlineLabel: {
      en: 'An audio patch panel with cables',
      fr: 'Un panneau de brassage audio avec ses câbles',
    },
    parts: [
      {
        label: { en: 'System audio', fr: 'Audio système' },
        detail: {
          en: 'The system captures the call’s playback, including buffering from the conferencing app.',
          fr: 'La capture système récupère le son de l’appel avec le délai de mise en mémoire tampon de l’application.',
        },
      },
      {
        label: { en: 'Microphone', fr: 'Microphone' },
        detail: {
          en: 'The microphone captures the local voice on a separate track with different timing.',
          fr: 'Le microphone capte la voix locale sur une piste distincte avec une latence différente.',
        },
      },
      {
        label: { en: 'Aligned timeline', fr: 'Pistes alignées' },
        detail: {
          en: 'The tracks are aligned before speaker detection so timing differences are less likely to create a duplicate speaker.',
          fr: 'Les pistes sont alignées avant la détection des locuteurs pour éviter qu’un décalage ne dédouble une voix.',
        },
      },
    ],
  },
} satisfies Record<string, Figure>

export type ProjectFigureId = keyof typeof PROJECT_FIGURES

export function ProjectFigure({ project }: { project: ProjectFigureId }) {
  const locale = useLocale()
  const intl = useIntl()
  const id = useId()
  const [selected, setSelected] = useState(0)
  const figure = PROJECT_FIGURES[project]
  const Drawing = drawings[project]

  return (
    <figure
      className="case-study-figure not-prose my-8 overflow-hidden rounded-frame border border-line bg-raised"
      aria-labelledby={`${id}-title`}
    >
      <figcaption className="flex min-h-20 items-center justify-between gap-2 px-4 sm:px-5">
        <span id={`${id}-title`} className="text-base font-medium text-ink">
          {figure.title[locale]}
        </span>
        <Suspense fallback={<div className={HAIRLINE_LAYOUT} />}>
          <ProjectHairline
            project={project}
            label={figure.hairlineLabel[locale]}
            className={HAIRLINE_LAYOUT}
          />
        </Suspense>
      </figcaption>
      <Suspense fallback={<div className="aspect-[520/199]" aria-hidden="true" />}>
        <Drawing selected={selected} />
      </Suspense>
      <div className="grid gap-3 border-t border-line px-4 py-4 sm:px-5">
        <fieldset className="m-0 flex min-w-0 flex-wrap gap-2 p-0">
          <legend className="sr-only">{intl.formatMessage({ id: 'project.figureParts' })}</legend>
          {figure.parts.map(({ label }, index) => (
            <label key={label.en} className="cursor-pointer">
              <input
                type="radio"
                name={id}
                value={index}
                checked={selected === index}
                onChange={() => setSelected(index)}
                className="peer sr-only"
              />
              <span className="inline-flex min-h-11 items-center rounded-plate border border-line px-3 text-xs font-medium text-muted peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                {label[locale]}
              </span>
            </label>
          ))}
        </fieldset>
        <p role="status" className="min-h-12 text-sm/6 text-muted">
          {figure.parts[selected].detail[locale]}
        </p>
      </div>
    </figure>
  )
}
