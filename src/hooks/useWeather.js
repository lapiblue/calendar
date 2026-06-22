import { useState, useEffect } from 'react';
import { WEATHER_CODES } from '../utils/constants';

const useWeather = () => {
  const [weather, setWeather] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchWeather = async (lat, lon) => {
      try {
        const today = new Date();
        const startDate = today.toISOString().split('T')[0];
        const endDate = new Date(today.getTime() + 6 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split('T')[0];

        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto&start_date=${startDate}&end_date=${endDate}`;
        const res = await fetch(url);
        const data = await res.json();

        const days = data.daily.time.map((date, i) => ({
          date,
          emoji: WEATHER_CODES[data.daily.weathercode[i]] || '🌡️',
          max: Math.round(data.daily.temperature_2m_max[i]),
          min: Math.round(data.daily.temperature_2m_min[i]),
        }));

        setWeather(days);
      } catch (err) {
        setError('날씨 정보를 불러올 수 없어요.');
      } finally {
        setLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
        () => {
          // 위치 거부 시 서울 기본값
          fetchWeather(37.5665, 126.9780);
        }
      );
    } else {
      fetchWeather(37.5665, 126.9780);
    }
  }, []);

  return { weather, loading, error };
};

export default useWeather;
// 이 파일은 Claude(Anthropic)의 도움을 받아 작성되었습니다. https://claude.ai
