import { Grid3X3, Mouse, Volume2, VolumeX } from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import GuideMark from "./components/GuideMark";
import { profile, rooms } from "./data/portfolio";
import { asset } from "./utils/publicAsset";

const CorridorScene = lazy(() => import("./components/CorridorScene"));
const RoomView = lazy(() => import("./components/RoomView"));

let audioContext;

function playTone(kind = "move", enabled = true) {
  if (!enabled || typeof window === "undefined") return;
  audioContext ||= new window.AudioContext();
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = kind === "open" ? "sine" : "triangle";
  oscillator.frequency.setValueAtTime(kind === "open" ? 330 : 220, now);
  oscillator.frequency.exponentialRampToValueAtTime(
    kind === "open" ? 660 : 180,
    now + 0.16,
  );
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.06, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.26);
}

function Preloader({ visible }) {
  return (
    <div className={`preloader ${visible ? "is-visible" : ""}`} aria-hidden={!visible}>
      <div className="preloader-paper preloader-left" />
      <div className="preloader-paper preloader-right" />
      <div className="preloader-content">
        <span>XU YAO / PORTFOLIO</span>
        <div className="preloader-wheel">
          <span />
        </div>
        <strong>八间房</strong>
        <p>正在点亮走廊与唱片…</p>
        <i />
      </div>
    </div>
  );
}

function Landing({ onEnter, onOpenRoom }) {
  return (
    <main className="landing">
      <header className="landing-top">
        <div className="brand-lockup">
          <span>XY</span>
          <i />
          <p>
            XU YAO
            <small>NEW MEDIA PORTFOLIO</small>
          </p>
        </div>
        <span className="landing-edition">EDITION 2026 · 08 ROOMS</span>
      </header>

      <div className="landing-copy">
        <span className="landing-kicker">PERSONAL PORTFOLIO</span>
        <h1>
          <span>声光序曲</span>
          <em>PORTFOLIO</em>
        </h1>
        <p>{profile.bio}</p>
        <div className="landing-actions">
          <button type="button" className="enter-button" onClick={onEnter}>
            <span>推门进入</span>
            <i>↗</i>
          </button>
          <span className="landing-note">滚动穿过走廊 · 点击门进入经历</span>
        </div>
      </div>

      <div className="landing-guide">
        <GuideMark />
        <span>你的小导览员</span>
        <p>别着急，一扇一扇看。</p>
      </div>

      <nav className="landing-index" aria-label="房间快捷入口">
        {rooms.map((room, index) => (
          <button
            type="button"
            key={room.id}
            onClick={() => onOpenRoom(index)}
            style={{
              "--index-accent": room.palette.accent,
              "--index-bg": room.palette.bg,
            }}
          >
            <span>{room.number}</span>
            <strong>{room.title}</strong>
            <em>{room.theme}</em>
          </button>
        ))}
      </nav>

      <div className="landing-scroll">
        <span />
        SCROLL / 001
      </div>
    </main>
  );
}

