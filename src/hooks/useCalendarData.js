import { useState, useEffect } from 'react';

const STORAGE_KEY = 'mood_calendar_data';

const useCalendarData = () => {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const setMood = (dateStr, moodId) => {
    setData((prev) => ({
      ...prev,
      [dateStr]: { ...prev[dateStr], mood: moodId },
    }));
  };

  // color, endDate 필드 추가
  const addEvent = (dateStr, eventText, startTime = '', color = '', notes = '', endTime = '', todos = []) => {
    setData((prev) => {
      const existing = prev[dateStr]?.events || [];
      return {
        ...prev,
        [dateStr]: {
          ...prev[dateStr],
          events: [
            ...existing,
            { id: Date.now(), text: eventText, startTime, endTime, color, notes, todos, endDate: dateStr },
          ],
        },
      };
    });
  };

  const removeEvent = (dateStr, eventId) => {
    setData((prev) => ({
      ...prev,
      [dateStr]: {
        ...prev[dateStr],
        events: (prev[dateStr]?.events || []).filter((e) => e.id !== eventId),
      },
    }));
  };

  // 드래그앤드롭: 다른 날짜로 이동
  const moveEvent = (fromDate, toDate, eventId) => {
    if (fromDate === toDate) return;
    setData((prev) => {
      const fromEvents = prev[fromDate]?.events || [];
      const event = fromEvents.find((e) => e.id === eventId);
      if (!event) return prev;
      const toEvents = prev[toDate]?.events || [];
      // endDate 오프셋 유지
      const dayDiff = (new Date(toDate) - new Date(fromDate)) / 86400000;
      const newEndDate = event.endDate
        ? new Date(new Date(event.endDate).getTime() + dayDiff * 86400000)
            .toISOString().split('T')[0]
        : toDate;
      return {
        ...prev,
        [fromDate]: {
          ...prev[fromDate],
          events: fromEvents.filter((e) => e.id !== eventId),
        },
        [toDate]: {
          ...prev[toDate],
          events: [...toEvents, { ...event, endDate: newEndDate }],
        },
      };
    });
  };

  // 시작 시간 수정
  const updateEventTime = (dateStr, eventId, startTime) => {
    setData((prev) => ({
      ...prev,
      [dateStr]: {
        ...prev[dateStr],
        events: (prev[dateStr]?.events || []).map((e) =>
          e.id === eventId ? { ...e, startTime } : e
        ),
      },
    }));
  };

  // 종료 날짜 수정 (오른쪽 가장자리 드래그)
  const updateEventEndDate = (dateStr, eventId, endDate) => {
    setData((prev) => ({
      ...prev,
      [dateStr]: {
        ...prev[dateStr],
        events: (prev[dateStr]?.events || []).map((e) =>
          e.id === eventId ? { ...e, endDate } : e
        ),
      },
    }));
  };

  // 이벤트 필드 범용 업데이트 (color, notes, todos 등)
  const updateEvent = (dateStr, eventId, fields) => {
    setData((prev) => ({
      ...prev,
      [dateStr]: {
        ...prev[dateStr],
        events: (prev[dateStr]?.events || []).map((e) =>
          e.id === eventId ? { ...e, ...fields } : e
        ),
      },
    }));
  };

  const getDayData = (dateStr) => data[dateStr] || {};

  // 이벤트가 저장된 날짜(startDate)를 역으로 찾기
  const findEventDate = (eventId) => {
    for (const [dateStr, dayData] of Object.entries(data)) {
      if ((dayData.events || []).some((e) => e.id === eventId)) return dateStr;
    }
    return null;
  };

  return {
    data,
    setMood,
    addEvent,
    removeEvent,
    moveEvent,
    updateEventTime,
    updateEventEndDate,
    updateEvent,
    findEventDate,
    getDayData,
  };
};

export default useCalendarData;
// 이 파일은 Claude(Anthropic)의 도움을 받아 작성되었습니다. https://claude.ai
