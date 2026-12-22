import React from 'react';
import { RotateCcw } from 'lucide-react';
import { SettingDef } from '../data/types';

interface SettingControlProps {
  def: SettingDef;
  value: string;
  onChange: (value: string) => void;
  onReset: () => void;
}

const WHEN_LABEL: Record<SettingDef['when'], string> = {
  Live: 'Live',
  FrameReset: 'Frame reset',
  Restart: 'Restart',
};

export const SettingControl: React.FC<SettingControlProps> = ({
  def,
  value,
  onChange,
  onReset,
}) => {
  const isModified = value !== def.defaultValue;

  const renderInput = () => {
    if (def.kind.type === 'bool') {
      const checked = value === 'on' || value === 'true' || value === '1';
      return (
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={def.label}
          onClick={() => onChange(checked ? 'off' : 'on')}
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
            checked
              ? 'border-[#FF7F8E] bg-[#FF5FA2]/80'
              : 'border-[#4A4160] bg-[#1D1929]'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 rounded-full bg-[#F7F2EE] shadow transition-transform ${
              checked ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      );
    }

    if (def.kind.type === 'enum') {
      if (def.kind.choices.length <= 4) {
        return (
          <div className="inline-flex rounded-lg border border-[#2E2840] bg-[#0D0B14] p-0.5">
            {def.kind.choices.map((choice) => {
              const active = value.toLowerCase() === choice.toLowerCase();
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => onChange(choice)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#262136] text-[#F7F2EE]'
                      : 'text-[#BDB4C8] hover:text-[#F7F2EE]'
                  }`}
                >
                  {choice}
                </button>
              );
            })}
          </div>
        );
      }

      return (
        <select
          aria-label={def.label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 min-w-[168px] rounded-lg border border-[#4A4160] bg-[#0D0B14] px-3 text-sm text-[#F7F2EE] focus:border-[#5EEAF4] focus:outline-none cursor-pointer"
        >
          {def.kind.choices.map((choice) => (
            <option key={choice} value={choice}>
              {choice}
            </option>
          ))}
        </select>
      );
    }

    if (def.kind.type === 'floatStep') {
      return (
        <select
          aria-label={def.label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 min-w-[120px] rounded-lg border border-[#4A4160] bg-[#0D0B14] px-3 text-sm font-mono tabular-nums text-[#F7F2EE] focus:border-[#5EEAF4] focus:outline-none cursor-pointer"
        >
          {def.kind.values.map((v) => (
            <option key={v} value={String(v)}>
              {v}
            </option>
          ))}
        </select>
      );
    }

    if (def.kind.type === 'intRange') {
      const { min, max, step, unit } = def.kind;
      const numeric = Number(value) || 0;
      const showSlider = max - min <= 1000;
      return (
        <div className="flex items-center gap-3">
          {showSlider && (
            <input
              type="range"
              aria-label={`${def.label} slider`}
              min={min}
              max={max}
              step={step}
              value={numeric}
              onChange={(e) => onChange(e.target.value)}
              className="w-28 accent-[#FF7F8E] cursor-pointer"
            />
          )}
          <div className="flex items-center rounded-lg border border-[#4A4160] bg-[#0D0B14] px-2.5 h-9">
            <input
              type="number"
              aria-label={def.label}
              min={min}
              max={max}
              step={step}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="w-20 bg-transparent text-right text-sm font-mono tabular-nums text-[#F7F2EE] focus:outline-none"
            />
            {unit && (
              <span className="ml-1.5 text-xs text-[#958CA3] select-none">{unit}</span>
            )}
          </div>
        </div>
      );
    }

    return (
      <input
        type="text"
        aria-label={def.label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-48 rounded-lg border border-[#4A4160] bg-[#0D0B14] px-3 text-sm text-[#F7F2EE] focus:border-[#5EEAF4] focus:outline-none"
      />
    );
  };

  return (
    <div className="flex flex-col gap-3 py-4 px-5 sm:flex-row sm:items-center sm:justify-between border-b border-[#2E2840] last:border-b-0 hover:bg-[#1D1929]/55 transition-colors">
      <div className="min-w-0 pr-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span
            className={`text-sm font-medium ${
              isModified ? 'text-[#FFA27A]' : 'text-[#F7F2EE]'
            }`}
          >
            {def.label}
          </span>
          {def.tier === 'Experimental' && (
            <span className="text-xs text-[#B79CFF]">Experimental</span>
          )}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#958CA3]">
          <span className="font-mono">
            [{def.section}] {def.key}
          </span>
          <span aria-hidden="true">·</span>
          <span>{WHEN_LABEL[def.when]}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{def.backend}</span>
        </div>
        {def.description && (
          <p className="mt-1 text-xs text-[#BDB4C8] leading-relaxed">{def.description}</p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {renderInput()}
        <button
          type="button"
          onClick={onReset}
          disabled={!isModified}
          title={isModified ? `Reset to default (${def.defaultValue})` : 'At default'}
          aria-label={`Reset ${def.label}`}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
            isModified
              ? 'text-[#BDB4C8] hover:text-[#F7F2EE] hover:bg-[#262136] cursor-pointer'
              : 'text-[#6A6377]/40 cursor-default'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
