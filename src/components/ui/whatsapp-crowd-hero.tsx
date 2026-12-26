import { useEffect, useRef } from "react";
import { animate, stagger } from "motion";
import { ArrowUpRight, Mail } from "lucide-react";
import { Link } from "react-router-dom";

const ASSET = (id: string) => `/crowd-people/${id}.svg`;

const PEEPS = [
  "381d6479-f5b5-49ca-82f3-474c87c62996",
  "9df39fca-20db-4273-bf7e-488d04a13321",
  "3c8ee64a-67b3-4a2c-84d5-c665c725e7c5",
  "3ccafa92-f479-4885-a6fb-0af92993b7f6",
  "735686b6-9bd5-4ab1-9fe6-59c50b5e2eb0",
  "3f775475-8920-4f55-b7c1-16bf192a0b1f",
  "b56ceaf5-7fb3-40a2-bb1a-d41c547c71ca",
  "4bd0452d-b321-4488-b57a-0c52dc73ceb1",
  "5d3553c5-a46f-4238-bcb5-02ff60b0f907",
  "6669baf9-e6d8-476b-abd4-e3d52517aee8",
  "2a2fffcb-9e4e-4610-a2ec-c2c334e29001",
  "742a5c0b-c77f-4ab3-96eb-dbca387f5ff8",
  "da0b3073-d6fd-46d2-a1f6-747fbfedf2b1",
  "d9738cd5-9685-47c4-9eab-e004c4d83776",
  "706557e0-8408-4b07-bcab-2968cf4c493e",
  "45a054f3-181d-4746-983d-12be5078e2f0",
  "38ab3806-883c-4868-9198-a1db96941d06",
  "6a165ed6-e6e5-4695-9aff-bd2cd51c4b1e",
  "c5d7e55b-3899-4297-8632-a5f6a186ac05",
  "25b3470e-e046-42f5-9b36-591d37e72d28",
].map(ASSET);

