import art from "../assets/images/scene-6/art.js";
import { artwork, preload } from "../js/stage.js";
import { begin } from "../js/scene-kit.js";
import { line } from "../js/ui/props.js";
import { reduced } from "../js/animation-manager.js";
const { gsap } = globalThis;

const picture = artwork(art, new URL("../assets/images/scene-6/", import.meta.url));
export const load = () => Promise.all([preload(picture), document.fonts.load('1.5rem "La Belle Aurore"').catch(() => {})]);

export function createScene(root, { content, go, stars }) {
  const words = content.letter, { stage, talk, act, img, signal, touch, scene } = begin(root, picture, words.title);
  const button = (text, className, use) => { const b = Object.assign(document.createElement("button"), { type: "button", className, textContent: text }); b.addEventListener("click", use, { signal }); return b; };

  // The heading belongs on the paper here, not in the sky.
  const sheet = document.createElement("article"), text = document.createElement("div"), tools = document.createElement("div");
  sheet.className = "sheet"; text.className = "text"; tools.className = "tools"; text.tabIndex = 0; text.setAttribute("role", "group"); text.setAttribute("aria-label", words.title);
  const paragraphs = [...words.paragraphs, content.signature].filter(Boolean).map((t) => line(t));
  text.append(talk.heading, ...paragraphs);
  const plain = button(words.plain, "link", () => { const on = sheet.classList.toggle("plain"); plain.setAttribute("aria-pressed", on); }); plain.setAttribute("aria-pressed", false);
  const whole = button(words.whole, "link", () => { reading?.progress(1); });
  tools.append(whole, plain); sheet.append(text, tools); root.append(sheet);
  gsap.set(paragraphs, { opacity: 0 });
  let reading, leaving = false;

  // Each paragraph appears about when the one before has been read. A tap brings the next at once.
  function read() {
    gsap.set(paragraphs, { opacity: 0 });
    reading = gsap.timeline({ onComplete: finish });
    paragraphs.forEach((p, i) => {
      reading.addLabel(`p${i}`).call(() => act(() => { const over = p.offsetTop + p.offsetHeight + 24 - text.clientHeight; if (over > text.scrollTop) gsap.to(text, { scrollTop: over, duration: reduced() ? 0 : 1.1, ease: "sine.inOut", overwrite: true }); }))
        .to(p, { opacity: 1, duration: reduced() ? 0.2 : 1 }).to({}, { duration: i < paragraphs.length - 1 ? 0.5 + p.textContent.split(" ").length * 0.25 : 0.4 });
    });
  }
  text.addEventListener("click", () => { const next = reading?.nextLabel(); if (next) reading.play(next); }, { signal });
  function finish() {
    const hadFocus = document.activeElement === whole;
    const out = button(words.button, "button", () => act(leave)); whole.replaceWith(out);
    if (hadFocus) out.focus({ preventScroll: true });
    if (!reduced()) gsap.from(out, { opacity: 0, duration: 0.6 });
  }
  function leave() {
    if (leaving) return; leaving = true;
    if (reduced()) return go(7);
    gsap.timeline().to(sheet, { y: "60%", opacity: 0, duration: 0.7, ease: "power2.in" })
      .to(img("pane-left"), { scaleX: 0.08, transformOrigin: "0% 50%", duration: 0.9, ease: "power2.inOut" }, 0.4).to(img("pane-right"), { scaleX: 0.08, transformOrigin: "100% 50%", duration: 0.9, ease: "power2.inOut" }, "<")
      .call(() => go(7));
  }
  stars.hide(touch, "window", [150, 84], signal);

  return scene({
    enter() {
      const tl = gsap.timeline();
      if (reduced()) tl.from(sheet, { opacity: 0, duration: 0.2 });
      else {
        tl.from(sheet, { yPercent: 60, opacity: 0, duration: 1, ease: "power3.out" }, 0);
        gsap.to(img("fire"), { scaleY: 1.08, scaleX: 0.97, transformOrigin: "50% 100%", duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: -1 });
        gsap.to(stage.plane("hearth").lights, { opacity: "-=0.18", duration: 1.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
      }
      return tl.call(() => act(read));
    },
  });
}
