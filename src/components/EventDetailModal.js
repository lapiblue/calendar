import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import TimeRangePicker from './TimeRangePicker';
import { EVENT_COLORS } from './DayModal';
import './EventDetailModal.css';

const TIME_SLOTS = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2);
  const m = i % 2 === 0 ? '00' : '30';
  return `${String(h).padStart(2, '0')}:${m}`;
});

const getColorHex = (id) => EVENT_COLORS.find((c) => c.id === id)?.hex || '';
const hexToRgba = (hex, a) => {
  if (!hex) return '';
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${a})`;
};
const hexToBorder = (hex) => {
  if (!hex) return '';
  return `rgb(${Math.round(parseInt(hex.slice(1,3),16)*0.65)},${Math.round(parseInt(hex.slice(3,5),16)*0.65)},${Math.round(parseInt(hex.slice(5,7),16)*0.65)})`;
};

const EventDetailModal = ({ event, dateStr, onClose, onUpdate, onRemove, lang }) => {
  const [notes,     setNotes]     = useState(event.notes     || '');
  const [todos,     setTodos]     = useState(event.todos     || []);
  const [color,     setColor]     = useState(event.color     || '');
  const [startTime, setStartTime] = useState(event.startTime || '');
  const [endTime,   setEndTime]   = useState(event.endTime   || '');
  const [text,      setText]      = useState(event.text      || '');
  const [newTodo,   setNewTodo]   = useState('');
  const [colorOpen, setColorOpen] = useState(false);

  // 변경사항 자동 저장
  useEffect(() => {
    onUpdate(dateStr, event.id, { notes, todos, color, startTime, endTime, text: text.trim() || event.text });
  }, [notes, todos, color, startTime, endTime, text]); // eslint-disable-line

  const addTodo = () => {
    const t = newTodo.trim();
    if (!t) return;
    setTodos((prev) => [...prev, { id: Date.now(), text: t, done: false }]);
    setNewTodo('');
  };

  const toggleTodo = (id) =>
    setTodos((prev) => prev.map((t) => t.id === id ? { ...t, done: !t.done } : t));

  const removeTodo = (id) =>
    setTodos((prev) => prev.filter((t) => t.id !== id));

  const hex = getColorHex(color);

  const modal = (
    <div className="edm-overlay" onClick={onClose}>
      <div
        className="edm-box"
        onClick={(e) => e.stopPropagation()}
        style={hex ? { borderTop: `3px solid ${hexToBorder(hex)}` } : {}}
      >
        {/* 헤더 */}
        <div className="edm-header">
          <div className="edm-title-row">
            {/* 색상 변경 */}
            <div className="edm-color-wrap">
              <button
                className="edm-color-btn"
                style={hex ? { background: hexToRgba(hex, 0.5), borderColor: hexToBorder(hex) } : {}}
                onClick={() => setColorOpen((v) => !v)}
                title={lang === 'ko' ? '색상 변경' : 'Change color'}
              >
                {hex ? '' : '●'}
              </button>
              {colorOpen && (
                <>
                  <div className="edm-color-backdrop" onClick={() => setColorOpen(false)} />
                  <div className="edm-color-popup">
                    <button
                      className={`edm-color-dot no-color ${!color ? 'active':''}`}
                      onClick={() => { setColor(''); setColorOpen(false); }}
                    >✕</button>
                    {EVENT_COLORS.map((c) => (
                      <button
                        key={c.id}
                        className={`edm-color-dot ${color === c.id ? 'active':''}`}
                        style={{ background: c.hex }}
                        onClick={() => { setColor(c.id); setColorOpen(false); }}
                        title={c.label}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
            <input
              className="edm-title-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && onClose()}
              placeholder={lang === 'ko' ? '일정 이름' : 'Event name'}
            />
          </div>
          <button className="edm-close" onClick={onClose}>✕</button>
        </div>

        {/* 시간 */}
        <div className="edm-section">
          <TimeRangePicker
            startTime={startTime}
            endTime={endTime}
            onChange={({ startTime: s, endTime: e }) => { setStartTime(s); setEndTime(e); }}
            lang={lang}
          />
        </div>

        {/* 메모 */}
        <div className="edm-section">
          <p className="edm-label">
            {lang === 'ko' ? '📝 메모' : '📝 Notes'}
          </p>
          <textarea
            className="edm-textarea"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={lang === 'ko' ? '메모를 입력하세요...' : 'Write a note...'}
            rows={4}
          />
        </div>

        {/* 투두 리스트 */}
        <div className="edm-section">
          <p className="edm-label">{lang === 'ko' ? '✅ 할 일' : '✅ To-do'}</p>
          <div className="edm-todo-input">
            <input
              className="edm-todo-field"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTodo()}
              placeholder={lang === 'ko' ? '할 일 추가...' : 'Add to-do...'}
            />
            <button className="edm-todo-add" onClick={addTodo}>+</button>
          </div>
          <ul className="edm-todo-list">
            {todos.map((t) => (
              <li key={t.id} className={`edm-todo-item ${t.done ? 'done' : ''}`}>
                <button className="edm-check" onClick={() => toggleTodo(t.id)}>
                  {t.done ? '☑' : '☐'}
                </button>
                <span className="edm-todo-text">{t.text}</span>
                <button className="edm-todo-del" onClick={() => removeTodo(t.id)}>✕</button>
              </li>
            ))}
            {todos.length === 0 && (
              <li className="edm-todo-empty">
                {lang === 'ko' ? '할 일이 없어요' : 'No to-dos yet'}
              </li>
            )}
          </ul>
        </div>

        {/* 하단 삭제 */}
        <div className="edm-footer">
          <button
            className="edm-delete"
            onClick={() => { onRemove(dateStr, event.id); onClose(); }}
          >
            {lang === 'ko' ? '일정 삭제' : 'Delete event'}
          </button>
        </div>
      </div>
    </div>
  );

  return ReactDOM.createPortal(modal, document.body);
};

export default EventDetailModal;
// 이 파일은 Claude(Anthropic)의 도움을 받아 작성되었습니다. https://claude.ai