const HERO_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Source+Serif+4:ital,opsz,wght@0,8..60,400..600;1,8..60,400..600&display=swap');
.wch{--base:#f8f8ff;--route:#4f46e5;--route2:#3730a3;--tint:#eef2ff;--ink:#37352f;--muted:#6b6a65;position:relative;width:100%;height:680px;min-height:680px;overflow:hidden;background:var(--base);color:var(--ink);font-family:Inter,ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.wch,.wch *{box-sizing:border-box}
.wch a{text-decoration:none;color:inherit}
.wch-bg{position:absolute;inset:0;overflow:hidden;background:var(--base)}
.wch-bg i{position:absolute;border-radius:50%;filter:blur(80px);opacity:.18;will-change:transform}
.wch-b1{left:-14%;top:48%;width:58%;height:84%;background:#c7d2fe;animation:wch-d1 24s ease-in-out infinite alternate}
.wch-b2{left:24%;top:58%;width:54%;height:76%;background:#a5b4fc;animation:wch-d2 28s ease-in-out infinite alternate}
.wch-b3{right:-16%;top:42%;width:56%;height:88%;background:#bae6fd;animation:wch-d3 26s ease-in-out infinite alternate}
.wch-b4{left:52%;top:52%;width:26%;height:36%;background:#eef2ff;animation:wch-d2 20s ease-in-out infinite alternate-reverse}
.wch-dome{position:absolute;left:-28%;right:-28%;top:-52%;height:112%;border-radius:50%;background:radial-gradient(closest-side,#fff 64%,rgba(255,255,255,.86) 78%,rgba(255,255,255,0) 100%)}
.wch-fx{position:absolute;z-index:3;left:0;top:0;width:100%;height:100%;pointer-events:none}
.wch-copy{position:absolute;z-index:6;left:24px;right:24px;top:58px;text-align:center}
.wch-kicker{display:inline-flex;align-items:center;gap:10px;font-size:10px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#504e49}
.wch-kicker i{width:6px;height:6px;border-radius:50%;background:var(--route);box-shadow:0 0 0 4px rgba(79,70,229,.16)}
.wch h1{margin:14px 0 0;font-family:"Source Serif 4",ui-serif,Georgia,serif;font-size:50px;line-height:1.05;letter-spacing:-1.4px;font-weight:400}
.wch h1 .wch-word{display:inline-block}
.wch h1 em{font-style:italic;color:var(--route)}
.wch-lead{max-width:900px;margin:18px auto 0;font-size:16px;line-height:1.55;color:var(--muted)}
.wch-ctas{display:flex;justify-content:center;gap:10px;margin-top:26px}
.wch-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 20px;border-radius:12px;border:1px solid rgba(55,53,47,.1);background:rgba(255,255,255,.72);font-size:14px;font-weight:600;color:var(--ink);transition:background .2s,transform .35s cubic-bezier(.3,1.6,.5,1)}
.wch-btn:hover{background:#fff}
.wch .wch-btn-primary{border-color:transparent;background:var(--route);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 10px 24px -10px rgba(79,70,229,.75)}
.wch-btn-primary:hover{background:var(--route2);transform:translateY(-1px)}
.wch-beacon{position:absolute;z-index:7;left:50%;top:390px;height:56px;margin-left:-68px;display:flex;align-items:center;gap:8px;padding:8px 12px 8px 8px;border:1px solid rgba(79,70,229,.16);border-radius:16px;background:rgba(255,255,255,.9);box-shadow:0 10px 24px -16px rgba(79,70,229,.45)}
.wch-beacon img{width:40px;height:40px;display:block;object-fit:contain;mix-blend-mode:multiply}
.wch-beacon-label{font-size:13px;font-weight:700;letter-spacing:-.01em;color:var(--ink);white-space:nowrap}
.wch-compose{position:absolute;z-index:8;left:50%;top:464px;pointer-events:none}
.wch-compose-cen{position:absolute;left:0;top:0;transform:translateX(-50%);width:max-content}
.wch-compose-box{display:flex;align-items:center;gap:8px;height:30px;padding:0 13px 0 5px;border-radius:999px;background:rgba(255,255,255,.92);border:1px solid rgba(55,53,47,.08);box-shadow:0 14px 30px -14px rgba(30,40,35,.4);font-size:13px;white-space:nowrap}
.wch-compose-label{height:20px;padding:0 8px;border-radius:999px;background:var(--tint);color:var(--route2);font:500 11px/20px "JetBrains Mono",ui-monospace,monospace}
.wch-caret{width:1.5px;height:14px;margin-left:-6px;background:var(--route);animation:wch-blink 1s steps(1) infinite}
.wch-crowd{position:absolute;z-index:4;left:0;right:0;top:484px;height:220px;pointer-events:none}
.wch-person{position:absolute;left:0}
.wch-person-inner{width:100%;height:100%;will-change:transform;transform-origin:50% 88%}
.wch-person-head{position:relative;width:100%;height:100%}
.wch-person img{display:block;width:100%;height:100%;transition:filter .45s,transform .5s cubic-bezier(.3,1.6,.5,1)}
.wch-ok{position:absolute;left:64%;top:8%;width:24px;height:24px;border-radius:50%;background:var(--route);box-shadow:0 0 0 2.5px #fff,0 6px 12px -4px rgba(79,70,229,.6);display:grid;place-items:center;transform:scale(0);transition:transform .45s cubic-bezier(.3,1.7,.5,1)}
.wch-ok svg{width:13px;height:13px}
.wch-person.done .wch-ok{transform:scale(1)}
.wch-tip{position:absolute;z-index:9;left:0;top:0;pointer-events:none;will-change:transform}
.wch-tip-cen{position:absolute;left:0;bottom:0;transform:translateX(-50%);width:max-content}
.wch-tbox{position:relative;display:flex;align-items:center;gap:8px;height:36px;padding:0 13px 0 7px;border-radius:12px;background:#fff;border:1px solid rgba(55,53,47,.08);box-shadow:0 18px 40px -16px rgba(30,40,35,.42),0 2px 6px -2px rgba(30,40,35,.12);font-size:13px;font-weight:600;white-space:nowrap;transform:scale(0);transform-origin:50% 100%}
.wch-tbox::after{content:"";position:absolute;left:50%;bottom:-5px;width:9px;height:9px;margin-left:-5px;background:#fff;border-right:1px solid rgba(55,53,47,.08);border-bottom:1px solid rgba(55,53,47,.08);transform:rotate(45deg)}
.wch-tbox.reply{font-weight:500}
.wch-tag{display:inline-flex;align-items:center;height:22px;padding:0 7px;border-radius:6px;font-size:12px;font-weight:500}
.wch-tag.route{color:#3730a3;background:#e0e7ff}
.wch-tag.caution{color:#7a5a12;background:#fbf3db}
.wch-tag.plain{color:#4b4a47;background:#efefed}
@keyframes wch-d1{to{transform:translate(9%,-7%) scale(1.08)}}
@keyframes wch-d2{to{transform:translate(-8%,-5%) scale(1.1)}}
@keyframes wch-d3{to{transform:translate(-7%,6%) scale(1.06)}}
@keyframes wch-blink{50%{opacity:0}}
@media(max-width:900px){.wch{height:640px;min-height:640px}.wch h1{font-size:42px}.wch-copy{top:48px}.wch-beacon{top:360px}.wch-compose{top:434px}.wch-crowd{top:464px;height:200px}.wch-lead{max-width:680px}}
@media(max-width:640px){.wch{height:620px;min-height:620px}.wch-copy{left:16px;right:16px;top:28px}.wch h1{font-size:30px;letter-spacing:-.8px}.wch-lead{font-size:14px}.wch-ctas{flex-direction:column;align-items:center}.wch-btn{width:min(290px,100%)}.wch-beacon{top:390px}.wch-compose{top:464px}.wch-crowd{top:512px;height:132px}.wch-tbox{max-width:260px;white-space:normal}}
@media(prefers-reduced-motion:reduce){.wch *{animation:none!important;transition:none!important}}
`;

export type WhatsAppCrowdHeroProps = {
  getStartedHref: string;
  getStartedLabel: string;
  salesHref?: string;
};

export function WhatsAppCrowdHero({
  getStartedHref,
  getStartedLabel,
  salesHref = "mailto:contact@trizenventures.com?subject=Trizen%20Dialog%20Sales%20Enquiry",
}: WhatsAppCrowdHeroProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const crowd = root.querySelector(".wch-crowd") as HTMLElement;
    const canvas = root.querySelector(".wch-fx") as HTMLCanvasElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = root.clientWidth;
    let height = root.clientHeight;
    let dpr = Math.min(devicePixelRatio || 1, 2);
    const resize = () => {
      width = root.clientWidth;
      height = root.clientHeight;
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(root);

    let seed = 11;
    const random = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };

    type Person = {
      el: HTMLElement;
      inner: HTMLElement;
      image: HTMLImageElement;
      x: number;
      px: number;
      width: number;
      height: number;
      depth: number;
      direction: number;
      speed: number;
      state: "walk" | "locked";
      bob: number;
    };
    const people: Person[] = [];
    for (let index = 0; index < 42; index++) {
      const el = document.createElement("div");
      el.className = "wch-person";
      el.innerHTML =
        '<div class="wch-person-inner"><div class="wch-person-head"><img alt="" loading="lazy" draggable="false" decoding="async"><i class="wch-ok"><svg viewBox="0 0 24 24"><path fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg></i></div></div>';
      crowd.appendChild(el);
      const personScale = width <= 640 ? 0.72 : width <= 900 ? 0.9 : 1;
      const personWidth = (122 + random() * 20) * personScale;
      const personImage = el.querySelector("img") as HTMLImageElement;
      personImage.width = Math.round(personWidth);
      personImage.height = Math.round(personWidth * 1.35);
      const x = random() * 108 - 4;
      const person: Person = {
        el,
        inner: el.querySelector(".wch-person-inner") as HTMLElement,
        image: el.querySelector("img") as HTMLImageElement,
        x,
        px: (x / 100) * width,
        width: personWidth,
        height: personWidth * 1.35,
        depth: random(),
        direction: random() < 0.5 ? 1 : -1,
        speed: 6 + random() * 5,
        state: "walk",
        bob: 0,
      };
      person.image.src = PEEPS[index % PEEPS.length];
      person.image.style.filter = `blur(${Math.max(0, 1.8 - person.depth * 1.4).toFixed(2)}px) contrast(${(0.68 + person.depth * 0.32).toFixed(2)})`;
      person.image.style.transform = `scaleX(${person.direction})`;
      el.style.width = `${person.width}px`;
      el.style.height = `${person.height}px`;
      people.push(person);
    }

    const tips: Array<{ el: HTMLElement; box: HTMLElement; person: Person | null; age: number }> = [];
    for (let index = 0; index < 3; index++) {
      const el = document.createElement("div");
      el.className = "wch-tip";
      el.innerHTML = '<div class="wch-tip-cen"><div class="wch-tbox"></div></div>';
      root.appendChild(el);
      tips.push({ el, box: el.querySelector(".wch-tbox") as HTMLElement, person: null, age: 0 });
    }

    const compose = root.querySelector(".wch-compose-box") as HTMLElement;
    const label = compose.querySelector(".wch-compose-label") as HTMLElement;
    const beacon = root.querySelector(".wch-beacon") as HTMLElement;
    const textNode = document.createElement("span");
    textNode.textContent = "";
    compose.appendChild(textNode);
    label.textContent = "AI · First line";

    let nextStart = 0.6;
    let elapsed = 0;
    let frame = 0;
    let last = performance.now();
    const firstLines = [
      "Saw your team is scaling customer updates",
      "Your campaign can reach customers instantly",
      "Template approved — delivery is ready",
    ];
    let lineIndex = 0;

    const startReach = () => {
      const slot = tips.find((tip) => !tip.person);
      if (!slot) return;
      const available = people.filter((person) =>
        person.state === "walk" &&
        person.px > width * 0.13 &&
        person.px < width * 0.87
      );
      if (!available.length) return;
      const person = available[(random() * available.length) | 0];
      person.state = "locked";
      slot.person = person;
      slot.age = 0;
      person.el.style.zIndex = "200";
      person.image.style.filter = "none";
      nextStart = elapsed + 2.4;
      lineIndex = (lineIndex + 1) % firstLines.length;
      textNode.textContent = "";
    };

    const ease = (value: number) =>
      value < 0.5
        ? 4 * value * value * value
        : 1 - Math.pow(-2 * value + 2, 3) / 2;

    const drawArc = (fromX: number, toX: number, toY: number, time: number) => {
      const fromY = beacon.offsetTop + beacon.offsetHeight / 2;
      const controlY = Math.min(fromY, toY) - 70;
      const controlX = (fromX + toX) / 2;
      ctx.save();
      ctx.strokeStyle = "#4f46e5";
      ctx.lineWidth = 1.2;
      ctx.setLineDash(time < 3.75 ? [3, 6] : []);
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.quadraticCurveTo(controlX, controlY, toX, toY);
      ctx.stroke();
      ctx.restore();

      if (time >= 2.9 && time < 3.75) {
        const u = ease((time - 2.9) / 0.85);
        const x = (1 - u) * (1 - u) * fromX + 2 * (1 - u) * u * controlX + u * u * toX;
        const y = (1 - u) * (1 - u) * fromY + 2 * (1 - u) * u * controlY + u * u * toY;
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = "#fff";
        ctx.strokeStyle = "#4f46e5";
        ctx.lineWidth = 2;
        ctx.shadowColor = "rgba(79,70,229,.55)";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.roundRect(-15, -10.5, 30, 21, 4);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-12.5, -7.5);
        ctx.lineTo(0, 2.5);
        ctx.lineTo(12.5, -7.5);
        ctx.stroke();
        ctx.restore();
      }
    };

    const tick = (time: number, delta: number) => {
      elapsed = time;
      ctx.clearRect(0, 0, width, height);
      people.forEach((person) => {
        person.x += person.direction * person.speed * delta;
        if (person.x > 111) person.x = -11;
        if (person.x < -11) person.x = 111;
        person.px = (person.x / 100) * width;
        person.bob = Math.sin(time * 2.5 + person.depth * 6) * 1.8;
        person.inner.style.transform =
          `translate3d(${(person.px - person.width / 2).toFixed(1)}px,${(-person.height / 2 + person.bob).toFixed(1)}px,0)`;
        person.el.style.top = `${crowd.clientHeight - person.height / 2}px`;
      });

      if (time >= nextStart) startReach();

      tips.forEach((tip) => {
        if (!tip.person) return;
        tip.age += delta;
        const person = tip.person;
        const headX = person.px;
        const headY = crowd.offsetTop + crowd.clientHeight - person.height * 0.7;
        tip.el.style.transform = `translate(${headX}px,${(headY - person.height * 0.2 - 14).toFixed(1)}px)`;

        if (tip.age > 0.9) {
          tip.box.style.transform = "scale(1)";
          tip.box.innerHTML =
            '<span class="wch-tag route">Visitor</span>Customer viewed pricing';
        }
        if (tip.age > 1.8) {
          const count = Math.ceil(Math.min(1, (tip.age - 1.8) / 0.8) * firstLines[lineIndex].length);
          textNode.textContent = firstLines[lineIndex].slice(0, count);
        }
        if (tip.age > 2.9) {
          compose.style.opacity = "0";
        }
        if (tip.age > 3.75) {
          person.image.style.filter = "drop-shadow(0 0 14px rgba(79,70,229,.6))";
          person.el.classList.add("done");
          tip.box.innerHTML =
            '<span class="wch-tag plain">Question</span>What does pricing look like?';
        }
        if (tip.age > 6.7) {
          tip.box.style.transform = "scale(0)";
          person.state = "walk";
          person.el.classList.remove("done");
          person.image.style.filter =
            `blur(${Math.max(0, 1.8 - person.depth * 1.4).toFixed(2)}px) contrast(${(0.68 + person.depth * 0.32).toFixed(2)})`;
          person.el.style.zIndex = "";
          tip.person = null;
          compose.style.opacity = "1";
        }
        drawArc(width / 2, headX, headY, tip.age);
      });

      if (!reduced) frame = requestAnimationFrame((next) => {
        const delta = Math.min(0.25, (next - last) / 1000);
        last = next;
        tick(time + delta, delta);
      });
    };

    animate(root.querySelectorAll(".wch-kicker,.wch h1 .wch-word,.wch-lead,.wch-ctas"), {
      opacity: [0, 1],
      y: [18, 0],
      filter: ["blur(6px)", "blur(0px)"],
    }, {
      duration: 0.8,
      ease: [0.2, 0.7, 0.2, 1],
      delay: stagger(0.08),
    });
    animate(beacon, { scale: [0, 1] }, {
      type: "spring",
      stiffness: 300,
      damping: 16,
      delay: 0.6,
    });

    if (reduced) {
      tick(3.3, 0);
    } else {
      tick(0, 1 / 60);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      crowd.innerHTML = "";
      tips.forEach((tip) => tip.el.remove());
    };
  }, []);

  return (
    <div ref={ref} className="wch" aria-label="Trizen Dialog WhatsApp messaging hero">
      <style>{HERO_CSS}</style>
      <div className="wch-bg" aria-hidden="true">
        <i className="wch-b1" /><i className="wch-b2" /><i className="wch-b3" /><i className="wch-b4" />
        <div className="wch-dome" />
      </div>

      <div className="wch-copy">
        <span className="wch-kicker"><i />WhatsApp messaging for business</span>
        <h1 id="hero-heading">
          <span className="wch-word">WhatsApp</span>{" "}
          <span className="wch-word">communication,</span>
          <br />
          <em><span className="wch-word">made</span>{" "}<span className="wch-word">simple.</span></em>
        </h1>
        <p className="wch-lead">
          Manage WhatsApp templates, campaigns, and customer updates from one platform.
        </p>
        <div className="wch-ctas">
          <Link className="wch-btn wch-btn-primary" to={getStartedHref}>
            {getStartedLabel}
            <ArrowUpRight size={17} />
          </Link>
          <a className="wch-btn" href={salesHref}>
            <Mail size={16} />
            Talk to Sales
          </a>
        </div>
      </div>

      <div className="wch-crowd" aria-hidden="true" />
      <canvas className="wch-fx" aria-hidden="true" />
      <div className="wch-beacon" aria-hidden="true">
        <img src="/trizen-logo.png" alt="" width="40" height="40" loading="lazy" />
        <span className="wch-beacon-label">Dialog</span>
      </div>
      <div className="wch-compose" aria-hidden="true">
        <div className="wch-compose-cen">
          <div className="wch-compose-box">
            <span className="wch-compose-label" />
          </div>
        </div>
      </div>
    </div>
  );
}
