/* Барсик-подсказка: выглядывает из-за правого края экрана, изо рта идёт пар,
   из пара появляется облачко «Могу подсказать!» со ссылкой.
   Показывается только на широких экранах (компьютер).
   Убрать: удалить этот файл, barsik-peek.webp и строку <script src="hint.js"> в index.html. */
(() => {
  const HINT_URL = "https://basmaprint.kg/docs";   // куда ведёт облачко
  const TEXT = {
    ru: "Могу подсказать!",
    ky: "Жардам берейинби?",
    en: "Need a hint?"
  };
  const CLOSE = { ru: "Скрыть Барсика", ky: "Барсикти жашыруу", en: "Hide Barsik" };

  // пропорции картинки barsik-peek.webp (446×720)
  const RATIO = 446 / 720;     // ширина / высота
  const CUT = 0.8967;          // где тело «уходит» за край (доля ширины)
  const MOUTH_X = 0.545, MOUTH_Y = 0.415;

  try { if (sessionStorage.getItem("peekHidden") === "1") return; } catch (e) {}

  const css = document.createElement("style");
  css.textContent = `
  .peek{--h:clamp(190px,30vh,290px);--w:calc(var(--h) * ${RATIO});
    position:fixed;right:0;bottom:2vh;width:var(--w);height:var(--h);z-index:50;pointer-events:none;
    transform:translateX(110%);transition:transform .8s cubic-bezier(.2,1.3,.4,1)}
  .peek.in{transform:translateX(0)}
  .peek-rail{position:absolute;top:-14px;bottom:-14px;right:0;width:calc(var(--w) * ${(1 - CUT).toFixed(4)});
    background:var(--navy,#0b1f4b);border-radius:12px 0 0 12px}
  .peek-img{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(-4px 6px 10px rgba(11,31,75,.25));
    transform-origin:100% 60%;animation:peekBob 5s ease-in-out infinite}
  @keyframes peekBob{0%,100%{transform:rotate(0)}50%{transform:rotate(-2deg)}}
  .peek-mouth{position:absolute;left:calc(var(--w) * ${MOUTH_X});top:calc(var(--h) * ${MOUTH_Y});width:0;height:0}
  .puff{position:absolute;left:0;top:0;border-radius:50%;background:#fff;border:2px solid var(--navy,#0b1f4b);
    opacity:0;transform:translate(-50%,-50%) scale(.3)}
  .peek.talk .puff{animation:puff 1.6s ease-out forwards}
  .peek.talk .puff:nth-child(1){width:11px;height:11px;--tx:-50px;--ty:2px;animation-delay:0s}
  .peek.talk .puff:nth-child(2){width:16px;height:16px;--tx:-72px;--ty:-18px;animation-delay:.25s}
  .peek.talk .puff:nth-child(3){width:22px;height:22px;--tx:-94px;--ty:-42px;animation-delay:.5s}
  @keyframes puff{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}
    35%{opacity:0}55%{opacity:1}
    100%{opacity:1;transform:translate(calc(-50% + var(--tx)),calc(-50% + var(--ty))) scale(1)}}
  .peek-bubble{position:absolute;right:calc(var(--w) * ${(1 - MOUTH_X).toFixed(4)} + 96px);bottom:calc(var(--h) * ${(1 - MOUTH_Y).toFixed(4)} + 40px);
    pointer-events:auto;display:block;white-space:nowrap;text-decoration:none;color:var(--ink,#111);
    font:800 14px/1.2 Manrope,system-ui,sans-serif;background:#fff;border:2.5px solid var(--navy,#0b1f4b);
    border-radius:22px;padding:10px 16px;box-shadow:0 5px 0 var(--navy,#0b1f4b);
    opacity:0;transform:scale(.3);transform-origin:100% 100%;transition:opacity .3s,transform .45s cubic-bezier(.2,1.6,.4,1)}
  .peek.talk .peek-bubble{opacity:1;transform:scale(1);transition-delay:.85s}
  .peek-bubble:hover{transform:scale(1.05) rotate(-2deg)!important}
  .peek-bubble small{display:block;font-weight:600;font-size:12px;opacity:.6;margin-top:3px}
  .peek-x{position:absolute;top:-10px;right:-10px;width:24px;height:24px;border-radius:50%;border:2px solid var(--navy,#0b1f4b);
    background:#fff;font:800 13px/1 Manrope,system-ui,sans-serif;cursor:pointer;color:var(--navy,#0b1f4b);padding:0}
  @media (max-width:1099px){.peek{display:none}}
  @media (prefers-reduced-motion:reduce){.peek,.peek-img,.puff,.peek-bubble{animation:none!important;transition:none!important}
    .peek{transform:none}.peek .puff{opacity:1;transform:translate(calc(-50% + var(--tx,0px)),calc(-50% + var(--ty,0px)))}}
  `;
  document.head.appendChild(css);

  const box = document.createElement("div");
  box.className = "peek";
  box.innerHTML = `
    <div class="peek-rail"></div>
    <img class="peek-img" src="barsik-peek.webp" alt="" width="446" height="720">
    <div class="peek-mouth"><span class="puff"></span><span class="puff"></span><span class="puff"></span></div>
    <a class="peek-bubble" href="${HINT_URL}"><span class="peek-text"></span>
      <button type="button" class="peek-x" aria-label="">×</button></a>`;
  document.body.appendChild(box);

  const textEl = box.querySelector(".peek-text");
  const xBtn = box.querySelector(".peek-x");
  const lang = () => (TEXT[document.documentElement.lang] ? document.documentElement.lang : "ru");
  const setText = () => { textEl.textContent = TEXT[lang()]; xBtn.setAttribute("aria-label", CLOSE[lang()]); };
  setText();
  new MutationObserver(setText).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  xBtn.addEventListener("click", e => {
    e.preventDefault(); e.stopPropagation();
    box.classList.remove("in", "talk");
    try { sessionStorage.setItem("peekHidden", "1"); } catch (err) {}
    setTimeout(() => box.remove(), 900);
  });

  // сценарий: выглянул → пар → облачко; пар повторяется каждые 7 секунд
  const talk = () => { box.classList.remove("talk"); void box.offsetWidth; box.classList.add("talk"); };
  setTimeout(() => box.classList.add("in"), 900);
  setTimeout(talk, 1900);
  setInterval(() => {
    const puffs = box.querySelectorAll(".puff");
    puffs.forEach(p => { p.style.animation = "none"; void p.offsetWidth; p.style.animation = ""; });
  }, 7000);
})();
