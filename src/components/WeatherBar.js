import React from 'react';
import './WeatherBar.css';

const DAY_LABELS_KO = ['일', '월', '화', '수', '목', '금', '토'];
const DAY_LABELS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const WeatherBar = ({ weather, loading, lang }) => {
  if (loading) {
    return <div className="weather-bar loading">날씨 불러오는 중... ☁️</div>;
  }

  return (
    <div className="weather-bar">
      <span className="weather-title">{lang === 'ko' ? '이번 주 날씨' : 'This Week'}</span>
      <div className="weather-days">
        {weather.map((day, i) => {
          const date = new Date(day.date + 'T00:00:00');
          const dayIdx = date.getDay();
          const label = lang === 'ko' ? DAY_LABELS_KO[dayIdx] : DAY_LABELS_EN[dayIdx];
          const isToday = i === 0;
          return (
            <div key={day.date} className={`weather-day ${isToday ? 'today' : ''}`}>
              <span className="day-label">{label}</span>
              <span className="weather-emoji">{day.emoji}</span>
              <span className="temp">{day.max}°</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WeatherBar;
// 이 파일은 Claude(Anthropic)의 도움을 받아 작성되었습니다. https://claude.ai
