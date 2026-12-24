"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  PRESETS,
  SAMPLE_RATE,
  STEP_COUNT,
  STYLE_IDS,
  barSeconds,
  encodeWav,
  grooveFigures,
  isStyleId,
  renderGroove,
  type GroovePreset,
  type StyleId,
} from "@/lib/groove";
import { formatMessage, type UiStrings } from "@/lib/ui-strings";
import { track } from "@/lib/shipsite-events";

type Phase = "empty" | "ready" | "working" | "success" | "error";

const ROWS = ["drums", "bass", "melody", "chords"] as const;
type RowId = (typeof ROWS)[number];

function rowLabel(t: UiStrings, row: RowId): string {
  if (row === "drums") return t.grooveRowDrums;
  if (row === "bass") return t.grooveRowBass;
  if (row === "melody") return t.grooveRowMelody;
  return t.grooveRowChords;
}

function cellLit(preset: GroovePreset, row: RowId, step: number): boolean {
  if (row === "drums") return preset.drum[step] > 0;
  if (row === "bass") return preset.bass[step] !== null;
  if (row === "melody") return preset.melody[step] !== null;
  return Math.floor(step / 4) < preset.chords.length;
}

export function GrooveTool({ strings: t }: { strings: UiStrings }) {
  const [style, setStyle] = useState<StyleId | "">("");
  const [phase, setPhase] = useState<Phase>("empty");
  const [error, setError] = useState("");
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(0);

  const presetRef = useRef<GroovePreset | null>(null);
  const samplesRef = useRef<Float32Array | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const offsetRef = useRef(0);
  const startedAtRef = useRef(0);
  const playingRef = useRef(false);
  const selectRef = useRef<HTMLSelectElement | null>(null);

  const preset = style ? PRESETS[style] : null;
  presetRef.current = preset;

  const stopSource = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const source = sourceRef.current;
    if (source) {
      try {
        source.stop();
      } catch {
        // already stopped
      }
      source.disconnect();
      sourceRef.current = null;
    }
    playingRef.current = false;
    setPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      try {
        sourceRef.current?.stop();
      } catch {
        // already stopped
      }
      void contextRef.current?.close();
    };
  }, []);

  const play = useCallback(() => {
    const samples = samplesRef.current;
    const current = presetRef.current;
    if (!samples || !current) return;
    const audioWindow = window as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const Ctor = audioWindow.AudioContext ?? audioWindow.webkitAudioContext;
    if (!Ctor) {
      setPhase("error");
      setError(t.grooveError);
      return;
    }
    let context = contextRef.current;
    if (!context) {
      context = new Ctor();
      contextRef.current = context;
    }
    if (context.state === "suspended") void context.resume();

    const buffer = context.createBuffer(1, samples.length, SAMPLE_RATE);
    buffer.getChannelData(0).set(samples);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(context.destination);

    const bar = barSeconds(current);
    const start = offsetRef.current % bar;
    source.start(0, start);
    sourceRef.current = source;
    startedAtRef.current = context.currentTime - start;
    playingRef.current = true;
    setPlaying(true);

    const ctx = context;
    timerRef.current = window.setInterval(() => {
      const elapsed = ctx.currentTime - startedAtRef.current;
      setStep(Math.floor((elapsed % bar) / (bar / STEP_COUNT)) % STEP_COUNT);
    }, 50);
  }, [t.grooveError]);

  const pause = useCallback(() => {
    const context = contextRef.current;
    const current = presetRef.current;
    if (context && playingRef.current && current) {
      const bar = barSeconds(current);
      offsetRef.current = (context.currentTime - startedAtRef.current) % bar;
    }
    stopSource();
  }, [stopSource]);

  const seek = useCallback(
    (next: number) => {
      const current = presetRef.current;
      if (!current) return;
      const bar = barSeconds(current);
      offsetRef.current = (next / STEP_COUNT) * bar;
      setStep(next);
      if (playingRef.current) {
        stopSource();
        play();
      }
    },
    [play, stopSource],
  );

  const build = useCallback(
    (next: GroovePreset) => {
      const wasPlaying = playingRef.current;
      stopSource();
      offsetRef.current = 0;
      setStep(0);
      setError("");
      setPhase("working");
      window.setTimeout(() => {
        try {
          samplesRef.current = renderGroove(next);
          setPhase("success");
          if (wasPlaying) play();
        } catch {
          setPhase("error");
          setError(t.grooveError);
        }
      }, 320);
    },
    [play, stopSource, t.grooveError],
  );

  const start = useCallback(() => {
    const current = presetRef.current;
    if (!current) {
      selectRef.current?.focus();
      return;
    }
    build(current);
  }, [build]);

  const onStyleChange = useCallback(
    (value: string) => {
      if (!isStyleId(value)) return;
      setStyle(value);
      presetRef.current = PRESETS[value];
      if (phase === "success" || phase === "error") build(PRESETS[value]);
      else setPhase("ready");
    },
    [build, phase],
  );

  const download = useCallback(() => {
    const samples = samplesRef.current;
    const current = presetRef.current;
    if (!samples || !current) return;
    const bytes = encodeWav(samples);
    const blob = new Blob([bytes as BlobPart], { type: "audio/wav" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `afrobeats-${current.id}-groove.wav`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    // Record the export at the moment the download starts, on the site's own
    // record (the kit's click delegation would only catch a click on an
    // in-page control; a programmatic anchor download reports nothing).
    track("export", { format: "wav" });
  }, []);

  const reset = useCallback(() => {
    stopSource();
    samplesRef.current = null;
    offsetRef.current = 0;
    setStep(0);
    setError("");
    setStyle("");
    presetRef.current = null;
    setPhase("empty");
  }, [stopSource]);

  const dataState =
    phase === "working"
      ? "processing"
      : phase === "success"
        ? "success"
        : phase === "error"
          ? "runtime_error"
          : phase === "ready"
            ? "selected_or_uploaded"
            : "empty";

  const figures = preset ? grooveFigures(preset) : null;
  const summary =
    preset && figures
      ? formatMessage(t.grooveSummary, {
          style: preset.label,
          drumHits: figures.drumHits,
          chordSteps: figures.chordSteps,
        })
      : "";

  return (
    <section
      id="groove-tool"
      className="ss-tool groove"
      data-capability="afrobeats-groove"
      data-operation="generate"
      data-state={dataState}
      data-error={phase === "error" ? "audio_unavailable" : undefined}
      aria-label={t.grooveBarLabel}
    >
      <div className="ss-tool-body groove-body">
        <div className="groove-input">
          <label className="groove-label" htmlFor="groove-style">
            {t.grooveStyleLabel}
          </label>
          <select
            id="groove-style"
            className="ss-field groove-select"
            ref={selectRef}
            value={style}
            data-tool-input="style"
            onChange={(event) => onStyleChange(event.target.value)}
          >
            <option value="" disabled>
              {t.grooveStyleLabel}
            </option>
            {STYLE_IDS.map((id) => (
              <option key={id} value={id}>
                {PRESETS[id].label}
              </option>
            ))}
          </select>
          <p className="groove-hint">{t.grooveStyleHint}</p>

          <button
            type="button"
            className="ss-primary groove-start"
            data-jtbd-action="generate-groove"
            aria-disabled={!preset || phase === "working"}
            aria-busy={phase === "working"}
            onClick={start}
          >
            {phase === "working" ? t.grooveWorking : preset ? t.grooveStart : t.grooveNotReady}
          </button>
          <p className="groove-note">{t.grooveHint}</p>
        </div>

        {phase === "working" ? (
          <div className="groove-progress">
            <p className="groove-progress-text">{t.grooveWorkingStep}</p>
            <div
              className="groove-progress-bar"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={70}
              aria-label={t.grooveWorking}
            >
              <span className="groove-progress-fill" />
            </div>
          </div>
        ) : null}

        {phase === "error" ? (
          <p className="groove-error" role="alert">
            {error}
          </p>
        ) : null}

        {phase === "success" && preset ? (
          <div className="groove-result" data-tool-output="" data-state="success">
            <p className="groove-summary">{summary}</p>
            <p className="groove-meta">{formatMessage(t.grooveBpm, { bpm: preset.bpm })}</p>

            <div className="groove-grid" role="group" aria-label={t.grooveBarLabel}>
              {ROWS.map((row) => (
                <div className="groove-row" key={row} data-row={row}>
                  <span className="groove-row-label">{rowLabel(t, row)}</span>
                  <div className="groove-cells">
                    {Array.from({ length: STEP_COUNT }, (_, index) => {
                      const lit = cellLit(preset, row, index);
                      const current = playing && step === index;
                      return (
                        <span
                          key={index}
                          className={`grid-step${lit ? ` is-lit ${row === "chords" ? "chord" : row}` : ""}${current ? " is-current" : ""}`}
                          aria-label={formatMessage(t.grooveStepAria, { step: index + 1 })}
                          role="img"
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="groove-controls">
              <button
                type="button"
                className="groove-play"
                data-playing={playing ? "" : undefined}
                aria-label={playing ? t.groovePauseAria : t.groovePlayAria}
                onClick={() => (playing ? pause() : play())}
              >
                {playing ? t.groovePause : t.groovePlay}
              </button>

              <div className="groove-seek">
                <label htmlFor="groove-seek">{t.grooveSeekLabel}</label>
                <input
                  id="groove-seek"
                  type="range"
                  min={0}
                  max={STEP_COUNT - 1}
                  step={1}
                  value={step}
                  aria-label={t.grooveSeekAria}
                  onChange={(event) => seek(Number(event.target.value))}
                />
                <output htmlFor="groove-seek">{formatMessage(t.grooveStepValue, { step: step + 1 })}</output>
              </div>

              <button type="button" className="groove-download" onClick={download}>
                {t.grooveDownload}
              </button>
              <button type="button" className="groove-reset" onClick={reset}>
                {t.grooveReset}
              </button>
            </div>
            <p className="groove-note">{t.grooveLoopNote}</p>
          </div>
        ) : null}

        {phase === "empty" ? <p className="groove-empty">{t.grooveEmpty}</p> : null}
      </div>
    </section>
  );
}
