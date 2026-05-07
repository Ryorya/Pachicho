import { useState, useEffect, useRef } from "react";

// ── Storage (localStorage fallback so it always works) ───────────────────────
const DB = {
  get: async (key) => {
    try {
      const s = window.storage;
      if (s) { const r = await s.get(key, true); return r ? JSON.parse(r.value) : null; }
    } catch {}
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; }
  },
  set: async (key, val) => {
    const str = JSON.stringify(val);
    try { const s = window.storage; if (s) { await s.set(key, str, true); } } catch {}
    try { localStorage.setItem(key, str); } catch {}
  },
  del: async (key) => {
    try { const s = window.storage; if (s) { await s.delete(key, true); } } catch {}
    try { localStorage.removeItem(key); } catch {}
  },
};

// ── Palette ───────────────────────────────────────────────────────────────────
const G = {
  bg:      "#1c100a",
  bg2:     "#261508",
  card:    "#2e1a0c",
  card2:   "#3a2010",
  border:  "#6b3d1a",
  accent:  "#f0a8c0",   // blush rose
  accent2: "#d4789a",   // deeper rose
  sky:     "#b8cfe8",   // sky blue / celeste
  sky2:    "#8fb4d8",   // deeper sky
  text:    "#ffffff",   // white body text
  muted:   "#c4a882",
  star:    "#0f0804",   // dark star pattern
  green:   "#a8c5a0",
};

const TITLE_STYLE = { fontFamily:"'Cormorant Garamond',Georgia,serif", color: G.accent };
const TITLE_SKY   = { fontFamily:"'Cormorant Garamond',Georgia,serif", color: G.sky };

// ── Icons ─────────────────────────────────────────────────────────────────────
const Icon = ({ d, size=22, stroke="currentColor", fill="none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke}
    strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{display:"block",flexShrink:0}}>
    <path d={d}/>
  </svg>
);
const I = {
  chat:     "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  school:   "M22 10v6M2 10l10-5 10 5-10 5z M6 12v5c3 3 9 3 12 0v-5",
  movie:    "M7 4v16M17 4v16M3 8h18M3 16h18M3 4h4M17 4h4M3 20h4M17 20h4",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z",
  logout:   "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  back:     "M19 12H5M12 5l-7 7 7 7",
  send:     "M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z",
  photo:    "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  mic:      "M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8",
  file:     "M14 2H6a2 2 0 0 1 2 2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8zM14 2v6h6",
  user:     "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  spotify:  "M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z",
  clip:     "M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48",
  calendar: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  sparkle:  "M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z",
  plus:     "M12 5v14M5 12h14",
  trash:    "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
  edit:     "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z",
  bulb:     "M9 21h6M12 3a6 6 0 0 1 6 6c0 2.22-1.21 4.16-3 5.2V17H9v-2.8A6 6 0 0 1 6 9a6 6 0 0 1 6-6z",
};

// ── CSS ───────────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@400;500;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body{background:${G.bg};color:${G.text};font-family:'DM Sans',sans-serif;min-height:100vh}
::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:${G.border};border-radius:4px}
input,textarea,select{font-family:inherit}button{cursor:pointer;font-family:inherit}
.app{max-width:480px;margin:0 auto;min-height:100vh;position:relative}

/* ── Star pattern background ── */
.star-bg{position:fixed;inset:0;pointer-events:none;z-index:0;
  background-image:radial-gradient(circle,${G.star} 2px,transparent 2px);
  background-size:28px 28px;opacity:.55}

/* ── Cherry blossom overlay ── */
.cherry-layer{position:fixed;inset:0;pointer-events:none;z-index:1;opacity:.22}

.content{position:relative;z-index:2}

/* ── Auth ── */
.auth-bg{position:fixed;inset:0;z-index:0;
  background-image:radial-gradient(circle,${G.star} 2px,transparent 2px);
  background-size:28px 28px;opacity:.55}
.auth-wrap{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;gap:24px;position:relative;z-index:2}
.auth-logo{font-family:'Cormorant Garamond',Georgia,serif;font-size:2.8rem;font-weight:700;color:${G.accent};letter-spacing:.04em;line-height:1;text-align:center}
.auth-tagline{font-family:'Cormorant Garamond',Georgia,serif;font-size:.88rem;color:${G.muted};letter-spacing:.14em;text-transform:uppercase;text-align:center}
.auth-card{background:${G.card};border:1.5px solid ${G.border};border-radius:24px;padding:28px;width:100%;max-width:350px;display:flex;flex-direction:column;gap:15px;box-shadow:0 8px 40px #00000080}
.auth-title{font-family:'Cormorant Garamond',Georgia,serif;font-size:1.3rem;font-weight:700;color:${G.sky}}
.field{display:flex;flex-direction:column;gap:6px}
.field label{font-size:.75rem;color:${G.muted};font-weight:600;letter-spacing:.07em;text-transform:uppercase}
.field input,.field textarea,.field select{background:${G.bg2};border:1.5px solid ${G.border};border-radius:14px;padding:11px 14px;color:${G.text};font-size:.92rem;outline:none;transition:border .2s;width:100%}
.field input:focus,.field textarea:focus{border-color:${G.accent}}
.btn-pri{background:linear-gradient(135deg,${G.accent},${G.accent2});border:none;border-radius:20px;padding:13px;color:${G.bg};font-size:.93rem;font-weight:700;letter-spacing:.04em;transition:opacity .2s,transform .15s;width:100%}
.btn-pri:hover{opacity:.9;transform:translateY(-1px)}
.btn-pri:disabled{opacity:.4}
.auth-error{color:${G.accent};font-size:.83rem;text-align:center}
.auth-switch{color:${G.muted};font-size:.84rem;text-align:center}
.auth-switch span{color:${G.sky};cursor:pointer;font-weight:700}

/* ── Header ── */
.hdr{position:sticky;top:0;z-index:50;background:${G.bg}ee;backdrop-filter:blur(16px);border-bottom:1px solid ${G.border}60;display:flex;align-items:center;justify-content:space-between;padding:13px 18px}
.hdr-logo{font-family:'Cormorant Garamond',Georgia,serif;font-size:1.45rem;font-weight:700;color:${G.accent};display:flex;align-items:center;gap:7px}
.hdr-back{background:none;border:none;color:${G.muted};padding:4px;display:flex;align-items:center;gap:6px;font-size:.87rem;font-weight:600}
.settings-btn{background:none;border:none;color:${G.muted};padding:4px;transition:color .2s}
.settings-btn:hover{color:${G.accent}}
.dd{position:absolute;right:0;top:calc(100% + 8px);background:${G.card2};border:1px solid ${G.border};border-radius:18px;min-width:175px;overflow:hidden;box-shadow:0 8px 32px #00000070;z-index:100}
.ddi{display:flex;align-items:center;gap:10px;padding:13px 16px;color:${G.text};font-size:.87rem;font-weight:600;background:none;border:none;width:100%;text-align:left;transition:background .15s}
.ddi:hover{background:${G.border}40}
.ddi.danger{color:${G.accent}}

/* ── Home ── */
.home-hero{padding:28px 20px 16px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px}
.home-av-ring{width:82px;height:82px;border-radius:50%;border:2.5px solid ${G.accent};padding:3px;flex-shrink:0;background:${G.card}}
.home-av{width:100%;height:100%;border-radius:50%;object-fit:cover;background:${G.card2};display:flex;align-items:center;justify-content:center;font-size:2rem}
.home-name{font-family:'Cormorant Garamond',Georgia,serif;font-size:1.2rem;font-weight:700;color:${G.accent}}
.home-slogan{font-family:'Cormorant Garamond',Georgia,serif;font-size:.78rem;color:${G.muted};letter-spacing:.14em;text-transform:uppercase}

/* ── Nav ── */
.nav-sec{padding:4px 14px}
.nav-sec-lbl{font-family:'Cormorant Garamond',Georgia,serif;font-size:.72rem;color:${G.muted};letter-spacing:.1em;text-transform:uppercase;margin-bottom:9px}
.nav-row2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:4px}
.nav-row3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:4px}
.nav-spacer{height:14px}
.nav-card{background:${G.card};border:1.5px solid ${G.border}90;border-radius:22px;padding:16px 8px;display:flex;flex-direction:column;align-items:center;gap:7px;transition:transform .2s,border-color .2s,box-shadow .2s;position:relative;overflow:hidden}
.nav-card:hover{transform:translateY(-3px);border-color:${G.accent}80;box-shadow:0 8px 24px ${G.accent}18}
.nav-icon{width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center}
.nav-lbl{font-family:'Cormorant Garamond',Georgia,serif;font-weight:700;font-size:.88rem;color:${G.text}}

