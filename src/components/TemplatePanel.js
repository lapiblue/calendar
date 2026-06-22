import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import TimeRangePicker from './TimeRangePicker';
import { EVENT_COLORS } from './DayModal';
import './TemplatePanel.css';

const STORAGE_KEY = 'mood_calendar_templates';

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
    <div className="tp-color-wrap">
      <button
        className={`tp-color-btn ${selected ? 'has-color' : ''}`}
        style={hex ? { background: hex } : {}}
        onClick={() => setOpen((v) => !v)}
        type="button"
      >{!selected && <span>●</span>}</button>
      {open && (
        <>
          <div className="tp-color-backdrop" onClick={() => setOpen(false)} />
          <div className="tp-color-popup">
            <button className={`tp-color-dot no-color ${!selected ? 'active':''}`}
              onClick={() => { onSelect(''); setOpen(false); }}>✕</button>
            {EVENT_COLORS.map((c) => (
              <button key={c.id}
                className={`tp-color-dot ${selected === c.id ? 'active':''}`}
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

/* ── 생성/편집 통합 모달 ── */
const TemplateModal = ({ tmpl, isNew, onSave, onDelete, onClose, lang }) => {
  const [text,      setText]      = useState(tmpl?.text      || '');
  const [color,     setColor]     = useState(tmpl?.color     || '');
  const [notes,     setNotes]     = useState(tmpl?.notes     || '');
  const [startTime, setStartTime] = useState(tmpl?.startTime || '');
  const [endTime,   setEndTime]   = useState(tmpl?.endTime   || '');
  const [todos,     setTodos]     = useState(tmpl?.todos     || []);
  const [newTodo,   setNewTodo]   = useState('');
  const hex = getColorHex(color);

  const addTodo = () => {
    const t = newTodo.trim();
    if (!t) return;
    setTodos((prev) => [...prev, { id: Date.now(), text: t, done: false }]);
    setNewTodo('');
  };
  const removeTodo = (id) => setTodos((prev) => prev.filter((t) => t.id !== id));

  const handleSave = () => {
    if (!text.trim()) return;
    onSave({
      ...(tmpl || {}),
      id: tmpl?.id || Date.now(),
      text: text.trim(),
      color,
      notes,
      startTime,
      endTime,
      todos,
    });
    onClose();
  };

  const modal = (
    <div className="tdm-overlay" onClick={onClose}>
      <div
        className="tdm-box"
        onClick={(e) => e.stopPropagation()}
        style={hex ? { borderTop: `3px solid ${hexToBorder(hex)}` } : {}}
      >
        {/* 헤더 */}
        <div className="tdm-header">
          <div className="tdm-title-row">
            <ColorDotPicker selected={color} onSelect={setColor} />
            <input
              className="tdm-name-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') onClose(); }}
              placeholder={lang === 'ko' ? '일정 이름' : 'Event name'}
              autoFocus
            />
          </div>
          <button className="tdm-close" onClick={onClose}>✕</button>
        </div>

        {/* 시간 */}
        <div className="tdm-section">
          <TimeRangePicker
            startTime={startTime}
            endTime={endTime}
            onChange={({ startTime: s, endTime: e }) => { setStartTime(s); setEndTime(e); }}
            lang={lang}
          />
        </div>

        {/* 메모 */}
        <div className="tdm-section">
          <p className="tdm-label">{lang === 'ko' ? '📝 메모' : '📝 Notes'}</p>
          <textarea
            className="tdm-textarea"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={lang === 'ko'
              ? '메모를 입력하세요. 달력으로 복사할 때 함께 전달돼요.'
              : 'Add notes. They carry over when copied to the calendar.'}
            rows={3}
          />
        </div>

        {/* 투두 */}
        <div className="tdm-section">
          <p className="tdm-label">{lang === 'ko' ? '✅ 할 일' : '✅ To-do'}</p>
          <div className="tdm-todo-input">
            <input
              className="tdm-todo-field"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTodo()}
              placeholder={lang === 'ko' ? '할 일 추가...' : 'Add to-do...'}
            />
            <button className="tdm-todo-add" onClick={addTodo}>+</button>
          </div>
          <ul className="tdm-todo-list">
            {todos.map((t) => (
              <li key={t.id} className="tdm-todo-item">
                <span className="tdm-todo-text">{t.text}</span>
                <button className="tdm-todo-del" onClick={() => removeTodo(t.id)}>✕</button>
              </li>
            ))}
            {todos.length === 0 && (
              <li className="tdm-todo-empty">
                {lang === 'ko' ? '할 일을 추가하세요' : 'No to-dos yet'}
              </li>
            )}
          </ul>
          {todos.length > 0 && (
            <p className="tdm-note-hint">
              {lang === 'ko' ? '💡 달력으로 드래그하면 할 일도 함께 복사돼요' : '💡 To-dos will be copied to calendar events'}
            </p>
          )}
        </div>

        {/* 푸터 */}
        <div className="tdm-footer">
          {!isNew && (
            <button className="tdm-delete" onClick={() => { onDelete(tmpl.id); onClose(); }}>
              {lang === 'ko' ? '삭제' : 'Delete'}
            </button>
          )}
          {isNew && <div />}
          <button className="tdm-save" onClick={handleSave}>
            {lang === 'ko' ? (isNew ? '추가' : '저장') : (isNew ? 'Add' : 'Save')}
          </button>
        </div>
      </div>
    </div>
  );

  return ReactDOM.createPortal(modal, document.body);
};

/* ── 메인 패널 ── */
const TemplatePanel = ({ lang, onDragStart, onDragEnd }) => {
  const [templates, setTemplates] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch { return []; }
  });
  const [modal, setModal] = useState(null); // null | { mode: 'new' | 'edit', tmpl?: obj }

  const save = (list) => {
    setTemplates(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  const handleUpdateSave = (tmpl) => {
    if (templates.find((t) => t.id === tmpl.id)) {
      save(templates.map((t) => t.id === tmpl.id ? tmpl : t));
    } else {
      save([...templates, tmpl]);
    }
  };

  const handleRemove = (id) => save(templates.filter((t) => t.id !== id));

  return (
    <div className="template-panel">
      {/* 헤더 + 추가 버튼 */}
      <div className="tp-header">
        <div className="tp-header-top">
          <span className="tp-title">{lang === 'ko' ? '자주 쓰는 일정' : 'Templates'}</span>
          <button
            className="tp-new-btn"
            onClick={() => setModal({ mode: 'new' })}
            title={lang === 'ko' ? '새 템플릿 추가' : 'Add new template'}
          >+</button>
        </div>
        <span className="tp-sub">{lang === 'ko' ? '드래그 → 달력 / 클릭 → 편집' : 'Drag to calendar · Click to edit'}</span>
      </div>

      {/* 목록 */}
      <div className="tp-list">
        {templates.length === 0 && (
          <p className="tp-empty">
            {lang === 'ko'
              ? '+ 버튼으로 자주 쓰는 일정을 추가하세요'
              : 'Tap + to add frequent events'}
          </p>
        )}
        {templates.map((tmpl) => {
          const hex = getColorHex(tmpl.color);
          return (
            <div
              key={tmpl.id}
              className="tp-item"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.effectAllowed = 'copy';
                e.dataTransfer.setData('text/plain', tmpl.text);
                onDragStart && onDragStart(tmpl);
              }}
              onDragEnd={() => onDragEnd && onDragEnd()}
              onClick={() => setModal({ mode: 'edit', tmpl })}
              style={hex ? {
                background: hexToRgba(hex, 0.35),
                border: `1px solid ${hexToBorder(hex)}`,
              } : {}}
              title={lang === 'ko' ? '클릭해서 편집' : 'Click to edit'}
            >
              {hex && <span className="tp-dot" style={{ background: hex }} />}
              <div className="tp-item-body">
                <span className="tp-item-text">{tmpl.text}</span>
                {(tmpl.startTime || tmpl.endTime) && (
                  <span className="tp-item-time">
                    {tmpl.startTime}{tmpl.endTime ? ` – ${tmpl.endTime}` : ''}
                  </span>
                )}
              </div>
              <div className="tp-item-icons">
                {tmpl.notes && <span className="tp-has-note" title={tmpl.notes}>📝</span>}
                {tmpl.todos && tmpl.todos.length > 0 && <span className="tp-has-note">✅{tmpl.todos.length}</span>}
              </div>
              <button
                className="tp-remove"
                onClick={(e) => { e.stopPropagation(); handleRemove(tmpl.id); }}
                title={lang === 'ko' ? '삭제' : 'Remove'}
              >✕</button>
            </div>
          );
        })}
      </div>

      {/* 모달 */}
      {modal && (
        <TemplateModal
          tmpl={modal.tmpl || null}
          isNew={modal.mode === 'new'}
          onSave={handleUpdateSave}
          onDelete={handleRemove}
          onClose={() => setModal(null)}
          lang={lang}
        />
      )}
    </div>
  );
};

export default TemplatePanel;
// 이 파일은 Claude(Anthropic)의 도움을 받아 작성되었습니다. https://claude.ai
