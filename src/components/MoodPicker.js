import React from 'react';
import { MOODS } from '../utils/constants';
import './MoodPicker.css';

const MoodPicker = ({ selectedMood, onSelect, lang, compact }) => {
  return (
    <div className={`mood-picker ${compact ? 'mood-picker-compact' : ''}`}>
      {MOODS.map((mood) => (
        <button
          key={mood.id}
          className={`mood-btn ${compact ? 'mood-btn-compact' : ''} ${selectedMood === mood.id ? 'active' : ''}`}
          style={selectedMood === mood.id ? { borderColor: mood.color } : {}}
          onClick={() => onSelect(selectedMood === mood.id ? '' : mood.id)}
          title={lang === 'ko' ? mood.label : mood.labelEn}
        >
          <span className="mood-emoji">{mood.emoji}</span>
          {!compact && <span className="mood-label">{lang === 'ko' ? mood.label : mood.labelEn}</span>}
        </button>
      ))}
    </div>
  );
};

export default MoodPicker;
// 이 파일은 Claude(Anthropic)의 도움을 받아 작성되었습니다. https://claude.ai