/* ── Chat ── */
.chat-wrap{display:flex;flex-direction:column;height:100vh}
.msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
.msg{max-width:78%;display:flex;flex-direction:column;gap:3px}
.msg.me{align-self:flex-end;align-items:flex-end}
.msg.other{align-self:flex-start;align-items:flex-start}
.msg.other2{align-self:flex-start;align-items:flex-start}
.msg-from{font-size:.72rem;color:${G.muted};font-weight:600;padding:0 8px;font-family:'Cormorant Garamond',Georgia,serif}
.bubble{padding:10px 15px;border-radius:20px;font-size:.91rem;line-height:1.5;word-break:break-word}
.msg.me .bubble{background:linear-gradient(135deg,${G.accent},${G.accent2});color:${G.bg};border-bottom-right-radius:4px;font-weight:500}
.msg.other .bubble{background:${G.card2};border:1px solid ${G.border}80;border-bottom-left-radius:4px}
.msg.other2 .bubble{background:#2a1f30;border:1px solid ${G.sky}30;border-bottom-left-radius:4px}
.msg.ai .bubble{background:#1e1530;border:1px solid ${G.sky}40;border-bottom-left-radius:4px}
.msg-t{font-size:.67rem;color:${G.muted};padding:0 8px}
.msg-img{max-width:200px;border-radius:14px;cursor:pointer;display:block}
.msg-audio{width:180px}

/* ── Input bar ── */
.ibar{border-top:1px solid ${G.border}60;padding:10px 12px;display:flex;align-items:flex-end;gap:8px;background:${G.bg}f2;backdrop-filter:blur(8px);position:relative}
.ibar textarea{flex:1;background:${G.card};border:1.5px solid ${G.border}80;border-radius:20px;padding:10px 14px;color:${G.text};font-size:.9rem;resize:none;outline:none;max-height:120px;line-height:1.4;transition:border .2s}
.ibar textarea:focus{border-color:${G.accent}80}
.ibar textarea::placeholder{color:${G.muted}}
.plus-btn{width:38px;height:38px;border-radius:50%;background:${G.card};border:1.5px solid ${G.border}80;color:${G.muted};display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .2s}
.plus-btn.open{border-color:${G.accent};color:${G.accent};background:${G.accent}22;transform:rotate(45deg)}
.send-btn{background:linear-gradient(135deg,${G.accent},${G.accent2});border:none;border-radius:13px;width:40px;height:40px;display:flex;align-items:center;justify-content:center;color:${G.bg};flex-shrink:0}
.send-btn:disabled{opacity:.35}
.plus-menu{position:absolute;bottom:calc(100% + 8px);left:12px;background:${G.card2};border:1px solid ${G.border};border-radius:20px;padding:10px;display:flex;flex-direction:column;gap:4px;box-shadow:0 8px 32px #00000080;z-index:60;min-width:185px;animation:popUp .15s ease}
@keyframes popUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
.plus-item{display:flex;align-items:center;gap:12px;padding:11px 14px;border-radius:13px;background:none;border:none;color:${G.text};font-size:.87rem;font-weight:600;width:100%;text-align:left;transition:background .15s}
.plus-item:hover{background:${G.border}40}
.plus-item-icon{width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:1.15rem}
.img-preview{padding:8px 14px;border-top:1px solid ${G.border}60;display:flex;align-items:center;gap:10px;background:${G.card}}
.img-preview img{width:40px;height:40px;border-radius:10px;object-fit:cover}
.img-preview-name{font-size:.8rem;color:${G.muted};flex:1}
.rec-dot{width:8px;height:8px;border-radius:50%;background:${G.accent};animation:pulse 1s infinite}
@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(1.3)}}
.spot-card{display:flex;align-items:center;gap:12px;background:#0e1a10;border:1px solid #1db95430;border-radius:14px;padding:12px 14px}
.typing{display:flex;gap:4px;align-items:center;padding:10px 4px}
.typing span{width:6px;height:6px;border-radius:50%;background:${G.muted};animation:bounce 1.2s infinite}
.typing span:nth-child(2){animation-delay:.2s}
.typing span:nth-child(3){animation-delay:.4s}
@keyframes bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-7px)}}
.ai-lbl{display:flex;align-items:center;gap:5px;font-size:.72rem;color:${G.sky};font-weight:600;padding:0 8px;font-family:'Cormorant Garamond',Georgia,serif}

/* ── School ── */
.subj-list{display:flex;flex-direction:column;gap:10px;padding:16px}
.subj-btn{background:${G.card};border:1.5px solid ${G.border}80;border-radius:20px;padding:15px 20px;display:flex;align-items:center;gap:14px;font-size:.93rem;font-weight:600;color:${G.text};transition:border-color .2s,transform .15s,background .2s}
.subj-btn:hover{border-color:${G.sky}80;transform:translateX(4px);background:${G.card2}}
.sdot{width:10px;height:10px;border-radius:50%;flex-shrink:0}

