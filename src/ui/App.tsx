import { useCallback, useMemo, useState } from 'react';
// The mark is inlined rather than linked so the tile's custom properties resolve
// against the live theme. It is our own build-time asset, not user input.
import markSvg from './mark.svg?raw';
import markReversedSvg from './mark-reversed.svg?raw';
import { useTheme } from './theme.js';
import type { ThemeChoice } from './theme.js';
import { SunIcon, MoonIcon } from './Icon.js';
import { PaletteSelect } from './PaletteSelect.js';
import { usePalette } from './usePalette.js';
import { APP_VERSION, BRAND } from '../config/branding.js';
import { FeedbackButton } from './FeedbackForm.js';
import { SiteFooter } from './SiteFooter.js';
import { ProgrammeEditor } from './ProgrammeEditor.js';
import { ZoneBars } from '../charts/ZoneBars.js';
import { AreaEnergyRings } from '../charts/AreaEnergyRings.js';
import { EnergyFlow } from '../charts/EnergyFlow.js';
import { ComparisonStrip } from '../charts/ComparisonStrip.js';
import { StudyPicker } from './StudyPicker.js';
import { BenchmarkScale } from '../charts/BenchmarkScale.js';
import { Guidance } from './Guidance.js';
import { useExportContext } from './useExportContext.js';
import { estimate, compare } from '../engine/estimate.js';
import { spread } from '../engine/spread.js';
import { dataset, getCase, getLocation } from '../model/dataset.js';
import { getPreset, DEFAULT_PRESET_ID } from '../model/presets.js';
import type { Programme } from '../model/types.js';
import { eui as euiUnit } from '../units/units.js';
import type { UnitSystem } from '../units/units.js';
import {
  formatArea, carbonIntensityParts, formatCostIntensity, formatEnergy, formatEui,
} from './format.js';

