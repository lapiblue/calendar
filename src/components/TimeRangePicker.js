import React, { useState } from 'react';
import './TimeRangePicker.css';

const SLOTS = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2);
  const m = i % 2 === 0 ? '00' : '30';
  return `${String(h).padStart(2, '0')}:${m}`;
});

const idx = (t) => { const i = SLOTS.indexOf(t); return i >= 0 ? i : -1; };

const TimeRangePicker = ({ startTime, endTime, onChange, lang }) => {
  const [open, setOpen] = useState(!!(startTime || endTime));

  const si = idx(startTime) >= 0 ? idx(startTime) : 18; // 기본 09:00
  const ei = idx(endTime)   >= 0 ? idx(endTime)   : Math.min(si + 2, 47); // 기본 시작+1h

  const label = startTime
    ? endTime ? `${startTime} – ${endTime}` : startTime
    : lang === 'ko' ? '시간 설정' : 'Set time';

  const handleStart = (v) => {
    const ni = Number(v);
    const newEnd = endTime && idx(endTime) <= ni ? SLOTS[Math.min(ni + 2, 47)] : endTime;
    onChange({ startTime: SLOTS[ni], endTime: newEnd || '' });
  };

  const handleEnd = (v) => {
    const ni = Number(v);
    onChange({ startTime, endTime: SLOTS[ni] });
  };

  const handleClear = () => { setOpen(false); onChange({ startTime: '', endTime: '' }); };

  return (
    <div className="trp-wrap">
      <div className="trp-toggle-row">
        <span className="trp-label">⏰ {lang === 'ko' ? '시간' : 'Time'}</span>
        <button
          className={`trp-toggle ${open ? 'on' : ''}`}
          onClick={() => setOpen((v) => !v)}
          type="button"
        >{label}</button>
        {open && (startTime || endTime) && (
          <button className="trp-clear" onClick={handleClear} title="지우기">✕</button>
        )}
      </div>

      {open && (
        <div className="trp-sliders">
          <div className="trp-row">
            <span className="trp-sub">{lang === 'ko' ? '시작' : 'Start'}</span>
            <input type="range" min={0} max={47} value={si}
              onChange={(e) => handleStart(e.target.value)}
              className="trp-range" />
            <span className="trp-val">{SLOTS[si]}</span>
          </div>
          <div className="trp-row">
            <span className="trp-sub">{lang === 'ko' ? '종료' : 'End'}</span>
            <input type="range" min={0} max={47} value={ei}
              onChange={(e) => handleEnd(e.target.value)}
              className="trp-range" />
            <span className="trp-val">{SLOTS[ei]}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimeRangePicker;
// 이 파일은 Claude(Anthropic)의 도움을 받아 작성되었습니다. https://claude.ai