/* ── Movies ── */
.mov-opts{display:flex;flex-direction:column;gap:14px;padding:24px 18px}
.mov-opt{background:${G.card};border:1.5px solid ${G.border}80;border-radius:24px;padding:26px;display:flex;flex-direction:column;align-items:center;gap:10px;font-family:'Cormorant Garamond',Georgia,serif;font-size:1.1rem;font-weight:700;color:${G.text};transition:all .2s}
.mov-opt:hover{border-color:${G.accent}80;transform:translateY(-2px)}
.rev-form{padding:20px 18px;display:flex;flex-direction:column;gap:18px}
.rev-list{padding:14px;display:flex;flex-direction:column;gap:14px;padding-bottom:24px}
.rev-card{background:${G.card};border:1.5px solid ${G.border}80;border-radius:20px;padding:16px;display:flex;flex-direction:column;gap:8px;position:relative}
.rev-hdr{display:flex;align-items:center;gap:10px}
.rev-av{width:34px;height:34px;border-radius:50%;object-fit:cover;background:${G.card2};display:flex;align-items:center;justify-content:center;flex-shrink:0}
.dots-btn{background:none;border:none;color:${G.muted};padding:4px;border-radius:8px;display:flex;align-items:center;margin-left:auto;transition:color .2s}
.dots-btn:hover{color:${G.accent}}
.rev-dd{position:absolute;right:12px;top:52px;background:${G.card2};border:1px solid ${G.border};border-radius:16px;overflow:hidden;box-shadow:0 8px 24px #00000080;z-index:30;min-width:165px}
.rev-ddi{display:flex;align-items:center;gap:10px;padding:12px 16px;font-size:.86rem;font-weight:600;background:none;border:none;width:100%;text-align:left;color:${G.text};transition:background .15s}
.rev-ddi:hover{background:${G.border}40}
.rev-ddi.del{color:${G.accent}}

/* ── Agenda ── */
.agenda-body{min-height:calc(100vh - 57px);position:relative}
.ev-list{padding:14px;display:flex;flex-direction:column;gap:12px;padding-bottom:90px}
.ev-card{background:${G.card};border:1.5px solid ${G.border}80;border-radius:20px;padding:16px;display:flex;gap:14px;align-items:flex-start}
.ev-badge{background:${G.sky}18;border:1.5px solid ${G.sky}40;border-radius:14px;padding:8px 10px;text-align:center;min-width:50px;flex-shrink:0}
.ev-day{font-family:'Cormorant Garamond',Georgia,serif;font-size:1.5rem;font-weight:700;color:${G.sky};line-height:1}
.ev-mon{font-size:.64rem;color:${G.muted};font-weight:700;text-transform:uppercase;letter-spacing:.06em}
.ev-info{flex:1;min-width:0}
.ev-title{font-weight:700;font-size:.95rem;margin-bottom:4px}
.ev-notes{font-size:.82rem;color:${G.muted};line-height:1.5}
.fab{position:fixed;bottom:28px;right:calc(50% - 220px);width:54px;height:54px;border-radius:50%;background:linear-gradient(135deg,${G.accent},${G.accent2});border:none;color:${G.bg};display:flex;align-items:center;justify-content:center;box-shadow:0 6px 20px ${G.accent}50;z-index:40;transition:transform .2s}
.fab:hover{transform:scale(1.08)}
@media(max-width:480px){.fab{right:20px}}
.overlay{position:fixed;inset:0;background:#00000092;display:flex;align-items:flex-end;justify-content:center;z-index:200;backdrop-filter:blur(6px)}
.sheet{background:${G.card};border:1.5px solid ${G.border};border-radius:28px 28px 0 0;padding:28px 22px 38px;width:100%;max-width:480px;display:flex;flex-direction:column;gap:16px}
.sheet-title{font-family:'Cormorant Garamond',Georgia,serif;font-size:1.2rem;font-weight:700;color:${G.sky}}

/* ── Datos ── */
.datos-wrap{padding:20px 18px;display:flex;flex-direction:column;gap:20px}
.datos-greet{background:linear-gradient(135deg,${G.accent}14,${G.sky}0a);border:1.5px solid ${G.accent}30;border-radius:22px;padding:22px;text-align:center}
.datos-gtxt{font-family:'Cormorant Garamond',Georgia,serif;font-size:1.05rem;font-weight:600;line-height:1.7}
.datos-card{background:${G.card};border:1.5px solid ${G.border}80;border-radius:22px;padding:22px;display:flex;flex-direction:column;gap:14px}
.datos-badge{display:inline-flex;align-items:center;gap:6px;background:${G.sky}18;border-radius:30px;padding:5px 13px;font-size:.74rem;font-weight:600;color:${G.sky};letter-spacing:.04em;font-family:'Cormorant Garamond',Georgia,serif}
.datos-fact{font-size:.95rem;line-height:1.7;font-weight:400}

/* ── Settings ── */
.set-page{padding:24px 18px;display:flex;flex-direction:column;gap:20px}
.set-sec{background:${G.card};border:1.5px solid ${G.border}80;border-radius:20px;padding:20px;display:flex;flex-direction:column;gap:14px}
.set-lbl{font-family:'Cormorant Garamond',Georgia,serif;font-size:.78rem;color:${G.muted};font-weight:600;text-transform:uppercase;letter-spacing:.08em}
.av-pick{display:flex;align-items:center;gap:16px}
.av-img{width:66px;height:66px;border-radius:50%;object-fit:cover;border:2px solid ${G.accent};background:${G.card2};display:flex;align-items:center;justify-content:center;flex-shrink:0}

.empty{text-align:center;color:${G.muted};font-size:.88rem;padding:48px 24px;line-height:1.8;font-family:'Cormorant Garamond',Georgia,serif}
`;

// ── Helpers ───────────────────────────────────────────────────────────────────
const ts   = () => new Date().toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit"});
const uid  = () => Math.random().toString(36).slice(2,9);
const today= () => new Date().toISOString().slice(0,10);
const toB64= (f) => new Promise((res,rej)=>{ const r=new FileReader(); r.onload=e=>res(e.target.result); r.onerror=rej; r.readAsDataURL(f); });

function Styles() {
  useEffect(()=>{ const el=document.createElement("style"); el.textContent=CSS; document.head.appendChild(el); return()=>document.head.removeChild(el); },[]);
  return null;
}

// ── Cherry Blossom SVG (organic, like the photo) ──────────────────────────────
function CherryBlossom() {
  const c = G.accent; // pink lines
  return (
    <div className="cherry-layer">
      <svg width="100%" height="100%" viewBox="0 0 480 900" preserveAspectRatio="xMidYMid slice"
        fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round">
        {/* thick gnarled trunk curving left like the photo */}
        <path d="M200 900 Q198 840 195 790 Q190 740 182 700 Q172 655 160 620 Q148 582 135 550" strokeWidth="5"/>
        <path d="M195 790 Q205 760 215 730 Q225 698 230 665 Q238 628 240 590" strokeWidth="3.5"/>
        {/* big branch arcing upper left */}
        <path d="M160 620 Q140 595 115 570 Q88 543 60 515 Q35 490 10 465" strokeWidth="3"/>
        <path d="M135 550 Q108 525 80 498 Q55 474 30 448 Q10 426 -5 400" strokeWidth="2.5"/>
        {/* big branch arcing upper right */}
        <path d="M240 590 Q265 562 292 535 Q318 508 345 478 Q370 450 395 420" strokeWidth="3"/>
        <path d="M230 665 Q258 638 285 608 Q310 580 332 548 Q355 516 372 480" strokeWidth="2.5"/>
        {/* drooping sub-branches left */}
        <path d="M115 570 Q98 548 78 528 Q58 508 38 490" strokeWidth="2"/>
        <path d="M88 543 Q70 523 50 502 Q32 483 15 462" strokeWidth="1.8"/>
        <path d="M60 515 Q42 496 24 476 Q8 458 -5 436" strokeWidth="1.6"/>
        <path d="M10 465 Q-5 448 -12 428" strokeWidth="1.4"/>
        <path d="M30 448 Q12 430 0 410" strokeWidth="1.3"/>
        {/* drooping sub-branches right */}
        <path d="M292 535 Q310 512 325 486 Q338 462 345 434" strokeWidth="2"/>
        <path d="M318 508 Q338 484 352 456 Q364 430 368 400" strokeWidth="1.8"/>
        <path d="M345 478 Q365 452 380 422 Q393 395 398 364" strokeWidth="1.6"/>
        <path d="M372 480 Q390 456 405 428 Q418 402 424 372" strokeWidth="1.5"/>
        <path d="M395 420 Q412 396 424 368 Q434 342 438 312" strokeWidth="1.4"/>
        {/* extra twigs left */}
        <path d="M78 528 Q60 510 42 492" strokeWidth="1.3"/>
        <path d="M50 502 Q32 484 18 465" strokeWidth="1.2"/>
        <path d="M38 490 Q22 472 8 452" strokeWidth="1.1"/>
        <path d="M-5 400 Q-14 382 -16 360" strokeWidth="1"/>
        {/* extra twigs right */}
        <path d="M345 434 Q358 412 366 386 Q372 362 372 335" strokeWidth="1.2"/>
        <path d="M368 400 Q382 376 390 348 Q396 323 395 295" strokeWidth="1.1"/>
        <path d="M398 364 Q412 340 420 312 Q426 286 424 258" strokeWidth="1"/>
        <path d="M424 372 Q438 348 446 320 Q452 295 450 268" strokeWidth="1"/>
        <path d="M438 312 Q450 288 456 260 Q460 236 456 210" strokeWidth=".9"/>
        {/* small hanging twigs */}
        {[[42,492,28,510],[18,465,6,483],[8,452,-4,470],
          [60,515,48,535],[30,448,20,468],
          [366,386,374,406],[390,348,400,368],[420,312,430,332],
          [446,320,454,340],[456,260,462,280]
        ].map(([x1,y1,x2,y2],i)=>(
          <path key={i} d={`M${x1} ${y1} Q${(x1+x2)/2} ${(y1+y2)/2+8} ${x2} ${y2}`} strokeWidth=".9"/>
        ))}
        {/* blossoms — 5-petal outline flowers scattered on branch tips */}
        {[
          [10,465,7],[30,448,6],[-5,400,5],[42,492,6],[18,465,5],[8,452,6],
          [-5,436,5],[60,515,7],[80,498,6],[50,502,5],[38,490,6],
          [115,570,7],[88,543,6],[78,528,5],[98,548,6],
          [135,550,7],[108,525,6],[80,498,5],
          [160,620,7],[148,582,6],
          [292,535,7],[318,508,6],[310,512,5],
          [345,478,7],[365,452,6],[380,422,5],
          [395,420,7],[412,396,6],[424,368,5],
          [372,480,6],[390,456,5],[405,428,6],
          [346,434,5],[358,412,6],[366,386,5],
          [368,400,6],[382,376,5],
          [372,335,5],[395,295,5],[424,258,5],[450,268,5],[456,210,5],
          [240,590,7],[265,562,6],[285,608,5],
          [230,665,6],[258,638,5],
          [48,535,5],[20,468,5],[28,510,5],[6,483,5],
          [374,406,5],[400,368,5],[430,332,5],[454,340,5],[462,280,5],
          // falling petals
          [420,200,4],[350,160,4],[280,120,4],[180,250,4],[100,300,4],
          [450,350,4],[470,150,4],[60,200,4],[140,180,4],[320,280,4],
        ].map(([cx,cy,r],i)=>{
          const petals=5;
          const pts=Array.from({length:petals},(_,p)=>{
            const a=(p/petals)*Math.PI*2-Math.PI/2;
            const a2=a+Math.PI/petals;
            const ox=cx+r*Math.cos(a); const oy=cy+r*Math.sin(a);
            const mx=cx+(r*.4)*Math.cos(a2); const my=cy+(r*.4)*Math.sin(a2);
            const cx2=cx+r*1.1*Math.cos(a+Math.PI/petals);
            const cy2=cy+r*1.1*Math.sin(a+Math.PI/petals);
            return `${p===0?"M":"L"}${ox.toFixed(1)},${oy.toFixed(1)} Q${cx2.toFixed(1)},${cy2.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
          });
          return <path key={`b${i}`} d={pts.join(" ")+"Z"} strokeWidth=".85" opacity=".9"/>;
        })}
      </svg>
    </div>
  );
}

