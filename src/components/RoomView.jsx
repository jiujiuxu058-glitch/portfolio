import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  Images,
  Maximize2,
  Music2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import gsap from "gsap";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { methodNotes, profile, rooms } from "../data/portfolio";
import { publicAsset } from "../utils/publicAsset";
import GuideMark from "./GuideMark";

let assetCatalogPromise;

function loadAssetCatalog() {
  if (!assetCatalogPromise) {
    assetCatalogPromise = fetch(publicAsset("assets/manifest.json"))
      .then((response) => {
        if (!response.ok) throw new Error("素材清单加载失败");
        return response.json();
      })
      .then((manifest) => {
        const allRooms = [...manifest.rooms, ...manifest.portraits];
        return {
          rooms: allRooms.map((item, index) => ({
            src: publicAsset(item.file),
            title: index < manifest.rooms.length
              ? `房间原图 ${String(item.index).padStart(2, "0")}`
              : `人像图 ${String(item.page).padStart(2, "0")}`,
            note: `${item.width} × ${item.height} · 原始比例完整查看`,
          })),
          portfolio: manifest.portfolio.map((item) => ({
            src: publicAsset(item.file),
            title: `作品集第 ${String(item.page).padStart(2, "0")} 页 · 图像 ${String(item.file.match(/img(\d+)/)?.[1] ?? "").padStart(2, "0")}`,
            note: `${item.width} × ${item.height} · 嵌入图像原稿`,
          })),
        };
      });
  }
  return assetCatalogPromise;
}

function formatAnimatedValue(value, number) {
  const match = value.match(/\d+(?:[.,]\d+)?/);
  if (!match) return value;
  const original = match[0];
  const decimals = original.includes(".") ? original.split(".")[1].length : 0;
  const formatted = decimals
    ? number.toFixed(decimals)
    : Math.round(number).toLocaleString("zh-CN");
  return value.slice(0, match.index) + formatted + value.slice(match.index + original.length);
}

