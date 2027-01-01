import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import type { Locale } from '../../src/public.js';

type DevToolsProps = {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  onUserChange: (userName: string) => void;
  userName: string;
  userNames: string[];
};

type ChoiceProps = {
  label: string;
  onChange: (value: string) => void;
  options: { value: string; text: string }[];
  value: string;
};

/**
 * Controls for trying things out, not part of the drive. They stay out of sight:
 * a small handle in the corner, or Ctrl and the period key, opens them.
 */
export function DevTools({
  locale,
  onLocaleChange,
  onUserChange,
  userName,
  userNames,
}: DevToolsProps): ReactElement {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function toggle(event: KeyboardEvent): void {
      if (event.key === '.' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        panelRef.current?.togglePopover();
      }
    }

    window.addEventListener('keydown', toggle);

    return () => {
      window.removeEventListener('keydown', toggle);
    };
  }, []);

  return (
    <>
      <button
        aria-label="Dev tools (Ctrl + .)"
        className="toolsHandle"
        popoverTarget="tools"
        title="Dev tools (Ctrl + .)"
        type="button"
      />
      <div className="tools" id="tools" popover="auto" ref={panelRef}>
        <Choice
          label="User"
          onChange={onUserChange}
          options={userNames.map((name) => ({ value: name, text: name }))}
          value={userName}
        />
        <Choice
          label="Language"
          onChange={(value) => {
            onLocaleChange(value === 'ar' ? 'ar' : 'en');
          }}
          options={[
            { value: 'en', text: 'English' },
            { value: 'ar', text: 'العربية' },
          ]}
          value={locale}
        />
        <p className="toolsHint">Ctrl + . opens and closes this</p>
      </div>
    </>
  );
}

function Choice({
  label,
  onChange,
  options,
  value,
}: ChoiceProps): ReactElement {
  return (
    <fieldset className="toolsChoice">
      <legend>{label}</legend>
      <div>
        {options.map((option) => (
          <button
            aria-pressed={option.value === value}
            key={option.value}
            onClick={() => {
              onChange(option.value);
            }}
            type="button"
          >
            {option.text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