// ── Kawaii decorations (buttons, stars, blossoms) ─────────────────────────────
function KawaiiDecos() {
  const items = [
    // [x%, y%, type, color, size]
    {x:8,  y:12, t:"button", c:G.accent,  s:18},
    {x:88, y:8,  t:"button", c:G.sky,     s:16},
    {x:5,  y:42, t:"star",   c:G.accent2, s:14},
    {x:92, y:35, t:"star",   c:G.sky2,    s:12},
    {x:12, y:68, t:"flower", c:G.accent,  s:16},
    {x:85, y:62, t:"button", c:G.sky,     s:15},
    {x:6,  y:82, t:"star",   c:G.sky2,    s:13},
    {x:90, y:78, t:"flower", c:G.accent2, s:14},
    {x:50, y:6,  t:"flower", c:G.sky,     s:12},
    {x:95, y:52, t:"star",   c:G.accent,  s:11},
    {x:3,  y:55, t:"button", c:G.sky2,    s:13},
  ];

  return (
    <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:1}}>
      {items.map((d,i)=>{
        if (d.t==="button") return (
          <svg key={i} width={d.s*2} height={d.s*2} viewBox="0 0 40 40"
            style={{position:"absolute",left:`${d.x}%`,top:`${d.y}%`,opacity:.35}}
            fill={d.c} stroke={d.c} strokeWidth="1">
            <circle cx="20" cy="20" r="18" fill="none" stroke={d.c} strokeWidth="2"/>
            <circle cx="20" cy="20" r="14" fill={d.c} opacity=".3"/>
            <circle cx="14" cy="14" r="2.5" fill={d.c}/>
            <circle cx="26" cy="14" r="2.5" fill={d.c}/>
            <circle cx="14" cy="26" r="2.5" fill={d.c}/>
            <circle cx="26" cy="26" r="2.5" fill={d.c}/>
          </svg>
        );
        if (d.t==="star") return (
          <svg key={i} width={d.s*2} height={d.s*2} viewBox="0 0 24 24"
            style={{position:"absolute",left:`${d.x}%`,top:`${d.y}%`,opacity:.4}}
            fill={d.c} stroke="none">
            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17 5.8 21.3l2.4-7.4L2 9.4h7.6z"/>
          </svg>
        );
        // flower
        return (
          <svg key={i} width={d.s*2} height={d.s*2} viewBox="0 0 40 40"
            style={{position:"absolute",left:`${d.x}%`,top:`${d.y}%`,opacity:.38}}
            fill="none" stroke={d.c} strokeWidth="1.5">
            {[0,72,144,216,288].map((angle,pi)=>{
              const rad=angle*Math.PI/180;
              const px=20+10*Math.cos(rad); const py=20+10*Math.sin(rad);
              return <ellipse key={pi} cx={px} cy={py} rx="5" ry="7"
                transform={`rotate(${angle},${px},${py})`} fill={d.c} fillOpacity=".25"/>;
            })}
            <circle cx="20" cy="20" r="4" fill={d.c} fillOpacity=".6"/>
          </svg>
        );
      })}
    </div>
  );
}

// ── Stars rating ──────────────────────────────────────────────────────────────
const SP = "M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17 5.8 21.3l2.4-7.4L2 9.4h7.6z";
function LBStars({ value, onChange }) {
  const [hov,setHov]=useState(null);
  const d=hov??value;
  const ro=!onChange;
  const SZ=36;
  const calc=(e,n)=>{
    const r=e.currentTarget.getBoundingClientRect();
    const x=(e.touches?.[0]?.clientX??e.clientX)-r.left;
    return x<r.width/2?n-.5:n;
  };
  return (
    <div style={{display:"flex",alignItems:"center",gap:3}}>
      {[1,2,3,4,5].map(n=>{
        const pct=d>=n?"100%":d>=n-.5&&d>0?"50%":"0%";
        return (
          <div key={n} style={{position:"relative",width:SZ,height:SZ,cursor:ro?"default":"pointer",flexShrink:0,touchAction:"none"}}
            onClick={ro?undefined:e=>onChange(calc(e,n))}
            onTouchEnd={ro?undefined:e=>{e.preventDefault();onChange(calc(e,n));}}
            onMouseMove={ro?undefined:e=>setHov(calc(e,n))}
            onMouseLeave={ro?undefined:()=>setHov(null)}>
            <svg width={SZ} height={SZ} viewBox="0 0 24 24" style={{position:"absolute",top:0,left:0}} fill={G.border} stroke="none"><path d={SP}/></svg>
            <div style={{position:"absolute",top:0,left:0,width:pct,height:"100%",overflow:"hidden"}}>
              <svg width={SZ} height={SZ} viewBox="0 0 24 24" fill={G.accent} stroke="none"><path d={SP}/></svg>
            </div>
          </div>
        );
      })}
      {value>0&&<span style={{marginLeft:8,fontSize:".88rem",color:G.muted,fontFamily:"'Cormorant Garamond',Georgia,serif",fontWeight:600}}>{value}</span>}
    </div>
  );
}

