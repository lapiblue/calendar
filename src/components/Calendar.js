import React, { useState, useRef, useCallback, useEffect } from 'react';
import { MOODS } from '../utils/constants';
import { EVENT_COLORS } from './DayModal';
import './Calendar.css';

const DAY_HEADERS_KO = ['일', '월', '화', '수', '목', '금', '토'];
const DAY_HEADERS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEATHER_LINK = 'https://weather.com/weather/today/l/Seoul+Seoul+South+Korea+KSXX0037:1:KS';

const toDateStr = (d) => d.toISOString().split('T')[0];
const diffDays = (a, b) =>
  Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);

const getColorHex = (colorId) =>
  EVENT_COLORS.find((c) => c.id === colorId)?.hex || '';

// hex → rgba (배경용 투명, 테두리용 진하게)
const hexToRgba = (hex, alpha) => {
  if (!hex) return '';
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${alpha})`;
};
// 테두리용: 채도/명도 낮춰서 진한 색 만들기 (multiply 0.65)
const hexToBorder = (hex) => {
  if (!hex) return '';
  const r = Math.round(parseInt(hex.slice(1,3),16) * 0.65);
  const g = Math.round(parseInt(hex.slice(3,5),16) * 0.65);
  const b = Math.round(parseInt(hex.slice(5,7),16) * 0.65);
  return `rgb(${r},${g},${b})`;
};

/* ─────────────────────────────────────────────
   멀티데이 이벤트를 행(week row)별로 분리해서
   각 행에서 시작 col, 걸치는 col 수를 계산한다.
───────────────────────────────────────────── */
function buildMultiDayLayout(multiDayEvents, cells, firstDay, year, month) {
  // cells 배열 인덱스 → 날짜 문자열
  const cellDateMap = {};
  cells.forEach((day, idx) => {
    if (day) {
      const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cellDateMap[idx] = ds;
    }
  });

  // 행 수 (0-based)
  const rowCount = Math.ceil(cells.length / 7);

  // 결과: rowIndex → [ { ev, colStart, colSpan, lane } ]
  const rowEvents = Array.from({ length: rowCount }, () => []);

  multiDayEvents.forEach((ev) => {
    for (let row = 0; row < rowCount; row++) {
      const rowStart = row * 7;
      const rowEnd   = rowStart + 6;

      // 이 행에서 이벤트가 차지하는 셀 인덱스 범위
      let chipStart = null;
      let chipEnd   = null;

      for (let col = 0; col <= 6; col++) {
        const cellIdx = rowStart + col;
        const ds = cellDateMap[cellIdx];
        if (!ds) continue;
        if (ds >= ev.startDate && ds <= ev.endDate) {
          if (chipStart === null) chipStart = col;
          chipEnd = col;
        }
      }

      if (chipStart === null) continue; // 이 행엔 없음

      const colSpan = chipEnd - chipStart + 1;

      // lane: 같은 행에서 겹치지 않는 슬롯(수직 위치)
      const usedLanes = rowEvents[row].map((e) => ({
        lane: e.lane,
        start: e.colStart,
        end:   e.colStart + e.colSpan - 1,
      }));
      let lane = 0;
      while (
        usedLanes.some(
          (u) => u.lane === lane && u.start <= chipEnd && u.end >= chipStart
        )
      ) lane++;

      rowEvents[row].push({ ev, colStart: chipStart, colSpan, lane });
    }
  });

  return rowEvents; // rowEvents[row] = [{ev, colStart, colSpan, lane}]
}

/* ── 년/월 선택 팝업 ── */
const MONTHS_KO = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];
const MONTHS_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const YearMonthPicker = ({ year, month, onChange, onClose, lang }) => {
  const [selYear,  setSelYear]  = React.useState(year);
  const [selMonth, setSelMonth] = React.useState(month);
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 12 }, (_, i) => thisYear - 5 + i);
  const months = lang === 'ko' ? MONTHS_KO : MONTHS_EN;

  return (
    <>
      <div className="ymp-backdrop" onClick={onClose} />
      <div className="ymp-popup">
        {/* 년도 선택 */}
        <div className="ymp-year-row">
          <button className="ymp-arr" onClick={() => setSelYear((y) => y - 1)}>‹</button>
          <span className="ymp-year-label">{selYear}{lang === 'ko' ? '년' : ''}</span>
          <button className="ymp-arr" onClick={() => setSelYear((y) => y + 1)}>›</button>
        </div>
        {/* 월 그리드 */}
        <div className="ymp-month-grid">
          {months.map((m, i) => (
            <button
              key={i}
              className={[
                'ymp-month-btn',
                i === selMonth ? 'selected' : '',
                i === month && selYear === year ? 'current' : '',
              ].filter(Boolean).join(' ')}
              onClick={() => { setSelMonth(i); onChange(selYear, i); }}
            >{m}</button>
          ))}
        </div>
        {/* 확인 버튼 */}

      </div>
    </>
  );
};

const Calendar = ({
  calendarData,
  onSetMood,
  onAddEvent,
  onRemoveEvent,
  onMoveEvent,
  onUpdateEventTime,
  onUpdateEventEndDate,
  getDayData,
  weather = [],
  lang,
  onSelectDate,
  templateDragRef,
  onTemplateDrop,
  onOpenEventDetail,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  // selectedDate는 App에서 관리 (우측 패널 연동)
  const [dragMoveInfo, setDragMoveInfo]   = useState(null);
  const [dragOverDate, setDragOverDate]   = useState(null);
  const [resizeInfo,   setResizeInfo]     = useState(null);
  const [resizeOverDate, setResizeOverDate] = useState(null);

  const dragCounter = useRef({});
  const gridRef     = useRef(null);
  const [cellWidth, setCellWidth] = useState(0);
  const [cellHeight, setCellHeight] = useState(108);

  const today = new Date();
  const year  = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay    = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = lang === 'ko'
    ? `${year}년 ${month + 1}월`
    : new Date(year, month).toLocaleDateString('en-US', { year: 'numeric', month: 'long' });

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToday   = () => setCurrentDate(new Date());

  const dayHeaders = lang === 'ko' ? DAY_HEADERS_KO : DAY_HEADERS_EN;

  const weatherMap = {};
  weather.forEach((w) => { weatherMap[w.date] = w; });

  // cells 배열: null(빈칸) | 숫자(날짜)
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const getDateStr = (d) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const isToday = (d) =>
    d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const getMoodForDay = (d) => {
    const dd = getDayData(getDateStr(d));
    return dd.mood ? MOODS.find((m) => m.id === dd.mood) : null;
  };
  const getWeatherForDay = (d) => weatherMap[getDateStr(d)] || null;

  // 단일 이벤트 (endDate 없거나 당일)
  const getSingleEvents = (d) => {
    const ds = getDateStr(d);
    return (getDayData(ds).events || []).filter(
      (ev) => !ev.endDate || ev.endDate === ds
    );
  };

  // 멀티데이 이벤트 수집
  const multiDayEvents = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const ds  = getDateStr(d);
    const evs = getDayData(ds).events || [];
    evs.forEach((ev) => {
      const end = ev.endDate && ev.endDate > ds ? ev.endDate : ds;
      if (diffDays(ds, end) > 0)
        multiDayEvents.push({ ...ev, startDate: ds, endDate: end });
    });
  }

  // 리사이즈 미리보기 적용
  const effectiveMultiDay = multiDayEvents.map((ev) => {
    if (resizeInfo && resizeInfo.eventId === ev.id && resizeOverDate) {
      return { ...ev, endDate: resizeOverDate >= ev.startDate ? resizeOverDate : ev.startDate };
    }
    return ev;
  });

  // 행별 레이아웃 계산
  const rowEvents = buildMultiDayLayout(effectiveMultiDay, cells, firstDay, year, month);

  // 그리드 셀 크기 측정 (오버레이 위치 계산에 필요)
  useEffect(() => {
    const measure = () => {
      if (!gridRef.current) return;
      const firstCell = gridRef.current.querySelector('.cal-cell:not(.empty)');
      if (firstCell) {
        setCellWidth(firstCell.offsetWidth);
        setCellHeight(firstCell.offsetHeight);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (gridRef.current) ro.observe(gridRef.current);
    return () => ro.disconnect();
  }, [cells.length, month, year]);

  // ── 드래그 이동 핸들러 ──
  const handleChipDragStart = (e, eventId, fromDate) => {
    e.stopPropagation();
    setDragMoveInfo({ eventId, fromDate });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(eventId));
  };
  const handleChipDragEnd = () => {
    setDragMoveInfo(null); setDragOverDate(null); dragCounter.current = {};
  };
  const handleCellDragEnter = (e, dateStr) => {
    e.preventDefault();
    dragCounter.current[dateStr] = (dragCounter.current[dateStr] || 0) + 1;
    setDragOverDate(dateStr);
  };
  const handleCellDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = templateDragRef?.current ? 'copy' : 'move';
  };
  const handleCellDragLeave = (e, dateStr) => {
    dragCounter.current[dateStr] = Math.max(0, (dragCounter.current[dateStr] || 1) - 1);
    if (!dragCounter.current[dateStr] && dragOverDate === dateStr) setDragOverDate(null);
  };
  const handleCellDrop = (e, dateStr) => {
    e.preventDefault();
    dragCounter.current[dateStr] = 0;
    setDragOverDate(null);
    if (dragMoveInfo) {
      onMoveEvent(dragMoveInfo.fromDate, dateStr, dragMoveInfo.eventId);
      setDragMoveInfo(null);
    } else if (templateDragRef?.current) {
      // 템플릿에서 달력으로 드롭
      if (onTemplateDrop) onTemplateDrop(dateStr, templateDragRef.current);
    }
  };

  // ── 리사이즈 핸들러 ──
  const handleResizeStart = (e, ev, startDate) => {
    e.stopPropagation(); e.preventDefault();
    setResizeInfo({ eventId: ev.id, startDate, currentEndDate: ev.endDate || startDate });
    setResizeOverDate(ev.endDate || startDate);
  };
  const handleCellMouseEnter = (dateStr) => {
    if (!resizeInfo) return;
    if (dateStr >= resizeInfo.startDate) setResizeOverDate(dateStr);
  };
  const handleCellMouseUp = (dateStr) => {
    if (!resizeInfo) return;
    const finalEnd = dateStr >= resizeInfo.startDate ? dateStr : resizeInfo.startDate;
    onUpdateEventEndDate(resizeInfo.startDate, resizeInfo.eventId, finalEnd);
    setResizeInfo(null); setResizeOverDate(null);
  };
  const handleGlobalMouseUp = useCallback(() => {
    if (resizeInfo) {
      if (resizeOverDate) onUpdateEventEndDate(resizeInfo.startDate, resizeInfo.eventId, resizeOverDate);
      setResizeInfo(null); setResizeOverDate(null);
    }
  }, [resizeInfo, resizeOverDate, onUpdateEventEndDate]);

  const handleCellClick = (e, d) => {
    if (e.target.closest('.cal-weather-link')) return;
    if (e.target.closest('.multi-bar')) return;
    if (e.target.closest('.cal-event-chip')) return;
    // 클릭한 날짜가 멀티데이 이벤트의 중간/끝이면 그냥 해당 날짜 선택
    // (멀티바 클릭은 위에서 차단하고 startDate로 처리)
    if (onSelectDate) onSelectDate(getDateStr(d));
  };

  const CHIP_H     = 18; // px: 멀티데이 막대 높이
  const CHIP_GAP   = 2;  // px: 막대 사이 간격
  const TOP_OFFSET = 26; // px: 날짜 숫자 아래 여백

  return (
    <div
      className="calendar-wrap"
      onMouseUp={handleGlobalMouseUp}
      onMouseLeave={handleGlobalMouseUp}
    >
      {/* 헤더 */}
      <div className="cal-header">
        <button className="nav-btn" onClick={prevMonth}>‹</button>
        <div className="cal-title-group">
          <div className="cal-title-wrap">
            <button
              className="cal-title-btn"
              onClick={() => setShowPicker((v) => !v)}
              title={lang === 'ko' ? '년/월 선택' : 'Pick year & month'}
            >
              {monthLabel} <span className="cal-title-caret">{showPicker ? '▴' : '▾'}</span>
            </button>
            {showPicker && (
              <YearMonthPicker
                year={year} month={month}
                onChange={(y, m) => { setCurrentDate(new Date(y, m, 1)); setShowPicker(false); }}
                onClose={() => setShowPicker(false)}
                lang={lang}
              />
            )}
          </div>
          <button className="today-btn" onClick={goToday}>
            {lang === 'ko' ? '오늘' : 'Today'}
          </button>
        </div>
        <button className="nav-btn" onClick={nextMonth}>›</button>
      </div>

      {/* 요일 헤더 */}
      <div className="day-headers">
        {dayHeaders.map((d, i) => (
          <div key={i} className={`day-header ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}`}>{d}</div>
        ))}
      </div>

      {/* 그리드 + 오버레이 wrapper */}
      <div className="grid-wrapper">
        {/* ── 날짜 셀 그리드 ── */}
        <div className="calendar-grid" ref={gridRef}>
          {cells.map((day, idx) => {
            if (!day) return <div key={`e-${idx}`} className="cal-cell empty" />;

            const dateStr    = getDateStr(day);
            const mood       = getMoodForDay(day);
            const weatherDay = getWeatherForDay(day);
            const dow        = (firstDay + day - 1) % 7;
            const isDragOver = dragOverDate === dateStr && (templateDragRef?.current || dragMoveInfo?.fromDate !== dateStr);
            const isResizeOver =
              resizeInfo &&
              dateStr >= resizeInfo.startDate &&
              dateStr <= (resizeOverDate || resizeInfo.currentEndDate);
            const singleEvs = getSingleEvents(day);

            // 멀티데이가 이 셀에서 몇 lane 차지하는지 → 단일 칩 top 오프셋 계산
            const row = Math.floor(idx / 7);
            const lanesInRow = rowEvents[row] ? Math.max(0, ...rowEvents[row].map((e) => e.lane + 1), 0) : 0;
            const singleTop = TOP_OFFSET + lanesInRow * (CHIP_H + CHIP_GAP);

            return (
              <div
                key={day}
                className={[
                  'cal-cell',
                  isToday(day)   ? 'today'      : '',
                  dow === 0      ? 'sun'         : '',
                  dow === 6      ? 'sat'         : '',
                  isDragOver     ? 'drag-over'   : '',
                  isResizeOver   ? 'resize-over' : '',
                ].filter(Boolean).join(' ')}
                style={mood && !isDragOver ? { borderColor: mood.color, borderWidth: '2px' } : {}}
                onClick={(e) => handleCellClick(e, day)}
                onDragEnter={(e) => handleCellDragEnter(e, dateStr)}
                onDragOver={handleCellDragOver}
                onDragLeave={(e) => handleCellDragLeave(e, dateStr)}
                onDrop={(e) => handleCellDrop(e, dateStr)}
                onMouseEnter={() => handleCellMouseEnter(dateStr)}
                onMouseUp={() => handleCellMouseUp(dateStr)}
              >
                {/* 날짜 + 기분 + 날씨 */}
                <div className="cal-top-row">
                  <span className="cal-day-num">{day}</span>
                  <div className="cal-top-right">
                    {mood && <span className="cal-mood-emoji">{mood.emoji}</span>}
                    {weatherDay && (
                      <a
                        className="cal-weather-link"
                        href={WEATHER_LINK}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`${weatherDay.max}°/${weatherDay.min}° · ${lang === 'ko' ? '날씨 자세히 보기' : 'See full forecast'}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {weatherDay.emoji}
                      </a>
                    )}
                  </div>
                </div>

                {/* 단일 이벤트 칩 (멀티데이 lane 아래 배치) */}
                <div className="single-events-area" style={{ marginTop: singleTop - TOP_OFFSET }}>
                    {singleEvs.slice(0, 2).map((ev) => {
                    const hex = getColorHex(ev.color);
                    return (
                      <div
                        key={ev.id}
                        className="cal-event-chip"
                        style={hex ? {
                          background: hexToRgba(hex, 0.35),
                          border: `1px solid ${hexToBorder(hex)}`,
                          boxSizing: 'border-box',
                        } : {}}
                        draggable
                        onDragStart={(e) => handleChipDragStart(e, ev.id, dateStr)}
                        onDragEnd={handleChipDragEnd}
                        onClick={(e) => { e.stopPropagation(); if (onOpenEventDetail) onOpenEventDetail(ev, dateStr); }}
                        title={ev.text}
                      >
                        {hex && <span className="chip-color-dot" style={{ background: hex }} />}
                        <span className="chip-text">{ev.text}</span>
                        <span
                          className="chip-resize-handle"
                          onMouseDown={(e) => { e.stopPropagation(); handleResizeStart(e, ev, dateStr); }}
                        />
                      </div>
                    );
                  })}
                  {(() => {
                    const shownMulti = lanesInRow;
                    const shownSingle = Math.min(singleEvs.length, 2);
                    const totalEvents = lanesInRow + singleEvs.length;
                    const hidden = totalEvents - shownMulti - shownSingle;
                    return hidden > 0
                      ? <div className="cal-event-more">+{hidden}</div>
                      : null;
                  })()}
                </div>
              </div>
            );
          })}
        </div>

        {/* ── 멀티데이 오버레이 ── */}
        {cellWidth > 0 && rowEvents.map((bars, rowIdx) =>
          bars.map(({ ev, colStart, colSpan, lane }) => {
            const hex     = getColorHex(ev.color);
            const left    = colStart * cellWidth;
            const top     = rowIdx * cellHeight + TOP_OFFSET + lane * (CHIP_H + CHIP_GAP);
            const width   = colSpan * cellWidth - 4; // 4px: 우측 여백

            // 이 행에서 이벤트가 끝나는지 (다음 행까지 이어질 수도 있음)
            const rowEndDate = (() => {
              const rowLastIdx = (rowIdx + 1) * 7 - 1;
              const lastCell   = cells[rowLastIdx];
              if (!lastCell) {
                // 마지막 행은 빈 셀 있을 수 있으므로 마지막 실제 날짜 찾기
                for (let i = rowLastIdx; i >= rowIdx * 7; i--) {
                  if (cells[i]) return getDateStr(cells[i]);
                }
              }
              return lastCell ? getDateStr(lastCell) : '';
            })();
            const isEnd   = ev.endDate <= rowEndDate;
            const isStart = (() => {
              // ev.startDate가 이 행의 날짜 범위 안에 있을 때만 true
              for (let i = rowIdx * 7; i < (rowIdx + 1) * 7; i++) {
                if (cells[i] && getDateStr(cells[i]) === ev.startDate) return true;
              }
              return false;
            })();

            return (
              <div
                key={`bar-${ev.id}-${rowIdx}`}
                className={[
                  'multi-bar',
                  isStart ? 'bar-start' : 'bar-mid',
                  isEnd   ? 'bar-end'   : '',
                  resizeInfo?.eventId === ev.id ? 'bar-resizing' : '',
                ].filter(Boolean).join(' ')}
                style={{
                  left,
                  top,
                  width,
                  height: CHIP_H,
                  background: hex ? hexToRgba(hex, 0.35) : 'rgba(0,0,0,0.03)',
                  border: hex ? `1px solid ${hexToBorder(hex)}` : '1px solid rgba(0,0,0,0.12)',
                  boxSizing: 'border-box',
                }}
                draggable
                onDragStart={(e) => handleChipDragStart(e, ev.id, ev.startDate)}
                onDragEnd={handleChipDragEnd}
                onClick={(e) => {
                  e.stopPropagation();
                  if (onSelectDate) onSelectDate(ev.startDate);
                  if (onOpenEventDetail) onOpenEventDetail(ev, ev.startDate);
                }}
                title={ev.text}
              >
                {/* 텍스트는 시작 세그먼트에만 */}
                {isStart && (
                  <>
                    {hex && <span className="chip-color-dot" style={{ background: hex }} />}
                    <span className="chip-text">{ev.text}</span>
                  </>
                )}
                {/* 리사이즈 핸들은 끝 세그먼트에만 */}
                {isEnd && (
                  <span
                    className="chip-resize-handle"
                    onMouseDown={(e) => handleResizeStart(e, ev, ev.startDate)}
                    title={lang === 'ko' ? '드래그해서 기간 조정' : 'Drag to resize'}
                  />
                )}
              </div>
            );
          })
        )}
      </div>


    </div>
  );
};

export default Calendar;
// 이 파일은 Claude(Anthropic)의 도움을 받아 작성되었습니다. https://claude.ai