function CorridorIndex({ activeIndex, onSelect, onClose }) {
  return (
    <div
      className="corridor-index-backdrop"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="corridor-index" role="dialog" aria-modal="true" aria-label="房间索引">
        <header>
          <div>
            <span>EIGHT ROOMS / ONE JOURNEY</span>
            <h2>选择下一扇门</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="关闭房间索引">
            ×
          </button>
        </header>
        <div>
          {rooms.map((room, index) => (
            <button
              type="button"
              className={index === activeIndex ? "is-active" : ""}
              key={room.id}
              onClick={() => onSelect(index)}
              style={{
                "--item-accent": room.palette.accent,
                "--item-bg": room.palette.bg,
                "--item-ink": room.palette.ink,
              }}
            >
              <span>{room.number}</span>
              <div>
                <strong>{room.title}</strong>
                <em>{room.theme}</em>
              </div>
              <i>进入 ↗</i>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function CorridorHUD({
  entered,
  activeIndex,
  progress,
  onSelect,
  mapOpen,
  setMapOpen,
  soundOn,
  setSoundOn,
}) {
  return (
    <div className={`corridor-hud ${entered ? "is-entered" : ""}`}>
      <div className="corridor-brand">
        <span>XY</span>
        <p>
          XU YAO
          <small>NEW MEDIA PORTFOLIO</small>
        </p>
      </div>

      <div className="corridor-status">
        <span>THE EIGHT ROOMS</span>
        <i />
        <span>{String(activeIndex + 1).padStart(2, "0")} / 08</span>
      </div>

      <div className="corridor-actions">
        <button
          type="button"
          onClick={() => setSoundOn((current) => !current)}
          aria-label={soundOn ? "关闭声音" : "打开声音"}
        >
          {soundOn ? <Volume2 /> : <VolumeX />}
        </button>
        <button type="button" onClick={() => setMapOpen(true)} aria-label="打开房间索引">
          <Grid3X3 />
        </button>
      </div>

      <div className="corridor-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${Math.max(0.02, progress)})` }} />
      </div>

      <div className="corridor-door-list">
        <div className="corridor-active-room">
          <span>{rooms[activeIndex].number}</span>
          <div>
            <strong>{rooms[activeIndex].title}</strong>
            <em>{rooms[activeIndex].theme}</em>
          </div>
        </div>
        <div className="corridor-dots" role="tablist" aria-label="八间房">
          {rooms.map((room, index) => (
            <button
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              key={room.id}
              onClick={() => onSelect(index)}
              aria-label={`${room.number} ${room.title}`}
            >
              <span>{room.number}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="corridor-hint">
        <Mouse size={16} />
        <span>滚动前行 · 移动视线 · 点击门</span>
      </div>

      <div className="corridor-guide-status">
        <GuideMark compact />
        <div>
          <span>小导游正在前方带路</span>
          <small>跟着她，一扇一扇看</small>
        </div>
      </div>

      {mapOpen ? (
        <CorridorIndex
          activeIndex={activeIndex}
          onSelect={(index) => {
            setMapOpen(false);
            onSelect(index);
          }}
          onClose={() => setMapOpen(false)}
        />
      ) : null}
    </div>
  );
}

export default function App() {
  const navigation = useRef({ progress: 0 });
  const [loading, setLoading] = useState(true);
  const [entered, setEntered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [activeRoomIndex, setActiveRoomIndex] = useState(null);
  const [progress, setProgress] = useState(0);
  const [mapOpen, setMapOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [transition, setTransition] = useState(null);
  const [achievement, setAchievement] = useState(null);
  const timerRef = useRef([]);
  const hashHandled = useRef(false);
  const visitedRooms = useRef(new Set());

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 1450);
    const critical = [
      rooms[0].heroImage,
      asset("rooms/room-image-07.webp"),
      asset("rooms/room-image-12.webp"),
      asset("rooms/room-image-18.webp"),
      asset("rooms/room-image-27.webp"),
    ];
    critical.forEach((src) => {
      if (!src) return;
      const image = new Image();
      image.src = src;
    });
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timers = timerRef.current;
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    document.body.classList.toggle("room-is-open", activeRoomIndex !== null);
    return () => document.body.classList.remove("room-is-open");
  }, [activeRoomIndex]);

  const chooseIndex = useCallback((nextIndex) => {
    const normalized = ((nextIndex % rooms.length) + rooms.length) % rooms.length;
    navigation.current.progress = normalized;
    setActiveIndex(normalized);
    setProgress(normalized / (rooms.length - 1));
  }, []);

  const beginRoomTransition = useCallback(
    (nextIndex, mode = "open") => {
      if (transition) return;
      const normalized =
        ((nextIndex % rooms.length) + rooms.length) % rooms.length;
      const targetRoom = rooms[normalized];
      setTransition({
        mode,
        room: targetRoom,
        targetIndex: normalized,
        label: mode === "close" ? "回到走廊" : targetRoom.title,
        eyebrow:
          mode === "close"
            ? "RETURN TO THE CORRIDOR"
            : `ROOM ${targetRoom.number} / ${targetRoom.english}`,
      });
      playTone(mode === "close" ? "move" : "open", soundOn);
      const timer = window.setTimeout(() => {
        if (mode === "close") {
          setActiveRoomIndex(null);
          window.history.replaceState(null, "", window.location.pathname);
        } else {
          setActiveRoomIndex(normalized);
          chooseIndex(normalized);
          setEntered(true);
          if (!visitedRooms.current.has(normalized)) {
            visitedRooms.current.add(normalized);
            setAchievement({
              room: targetRoom,
              count: visitedRooms.current.size,
            });
            const achievementTimer = window.setTimeout(
              () => setAchievement(null),
              2800,
            );
            timerRef.current.push(achievementTimer);
          }
          window.history.replaceState(null, "", `#${targetRoom.id}`);
        }
        const clearTimer = window.setTimeout(() => setTransition(null), 250);
        timerRef.current.push(clearTimer);
      }, 520);
      timerRef.current.push(timer);
    },
    [chooseIndex, soundOn, transition],
  );

  const enterCorridor = useCallback(() => {
    setEntered(true);
    chooseIndex(0);
    playTone("open", soundOn);
  }, [chooseIndex, soundOn]);

  useEffect(() => {
    if (loading || !entered || activeRoomIndex !== null || hashHandled.current) return;
    const roomId = window.location.hash.slice(1);
    const initialIndex = rooms.findIndex((room) => room.id === roomId);
    if (initialIndex < 0) return;
    hashHandled.current = true;
    beginRoomTransition(initialIndex);
  }, [activeRoomIndex, beginRoomTransition, entered, loading]);

  useEffect(() => {
    if (!entered || activeRoomIndex !== null) return undefined;

    const moveBy = (amount) => {
      navigation.current.progress = Math.max(
        0,
        navigation.current.progress + amount,
      );
      const nextIndex = Math.min(
        rooms.length - 1,
        Math.round(navigation.current.progress),
      );
      setActiveIndex(nextIndex);
      setProgress(Math.min(1, navigation.current.progress / (rooms.length - 1)));
    };

    const onWheel = (event) => {
      event.preventDefault();
      moveBy(event.deltaY * 0.00115);
    };

    const onKeyDown = (event) => {
      if (mapOpen) {
        if (event.key === "Escape") setMapOpen(false);
        return;
      }
      const keys = {
        ArrowDown: 1,
        PageDown: 2,
        " ": 1,
        ArrowUp: -1,
        PageUp: -2,
      };
      if (keys[event.key] !== undefined) {
        event.preventDefault();
        moveBy(keys[event.key]);
      }
      if (event.key === "Enter") beginRoomTransition(activeIndex);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [
    activeIndex,
    activeRoomIndex,
    beginRoomTransition,
    entered,
    mapOpen,
  ]);

  const openFromLanding = (index) => {
    setEntered(true);
    chooseIndex(index);
    beginRoomTransition(index);
  };

  return (
    <div className={`app-shell ${entered ? "has-entered" : ""} ${activeRoomIndex !== null ? "is-in-room" : ""}`}>
      <div className="sr-only">
        <h1>{profile.name}的新媒体运营作品集</h1>
        <p>{profile.direction}</p>
        <ul>
          {rooms.map((room) => (
            <li key={room.id}>
              {room.number} {room.title}：{room.theme}
            </li>
          ))}
        </ul>
      </div>
      <div className="canvas-shell" aria-hidden="true">
        <Suspense fallback={null}>
          <CorridorScene
            navigation={navigation}
            entered={entered}
            focusIndex={hoveredIndex ?? activeIndex}
            openingIndex={transition?.mode === "open" ? transition.targetIndex : null}
            onOpen={beginRoomTransition}
            onHover={setHoveredIndex}
            onEnter={enterCorridor}
          />
        </Suspense>
      </div>
      <div className="canvas-vignette" aria-hidden="true" />
      <div className="grain-overlay" aria-hidden="true" />

      <Preloader visible={loading} />
      {!loading && !entered ? (
        <Landing onEnter={enterCorridor} onOpenRoom={openFromLanding} />
      ) : null}

      {entered && activeRoomIndex === null ? (
        <CorridorHUD
          entered={entered}
          activeIndex={activeIndex}
          progress={progress}
          onSelect={beginRoomTransition}
          mapOpen={mapOpen}
          setMapOpen={setMapOpen}
          soundOn={soundOn}
          setSoundOn={setSoundOn}
        />
      ) : null}

      {activeRoomIndex !== null ? (
        <Suspense fallback={null}>
          <RoomView
            key={rooms[activeRoomIndex].id}
            room={rooms[activeRoomIndex]}
            index={activeRoomIndex}
            onClose={() => beginRoomTransition(activeRoomIndex, "close")}
            onNavigate={(nextIndex) => beginRoomTransition(nextIndex)}
            soundOn={soundOn}
            achievement={achievement}
            onToggleSound={() => {
              setSoundOn((current) => !current);
              playTone("move", !soundOn);
            }}
          />
        </Suspense>
      ) : null}

      {transition ? (
        <div className={`room-transition mode-${transition.mode}`}>
          <span className="transition-paper" />
          <div className="transition-copy">
            <span>{transition.eyebrow}</span>
            <strong>{transition.label}</strong>
          </div>
          <GuideMark compact />
        </div>
      ) : null}

    </div>
  );
}
