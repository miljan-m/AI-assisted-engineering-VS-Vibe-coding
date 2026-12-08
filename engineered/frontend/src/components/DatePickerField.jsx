import { useRef } from 'react';
import { ddMmYyyyToIso, isoToDdMmYyyy } from '../utils/taskHelpers';
import './DatePickerField.css';

export function DatePickerField({
  id,
  value,
  onChange,
  minIso,
  placeholder = 'DD-MM-GGGG',
  isInvalid = false,
  ariaLabel = 'Izbor datuma',
}) {
  const nativeInputRef = useRef(null);
  const isoValue = ddMmYyyyToIso(value);

  function handleCalendarClick() {
    const input = nativeInputRef.current;
    if (!input) {
      return;
    }

    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker();
        return;
      } catch {
        // Fallback to focus/click if showPicker is blocked
      }
    }
    input.focus();
    input.click();
  }

  function handleNativeDateChange(event) {
    const formatted = isoToDdMmYyyy(event.target.value);
    if (formatted) {
      onChange(formatted);
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleCalendarClick();
    }
  }

  return (
    <div className="date-picker-field">
      <input
        id={id}
        type="text"
        readOnly
        className={`date-picker-text-input ${isInvalid ? 'date-picker-text-input--invalid' : ''}`}
        value={value}
        onClick={handleCalendarClick}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      <div className="date-picker-calendar-wrapper">
        <button
          type="button"
          className="date-picker-calendar-btn"
          onClick={handleCalendarClick}
          aria-label={ariaLabel}
          title="Izaberi datum iz kalendara"
        >
          📅
        </button>
        <input
          ref={nativeInputRef}
          type="date"
          className="date-picker-native-input"
          value={isoValue}
          min={minIso}
          onChange={handleNativeDateChange}
          tabIndex={-1}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