// ── Chat Input Bar ────────────────────────────────────────────────────────────
function ChatInputBar({ onSendText, onSendImage, onSendAudio, onSendFile, onSendSpotify, showSpotify }) {
  const [text,setText]=useState("");
  const [open,setOpen]=useState(false);
  const [rec,setRec]=useState(false);
  const [pend,setPend]=useState(null);
  const mrRef=useRef(null);
  const camRef=useRef(null);
  const galRef=useRef(null);
  const fileRef=useRef(null);
  const spotRef=useRef(null);
  const menuRef=useRef(null);

  useEffect(()=>{
    const fn=e=>{if(menuRef.current&&!menuRef.current.contains(e.target))setOpen(false);};
    document.addEventListener("mousedown",fn);
    return()=>document.removeEventListener("mousedown",fn);
  },[]);

  const send=()=>{
    if(pend){onSendImage(pend.url,pend.name,text.trim());setPend(null);setText("");return;}
    if(!text.trim())return;
    onSendText(text.trim());setText("");
  };

  const pickGal=async e=>{const f=e.target.files?.[0];if(!f)return;setPend({url:await toB64(f),name:f.name});setOpen(false);e.target.value="";};
  const pickCam=async e=>{const f=e.target.files?.[0];if(!f)return;onSendImage(await toB64(f),f.name,"");setOpen(false);e.target.value="";};
  const pickFile=async e=>{const f=e.target.files?.[0];if(!f)return;onSendFile(f.name,await toB64(f));setOpen(false);e.target.value="";};
  const sendSpot=()=>{const u=spotRef.current?.value?.trim();if(!u?.includes("spotify")){alert("Pegá un link de Spotify válido");return;}onSendSpotify(u);if(spotRef.current)spotRef.current.value="";};

  const startRec=async()=>{
    try{
      const st=await navigator.mediaDevices.getUserMedia({audio:true});
      const mr=new MediaRecorder(st);const ch=[];
      mr.ondataavailable=e=>ch.push(e.data);
      mr.onstop=()=>{const b=new Blob(ch,{type:"audio/webm"});const r=new FileReader();r.onload=e=>onSendAudio(e.target.result);r.readAsDataURL(b);st.getTracks().forEach(t=>t.stop());};
      mr.start();mrRef.current=mr;setRec(true);setOpen(false);
    }catch{alert("No se pudo acceder al micrófono.");}
  };
  const stopRec=()=>{mrRef.current?.stop();setRec(false);};

  const items=[
    {label:"Cámara",      emoji:"📷",bg:G.accent+"22",  action:()=>camRef.current?.click()},
    {label:"Galería",     emoji:"🖼️",bg:G.sky+"22",     action:()=>galRef.current?.click()},
    {label:rec?"Detener":"Grabar audio",emoji:rec?"⏹️":"🎤",bg:G.green+"22",action:rec?stopRec:startRec},
    {label:"Adjuntar",    emoji:"📎",bg:G.muted+"22",   action:()=>fileRef.current?.click()},
  ];

  return (
    <div>
      {pend&&<div className="img-preview"><img src={pend.url} alt=""/><span className="img-preview-name">{pend.name}</span><button onClick={()=>setPend(null)} style={{background:"none",border:"none",color:G.accent,fontWeight:700,fontSize:"1.1rem"}}>✕</button></div>}
      {showSpotify&&(
        <div style={{padding:"6px 12px",borderTop:`1px solid ${G.border}60`,display:"flex",gap:8}}>
          <input ref={spotRef} placeholder="Pegá un link de Spotify…" style={{flex:1,background:G.card,border:`1.5px solid ${G.border}80`,borderRadius:14,padding:"8px 12px",color:G.text,fontSize:".86rem",outline:"none"}}/>
          <button className="send-btn" style={{width:36,height:36,borderRadius:11}} onClick={sendSpot}><Icon d={I.send} size={14}/></button>
        </div>
      )}
      {rec&&<div style={{padding:"6px 16px",display:"flex",alignItems:"center",gap:8,background:G.card,borderTop:`1px solid ${G.border}60`}}><div className="rec-dot"/><span style={{fontSize:".83rem",color:G.accent,fontWeight:600}}>Grabando… tocá el micrófono para detener</span></div>}
      <div className="ibar" ref={menuRef}>
        <input ref={camRef} type="file" accept="image/*" capture="environment" style={{display:"none"}} onChange={pickCam}/>
        <input ref={galRef} type="file" accept="image/*" style={{display:"none"}} onChange={pickGal}/>
        <input ref={fileRef} type="file" style={{display:"none"}} onChange={pickFile}/>
        <button className={`plus-btn${open?" open":""}`} onClick={()=>setOpen(o=>!o)}><Icon d={I.plus} size={19}/></button>
        {open&&(
          <div className="plus-menu">
            {items.map(it=>(
              <button key={it.label} className="plus-item" onClick={it.action}>
                <div className="plus-item-icon" style={{background:it.bg}}>{it.emoji}</div>{it.label}
              </button>
            ))}
          </div>
        )}
        <textarea rows={1} placeholder="Escribí un mensaje…" value={text}
          onChange={e=>{setText(e.target.value);e.target.style.height="auto";e.target.style.height=e.target.scrollHeight+"px";}}
          onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}}/>
        <button className="send-btn" onClick={send} disabled={!text.trim()&&!pend}><Icon d={I.send} size={15}/></button>
      </div>
    </div>
  );
}

// ── Shared Chat ───────────────────────────────────────────────────────────────
function ChatView({ storageKey, title, onBack, currentUser, showSpotify }) {
  const [msgs,setMsgs]=useState([]);
  const btmRef=useRef(null);
  useEffect(()=>{ DB.get(storageKey).then(v=>{if(v)setMsgs(v);}); },[storageKey]);
  useEffect(()=>{ btmRef.current?.scrollIntoView({behavior:"smooth"}); },[msgs]);
  const push=async m=>{const next=[...msgs,m];setMsgs(next);await DB.set(storageKey,next);};
  const h={
    onSendText:   t  =>push({id:uid(),user:currentUser.username,text:t,time:ts(),type:"text"}),
    onSendImage: (d,n,c)=>push({id:uid(),user:currentUser.username,data:d,name:n,caption:c,time:ts(),type:"image"}),
    onSendAudio:  d  =>push({id:uid(),user:currentUser.username,data:d,time:ts(),type:"audio"}),
    onSendFile:  (n,d)=>push({id:uid(),user:currentUser.username,data:d,name:n,time:ts(),type:"file"}),
    onSendSpotify:url=>push({id:uid(),user:currentUser.username,url,time:ts(),type:"spotify"}),
  };
  return (
    <div className="chat-wrap">
      <div className="hdr"><button className="hdr-back" onClick={onBack}><Icon d={I.back} size={19}/> {title}</button></div>
      <div className="msgs">
        {msgs.length===0&&<div className="empty">Aún no hay mensajes 🌸<br/>¡Sé la primera en escribir!</div>}
        {msgs.map((m,idx)=>{
          const isMe=m.user===currentUser.username;
          const cls=isMe?"me":idx%2===0?"other":"other2";
          return (
            <div key={m.id} className={`msg ${cls}`}>
              {!isMe&&<span className="msg-from">{m.user}</span>}
              <div className="bubble">
                {m.type==="text"&&m.text}
                {m.type==="image"&&<div><img src={m.data} alt="" className="msg-img" onClick={()=>window.open(m.data)}/>{m.caption&&<div style={{marginTop:5,fontSize:".86rem"}}>{m.caption}</div>}</div>}
                {m.type==="audio"&&<audio controls className="msg-audio" src={m.data}/>}
                {m.type==="file"&&<div style={{display:"flex",alignItems:"center",gap:8,fontSize:".83rem",color:G.sky}}><Icon d={I.file} size={14}/>{m.name}</div>}
                {m.type==="spotify"&&<div className="spot-card"><Icon d={I.spotify} size={22} fill="#1db954" stroke="none"/><div><div style={{fontWeight:700,fontSize:".9rem",marginBottom:2}}>Canción de Spotify</div><a href={m.url} target="_blank" rel="noopener noreferrer" style={{color:"#1db954",fontSize:".72rem",fontWeight:700}}>Abrir en Spotify ↗</a></div></div>}
              </div>
              <span className="msg-t">{m.time}</span>
            </div>
          );
        })}
        <div ref={btmRef}/>
      </div>
      <ChatInputBar {...h} showSpotify={showSpotify}/>
    </div>
  );
}