export function App() {
  const theme = useTheme();
  const { palette, setPaletteId } = usePalette(theme.resolved);
  const [units, setUnits] = useState<UnitSystem>('ip');
  const [studyId, setStudyId] = useState('climate');
  const [caseId, setCaseId] = useState('baseline');

  // Switching study returns to the baseline, which both studies share. Landing
  // on the previous study's case would show a measure labelled as a climate.
  const selectStudy = useCallback((next: string) => {
    setStudyId(next);
    setCaseId('baseline');
  }, []);

  const [programme, setProgramme] = useState<Programme>(() => getPreset(DEFAULT_PRESET_ID).areas);
  // Bumped only when the programme is replaced wholesale — a preset or a paste —
  // so the editor's fields resync then, and not on every keystroke.
  const [revision, setRevision] = useState(0);

  const replaceProgramme = useCallback((next: Programme) => {
    setProgramme(next);
    setRevision((n) => n + 1);
  }, []);

  const result = useMemo(() => estimate(programme, caseId), [programme, caseId]);
  const energyByZone = useMemo(
    () => Object.fromEntries(result.zones.map((z) => [z.zoneId, z.energy])),
    [result],
  );
  const exportContext = useExportContext(result, palette);
  const comparison = useMemo(
    () => (caseId === 'baseline' ? null : compare(programme, 'baseline', caseId)),
    [programme, caseId],
  );
  const observed = useMemo(() => spread(), []);
  const simulation = getCase(caseId);
  const location = getLocation(result.locationId);

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          {/*
            Both marks are inlined and CSS picks one. Not a <picture> with a
            media query: that answers `prefers-color-scheme` only, and the theme
            here has an explicit override on top of it — a pinned light theme on
            a dark system would otherwise show the reversed mark.

            They are our own build-time files, not user input.
          */}
          <span
            className="brand-icon brand-icon--standard"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: markSvg }}
          />
          <span
            className="brand-icon brand-icon--reversed"
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: markReversedSvg }}
          />
          <div className="brand-text">
            <a className="brand-org" href={BRAND.organisationUrl}>
              {BRAND.organisation}
            </a>
            <h1>
              {BRAND.appName}
              <span className="badge">Beta</span>
            </h1>
            <span className="brand-tagline">{BRAND.tagline}</span>
          </div>
        </div>

        <div className="header-toggles">
          <FeedbackButton context={`v${APP_VERSION}, ${units.toUpperCase()} units`} />
          <PaletteSelect palette={palette} theme={theme.resolved} onChange={setPaletteId} />

          <div className="unit-toggle" role="group" aria-label="Unit system">
            {(['ip', 'si'] as UnitSystem[]).map((system) => (
              <button
                key={system}
                type="button"
                className={units === system ? 'active' : ''}
                onClick={() => setUnits(system)}
                aria-pressed={units === system}
              >
                {system.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Two buttons for three states: no stored preference follows the
              operating system, and pressing either pins it. The active button
              tracks `resolved` rather than `preference`, so it always shows
              what is actually being painted. See ui/theme.ts. */}
          <div className="unit-toggle theme-toggle" role="group" aria-label="Appearance">
            {([
              { choice: 'light' as ThemeChoice, label: 'Light', Glyph: SunIcon },
              { choice: 'dark' as ThemeChoice, label: 'Dark', Glyph: MoonIcon },
            ]).map(({ choice, label, Glyph }) => (
              <button
                key={choice}
                type="button"
                className={theme.resolved === choice ? 'active' : ''}
                onClick={() => theme.setPreference(choice)}
                aria-pressed={theme.resolved === choice}
                aria-label={`${label} appearance`}
                title={`${label} appearance`}
              >
                <Glyph />
              </button>
            ))}
          </div>
        </div>
      </header>

      {/*
        Permanent page furniture, never a dismissible modal. If a reader takes one
        number away from this tool, this is the sentence that has to travel with it.
      */}
      <p className="scope">
        <span className="scope__lead">What this is for</span>
        <span>
          Early planning and proposal work. The arithmetic is <strong>deliberately linear</strong> —
          fixed zone intensities scaled by the areas you give them — so the output is here to{' '}
          <strong>convey an idea, not predict a saving</strong>. Not for design submissions, energy
          targets, compliance paths, or quantified measure savings.
        </span>
      </p>

      <main className="workspace">
        <section className="panel" aria-labelledby="programme-title">
          <div className="panel__head">
            <h2 className="panel__title" id="programme-title">Programme</h2>
            <span className="panel__meta">
              {formatArea(result.totalArea, units)}
            </span>
          </div>
          <ProgrammeEditor
            programme={programme}
            units={units}
            revision={revision}
            onChange={setProgramme}
            onReplace={replaceProgramme}
            totalEnergyByZone={energyByZone}
            totalEnergy={result.energy}
          />
        </section>

        <section className="panel" aria-labelledby="results-title">
          <div className="panel__head">
            <h2 className="panel__title" id="results-title">Estimate</h2>
            <span className="panel__meta">
              {simulation.label} · {location.label}
            </span>
          </div>

          <StudyPicker
            programme={programme}
            caseId={caseId}
            studyId={studyId}
            units={units}
            onSelectStudy={selectStudy}
            onSelectCase={setCaseId}
          />

          <div className="headline">
            <p className="headline__label">Estimated EUI</p>
            <p className="headline__value">
              {formatEui(result.eui, units)}
              <span className="headline__unit">{euiUnit.label(units)}</span>
            </p>
            {/*
              A range, never a ± band. Five projects establish a spread, not a
              precision, and a stated envelope would invite the prediction reading
              the whole tool is built to avoid.
            */}
            <BenchmarkScale eui={result.eui} units={units} />
            <p className="headline__spread">{observed.statement}</p>
          </div>

          <div className="metrics">
            <div className="metric">
              <span className="metric__value">{formatEnergy(result.energy, units)}</span>
              <span className="metric__label">Total energy</span>
            </div>
            <div className="metric">
              <span className="metric__value">
                {carbonIntensityParts(result.carbonIntensity, units).value}{' '}
                <span className="unit">{carbonIntensityParts(result.carbonIntensity, units).unit}</span>
              </span>
              <span className="metric__label">Carbon intensity</span>
            </div>
            <div className="metric">
              <span className="metric__value">{formatCostIntensity(result.costIntensity, units)}</span>
              <span className="metric__label">
                Operating cost · {location.rates.vintage.year} rates
              </span>
            </div>
          </div>

          {simulation.note && (
            <div className="caveat caveat--note" role="note">
              <span className="caveat__lead">
                {simulation.kind === 'reverse-measure' ? 'A reverse measure' : 'About this case'}
              </span>
              <p>{simulation.note}</p>
            </div>
          )}

          {/*
            A repair is a note, not a warning. The data was corrected and the
            reader is told; nothing about the number needs treating with caution
            because of it. Warnings stay amber and mean the opposite.
          */}
          {result.repairs.length > 0 && (
            <div className="caveat caveat--note" role="note">
              <span className="caveat__lead">Corrected in this dataset</span>
              {result.repairs.map((repair) => <p key={repair}>{repair}</p>)}
            </div>
          )}

          {result.caveats.length > 0 && (
            <div className="caveat" role="note">
              <span className="caveat__lead">Known defect in the source data</span>
              {result.caveats.map((caveat) => <p key={caveat}>{caveat}</p>)}
            </div>
          )}

          {comparison && (
            <ComparisonStrip
              comparison={comparison}
              units={units}
            exportContext={exportContext}
            />
          )}
          <AreaEnergyRings
            result={result}
            exportContext={exportContext}
          />
          <EnergyFlow
            result={result}
            units={units}
            exportContext={exportContext}
          />
          <ZoneBars
            zones={result.zones}
            units={units}
            exportContext={exportContext}
          />
          <Guidance result={result} units={units} />
        </section>
      </main>

      {/* The two things the colophon carried that nothing else does. The case
          counts, the provenance date and the "nothing is kept" line all appear
          elsewhere on the page and went with it; these do not. The study is the
          attribution for the whole dataset, and the palette line is how an
          MIT-licensed palette discharges its notice inside the running app —
          which is the only copy most people will ever see. */}
      <div className="provenance">
        <span>{dataset.about.study}</span>
        <span>
          Palette: {palette.label} — {palette.source}
          {palette.licence !== 'In-house' && `, ${palette.licence}`}
          {palette.derivation === 're-stepped' && ', re-stepped for legibility'}
        </span>
      </div>

      <SiteFooter />
    </div>
  );
}
