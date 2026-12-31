import React, { useId } from "react";
import { ThemeSelection } from "../../domain/fortuneThemes";
import { options } from "./themeOptions";

export function ThemePicker({
  value,
  onChange,
}: {
  value: ThemeSelection;
  onChange: (value: ThemeSelection) => void;
}) {
  const group = useId();
  return (
    <div role="radiogroup" aria-label="おみくじの種類" className="theme-grid">
      {options.map((option) => {
        const selected = value === option.id;
        return (
          <label
            key={option.id}
            className={`theme-option ${selected ? "theme-selected" : ""} ${option.id === "classic" ? "theme-wide" : ""}`}
          >
            <input
              type="radio"
              name={group}
              checked={selected}
              aria-checked={selected}
              aria-label={option.label}
              aria-describedby={`${group}-${option.id}`}
              onChange={() => onChange(option.id)}
            />
            <span aria-hidden="true" className="theme-mark" style={{ color: option.ink }}>
              {option.mark}
            </span>
            <span className="theme-copy">
              <strong>
                {option.label}
                {selected && <span aria-hidden="true"> ✓</span>}
              </strong>
              <span id={`${group}-${option.id}`}>{option.description}</span>
            </span>
          </label>
        );
      })}
    </div>
  );
}