// ── AI Chat ───────────────────────────────────────────────────────────────────
function AIChatView({ onBack, currentUser }) {
  const [msgs,setMsgs]=useState([{id:"0",role:"assistant",text:"Hola! 🌸 Soy tu IA de Pachicho. Preguntame lo que quieras o mandame fotos y te ayudo con todo ✨"}]);
  const [loading,setLoading]=useState(false);
  const [pend,setPend]=useState(null);
  const [txt,setTxt]=useState("");
  const btmRef=useRef(null);
  const photoRef=useRef(null);
  const fileRef=useRef(null);
  useEffect(()=>{ btmRef.current?.scrollIntoView({behavior:"smooth"}); },[msgs]);

  const pickAI=async(e,pdf)=>{
    const f=e.target.files?.[0];if(!f)return;
    if(!f.type.startsWith("image/")&&!(pdf&&f.type==="application/pdf"))return;
    setPend({url:await toB64(f),mt:f.type,name:f.name,isPdf:f.type==="application/pdf"});
    e.target.value="";
  };

  const sendAI=async()=>{
    if(!txt.trim()&&!pend)return;if(loading)return;
    const um={id:uid(),role:"user",text:txt.trim(),img:pend};
    const nm=[...msgs,um];setMsgs(nm);setTxt("");setPend(null);setLoading(true);
    const hist=nm.slice(1).map(m=>{
      if(m.role==="assistant")return{role:"assistant",content:m.text};
      const p=[];
      if(m.img){const b=m.img.url.split(",")[1];p.push(m.img.isPdf?{type:"document",source:{type:"base64",media_type:"application/pdf",data:b}}:{type:"image",source:{type:"base64",media_type:m.img.mt,data:b}});}
      if(m.text)p.push({type:"text",text:m.text});
      return{role:"user",content:p.length===1&&p[0].type==="text"?m.text:p};
    });
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,system:"Sos un asistente amigable de la app Pachicho, usada por adolescentes argentinas. Respondé en español argentino, cálido y copado.",messages:hist})});
      const data=await res.json();
      const t=data.content?.find(c=>c.type==="text")?.text??"No pude responder, intentá de nuevo.";
      setMsgs(prev=>[...prev,{id:uid(),role:"assistant",text:t}]);
    }catch{setMsgs(prev=>[...prev,{id:uid(),role:"assistant",text:"Error de conexión 🌐. Revisá tu internet."}]);}
    finally{setLoading(false);}
  };

  return (
    <div className="chat-wrap">
      <div className="hdr">
        <button className="hdr-back" onClick={onBack}><Icon d={I.back} size={19}/> IA</button>
        <div style={{display:"flex",alignItems:"center",gap:6,fontSize:".78rem",color:G.sky,fontWeight:600,fontFamily:"'Cormorant Garamond',Georgia,serif"}}>
          <div style={{width:7,height:7,borderRadius:"50%",background:G.green}}/> Activa
        </div>
      </div>
      <div className="msgs">
        {msgs.map(m=>(
          <div key={m.id} className={`msg ${m.role==="user"?"me":"other ai"}`}>
            {m.role==="assistant"&&<div className="ai-lbl"><Icon d={I.sparkle} size={12} fill={G.sky} stroke="none"/> Pachicho IA</div>}
            <div className="bubble">
              {m.img&&<img src={m.img.url} alt={m.img.name} className="msg-img" style={{marginBottom:m.text?8:0}}/>}
              {m.text&&<span style={{whiteSpace:"pre-wrap"}}>{m.text}</span>}
            </div>
            <span className="msg-t">{ts()}</span>
          </div>
        ))}
        {loading&&<div className="msg other ai"><div className="ai-lbl"><Icon d={I.sparkle} size={12} fill={G.sky} stroke="none"/> Pachicho IA</div><div className="bubble"><div className="typing"><span/><span/><span/></div></div></div>}
        <div ref={btmRef}/>
      </div>
      {pend&&<div className="img-preview"><img src={pend.url} alt=""/><span className="img-preview-name">{pend.name}</span><button onClick={()=>setPend(null)} style={{background:"none",border:"none",color:G.accent,fontWeight:700,fontSize:"1.1rem"}}>✕</button></div>}
      <div className="ibar">
        <input ref={photoRef} type="file" accept="image/*" style={{display:"none"}} onChange={e=>pickAI(e,false)}/>
        <input ref={fileRef} type="file" accept="image/*,application/pdf" style={{display:"none"}} onChange={e=>pickAI(e,true)}/>
        <button className="plus-btn" onClick={()=>photoRef.current?.click()}><Icon d={I.photo} size={17}/></button>
        <button className="plus-btn" onClick={()=>fileRef.current?.click()}><Icon d={I.clip} size={17}/></button>
        <textarea rows={1} placeholder="Preguntá lo que quieras…" value={txt}
          onChange={e=>{setTxt(e.target.value);e.target.style.height="auto";e.target.style.height=e.target.scrollHeight+"px";}}
          onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendAI();}}}/>
        <button className="send-btn" onClick={sendAI} disabled={loading||(!txt.trim()&&!pend)}><Icon d={I.send} size={15}/></button>
      </div>
    </div>
  );
}

// ── School ────────────────────────────────────────────────────────────────────
const SUBJS=[
  {name:"Inglés",color:G.accent},{name:"Matemáticas",color:G.accent2},
  {name:"Literatura",color:G.green},{name:"Física",color:"#c4a472"},
  {name:"Historia",color:"#d4897a"},{name:"Geografía",color:G.sky},
  {name:"F.E.C.",color:G.sky2},
];
function SchoolView({onBack,currentUser}){
  const [active,setActive]=useState(null);
  if(active)return <ChatView storageKey={`chat:school:${active}`} title={active} onBack={()=>setActive(null)} currentUser={currentUser}/>;
  return(
    <div>
      <div className="hdr"><button className="hdr-back" onClick={onBack}><Icon d={I.back} size={19}/> Escuela</button></div>
      <div className="subj-list">{SUBJS.map(s=><button key={s.name} className="subj-btn" onClick={()=>setActive(s.name)}><span className="sdot" style={{background:s.color}}/>{s.name}</button>)}</div>
    </div>
  );
}

// ── Movies ────────────────────────────────────────────────────────────────────
function RevMenu({review,currentUser,onEdit,onDelete}){
  const [open,setOpen]=useState(false);const ref=useRef(null);
  if(review.user!==currentUser.username)return null;
  useEffect(()=>{const fn=e=>{if(ref.current&&!ref.current.contains(e.target))setOpen(false);};document.addEventListener("mousedown",fn);return()=>document.removeEventListener("mousedown",fn);},[]);
  return(
    <div ref={ref} style={{position:"relative",marginLeft:"auto"}}>
      <button className="dots-btn" onClick={()=>setOpen(o=>!o)}>
        <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor" style={{display:"block"}}><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>
      </button>
      {open&&<div className="rev-dd">
        <button className="rev-ddi" onClick={()=>{onEdit(review);setOpen(false);}}><Icon d={I.edit} size={15}/> Editar</button>
        <button className="rev-ddi del" onClick={()=>{onDelete(review.id);setOpen(false);}}><Icon d={I.trash} size={15}/> Eliminar</button>
      </div>}
    </div>
  );
}

