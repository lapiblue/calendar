import React from 'react';
import { MOODS, YOUTUBE_SUGGESTIONS } from '../utils/constants';
import './YouTubeRecommend.css';

const YouTubeRecommend = ({ moodId, lang }) => {
  if (!moodId) return null;

  const mood = MOODS.find((m) => m.id === moodId);
  const suggestions = YOUTUBE_SUGGESTIONS[moodId] || [];

  const openYoutube = (query) => {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="yt-recommend" style={{ borderLeft: `4px solid ${mood.color}`, background: mood.bg }}>
      <div className="yt-header">
        <span className="yt-icon">🎵</span>
        <span className="yt-title">
          {lang === 'ko'
            ? `${mood.emoji} 기분에 맞는 음악 추천`
            : `${mood.emoji} Music for your mood`}
        </span>
      </div>
      <div className="yt-list">
        {suggestions.map((s, i) => (
          <button key={i} className="yt-btn" onClick={() => openYoutube(s.query)}>
            <span className="yt-play">▶</span>
            <span className="yt-name">{s.title}</span>
            <span className="yt-arrow">→</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default YouTubeRecommend;
// 이 파일은 Claude(Anthropic)의 도움을 받아 작성되었습니다. https://claude.ai
