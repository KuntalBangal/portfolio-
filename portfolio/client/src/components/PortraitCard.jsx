import { useLayoutEffect, useRef, useState } from "react";

/* ================================================================
   PortraitCard.jsx  -  just the hanging ID card (drop + swing animation)
   from the Figma design. One file, nothing to install.

   Use:  <PortraitCard theme={theme} />
   Props (all optional):
     theme     "dark" | "light"          default "dark"
     name      "Kuntal Bangal"
     photo     "/portrait.webp"           file inside client/public
     children  anything you pass is drawn BEHIND the card, centred on it
               (use it for your rotating Earth)

   On screens 768px+ wide the card hangs from a metal bar at the very top
   of the page on a long strap. It falls in from above, bounces once, then
   swings gently. The animation is skipped when the visitor has
   "reduce motion" turned on. On phones the card is shown with a short strap.
   ================================================================ */

function BadgeHardware() {
  return (
    <div aria-hidden="true" className="idc-hw">
      <div className="idc-lanyard"><div /></div>
      <div className="idc-strap"><div /></div>
      <svg width="30" height="49" viewBox="0 0 30 49" className="idc-clasp">
        <defs>
          <linearGradient id="idc-metal" x1="0" x2="1" y1="0" y2=".5">
            <stop stopColor="#70685f" />
            <stop offset=".3" stopColor="#faf3e5" />
            <stop offset=".55" stopColor="#b8afa2" />
            <stop offset=".76" stopColor="#f1e8da" />
            <stop offset="1" stopColor="#746a5a" />
          </linearGradient>
        </defs>
        <rect x="4.5" y="2.5" width="21" height="11" rx="2" fill="url(#idc-metal)" stroke="#5e5448" />
        <path d="M8 6.5h14M8 9h14" stroke="#6d6356" strokeWidth="1" opacity=".75" />
        <path d="M15 13v7m5 12v10a5 5 0 0 1-10 0V30c0-5 2-8 5-8s5 2 5 6" fill="none" stroke="#51473d" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M15 13v7m5 12v10a5 5 0 0 1-10 0V30c0-5 2-8 5-8s5 2 5 6" fill="none" stroke="url(#idc-metal)" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function PortraitCard({ theme = "dark", name = "Kuntal Bangal", photo = "/portrait.webp", children }) {
  const [missing, setMissing] = useState(false);
  const initials = name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const ref = useRef(null);

  // The strap must reach from the card up to the top of the hero. Measure that distance.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const host = el.closest(".hero");
      const hostTop = host ? host.getBoundingClientRect().top : -window.scrollY;
      el.style.setProperty("--idc-reach", `${Math.max(0, Math.round(el.getBoundingClientRect().top - hostTop))}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    if (el.parentElement) observer.observe(el.parentElement);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} id="profile" tabIndex={-1} role="region" aria-label={`${name}’s profile badge`} className="idc" data-theme={theme}>
      <style>{CSS}</style>
      {children}
      <div aria-hidden="true" className="idc-clip"><i /></div>
      <div className="idc-drop">
        <div className="idc-swing">
          <BadgeHardware />
          <div className="idc-sleeve">
            <div aria-hidden="true" className="idc-slot" />
            <figure className="idc-paper">
              <div className="idc-mono idc-head">
                <span><span aria-hidden="true" className="idc-dot" />Portfolio ID</span>
                <span>No. 001</span>
              </div>
              <div className="idc-photo">
                {missing ? (
                  <div role="img" aria-label="Portrait unavailable" className="idc-initials">{initials}</div>
                ) : (
                  <img src={photo} alt={`Portrait of ${name}`} onError={() => setMissing(true)} />
                )}
              </div>
              <figcaption className="idc-cap">
                <p className="idc-person">{name}</p>
                <div className="idc-row">
                  <span>Independent portfolio</span>
                  <svg aria-hidden="true" width="39" height="17" viewBox="0 0 39 17" className="idc-barcode">
                    <path fill="currentColor" d="M0 0h2v17H0zm4 0h1v17H4zm3 0h3v17H7zm5 0h1v17h-1zm3 0h2v17h-2zm4 0h1v17h-1zm3 0h3v17h-3zm5 0h2v17h-2zm4 0h1v17h-1zm3 0h2v17h-2zm4 0h1v17h-1z" />
                  </svg>
                </div>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </div>
  );
}

const CSS = `
:where(.idc, .idc *, .idc *::before, .idc *::after){box-sizing:border-box;margin:0;padding:0;border:0 solid}
.idc{--serif:Lora,Georgia,serif;--mono:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,"Liberation Mono","Courier New",monospace;
  position:relative;flex:none;width:300px;max-width:100%;margin:0 0 0 auto;scroll-margin-top:1.75rem;border-radius:18px;
  color:var(--ink);font-family:Inter,sans-serif;font-size:16px;line-height:1.5}
.idc[data-theme="dark"]{--ink:#fbf1e6;--bg:#19181c;--paper:#292529;--accent:#f2a988;--muted:#d4c2b7;--line:#65565a;--sleeve-edge:#736667;--sleeve-light:#5e555a;--sleeve-fill:#393338;--sleeve-base:#211e23}
.idc[data-theme="light"]{--ink:#28231d;--bg:#f4efe4;--paper:#fcf8ef;--accent:#833b23;--muted:#65594d;--line:#c9b9a7;--sleeve-edge:#b7a591;--sleeve-light:#fffaf1;--sleeve-fill:#e9dfd0;--sleeve-base:#d8c9b7}
@media (max-width:1199px){.idc{width:min(320px,44%)}}
@media (max-width:699px){.idc{width:min(300px,100%);margin-inline:auto}}
.idc:focus-visible{outline:2px solid var(--accent);outline-offset:8px}
:where(.idc svg){display:block;max-width:100%}
:where(.idc img){display:block;max-width:100%}

.idc-mono{font-family:var(--mono);font-size:12px;text-transform:uppercase;letter-spacing:.13em}
.idc-dot{width:.375rem;height:.375rem;border-radius:9999px;background:currentColor}
.idc-clip{position:absolute;top:-.75rem;left:50%;z-index:20;display:grid;width:43px;height:1.5rem;transform:translateX(-50%);
  place-items:center;border-radius:.5rem;border:1px solid var(--line);background:var(--paper);box-shadow:0 2px 4px #1c100940}
.idc-clip i{width:1.75rem;height:.625rem;border-radius:9999px;border:1px solid #726656;
  background:linear-gradient(#63594f,#dcd0bf 48%,#aea191);box-shadow:inset 0 2px 4px #0000000d}
.idc-swing{position:relative;transform-origin:top;padding-top:5.125rem}
@media (min-width:48rem){.idc-swing{padding-top:6.375rem}}
.idc-lanyard{display:none}
@media (min-width:48rem){
  .idc{--idc-reach:0px}
  .idc-clip{display:none}
  /* the card swings from the bar at the top of the page, not from the card itself */
  .idc-swing{transform-origin:50% calc(var(--idc-reach) * -1)}
  .idc-lanyard{display:block;position:absolute;left:50%;bottom:100%;width:23px;height:var(--idc-reach);transform:translateX(-50%);
    border-inline:1px solid #512319;background-color:#8b422c;
    background-image:repeating-linear-gradient(0deg,#16080535 0,#16080535 1px,transparent 1px,transparent 3px),linear-gradient(90deg,#50241a,#a65d40 30%,#974a30 68%,#54281e);
    box-shadow:inset 1px 0 0 #ffc59c60,inset -1px 0 0 #1c080b70,2px 3px 5px #15090729}
  .idc-lanyard div{height:100%;margin-inline:3px;border-inline:1px dashed #e6a27a85}
  .idc-lanyard::before{content:"";position:absolute;top:0;left:50%;width:62px;height:12px;transform:translateX(-50%);
    border:1px solid #5e5448;border-top:0;border-radius:0 0 8px 8px;
    background:linear-gradient(180deg,#faf3e5,#b8afa2 55%,#746a5a);box-shadow:0 3px 5px #15090760}
  .idc-lanyard::after{content:"";position:absolute;top:2px;left:50%;width:30px;height:3px;transform:translateX(-50%);border-radius:2px;background:#5a5046;opacity:.55}
}
@media (min-width:48rem) and (prefers-reduced-motion:no-preference){
  @media (pointer:fine),(min-height:30rem){
    .idc-drop{animation:idc-drop 950ms linear both}
    .idc-swing{animation:idc-swing 3600ms ease-in-out 850ms both}
  }
}
@keyframes idc-drop{
  0%{transform:translateY(calc(-100% - var(--idc-reach) - 3rem));animation-timing-function:cubic-bezier(.44,.02,.9,.56)}
  70%{transform:translateY(0);animation-timing-function:ease-out}
  79%{transform:translateY(5px);animation-timing-function:ease-in-out}
  90%{transform:translateY(-2px);animation-timing-function:ease-in-out}
  100%{transform:translateY(0)}
}
@keyframes idc-swing{
  0%,100%{transform:rotate(0deg)}
  8.33%{transform:rotate(-4.5deg)}
  25%{transform:rotate(3.8deg)}
  41.67%{transform:rotate(-2.5deg)}
  58.33%{transform:rotate(1.8deg)}
  75%{transform:rotate(-1deg)}
  91.67%{transform:rotate(.5deg)}
}
@media (prefers-reduced-motion:reduce){.idc,.idc *{animation-duration:.01ms!important;animation-iteration-count:1!important}}

.idc-hw{pointer-events:none;position:absolute;inset-inline:0;top:0;z-index:10;display:grid;justify-items:center}
.idc-strap{width:23px;height:3.375rem;border-radius:.375rem .375rem 0 0;border-inline:1px solid #512319;background-color:#8b422c;
  background-image:repeating-linear-gradient(0deg,#16080535 0,#16080535 1px,transparent 1px,transparent 3px),linear-gradient(90deg,#50241a,#a65d40 30%,#974a30 68%,#54281e);
  box-shadow:inset 1px 0 0 #ffc59c60,inset -1px 0 0 #1c080b70,2px 3px 5px #15090729}
@media (min-width:48rem){.idc-strap{height:4.625rem}}
.idc-strap div{height:100%;margin-inline:3px;border-inline:1px dashed #e6a27a85}
.idc-clasp{margin-top:-.25rem;overflow:visible;filter:drop-shadow(1px 2px 1px #15090760)}

.idc-sleeve{position:relative;border-radius:17px;border:1px solid var(--sleeve-edge);padding:5px;
  background:linear-gradient(155deg,var(--sleeve-light),var(--sleeve-fill) 42%,var(--sleeve-base));
  box-shadow:0 22px 40px -20px #130c0a95,0 5px 10px #140d092e,inset 0 1px 0 #ffffff60,inset 0 -1px 0 #00000025}
.idc-slot{position:relative;margin:5px auto;width:2.25rem;height:.625rem;border-radius:9999px;border:1px solid var(--sleeve-edge);
  background:var(--bg);box-shadow:inset 0 2px 4px #1b100c55,0 1px 0 #ffffff4d}
.idc-paper{border-radius:11px;border:1px solid var(--line);background:var(--paper);padding:.75rem}
@media (min-width:40rem){.idc-paper{padding:.875rem}}
.idc-head{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.625rem;color:var(--accent)}
.idc-head>span:first-child{display:flex;align-items:center;gap:.5rem}
.idc-photo{position:relative;aspect-ratio:4/5;overflow:hidden;border-radius:6px;border:1px solid var(--line);background:var(--bg)}
.idc-photo::after{content:"";pointer-events:none;position:absolute;inset:0;box-shadow:inset 0 0 0 1px #ffffff3d,inset 0 1px 10px #0a0f0829}
.idc-photo img{width:100%;height:100%;object-fit:cover;object-position:49% center}
.idc-initials{display:grid;height:100%;place-items:center;font-family:var(--serif);font-size:3rem;line-height:1;color:var(--accent)}
.idc-cap{padding:.875rem .125rem 0}
.idc-person{font-family:var(--serif);font-size:clamp(1.5rem,3vw,1.85rem);line-height:1;letter-spacing:-.045em}
.idc-row{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-top:.75rem;border-top:1px solid var(--line);padding-top:.75rem}
.idc-row span{font-family:var(--mono);font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.idc-barcode{flex-shrink:0;color:var(--muted)}
`;