function FullArchive({
  catalog,
  activeTab,
  onChangeTab,
  onClose,
  onOpen,
  loading,
  error,
}) {
  const tabs = [
    { id: "rooms", label: "房间与人像原图", count: catalog?.rooms.length ?? 0 },
    { id: "portfolio", label: "作品集嵌入图像", count: catalog?.portfolio.length ?? 0 },
  ];
  const items = catalog?.[activeTab] ?? [];

  return (
    <div
      className="image-vault-backdrop"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="image-vault" role="dialog" aria-modal="true" aria-label="全部原始素材">
        <header>
          <div>
            <span>SOURCE VAULT / COMPLETE SET</span>
            <h2>全部原始素材</h2>
            <p>房间图片、人像页与作品集嵌入图像集中归档，不裁切任何画面。</p>
          </div>
          <button type="button" onClick={onClose} aria-label="关闭素材档案">
            <X />
          </button>
        </header>
        <div className="vault-tabs" role="tablist" aria-label="素材分类">
          {tabs.map((tab) => (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
            >
              <span>{tab.label}</span>
              <em>{String(tab.count).padStart(2, "0")}</em>
            </button>
          ))}
        </div>
        {loading ? (
          <div className="vault-loading">
            <span />
            <p>正在整理全部原始图像…</p>
          </div>
        ) : error ? (
          <div className="vault-loading is-error">
            <p>{error}</p>
          </div>
        ) : (
          <div className="vault-grid">
            {items.map((item, itemIndex) => (
              <button
                type="button"
                key={`${activeTab}-${item.src}`}
                onClick={() => onOpen(items, itemIndex)}
                aria-label={`查看${item.title}`}
              >
                <span className="vault-image">
                  <img src={item.src} alt={item.title} loading="lazy" />
                </span>
                <span>
                  <strong>{item.title}</strong>
                  <em>{item.note}</em>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Metric({ metric, index }) {
  const ref = useRef();
  const [visible, setVisible] = useState(false);
  const [animated, setAnimated] = useState(metric.value);

  useEffect(() => {
    if (!ref.current) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    const match = metric.value.match(/\d+(?:[.,]\d+)?/);
    if (!match) return undefined;
    const target = Number(match[0].replace(",", ""));
    if (!Number.isFinite(target) || target === 0) return undefined;
    const start = performance.now();
    let frame;
    const duration = 1150;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setAnimated(formatAnimatedValue(metric.value, target * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [metric.value, visible]);

  return (
    <article
      ref={ref}
      className={`room-metric ${visible ? "is-visible" : ""}`}
      style={{ "--metric-index": index }}
    >
      <span className="metric-index">{String(index + 1).padStart(2, "0")}</span>
      <strong>{animated}</strong>
      <span>{metric.label}</span>
      <small>{metric.note}</small>
    </article>
  );
}

function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef();

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          node.classList.add("is-visible");
          observer.disconnect();
        }
      },
      { threshold: 0.14 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={{ "--reveal-delay": `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function InteractiveImage({ image, index, onOpen }) {
  const ref = useRef();

  const handleMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    ref.current?.style.setProperty("--tilt-x", `${-y * 8}deg`);
    ref.current?.style.setProperty("--tilt-y", `${x * 10}deg`);
  };

  const handleLeave = () => {
    ref.current?.style.setProperty("--tilt-x", "0deg");
    ref.current?.style.setProperty("--tilt-y", "0deg");
  };

  return (
    <button
      ref={ref}
      type="button"
      className={`gallery-card gallery-${image.tone}`}
      style={{ "--card-index": index }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={() => onOpen(index)}
      aria-label={`查看图片：${image.title}`}
    >
      <span className="gallery-media">
        <img src={image.src} alt={image.title} loading="lazy" />
      </span>
      <span className="gallery-caption">
        <span>{String(index + 1).padStart(2, "0")}</span>
        <strong>{image.title}</strong>
        <em>{image.note}</em>
      </span>
      <Maximize2 className="gallery-expand" size={17} aria-hidden="true" />
    </button>
  );
}

function Lightbox({ items, index, onClose, onChange }) {
  const current = items[index];
  const dialogRef = useRef();

  useEffect(() => {
    dialogRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") onChange((index - 1 + items.length) % items.length);
      if (event.key === "ArrowRight") onChange((index + 1) % items.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [index, items.length, onChange, onClose]);

  if (!current) return null;

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={current.title || current.label}
      tabIndex={-1}
      ref={dialogRef}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="lightbox-toolbar">
        <span>
          {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </span>
        <button type="button" onClick={onClose} aria-label="关闭图片">
          <X />
        </button>
      </div>
      <button
        type="button"
        className="lightbox-arrow is-left"
        onClick={() => onChange((index - 1 + items.length) % items.length)}
        aria-label="上一张"
      >
        <ChevronLeft />
      </button>
      <figure>
        <img src={current.src} alt={current.title || current.label} />
        <figcaption>
          <strong>{current.title || current.label}</strong>
          {current.note ? <span>{current.note}</span> : null}
        </figcaption>
      </figure>
      <button
        type="button"
        className="lightbox-arrow is-right"
        onClick={() => onChange((index + 1) % items.length)}
        aria-label="下一张"
      >
        <ChevronRight />
      </button>
    </div>
  );
}

function RoomMap({ room, onClose, onSelect }) {
  return (
    <div className="room-map-backdrop" onPointerDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="room-map" role="dialog" aria-modal="true" aria-label="八间房索引">
        <div className="room-map-head">
          <div>
            <span>FLOOR PLAN / 08</span>
            <h2>八间房索引</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="关闭房间索引">
            <X />
          </button>
        </div>
        <div className="room-map-grid">
          {room.map((item, index) => (
            <button
              type="button"
              key={item.id}
              onClick={() => onSelect(index)}
              style={{
                "--map-accent": item.palette.accent,
                "--map-bg": item.palette.bg,
                "--map-ink": item.palette.ink,
              }}
            >
              <span>{item.number}</span>
              <strong>{item.title}</strong>
              <em>{item.theme}</em>
              <i>{item.english}</i>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function ResearchAtlas() {
  const themes = [
    "新现象学",
    "当代气氛美学",
    "理论谱系",
    "外文文献翻译",
    "术语校对",
    "结构化笔记",
    "可检索资料库",
    "主题—观点—材料",
  ];

  return (
    <div className="research-atlas">
      <div className="atlas-orbit orbit-one" />
      <div className="atlas-orbit orbit-two" />
      <div className="atlas-core">
        <span>50+</span>
        <strong>文献节点</strong>
        <em>2023.12 — 2026.03</em>
      </div>
      {themes.map((theme, index) => (
        <span
          className="atlas-chip"
          key={theme}
          style={{
            left: `${50 + Math.cos((index / themes.length) * Math.PI * 2) * 43}%`,
            top: `${50 + Math.sin((index / themes.length) * Math.PI * 2) * 43}%`,
          }}
        >
          {theme}
        </span>
      ))}
    </div>
  );
}

function SymphonySummary({ onNavigate, onClose }) {
  const notePositions = [
    { x: 6, y: 54 },
    { x: 18, y: 32 },
    { x: 30, y: 62 },
    { x: 42, y: 40 },
    { x: 54, y: 68 },
    { x: 66, y: 30 },
    { x: 78, y: 52 },
    { x: 90, y: 22 },
  ];

  return (
    <section className="symphony-summary">
      <Reveal className="symphony-heading">
        <span>FINALE / EIGHT ROOMS IN ONE SYMPHONY</span>
        <h2>八段经历，<br />汇成一支交响曲。</h2>
        <p>
          从最初的自我介绍到最后一间花园，每个房间都是一个独立的音符；
          八个音符依次落下，组成属于徐尧的完整旋律。
        </p>
        <div className="symphony-count">
          <strong>08</strong>
          <span>ROOMS</span>
          <i />
          <strong>08</strong>
          <span>NOTES</span>
          <i />
          <strong>01</strong>
          <span>SYMPHONY</span>
        </div>
      </Reveal>

      <Reveal className="symphony-stage" delay={100}>
        <span className="symphony-orbit is-one" />
        <span className="symphony-orbit is-two" />
        <span className="symphony-clef">𝄞</span>
        <div className="symphony-staff" aria-hidden="true">
          {Array.from({ length: 5 }, (_, index) => <i key={index} />)}
        </div>
        <div className="symphony-notes" aria-label="八个房间组成的交响曲">
          {rooms.map((item, noteIndex) => (
            <button
              type="button"
              className="symphony-note"
              key={item.id}
              onClick={() => onNavigate(noteIndex)}
              aria-label={`回到第 ${item.number} 间房：${item.title}`}
              style={{
                "--note-x": `${notePositions[noteIndex].x}%`,
                "--note-y": `${notePositions[noteIndex].y}%`,
                "--note-delay": noteIndex,
              }}
            >
              <span className="symphony-note-icon">
                <Music2 size={24} />
                <i />
              </span>
              <span className="symphony-note-copy">
                <small>NOTE {String(noteIndex + 1).padStart(2, "0")}</small>
                <strong>{item.title}</strong>
                <em>{item.theme}</em>
              </span>
            </button>
          ))}
        </div>
        <span className="symphony-wave" aria-hidden="true" />
      </Reveal>

      <Reveal className="symphony-ending">
        <span>THE LAST CHORD BECOMES A NEW BEGINNING</span>
        <h3>曲终，故事仍在继续。</h3>
        <div>
          <button type="button" onClick={() => onNavigate(0)}>从第一间房重新开始</button>
          <button type="button" onClick={onClose}>回到长廊</button>
        </div>
      </Reveal>
    </section>
  );
}

function MotifBackdrop({ room }) {
  return (
    <div className={`motif-backdrop motif-${room.motif}`} aria-hidden="true">
      <span className="motif-shape shape-one" />
      <span className="motif-shape shape-two" />
      <span className="motif-shape shape-three" />
      <span className="motif-grain" />
    </div>
  );
}

function HeroArtwork({ room }) {
  const ref = useRef();

  const move = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    ref.current?.style.setProperty("--hero-rx", `${-y * 5}deg`);
    ref.current?.style.setProperty("--hero-ry", `${x * 7}deg`);
  };

  return (
    <div
      ref={ref}
      className={`room-hero-art art-${room.motif}`}
      onPointerMove={move}
      onPointerLeave={() => {
        ref.current?.style.setProperty("--hero-rx", "0deg");
        ref.current?.style.setProperty("--hero-ry", "0deg");
      }}
    >
      <span className="hero-art-orbit" />
      <span className="hero-art-orbit is-secondary" />
      <span className="hero-art-label">ARCHIVE / {room.number}</span>
      {room.heroImage ? (
        <div className="hero-image-window">
          <img src={room.heroImage} alt={`${room.title}主题图像`} />
        </div>
      ) : (
        <ResearchAtlas />
      )}
      <span className="hero-art-seal">
        <i>XY</i>
        <small>EST. 2004</small>
      </span>
    </div>
  );
}

export default function RoomView({
  room,
  index,
  onClose,
  onNavigate,
  soundOn,
  achievement,
  onToggleSound,
}) {
  const scrollRef = useRef();
  const shellRef = useRef();
  const [lightbox, setLightbox] = useState(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(true);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [vaultTab, setVaultTab] = useState("rooms");
  const [vaultCatalog, setVaultCatalog] = useState(null);
  const [vaultLoading, setVaultLoading] = useState(false);
  const [vaultError, setVaultError] = useState("");

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        ".room-kicker, .room-title-line, .room-lead, .room-hero-art",
        { y: 34, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
          delay: 0.08,
        },
      );
    }, shellRef);
    return () => context.revert();
  }, [room.id]);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return undefined;
    let frame = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const update = () => {
      frame = 0;
      const scrollable = Math.max(1, node.scrollHeight - node.clientHeight);
      const progress = Math.min(1, node.scrollTop / scrollable);
      shellRef.current?.style.setProperty("--room-progress", progress.toFixed(4));
      if (reducedMotion) return;
      const center = node.clientHeight * 0.5;
      const cards = node.querySelectorAll(".gallery-card");
      cards.forEach((card, cardIndex) => {
        const rect = card.getBoundingClientRect();
        const distance = Math.max(
          -1.5,
          Math.min(1.5, (rect.top + rect.height * 0.5 - center) / node.clientHeight),
        );
        const direction = cardIndex % 2 === 0 ? -1 : 1;
        card.style.setProperty("--scroll-rotate-y", `${distance * direction * 6.5}deg`);
        card.style.setProperty("--scroll-rotate-x", `${Math.abs(distance) * -2.2}deg`);
        card.style.setProperty("--scroll-shift", `${distance * 13}px`);
        card.style.setProperty("--scroll-roll", `${distance * direction * 0.7}deg`);
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    node.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      node.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [room.id]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== "Escape" || lightbox) return;
      if (mapOpen) {
        setMapOpen(false);
        return;
      }
      if (vaultOpen) {
        setVaultOpen(false);
        return;
      }
      onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox, mapOpen, onClose, vaultOpen]);

  const openVault = async () => {
    setVaultOpen(true);
    if (vaultCatalog || vaultLoading) return;
    setVaultLoading(true);
    setVaultError("");
    try {
      setVaultCatalog(await loadAssetCatalog());
    } catch (error) {
      setVaultError(error.message);
    } finally {
      setVaultLoading(false);
    }
  };

  const style = {
    "--room-bg": room.palette.bg,
    "--room-ink": room.palette.ink,
    "--room-accent": room.palette.accent,
    "--room-accent-2": room.palette.accent2,
    "--room-glow": room.palette.glow,
  };

  return (
    <div
      ref={shellRef}
      className={`room-view room-motif-${room.motif}`}
      style={style}
    >
      <MotifBackdrop room={room} />
      <div className="room-scroll" ref={scrollRef}>
        <header className="room-topbar">
          <button type="button" className="room-back" onClick={onClose}>
            <ArrowLeft size={18} />
            <span>回到走廊</span>
          </button>
          <div className="room-progress-line">
            <span />
          </div>
          <div className="room-top-actions">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundOn ? "关闭声音" : "打开声音"}
            >
              {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
            <button type="button" onClick={openVault} aria-label="打开全部原始素材">
              <Images size={18} />
            </button>
            <button type="button" onClick={() => setMapOpen(true)} aria-label="打开房间索引">
              <Grid3X3 size={18} />
            </button>
          </div>
        </header>

        <main>
          <section className="room-hero">
            <div className="room-hero-copy">
              <div className="room-kicker">
                <span>ROOM {room.number}</span>
                <i />
                <span>{room.english}</span>
              </div>
              <h1>
                <span className="room-title-line">{room.title}</span>
              </h1>
              <p className="room-lead">{room.line}</p>
              <div className="room-meta">
                <span>{room.theme}</span>
                <span>{room.period}</span>
              </div>
              <button
                type="button"
                className="scroll-cue"
                onClick={() =>
                  document.querySelector(".room-metrics")?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <span>向下阅读这间房</span>
                <ArrowRight size={17} />
              </button>
            </div>
            <HeroArtwork room={room} />
          </section>

          <section className="room-metrics">
            {room.metrics.map((metric, metricIndex) => (
              <Metric key={`${room.id}-${metric.label}`} metric={metric} index={metricIndex} />
            ))}
          </section>

          <Reveal className="room-intro">
            <span className="section-label">ROOM NOTES / 房间手记</span>
            <p>{room.intro}</p>
          </Reveal>

          <section className="room-story-section">
            <Reveal className="section-heading">
              <span>STORY LINE</span>
              <h2>经历是怎样发生的</h2>
              <p>数据不是终点，它们连接着具体的人、动作与现场。</p>
            </Reveal>
            <div className="story-list">
              {room.stories.map((story, storyIndex) => (
                <Reveal
                  key={`${room.id}-${story.no}`}
                  className="story-card"
                  delay={storyIndex * 60}
                >
                  <span className="story-no">{story.no}</span>
                  <div className="story-main">
                    <span className="story-meta">{story.meta}</span>
                    <h3>{story.title}</h3>
                    <p>{story.body}</p>
                    <div className="story-tags">
                      {story.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </div>
                  <span className="story-line" />
                </Reveal>
              ))}
            </div>
          </section>

          {room.images.length || room.id === "atmosphere" ? (
            <section className="room-gallery-section">
              <Reveal className="section-heading">
                <span>VISUAL ARCHIVE</span>
                <h2>{room.galleryTitle}</h2>
                <p>{room.galleryIntro}</p>
                <button type="button" className="vault-link" onClick={openVault}>
                  打开全部原始图像档案
                  <Images size={14} />
                </button>
              </Reveal>

              {room.images.length ? (
                <div className="room-gallery">
                  {room.images.map((image, imageIndex) => (
                    <InteractiveImage
                      key={image.src}
                      image={image}
                      index={imageIndex}
                      onOpen={(activeIndex) =>
                        setLightbox({ items: room.images, index: activeIndex })
                      }
                    />
                  ))}
                </div>
              ) : (
                <Reveal className="atlas-sheet">
                  <ResearchAtlas />
                  <div>
                    <span>METHOD MAP</span>
                    <h3>从 50+ 篇文献，到一张可检索的地图</h3>
                    <p>
                      将材料按“主题—核心观点—可引用材料”拆解、归类、译校，并以结构化笔记按节点交付。
                    </p>
                  </div>
                </Reveal>
              )}
            </section>
          ) : null}

          {index === rooms.length - 1 ? (
            <>
              <section className="method-deck">
                <Reveal className="section-heading">
                  <span>THE METHOD</span>
                  <h2>四件会带走的方法</h2>
                </Reveal>
                <div className="method-grid">
                  {methodNotes.map((item) => (
                    <Reveal className="method-card" key={item.index}>
                      <span>{item.index}</span>
                      <h3>{item.title}</h3>
                      <p>{item.body}</p>
                    </Reveal>
                  ))}
                </div>
              </section>
              <SymphonySummary onNavigate={onNavigate} onClose={onClose} />
            </>
          ) : null}

          <section className="room-footer">
            <span>DOOR {room.number} / {room.english}</span>
            <h2>下一扇门，继续走。</h2>
            <div className="room-footer-actions">
              <button type="button" onClick={() => onNavigate(index - 1)}>
                <ChevronLeft size={18} />
                上一间房
              </button>
              <button type="button" onClick={() => onNavigate(index + 1)}>
                下一间房
                <ChevronRight size={18} />
              </button>
            </div>
            <div className="room-contact">
              <a href={`tel:${profile.phone}`}>{profile.phone}</a>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </div>
          </section>
        </main>
      </div>

      <aside className={`room-guide ${guideOpen ? "is-open" : ""}`}>
        <button
          type="button"
          className="room-guide-toggle"
          onClick={() => setGuideOpen((open) => !open)}
          aria-expanded={guideOpen}
          aria-label="显示或隐藏房间导览"
        >
          <GuideMark compact />
          <span>{guideOpen ? "收起" : "导览"}</span>
        </button>
        {guideOpen ? (
          <div className="room-guide-bubble">
            <span>小导览员</span>
            <p>{room.guide}</p>
          </div>
        ) : null}
      </aside>

      {achievement ? (
        <div className="room-discovery" role="status" aria-live="polite">
          <span>
            ROOM DISCOVERED · {String(achievement.count).padStart(2, "0")} / 08
          </span>
          <strong>{achievement.room.title}</strong>
          <em>{achievement.room.theme}</em>
          <i style={{ "--stamp-progress": `${achievement.count * 12.5}%` }} />
        </div>
      ) : null}

      {lightbox ? (
        <Lightbox
          items={lightbox.items}
          index={lightbox.index}
          onClose={() => setLightbox(null)}
          onChange={(nextIndex) =>
            setLightbox((current) => ({ ...current, index: nextIndex }))
          }
        />
      ) : null}

      {mapOpen ? (
        <RoomMap
          room={rooms}
          onClose={() => setMapOpen(false)}
          onSelect={(nextIndex) => {
            setMapOpen(false);
            onNavigate(nextIndex);
          }}
        />
      ) : null}

      {vaultOpen ? (
        <FullArchive
          catalog={vaultCatalog}
          activeTab={vaultTab}
          onChangeTab={setVaultTab}
          loading={vaultLoading}
          error={vaultError}
          onClose={() => setVaultOpen(false)}
          onOpen={(items, activeIndex) =>
            setLightbox({ items, index: activeIndex })
          }
        />
      ) : null}

      <div className="room-edge-progress" aria-hidden="true">
        <span />
      </div>
    </div>
  );
}
