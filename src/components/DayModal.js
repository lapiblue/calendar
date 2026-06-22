import React, { useState, useRef, useEffect } from 'react';
import MoodPicker from './MoodPicker';
import YouTubeRecommend from './YouTubeRecommend';
import './DayModal.css';

const TIME_SLOTS = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2);
  const m = i % 2 === 0 ? '00' : '30';
  return `${String(h).padStart(2, '0')}:${m}`;
});

// 더 연한 파스텔 색상
export const EVENT_COLORS = [
  { id: 'red',    label: '빨강', hex: '#ffd6d6' },
  { id: 'orange', label: '주황', hex: '#ffe8cc' },
  { id: 'yellow', label: '노랑', hex: '#fff7cc' },
  { id: 'green',  label: '초록', hex: '#d4f7de' },
  { id: 'blue',   label: '파랑', hex: '#cce8ff' },
];

const getColorHex = (colorId) =>
  EVENT_COLORS.find((c) => c.id === colorId)?.hex || '';

const TimeSlider = ({ value, onChange, lang }) => {
  const idx = TIME_SLOTS.indexOf(value);
  const sliderIdx = idx >= 0 ? idx : 0;
  return (
    <div className="time-slider-wrap">
      <span className="time-label-text">{lang === 'ko' ? '시작 시간' : 'Start Time'}</span>
      <div className="time-slider-row">
        <input
          type="range" min={0} max={47} value={sliderIdx}
          onChange={(e) => onChange(TIME_SLOTS[Number(e.target.value)])}
          className="time-range"
        />
        <span className="time-value">{TIME_SLOTS[sliderIdx]}</span>
      </div>
    </div>
  );
};

// 입력창 왼쪽 동그란 색상 버튼 + 팝업
const ColorDotPicker = ({ selected, onSelect }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const hex = getColorHex(selected);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="color-dot-picker" ref={ref}>
      <button
        className={`color-trigger-btn ${selected ? 'has-color' : ''}`}
        style={hex ? { background: hex, borderColor: hex } : {}}
        onClick={() => setOpen((v) => !v)}
        title="색상 선택"
        type="button"
      >
        {!selected && <span className="color-trigger-icon">●</span>}
      </button>

      {open && (
        <div className="color-popup">
          {/* 색상 없음 */}
          <button
            className={`color-popup-dot no-color ${!selected ? 'active' : ''}`}
            onClick={() => { onSelect(''); setOpen(false); }}
            title="색상 없음"
          >✕</button>
          {EVENT_COLORS.map((c) => (
            <button
              key={c.id}
              className={`color-popup-dot ${selected === c.id ? 'active' : ''}`}
              style={{ background: c.hex }}
              onClick={() => { onSelect(c.id); setOpen(false); }}
              title={c.label}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const DayModal = ({
  date, dayData, onClose, onSetMood,
  onAddEvent, onRemoveEvent, onUpdateEventTime, lang,
}) => {
  const [newEvent, setNewEvent] = useState('');
  const [newEventTime, setNewEventTime] = useState('');
  const [newEventColor, setNewEventColor] = useState('');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [editingTimeId, setEditingTimeId] = useState(null);

  const dateObj = new Date(date + 'T00:00:00');
  const formatted = lang === 'ko'
    ? `${dateObj.getFullYear()}년 ${dateObj.getMonth() + 1}월 ${dateObj.getDate()}일`
    : dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const handleAddEvent = () => {
    const trimmed = newEvent.trim();
    if (!trimmed) return;
    onAddEvent(date, trimmed, newEventTime, newEventColor);
    setNewEvent('');
    setNewEventTime('');
    setNewEventColor('');
    setShowTimePicker(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleAddEvent();
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-date">{formatted}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-section">
          <p className="section-label">{lang === 'ko' ? '오늘 기분은?' : "Today's mood?"}</p>
          <MoodPicker selectedMood={dayData.mood} onSelect={(id) => onSetMood(date, id)} lang={lang} />
        </div>

        {dayData.mood && (
          <div className="modal-section">
            <YouTubeRecommend moodId={dayData.mood} lang={lang} />
          </div>
        )}

        <div className="modal-section">
          <p className="section-label">{lang === 'ko' ? '일정' : 'Events'}</p>
          <div className="event-input-col">
            {/* 색상 버튼 + 입력창 + 시간 + 추가 한 줄 */}
            <div className="event-input-row">
              <ColorDotPicker selected={newEventColor} onSelect={setNewEventColor} />
              <input
                className="event-input"
                type="text"
                placeholder={lang === 'ko' ? '일정을 입력하세요...' : 'Add an event...'}
                value={newEvent}
                onChange={(e) => setNewEvent(e.target.value)}
                onKeyDown={handleKeyDown}
                autoFocus
              />
              <button
                className="time-toggle-btn"
                onClick={() => setShowTimePicker((v) => !v)}
                title={lang === 'ko' ? '시작 시간 설정' : 'Set start time'}
              >⏰</button>
              <button className="event-add-btn" onClick={handleAddEvent}>
                {lang === 'ko' ? '추가' : 'Add'}
              </button>
            </div>

            {showTimePicker && (
              <TimeSlider value={newEventTime || '09:00'} onChange={setNewEventTime} lang={lang} />
            )}
          </div>

          <ul className="event-list">
            {(dayData.events || []).map((ev) => {
              const colorHex = getColorHex(ev.color);
              return (
                <li key={ev.id} className="event-item">
                  <div className="event-item-main">
                    {colorHex && (
                      <span className="event-color-dot" style={{ background: colorHex }} />
                    )}
                    {ev.startTime && (
                      <span className="event-time-badge">{ev.startTime}</span>
                    )}
                    <span className="event-text">{ev.text}</span>
                    <div className="event-actions">
                      <button
                        className="event-time-btn"
                        onClick={() => setEditingTimeId(editingTimeId === ev.id ? null : ev.id)}
                        title={lang === 'ko' ? '시간 조정' : 'Adjust time'}
                      >⏰</button>
                      <button
                        className="event-delete"
                        onClick={() => onRemoveEvent(date, ev.id)}
                        title={lang === 'ko' ? '삭제' : 'Delete'}
                      >✕</button>
                    </div>
                  </div>
                  {editingTimeId === ev.id && (
                    <div className="event-time-editor">
                      <TimeSlider
                        value={ev.startTime || '09:00'}
                        onChange={(t) => onUpdateEventTime && onUpdateEventTime(date, ev.id, t)}
                        lang={lang}
                      />
                    </div>
                  )}
                </li>
              );
            })}
            {(!dayData.events || dayData.events.length === 0) && (
              <li className="event-empty">
                {lang === 'ko' ? '등록된 일정이 없어요.' : 'No events yet.'}
              </li>
            )}
          </ul>
          {(dayData.events || []).length > 0 && (
            <p className="drag-hint">
              {lang === 'ko'
                ? '💡 달력에서 일정 칩을 드래그해 이동하거나 오른쪽 끝을 드래그해 기간을 늘릴 수 있어요'
                : '💡 Drag chips to move, or drag the right edge to extend'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DayModal;
// 이 파일은 Claude(Anthropic)의 도움을 받아 작성되었습니다. https://claude.ai
