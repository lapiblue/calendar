import React, { useState, useRef, useEffect } from 'react';
import { MOODS } from '../utils/constants';
import './MusicPanel.css';

const TRACK_POOL = {
  great: [
    { id: 'ZbZSe6N_BXs', title: 'Happy',                  artist: 'Pharrell Williams' },
    { id: 'ru0K8uYEZWw', title: "Can't Stop the Feeling", artist: 'Justin Timberlake' },
    { id: 'OPf0YbXqDm0', title: 'Uptown Funk',            artist: 'Bruno Mars' },
    { id: 'nfWlot6h_JM', title: 'Shake It Off',           artist: 'Taylor Swift' },
    { id: 'y6Sxv-sUYtM', title: 'Shape of You',           artist: 'Ed Sheeran' },
    { id: '09R8_2nJtjg', title: 'Sugar',                  artist: 'Maroon 5' },
    { id: 'ktvTqknDobU', title: 'Roar',                   artist: 'Katy Perry' },
    { id: 'hT_nvWreIhg', title: 'Counting Stars',         artist: 'OneRepublic' },
    { id: 'PT2_F-1esPk', title: 'Dynamite',               artist: 'BTS' },
  ],
  good: [
    { id: 'hT_nvWreIhg', title: 'Counting Stars',         artist: 'OneRepublic' },
    { id: 'OPf0YbXqDm0', title: 'Uptown Funk',            artist: 'Bruno Mars' },
    { id: 'fRh_vgS2dFE', title: 'Sorry',                  artist: 'Justin Bieber' },
    { id: '450p7goxZqg', title: 'Lovely Day',             artist: 'Bill Withers' },
    { id: 'SlPhMPnQ58k', title: 'Viva La Vida',           artist: 'Coldplay' },
    { id: 'pRpeEdMmmQ0', title: 'Waka Waka',              artist: 'Shakira' },
    { id: '09R8_2nJtjg', title: 'Sugar',                  artist: 'Maroon 5' },
    { id: 'ktvTqknDobU', title: 'Roar',                   artist: 'Katy Perry' },
    { id: 'JGwWNGJdvx8', title: 'Shape of You (live)',    artist: 'Ed Sheeran' },
  ],
  neutral: [
    { id: '5qap5aO4i9A', title: 'Lofi Hip Hop Radio',    artist: 'Lofi Girl' },
    { id: 'jfKfPfyJRdk', title: 'Lofi Beats to Study',   artist: 'Lofi Girl' },
    { id: 'lTRiuFIWV54', title: 'Coffee Shop Ambience',  artist: 'Ambient Worlds' },
    { id: 'n61ULEU7CO0', title: 'Study Music Chill',     artist: 'Ambient Mix' },
    { id: 'SlPhMPnQ58k', title: 'Viva La Vida',          artist: 'Coldplay' },
    { id: '7maJOI3QMu0', title: 'Yellow',                artist: 'Coldplay' },
    { id: 'H-kL8A4RNQ8', title: 'The Scientist',         artist: 'Coldplay' },
    { id: 'q-yMqEJxdDI', title: 'Chill Vibes Mix',      artist: 'Chillhop Music' },
    { id: 'HMnrl0tmd3k', title: 'Wonderwall',            artist: 'Oasis' },
  ],
  bad: [
    { id: '60ItHLz5WEA', title: 'Fix You',               artist: 'Coldplay' },
    { id: 'hLQl3WQQoQ0', title: 'Someone Like You',      artist: 'Adele' },
    { id: 'CvCLhq8okxc', title: 'Let Her Go',            artist: 'Passenger' },
    { id: '7maJOI3QMu0', title: 'Yellow',                artist: 'Coldplay' },
    { id: 'H-kL8A4RNQ8', title: 'The Scientist',         artist: 'Coldplay' },
    { id: 'HMnrl0tmd3k', title: 'Wonderwall',            artist: 'Oasis' },
    { id: 'SlPhMPnQ58k', title: 'Viva La Vida',          artist: 'Coldplay' },
    { id: 'CDl-UdBk7h8', title: "Don't Look Back in Anger", artist: 'Oasis' },
    { id: 'tVj0ZTS4WF4', title: 'The Night We Met',      artist: 'Lord Huron' },
  ],
  sad: [
    { id: 'RgKAFK5djSk', title: 'See You Again',         artist: 'Wiz Khalifa' },
    { id: '4N1iwQxiHrs', title: 'Stay With Me',          artist: 'Sam Smith' },
    { id: 'tVj0ZTS4WF4', title: 'The Night We Met',      artist: 'Lord Huron' },
    { id: 'hLQl3WQQoQ0', title: 'Someone Like You',      artist: 'Adele' },
    { id: 'CvCLhq8okxc', title: 'Let Her Go',            artist: 'Passenger' },
    { id: 'H-kL8A4RNQ8', title: 'The Scientist',         artist: 'Coldplay' },
    { id: '60ItHLz5WEA', title: 'Fix You',               artist: 'Coldplay' },
    { id: 'CDl-UdBk7h8', title: "Don't Look Back in Anger", artist: 'Oasis' },
    { id: '7maJOI3QMu0', title: 'Yellow',                artist: 'Coldplay' },
  ],
};