function MoviesView({onBack,currentUser}){
  const [screen,setScreen]=useState("menu");
  const [name,setName]=useState("");const [stars,setStars]=useState(0);const [comment,setComment]=useState("");
  const [reviews,setReviews]=useState([]);const [editId,setEditId]=useState(null);
  useEffect(()=>{DB.get("movies:reviews").then(v=>{if(v)setReviews(v);});},[]);
  const reset=()=>{setName("");setStars(0);setComment("");setEditId(null);};
  const submit=async()=>{
    if(!name.trim()){alert("Ponele un nombre");return;}
    const next=editId?reviews.map(r=>r.id===editId?{...r,name,stars,comment}:r):[{id:uid(),user:currentUser.username,avatar:currentUser.avatar,name,stars,comment,time:ts()},...reviews];
    setReviews(next);await DB.set("movies:reviews",next);reset();setScreen("list");
  };
  const startEdit=r=>{setEditId(r.id);setName(r.name);setStars(r.stars);setComment(r.comment||"");setScreen("form");};
  const del=async id=>{const next=reviews.filter(r=>r.id!==id);setReviews(next);await DB.set("movies:reviews",next);};

  if(screen==="menu")return(
    <div>
      <div className="hdr"><button className="hdr-back" onClick={onBack}><Icon d={I.back} size={19}/> Películas</button></div>
      <div className="mov-opts">
        <button className="mov-opt" onClick={()=>{reset();setScreen("form");}}>🎬 Reseñar Película</button>
        <button className="mov-opt" onClick={()=>setScreen("list")}>📽️ Películas Reseñadas</button>
      </div>
    </div>
  );
  if(screen==="form")return(
    <div>
      <div className="hdr"><button className="hdr-back" onClick={()=>{reset();setScreen("menu");}}><Icon d={I.back} size={19}/> {editId?"Editar":"Reseñar"}</button></div>
      <div className="rev-form">
        <div className="field"><label>Nombre de Película</label><input placeholder="¿Cuál película viste?" value={name} onChange={e=>setName(e.target.value)}/></div>
        <div className="field"><label>Puntaje</label><LBStars value={stars} onChange={setStars}/></div>
        <div className="field"><label>Comentarios</label><textarea rows={4} placeholder="¿Qué te pareció? (opcional)" value={comment} onChange={e=>setComment(e.target.value)}/></div>
        <button className="btn-pri" onClick={submit}>{editId?"Guardar cambios":"Publicar Reseña"}</button>
      </div>
    </div>
  );
  return(
    <div>
      <div className="hdr"><button className="hdr-back" onClick={()=>setScreen("menu")}><Icon d={I.back} size={19}/> Reseñadas</button></div>
      <div className="rev-list">
        {reviews.length===0&&<div className="empty">Aún no hay reseñas 🎬<br/>¡Sé la primera!</div>}
        {reviews.map(r=>(
          <div key={r.id} className="rev-card">
            <div className="rev-hdr">
              {r.avatar?<img src={r.avatar} className="rev-av" alt="" style={{objectFit:"cover"}}/>:<div className="rev-av"><Icon d={I.user} size={15}/></div>}
              <div><div style={{fontWeight:700,fontSize:".9rem"}}>{r.user}</div><div style={{fontSize:".7rem",color:G.muted}}>{r.time}</div></div>
              <RevMenu review={r} currentUser={currentUser} onEdit={startEdit} onDelete={del}/>
            </div>
            <div style={{fontSize:".97rem",fontWeight:700,color:G.accent,fontFamily:"'Cormorant Garamond',Georgia,serif"}}>{r.name}</div>
            <LBStars value={r.stars} onChange={null}/>
            {r.comment&&<p style={{fontSize:".85rem",color:G.muted,lineHeight:1.55}}>🌸 {r.comment}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Agenda ────────────────────────────────────────────────────────────────────
function AgendaView({onBack,currentUser}){
  const [events,setEvents]=useState([]);const [modal,setModal]=useState(false);
  const [evTitle,setEvTitle]=useState("");const [evDate,setEvDate]=useState("");const [evNotes,setEvNotes]=useState("");
  const todayStr=new Date().toISOString().slice(0,10);
  useEffect(()=>{DB.get(`agenda:${currentUser.username}`).then(v=>{if(v)setEvents(v);});},[]);
  const save=async()=>{
    if(!evTitle.trim()||!evDate)return;
    const ev={id:uid(),title:evTitle,date:evDate,notes:evNotes};
    const next=[...events,ev].sort((a,b)=>a.date.localeCompare(b.date));
    setEvents(next);await DB.set(`agenda:${currentUser.username}`,next);
    setEvTitle("");setEvDate("");setEvNotes("");setModal(false);
  };
  const del=async id=>{const next=events.filter(e=>e.id!==id);setEvents(next);await DB.set(`agenda:${currentUser.username}`,next);};
  const fmt=d=>{const dt=new Date(d+"T12:00:00");return{day:dt.getDate(),mon:dt.toLocaleString("es-AR",{month:"short"}).toUpperCase(),full:dt.toLocaleDateString("es-AR",{weekday:"long",day:"numeric",month:"long"})};};
  return(
    <div className="agenda-body">
      <div className="hdr"><button className="hdr-back" onClick={onBack}><Icon d={I.back} size={19}/> Agenda</button></div>
      <div className="ev-list">
        {events.length===0&&<div className="empty">No tenés eventos 🌸<br/>Tocá <strong>+</strong> para agregar uno</div>}
        {events.map(ev=>{const{day,mon,full}=fmt(ev.date);return(
          <div key={ev.id} className="ev-card">
            <div className="ev-badge"><div className="ev-day">{day}</div><div className="ev-mon">{mon}</div></div>
            <div className="ev-info"><div className="ev-title">{ev.title}</div><div style={{fontSize:".75rem",color:G.muted,marginBottom:4}}>{full}</div>{ev.notes&&<div className="ev-notes">{ev.notes}</div>}</div>
            <button onClick={()=>del(ev.id)} style={{background:"none",border:"none",color:G.muted,padding:4}}><Icon d={I.trash} size={15}/></button>
          </div>
        );})}
      </div>
      <button className="fab" onClick={()=>setModal(true)}><Icon d={I.plus} size={24}/></button>
      {modal&&<div className="overlay" onClick={e=>{if(e.target.classList.contains("overlay"))setModal(false);}}>
        <div className="sheet">
          <div className="sheet-title">Nuevo Evento 🌸</div>
          <div className="field"><label>Nombre del Evento</label><input placeholder="Ej: Parcial de Matemáticas" value={evTitle} onChange={e=>setEvTitle(e.target.value)}/></div>
          <div className="field"><label>Fecha</label><input type="date" min={todayStr} value={evDate} onChange={e=>setEvDate(e.target.value)} style={{colorScheme:"dark"}}/></div>
          <div className="field"><label>Notas (opcional)</label><textarea rows={3} placeholder="Lo que quieras…" value={evNotes} onChange={e=>setEvNotes(e.target.value)}/></div>
          <button className="btn-pri" onClick={save}>Guardar Evento</button>
          <button onClick={()=>setModal(false)} style={{background:"none",border:"none",color:G.muted,fontWeight:600,fontSize:".9rem"}}>Cancelar</button>
        </div>
      </div>}
    </div>
  );
}

// ── Datos Curiosos ────────────────────────────────────────────────────────────
function DatosView({onBack,currentUser}){
  const [fact,setFact]=useState("");const [loading,setLoading]=useState(true);
  const h=new Date().getHours();
  const prefix=h<12?"¡Buenos días":h<19?"¡Buenas tardes":"¡Buenas noches";
  useEffect(()=>{
    const key=`datos:${today()}`;
    DB.get(key).then(async cached=>{
      if(cached){setFact(cached);setLoading(false);return;}
      try{
        const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:`Generá UN solo dato curioso e interesante para hoy (${today()}). Temáticas: ciencia, historia, animales, espacio, música pop, series, películas, psicología, curiosidades del mundo. Sorprendente para adolescentes argentinas. Español argentino, tono amigable, con algún emoji. Solo el dato, sin título. Máximo 4 oraciones.`}]})});
        const data=await res.json();
        const t=data.content?.find(c=>c.type==="text")?.text??"¡Hoy no pude cargar el dato! Intentá más tarde.";
        setFact(t);await DB.set(key,t);
      }catch{setFact("🌸 ¿Sabías que los cerezos japoneses (sakura) florecen solo entre 7 y 14 días al año? En Japón eso se llama 'mono no aware', la belleza de lo efímero. ¡Por eso la gente hace picnics bajo los árboles para celebrar ese momento tan breve y hermoso! 🍡");}
      setLoading(false);
    });
  },[]);
  return(
    <div>
      <div className="hdr"><button className="hdr-back" onClick={onBack}><Icon d={I.back} size={19}/> Datos Curiosos</button></div>
      <div className="datos-wrap">
        <div className="datos-greet">
          <div style={{fontSize:"2.8rem",marginBottom:10}}>🌸</div>
          <div className="datos-gtxt">{prefix}, {currentUser.username}! ✨<br/><span style={{color:G.muted,fontWeight:400}}>Tu dato curioso de hoy:</span></div>
        </div>
        <div className="datos-card">
          <div className="datos-badge"><Icon d={I.bulb} size={12} fill={G.sky} stroke="none"/> Dato del día · {new Date().toLocaleDateString("es-AR")}</div>
          {loading?<div style={{display:"flex",gap:8,alignItems:"center",color:G.muted,fontSize:".9rem",padding:"16px 0"}}><div className="typing"><span/><span/><span/></div> Generando…</div>
          :<div className="datos-fact">{fact}</div>}
        </div>
        <p style={{textAlign:"center",color:G.muted,fontSize:".76rem",lineHeight:1.8,fontFamily:"'Cormorant Garamond',Georgia,serif",letterSpacing:".05em"}}>El dato cambia cada día 🌸<br/>Volvé mañana para uno nuevo</p>
      </div>
    </div>
  );
}

// ── Settings ──────────────────────────────────────────────────────────────────
function SettingsPage({onBack,currentUser,onUpdate}){
  const [username,setUsername]=useState(currentUser.username);
  const [avatar,setAvatar]=useState(currentUser.avatar);
  const pickAv=async e=>{const f=e.target.files?.[0];if(!f)return;setAvatar(await toB64(f));e.target.value="";};
  const save=async()=>{
    if(!username.trim()){alert("El usuario no puede estar vacío");return;}
    const updated={...currentUser,username,avatar};
    await DB.set(`user:${currentUser.username}`,updated);
    // also update session pointer if username changed
    await DB.set("session",currentUser.username);
    onUpdate(updated);alert("¡Guardado! 🌸");
  };
  return(
    <div>
      <div className="hdr"><button className="hdr-back" onClick={onBack}><Icon d={I.back} size={19}/> Ajustes</button></div>
      <div className="set-page">
        <div className="set-sec">
          <div className="set-lbl">Foto de perfil</div>
          <div className="av-pick">
            {avatar?<img src={avatar} className="av-img" alt="" style={{objectFit:"cover"}}/>:<div className="av-img"><Icon d={I.user} size={22}/></div>}
            <label style={{cursor:"pointer",display:"inline-block"}}>
              <input type="file" accept="image/*" style={{display:"none"}} onChange={pickAv}/>
              <span style={{display:"inline-block",background:`linear-gradient(135deg,${G.accent},${G.accent2})`,borderRadius:20,padding:"10px 20px",fontSize:".88rem",fontWeight:700,color:G.bg,letterSpacing:".04em"}}>Elegir de galería</span>
            </label>
          </div>
        </div>
        <div className="set-sec">
          <div className="set-lbl">Nombre de usuario</div>
          <div className="field"><input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Tu nombre de usuario"/></div>
        </div>
        <button className="btn-pri" onClick={save}>Guardar cambios</button>
      </div>
    </div>
  );
}

