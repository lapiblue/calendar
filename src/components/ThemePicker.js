import React, { useState } from 'react';
import { THEMES } from '../utils/themes';
import './ThemePicker.css';

const ThemePicker = ({ currentTheme, onSelect, lang }) => {
  const [open, setOpen] = useState(false);
  const current = THEMES.find((t) => t.id === currentTheme) || THEMES[0];

  return (
    <div className="theme-picker-wrap">
      <button
        className={`theme-trigger ${open ? 'open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        title={lang === 'ko' ? '테마 변경' : 'Change theme'}
        aria-label="theme picker"
      >
        <div className="theme-swatch-grid">
          {current.swatch.map((color, i) => (
            <span key={i} className="swatch-dot" style={{ background: color }} />
          ))}
        </div>
      </button>

      {open && (
        <>
          <div className="theme-backdrop" onClick={() => setOpen(false)} />
          <div className="theme-dropdown">
            <p className="theme-dropdown-title">
              {lang === 'ko' ? '테마 선택' : 'Choose Theme'}
            </p>
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                className={`theme-option ${currentTheme === theme.id ? 'active' : ''}`}
                onClick={() => { onSelect(theme.id); setOpen(false); }}
              >
                <div className="theme-option-swatch">
                  {theme.swatch.map((color, i) => (
                    <span key={i} className="swatch-dot" style={{ background: color }} />
                  ))}
                </div>
                <span className="theme-option-name">
                  {lang === 'ko' ? theme.name : theme.nameEn}
                </span>
                {currentTheme === theme.id && <span className="theme-check">✓</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ThemePicker;
// 이 파일은 Claude(Anthropic)의 도움을 받아 작성되었습니다. https://claude.ai