const seededShuffle = (arr, seed) => {
  const a = [...arr];
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    const j = Math.abs(s) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const getDailyTracks = (mood, dateStr) => {
  const pool = TRACK_POOL[mood] || TRACK_POOL.neutral;
  const moodPrime = { great: 31, good: 37, neutral: 41, bad: 43, sad: 47 };
  const dateNum = dateStr ? parseInt(dateStr.replace(/-/g, ''), 10) : 20250101;
  const seed = dateNum * (moodPrime[mood] || 53);
  return seededShuffle(pool, seed).slice(0, 3);
};

const thumb = (id) => `https://img.youtube.com/vi/${id}/mqdefault.jpg`;

const MusicPanel = ({ mood, date, lang }) => {
  const tracks = getDailyTracks(mood, date);

  // 재생 중인 트랙 — null이면 아무것도 안 틀고 있음
  const [nowPlaying, setNowPlaying] = useState(null); // track 객체
  const [playing,   setPlaying]   = useState(false);
  const [spinning,  setSpinning]  = useState(false);
  const [ready,     setReady]     = useState(false);
  const [embedErr,  setEmbedErr]  = useState(false);

  const playerRef    = useRef(null);
  const containerRef = useRef(null);
  const playingRef   = useRef(false); // 재생 중 여부 (useEffect 클로저 우회)

  const moodObj = MOODS.find((m) => m.id === mood);

  // YT IFrame API 초기화 — 최초 1회
  useEffect(() => {
    let player;
    const initPlayer = () => {
      if (!containerRef.current) return;
      if (playerRef.current) { try { playerRef.current.destroy(); } catch(_) {} }
      setReady(false);
      player = new window.YT.Player(containerRef.current, {
        width: '1', height: '1',
        playerVars: { autoplay: 0, controls: 0, modestbranding: 1, rel: 0, iv_load_policy: 3, origin: window.location.origin },
        events: {
          onReady: () => { playerRef.current = player; setReady(true); },
          onError: (e) => { if (e.data === 101 || e.data === 150) setEmbedErr(true); },
          onStateChange: (e) => {
            if (e.data === 1) { setPlaying(true);  setSpinning(true);  setEmbedErr(false); playingRef.current = true; }
            if (e.data === 2) { setPlaying(false); setSpinning(false); playingRef.current = false; }
            if (e.data === 0) {
              // 곡 끝나면 멈추고 nowPlaying 유지 (자동 다음 곡 없음)
              setPlaying(false); setSpinning(false); playingRef.current = false;
            }
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(s);
      }
    }
    return () => { try { player?.destroy(); } catch(_) {} playerRef.current = null; };
  }, []);

  // 트랙 선택 → 즉시 재생
  const selectTrack = (track) => {
    setNowPlaying(track);
    setEmbedErr(false);
    setPlaying(false); setSpinning(false);
    if (ready && playerRef.current) {
      playerRef.current.loadVideoById(track.id);
      setTimeout(() => playerRef.current?.playVideo(), 150);
    } else {
      window.open(`https://www.youtube.com/watch?v=${track.id}`, '_blank', 'noopener');
    }
  };

  // 재생/일시정지 토글
  const handlePlayPause = () => {
    if (!nowPlaying) return;
    if (!ready || !playerRef.current) {
      window.open(`https://www.youtube.com/watch?v=${nowPlaying.id}`, '_blank', 'noopener');
      return;
    }
    if (playing) { playerRef.current.pauseVideo(); }
    else { playerRef.current.playVideo(); }
  };

  return (
    <div className="music-panel">
      {/* 숨겨진 YT 플레이어 */}
      <div style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', width: 1, height: 1, overflow: 'hidden' }}>
        <div ref={containerRef} />
      </div>

      <div className="mp-header">
        <span className="mp-title">{moodObj?.emoji} {lang === 'ko' ? '기분 음악' : 'Mood Music'}</span>
      </div>

      {/* 상단: 현재 재생 중인 곡 */}
      <div className="mp-now-playing">
        {nowPlaying ? (
          <div className="mp-body">
            <div className={`mp-disc-wrap ${spinning ? 'spinning' : ''}`}>
              <div className="mp-disc">
                <img className="mp-thumb" src={thumb(nowPlaying.id)} alt={nowPlaying.title}
                  onError={(e) => { e.target.style.opacity = '0'; }} />
                <div className="mp-disc-hole" />
              </div>
            </div>
            <div className="mp-info">
              <p className="mp-now-label">{lang === 'ko' ? '재생 중' : 'Now Playing'}</p>
              <p className="mp-track-title">{nowPlaying.title}</p>
              <p className="mp-track-artist">{nowPlaying.artist}</p>
              {embedErr && <p className="mp-embed-err">{lang === 'ko' ? '⚠ 외부 재생 불가' : '⚠ Unavailable'}</p>}
              <div className="mp-controls">
                <button className="mp-btn mp-play" onClick={handlePlayPause}>
                  {playing ? '⏸' : '▶'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mp-empty-now">
            <span className="mp-empty-disc">🎵</span>
            <p className="mp-empty-text">
              {lang === 'ko' ? '재생 중인 음악이 없어요' : 'No music playing'}
            </p>
            <p className="mp-empty-sub">
              {lang === 'ko' ? '아래 곡을 선택하세요' : 'Select a track below'}
            </p>
          </div>
        )}
      </div>

      {/* 구분선 */}
      <div className="mp-divider">
        <span>{lang === 'ko' ? '플레이리스트' : 'Playlist'}</span>
      </div>

      {/* 하단: 플레이리스트 */}
      <div className="mp-tracklist">
        {tracks.map((t) => {
          const isActive = nowPlaying?.id === t.id;
          return (
            <button key={t.id}
              className={`mp-track-item ${isActive ? 'active' : ''}`}
              onClick={() => selectTrack(t)}
            >
              <img className="mp-track-thumb" src={thumb(t.id)} alt=""
                onError={(e) => { e.target.style.opacity = '0'; }} />
              <div className="mp-track-meta">
                <span className="mp-track-name">{t.title}</span>
                <span className="mp-track-sub">{t.artist}</span>
              </div>
              {isActive && playing && <span className="mp-playing-dot" />}
              {!isActive && <span className="mp-select-arrow">▶</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MusicPanel;
// 이 파일은 Claude(Anthropic)의 도움을 받아 작성되었습니다. https://claude.ai