// ── Auth ──────────────────────────────────────────────────────────────────────
function AuthScreen({onAuth}){
  const [mode,setMode]=useState("login");
  const [user,setUser]=useState("");const [pass,setPass]=useState("");const [err,setErr]=useState("");
  const validate=()=>{if(!user.trim())return"Ingresá un usuario";if(pass.length<8)return"La contraseña debe tener al menos 8 caracteres";return"";};
  const register=async()=>{
    const e=validate();if(e){setErr(e);return;}
    const ex=await DB.get(`user:${user}`);if(ex){setErr("Ese usuario ya existe");return;}
    const u={username:user,password:pass,avatar:null};
    await DB.set(`user:${user}`,u);await DB.set("session",user);onAuth(u);
  };
  const login=async()=>{
    const e=validate();if(e){setErr(e);return;}
    const u=await DB.get(`user:${user}`);if(!u){setErr("Usuario no encontrado");return;}
    if(u.password!==pass){setErr("Contraseña incorrecta");return;}
    await DB.set("session",user);onAuth(u);
  };
  return(
    <div style={{position:"relative",minHeight:"100vh",overflow:"hidden",background:G.bg}}>
      <div className="auth-bg"/>
      <CherryBlossom/>
      <KawaiiDecos/>
      <div className="auth-wrap">
        <div style={{textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
          <span style={{fontSize:"2.6rem"}}>🫓</span>
          <div className="auth-logo">Pachicho</div>
          <div className="auth-tagline">Love · Live · Laugh · Papeete</div>
        </div>
        <div className="auth-card">
          <div className="auth-title">{mode==="login"?"Iniciar sesión":"Crear cuenta"}</div>
          <div className="field"><label>Usuario</label><input value={user} onChange={e=>{setUser(e.target.value);setErr("");}} placeholder="tunombre"/></div>
          <div className="field"><label>Contraseña (mín. 8 caracteres)</label><input type="password" value={pass} onChange={e=>{setPass(e.target.value);setErr("");}} placeholder="••••••••"/></div>
          {err&&<div className="auth-error">{err}</div>}
          <button className="btn-pri" onClick={mode==="login"?login:register}>{mode==="login"?"Entrar":"Registrarse"}</button>
          <div className="auth-switch">{mode==="login"?<>¿No tenés cuenta? <span onClick={()=>{setMode("register");setErr("");}}>Registrate</span></>:<>¿Ya tenés cuenta? <span onClick={()=>{setMode("login");setErr("");}}>Iniciá sesión</span></>}</div>
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [user,setUser]=useState(null);
  const [screen,setScreen]=useState("home");
  const [ready,setReady]=useState(false);
  const [dd,setDd]=useState(false);
  const ddRef=useRef(null);

  useEffect(()=>{
    (async()=>{
      try{
        const s=await DB.get("session");
        if(s){const u=await DB.get(`user:${s}`);if(u)setUser(u);}
      }catch{}
      setReady(true);
    })();
    const close=e=>{if(ddRef.current&&!ddRef.current.contains(e.target))setDd(false);};
    document.addEventListener("mousedown",close);
    return()=>document.removeEventListener("mousedown",close);
  },[]);

  const logout=async()=>{await DB.del("session");setUser(null);setScreen("home");setDd(false);};
  const go=s=>setScreen(s);

  if(!ready) return (
    <>
      <Styles/>
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100vh",background:G.bg,gap:16}}>
        <span style={{fontSize:"2.5rem"}}>🫓</span>
        <div style={{fontFamily:"'Cormorant Garamond',Georgia,serif",color:G.accent,fontSize:"1.4rem",fontWeight:700}}>Pachicho</div>
        <div style={{color:G.muted,fontSize:".85rem"}}>Cargando…</div>
      </div>
    </>
  );

  if(!user) return <><Styles/><AuthScreen onAuth={u=>{setUser(u);setScreen("home");}}/></>;

  if(screen==="chat")     return <><Styles/><ChatView storageKey="chat:general" title="Chat" onBack={()=>go("home")} currentUser={user}/></>;
  if(screen==="school")   return <><Styles/><SchoolView onBack={()=>go("home")} currentUser={user}/></>;
  if(screen==="movies")   return <><Styles/><MoviesView onBack={()=>go("home")} currentUser={user}/></>;
  if(screen==="songs")    return <><Styles/><ChatView storageKey="chat:songs" title="Canciones" onBack={()=>go("home")} currentUser={user} showSpotify/></>;
  if(screen==="ai")       return <><Styles/><AIChatView onBack={()=>go("home")} currentUser={user}/></>;
  if(screen==="agenda")   return <><Styles/><AgendaView onBack={()=>go("home")} currentUser={user}/></>;
  if(screen==="datos")    return <><Styles/><DatosView onBack={()=>go("home")} currentUser={user}/></>;
  if(screen==="settings") return <><Styles/><SettingsPage onBack={()=>go("home")} currentUser={user} onUpdate={u2=>{setUser(u2);go("home");}}/></>;

  const Card=({id,label,color,icon,emoji,titleColor})=>(
    <button className="nav-card" onClick={()=>go(id)}>
      <div className="nav-icon" style={{background:color+"22"}}>
        {icon?<Icon d={icon} size={22} stroke={color}/>:<span style={{fontSize:"1.3rem"}}>{emoji}</span>}
      </div>
      <span className="nav-lbl" style={{color:titleColor||G.accent}}>{label}</span>
    </button>
  );

  return (
    <>
      <Styles/>
      <div className="app">
        <div className="star-bg"/>
        <CherryBlossom/>
        <KawaiiDecos/>
        <div className="content">
          <div className="hdr">
            <div className="hdr-logo"><span style={{fontSize:"1.3rem"}}>🫓</span> Pachicho</div>
            <div ref={ddRef} style={{position:"relative"}}>
              <button className="settings-btn" onClick={()=>setDd(d=>!d)}><Icon d={I.settings} size={20}/></button>
              {dd&&<div className="dd">
                <button className="ddi" onClick={()=>{go("settings");setDd(false);}}><Icon d={I.settings} size={17}/> Ajustes</button>
                <button className="ddi danger" onClick={logout}><Icon d={I.logout} size={17}/> Cerrar sesión</button>
              </div>}
            </div>
          </div>

          <div className="home-hero">
            <div className="home-av-ring">
              {user.avatar
                ?<img src={user.avatar} className="home-av" alt="" style={{objectFit:"cover",width:"100%",height:"100%",borderRadius:"50%"}}/>
                :<div className="home-av">🌸</div>}
            </div>
            <div className="home-name">¡Hola, {user.username}!</div>
            <div className="home-slogan">Love · Live · Laugh · Papeete</div>
          </div>

          <div className="nav-sec">
            <div className="nav-sec-lbl">Principal</div>
            <div className="nav-row3">
              <Card id="chat"   label="Chat"    icon={I.chat}     color={G.accent}  titleColor={G.accent}/>
              <Card id="school" label="Escuela" icon={I.school}   color={G.sky}     titleColor={G.sky}/>
              <Card id="agenda" label="Agenda"  icon={I.calendar} color={G.sky2}    titleColor={G.sky}/>
            </div>
          </div>
          <div className="nav-spacer"/>
          <div className="nav-sec">
            <div className="nav-sec-lbl">Entretenimiento</div>
            <div className="nav-row2">
              <Card id="songs"  label="Canciones" emoji="🎵" color="#1db954"   titleColor={G.accent}/>
              <Card id="movies" label="Películas" icon={I.movie}  color="#c4a472" titleColor={G.sky}/>
            </div>
          </div>
          <div className="nav-spacer"/>
          <div className="nav-sec">
            <div className="nav-sec-lbl">Especiales</div>
            <div className="nav-row2">
              <Card id="ai"    label="IA"             emoji="🤖" color={G.accent2} titleColor={G.accent}/>
              <Card id="datos" label="Datos Curiosos" emoji="🌸" color={G.accent}  titleColor={G.sky}/>
            </div>
          </div>
          <div style={{height:36}}/>
        </div>
      </div>
    </>
  );
}
