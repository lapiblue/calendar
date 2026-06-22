import React, { useState, useEffect, useRef } from 'react';
import Calendar from './components/Calendar';
import DayPanel from './components/DayPanel';
import TemplatePanel from './components/TemplatePanel';
import MusicPanel from './components/MusicPanel';
import ThemePicker from './components/ThemePicker';
import EventDetailModal from './components/EventDetailModal';
import useWeather from './hooks/useWeather';
import useCalendarData from './hooks/useCalendarData';
import { getTheme } from './utils/themes';
import './App.css';

function App() {
  const [lang,     setLang]     = useState(() => localStorage.getItem('mood_lang')  || 'ko');
  const [themeId,  setThemeId]  = useState(() => localStorage.getItem('mood_theme') || 'pastel');
  const [selectedDate, setSelectedDate] = useState(null);

  // 현재 표시할 기분 — 선택된 날짜 우선, 없으면 오늘
  const todayStr = new Date().toISOString().split('T')[0];


  // 일정 상세 모달 — App 최상위에서 관리 (달력 오버레이 위에 렌더)
  const [detailModal, setDetailModal] = useState(null); // { ev, dateStr }

  // ref로 관리 - drag 중 Calendar가 즉시 읽을 수 있게
  const templateDragRef = useRef(null);

  const { weather } = useWeather();
  const {
    data, setMood, addEvent, removeEvent,
    moveEvent, updateEventTime, updateEventEndDate, updateEvent, getDayData,
  } = useCalendarData();

  useEffect(() => {
    const theme = getTheme(themeId);
    const root  = document.documentElement;
    Object.entries(theme.vars).forEach(([k, v]) => root.style.setProperty(k, v));
    localStorage.setItem('mood_theme', themeId);
  }, [themeId]);

  useEffect(() => {
    localStorage.setItem('mood_lang', lang);
  }, [lang]);

  const handleTemplateDrop = (dateStr, tmpl) => {
    const todos = (tmpl.todos || []).map((t) => ({ ...t, id: Date.now() + Math.random(), done: false }));
    addEvent(dateStr, tmpl.text, tmpl.startTime || '', tmpl.color, tmpl.notes || '', tmpl.endTime || '', todos);
    setSelectedDate(dateStr);
  };

  const openEventDetail = (ev, dateStr) => {
    setDetailModal({ ev, dateStr });
  };

  const closeEventDetail = () => setDetailModal(null);

  // 상세 모달에서 업데이트 시 detailModal 상태도 동기화
  const handleDetailUpdate = (dateStr, id, fields) => {
    updateEvent(dateStr, id, fields);
    setDetailModal((prev) =>
      prev && prev.ev.id === id ? { ...prev, ev: { ...prev.ev, ...fields } } : prev
    );
  };

  const handleDetailRemove = (dateStr, id) => {
    removeEvent(dateStr, id);
    closeEventDetail();
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-title-group">
          <span className="app-icon">📅</span>
          <h1 className="app-title">
            {lang === 'ko' ? '캘린더' : 'CALENDAR'}
          </h1>
        </div>
        <div className="header-controls">
          <ThemePicker currentTheme={themeId} onSelect={setThemeId} lang={lang} />
          <button
            className="lang-toggle"
            onClick={() => setLang(lang === 'ko' ? 'en' : 'ko')}
          >{lang === 'ko' ? 'EN' : '한국어'}</button>
        </div>
      </header>

      <main className="app-main">
        <aside className="side-panel left-panel">
          {/* 음악 패널 */}
          {(() => {
            const activeMood = (selectedDate && getDayData(selectedDate)?.mood)
              || getDayData(todayStr)?.mood
              || 'neutral';
            const activeDate = selectedDate || todayStr;
            return <MusicPanel mood={activeMood} date={activeDate} lang={lang} />;
          })()}
          {/* 템플릿 패널 */}
          <TemplatePanel
            lang={lang}
            onDragStart={(tmpl) => { templateDragRef.current = tmpl; }}
            onDragEnd={() => { templateDragRef.current = null; }}
          />
        </aside>

        <section className="calendar-section">
          <div className="calendar-card">
            <Calendar
              calendarData={data}
              onSetMood={setMood}
              onAddEvent={addEvent}
              onRemoveEvent={removeEvent}
              onMoveEvent={moveEvent}
              onUpdateEventTime={updateEventTime}
              onUpdateEventEndDate={updateEventEndDate}
              getDayData={getDayData}
              weather={weather}
              lang={lang}
              onSelectDate={setSelectedDate}
              templateDragRef={templateDragRef}
              onTemplateDrop={handleTemplateDrop}
              onOpenEventDetail={openEventDetail}
            />
          </div>
        </section>

        <aside className="side-panel right-panel">
          <DayPanel
            selectedDate={selectedDate}
            getDayData={getDayData}
            calendarData={data}
            onSetMood={setMood}
            onAddEvent={addEvent}
            onRemoveEvent={removeEvent}
            onUpdateEventTime={updateEventTime}
            onUpdateEvent={updateEvent}
            onOpenEventDetail={openEventDetail}
            lang={lang}
          />
        </aside>
      </main>

      {/* 일정 상세 모달 — 최상위 렌더 (달력/패널 위) */}
      {detailModal && (
        <EventDetailModal
          event={detailModal.ev}
          dateStr={detailModal.dateStr}
          onClose={closeEventDetail}
          onUpdate={handleDetailUpdate}
          onRemove={handleDetailRemove}
          lang={lang}
        />
      )}
    </div>
  );
}

export default App;
// 이 파일은 Claude(Anthropic)의 도움을 받아 작성되었습니다. https://claude.ai
