import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import TimeRangePicker from './TimeRangePicker';
import MoodPicker from './MoodPicker';
import YouTubeRecommend from './YouTubeRecommend';
import { EVENT_COLORS } from './DayModal';
import './DayPanel.css';

const TIME_SLOTS = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2);
  const m = i % 2 === 0 ? '00' : '30';
  return `${String(h).padStart(2, '0')}:${m}`;
});

const getColorHex = (id) => EVENT_COLORS.find((c) => c.id === id)?.hex || '';
const hexToRgba = (hex, a) => {
  if (!hex) return '';
  const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${a})`;
};
const hexToBorder = (hex) => {
  if (!hex) return '';
  return `rgb(${Math.round(parseInt(hex.slice(1,3),16)*0.65)},${Math.round(parseInt(hex.slice(3,5),16)*0.65)},${Math.round(parseInt(hex.slice(5,7),16)*0.65)})`;
};

/* ── 색상 피커 ── */
const ColorDotPicker = ({ selected, onSelect }) => {
  const [open, setOpen] = useState(false);
  const hex = getColorHex(selected);
  return (
    <div className="dp-color-wrap">
      <button
        className={`dp-color-btn ${selected ? 'has-color' : ''}`}
        style={hex ? { background: hex } : {}}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >{!selected && <span>●</span>}</button>
      {open && (
        <>
          <div className="dp-color-backdrop" onClick={() => setOpen(false)} />
          <div className="dp-color-popup">
            <button className={`dp-color-dot no-color ${!selected?'active':''}`}
              onClick={() => { onSelect(''); setOpen(false); }}>✕</button>
            {EVENT_COLORS.map((c) => (
              <button key={c.id}
                className={`dp-color-dot ${selected===c.id?'active':''}`}
                style={{ background: c.hex }}
                onClick={() => { onSelect(c.id); setOpen(false); }}
                title={c.label}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

/* ── 일정 추가 모달 (Portal) ── */
const AddEventModal = ({ dateStr, onAdd, onClose, lang }) => {
  const [text,      setText]      = useState('');
  const [color,     setColor]     = useState('');
  const [notes,     setNotes]     = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime,   setEndTime]   = useState('');

  const hex = getColorHex(color);

  const handleAddEvent = () => {
    if (!text.trim()) return;
    onAdd(text.trim(), color, notes, startTime, endTime);
    onClose();
  };

  const dateObj  = new Date(dateStr + 'T00:00:00');
  const formatted = lang === 'ko'
    ? `${dateObj.getMonth()+1}월 ${dateObj.getDate()}일`
    : dateObj.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

  const modal = (
    <div className="aem-overlay" onClick={onClose}>
      <div
        className="aem-box"
        onClick={(e) => e.stopPropagation()}
        style={hex ? { borderTop: `3px solid ${hexToBorder(hex)}` } : {}}
      >
        {/* 헤더 */}
        <div className="aem-header">
          <div className="aem-title-row">
            <ColorDotPicker selected={color} onSelect={setColor} />
            <input
              className="aem-name-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAddEvent(); if (e.key === 'Escape') onClose(); }}
              placeholder={lang === 'ko' ? '일정 이름' : 'Event name'}
              autoFocus
            />
          </div>
          <button className="aem-close" onClick={onClose}>✕</button>
        </div>

        <div className="aem-date-badge">{formatted}</div>

        {/* 시간 */}
        <div className="aem-section">
          <TimeRangePicker
            startTime={startTime}
            endTime={endTime}
            onChange={({ startTime: s, endTime: e }) => { setStartTime(s); setEndTime(e); }}
            lang={lang}
          />
        </div>

        {/* 메모 */}
        <div className="aem-section">
          <p className="aem-label">{lang === 'ko' ? '📝 메모' : '📝 Notes'}</p>
          <textarea
            className="aem-textarea"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={lang === 'ko' ? '메모를 입력하세요...' : 'Add notes...'}
            rows={3}
          />
        </div>

        {/* 푸터 */}
        <div className="aem-footer">
          <button className="aem-cancel" onClick={onClose}>
            {lang === 'ko' ? '취소' : 'Cancel'}
          </button>
          <button className="aem-add" onClick={handleAddEvent} disabled={!text.trim()}>
            {lang === 'ko' ? '추가' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );

  return ReactDOM.createPortal(modal, document.body);
};

/* ── 메인 패널 ── */
const DayPanel = ({
  selectedDate, getDayData, calendarData, onSetMood,
  onAddEvent, onRemoveEvent, onUpdateEventTime, onUpdateEvent, onOpenEventDetail, lang,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);

  if (!selectedDate) {
    return (
      <div className="day-panel day-panel-empty">
        <p>{lang === 'ko' ? '날짜를 클릭하세요' : 'Click a date'}</p>
      </div>
    );
  }

  const dateObj = new Date(selectedDate + 'T00:00:00');
  const dayData = getDayData(selectedDate);

  // 멀티데이 이벤트도 수집
  const spilledEvents = [];
  if (calendarData) {
    Object.entries(calendarData).forEach(([startDate, dd]) => {
      if (startDate === selectedDate) return;
      (dd.events || []).forEach((ev) => {
        if (ev.endDate && ev.endDate >= selectedDate && startDate <= selectedDate) {
          spilledEvents.push({ ...ev, _fromDate: startDate });
        }
      });
    });
  }
  const allEvents = [...(dayData.events || []), ...spilledEvents];

  const formatted = lang === 'ko'
    ? `${dateObj.getMonth()+1}월 ${dateObj.getDate()}일`
    : dateObj.toLocaleDateString('en-US', { month:'long', day:'numeric' });
  const dow   = ['일','월','화','수','목','금','토'][dateObj.getDay()];
  const dowEn = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dateObj.getDay()];

  const handleAdd = (text, color, notes, startTime, endTime) => {
    onAddEvent(selectedDate, text, startTime, color, notes, endTime);
  };

  return (
    <div className="day-panel">
      {/* 날짜 헤더 */}
      <div className="dp-header">
        <div>
          <span className="dp-date-main">{formatted}</span>
          <span className="dp-date-dow">{lang === 'ko' ? dow : dowEn}</span>
        </div>
      </div>

      {/* 기분 */}
      <div className="dp-section dp-mood-section">
        <p className="dp-label">{lang === 'ko' ? '기분' : 'Mood'}</p>
        <MoodPicker
          selectedMood={dayData.mood}
          onSelect={(id) => onSetMood(selectedDate, id)}
          lang={lang}
          compact
        />
      </div>

      {/* 유튜브 추천 */}
      {dayData.mood && (
        <div className="dp-section">
          <YouTubeRecommend moodId={dayData.mood} lang={lang} />
        </div>
      )}

      {/* 일정 */}
      <div className="dp-section dp-events">
        <div className="dp-events-header">
          <p className="dp-label">{lang === 'ko' ? '일정' : 'Events'}</p>
          <button
            className="dp-add-new-btn"
            onClick={() => setShowAddModal(true)}
            title={lang === 'ko' ? '일정 추가' : 'Add event'}
          >+</button>
        </div>

        <ul className="dp-event-list">
          {allEvents.map((ev) => {
            const hex = getColorHex(ev.color);
            const hasTodo = ev.todos && ev.todos.length > 0;
            const doneCnt = hasTodo ? ev.todos.filter((t) => t.done).length : 0;
            return (
              <li
                key={ev.id}
                className="dp-event-item dp-event-clickable"
                style={hex ? { background: hexToRgba(hex, 0.28), borderColor: hexToBorder(hex) } : {}}
                onClick={() => onOpenEventDetail && onOpenEventDetail(ev, ev._fromDate || selectedDate)}
                title={lang === 'ko' ? '클릭해서 상세 보기' : 'Click for details'}
              >
                <div className="dp-event-main">
                  {hex && <span className="dp-dot" style={{ background: hex }} />}
                  {ev.startTime && <span className="dp-time-badge">{ev.startTime}{ev.endTime ? ` – ${ev.endTime}` : ''}</span>}
                  <span className="dp-event-text">{ev.text}</span>
                  <div className="dp-event-meta">
                    {ev.notes && <span className="dp-meta-icon">📝</span>}
                    {hasTodo  && <span className="dp-meta-icon">{doneCnt}/{ev.todos.length}</span>}
                    <span className="dp-meta-arrow">›</span>
                  </div>
                </div>
              </li>
            );
          })}
          {allEvents.length === 0 && (
            <li className="dp-empty">{lang === 'ko' ? '등록된 일정이 없어요' : 'No events yet'}</li>
          )}
        </ul>
      </div>

      {/* 일정 추가 모달 */}
      {showAddModal && (
        <AddEventModal
          dateStr={selectedDate}
          onAdd={handleAdd}
          onClose={() => setShowAddModal(false)}
          lang={lang}
        />
      )}
    </div>
  );
};

export default DayPanel;
// 이 파일은 Claude(Anthropic)의 도움을 받아 작성되었습니다. https://claude.ai
