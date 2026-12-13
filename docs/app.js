import { books } from "./books.js";
const $ = (s) => document.querySelector(s),
  main = $("main");
function load() {
  try {
    return JSON.parse(localStorage.getItem("lq1"));
  } catch {
    return null;
  }
}
const data = load() || {
  lang: 0,
  mode: "both",
  words: [],
  progress: {},
};
const save = () => {
  try {
    localStorage.setItem("lq1", JSON.stringify(data));
  } catch {
    if (!$("#temporary"))
      document.body.insertAdjacentHTML(
        "afterbegin",
        '<small id="temporary">Sessão temporária · Temporary session</small>',
      );
  }
};
const sheets = ["tales.png", "manga.png"];
const t = (pt, en) => (data.lang ? en : pt);
let filter = "all",
  local = [],
  localIndex = 0;
const art = (i, j = 0) =>
  `<div class="art" role="img" aria-label="${books[i][5 + j][data.lang ? 0 : 1]}" style="--sheet:url(${sheets[i < 4 ? 0 : 1]});--x:${0.5 + j * 49.5}%;--y:${0.35 + (i % 4) * 33.1}%"></div>`;
const button = (id, s) => `<button id="${id}">${s}</button>`;
const title = (i) => books[i][data.lang];
function speak(line, lang = "en-US") {
  if (!window.speechSynthesis)
    return alert(t("Áudio indisponível", "Audio unavailable"));
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(line);
  u.lang = lang;
  u.rate = 0.82;
  u.onerror = (e) => {
    if (!["interrupted", "canceled"].includes(e.error))
      alert(
        t(
          "Verifique as vozes instaladas no dispositivo.",
          "Check the voices on your device.",
        ),
      );
  };
  speechSynthesis.speak(u);
}
function home() {
  const i = data.last ?? 0,
    b = books[i],
    n = data.progress[i] ?? 0;
  main.innerHTML = `<section class="hero"><div class="intro"><small>${n < 3 && data.last != null ? t("Continue lendo", "Keep reading") : t("Destaque", "Featured")} &nbsp; / &nbsp; ${b[4]} · ${b[2 + data.lang]}</small><h1>${title(i)}</h1><p>${b[1 - data.lang]}</p><a class="btn cta" href="#read/${i}/${n % 3}">${n > 0 && n < 3 ? t("Continuar", "Continue") : t("Ler agora", "Read now")} →</a></div><div class="cover">${art(i)}</div></section>
 <div class=row><h2>${t("Na estante", "On the shelf")}</h2><div class=tools><button aria-label="${t("Anterior", "Previous")}" id=prev>←</button><button aria-label="${t("Próximo", "Next")}" id=next>→</button></div></div>
 <div class=filters></div><div class=shelf></div>
 <details><summary>${t("Meu vocabulário", "My vocabulary")} · ${data.words.length}</summary>${
   data.words
     .map((k) => {
       const [i, j] = k.split("-").map(Number),
         p = books[i][5 + j];
       return `<p><a href="#read/${i}/${j}"><b>${p[2]}</b> — ${p[3]}</a></p>`;
     })
     .join("") ||
   `<p>${t("Salve expressões durante a leitura.", "Save phrases as you read.")}</p>`
 }</details>
 <details><summary>${t("Outras obras e páginas pessoais", "Other works and personal pages")}</summary><p><a href="https://www.harrypotter.com/">Harry Potter ↗</a> · <a href="https://www.tolkienestate.com/">${t("O Senhor dos Anéis", "The Lord of the Rings")} ↗</a></p><p>${t("Links oficiais. Para ler suas próprias páginas, escolha imagens autorizadas em ordem numérica. Elas ficam só neste aparelho, sem tradução automática.", "Official links. Choose authorized images in numerical order. They stay on this device, without automatic translation.")}</p><input type=file id=files multiple accept="image/png,image/jpeg,image/webp"></details>
 <footer>${t("Oito histórias curtas ilustradas com IA. Benjamin Button é uma adaptação livre do conto de F. Scott Fitzgerald (1922). Demais histórias originais. Níveis de inglês aproximados.", "Eight AI-illustrated short stories. Benjamin Button is freely adapted from the 1922 story by F. Scott Fitzgerald. All other stories are original. English levels are approximate.")}</footer>`;
  const filters = [
    ["all", t("Todos", "All")],
    ["comic", t("Quadrinhos", "Comics")],
    ["manga", t("Mangás", "Manga")],
    ...["A1", "A2", "B1"].map((x) => [x, x]),
    ...books.map((b, i) => ["genre" + i, b[2 + data.lang]]),
  ];
  function shelf() {
    $(".filters").innerHTML = filters
      .map(
        ([k, v]) =>
          `<button data-f="${k}" class="${k === filter ? "active" : ""}">${v}</button>`,
      )
      .join("");
    $(".shelf").innerHTML = books
      .map((b, i) => {
        if (
          !["all", i < 4 ? "comic" : "manga", b[4], "genre" + i].includes(
            filter,
          )
        )
          return "";
        const pos = data.progress[i] || 0;
        return `<a class=card href="#read/${i}/${pos % 3}">${art(i).replace("</div>", `<small>${b[4]} · ${i < 4 ? "HQ" : "MANGA"}</small></div>`)}<h3>${title(i)}</h3><p>${b[2 + data.lang]} · ${pos === 3 ? t("Lido", "Read") : pos ? pos + 1 + "/3" : t("3 quadros", "3 panels")}</p></a>`;
      })
      .join("");
    $(".shelf").scrollLeft = 0;
  }
  shelf();
  $(".filters").onclick = (e) => {
    if (e.target.dataset.f) {
      filter = e.target.dataset.f;
      shelf();
    }
  };
  for (const [k, d] of [
    ["prev", -1],
    ["next", 1],
  ])
    $("#" + k).onclick = () => {
      const s = $(".shelf");
      s.scrollBy({
        left: d * ($(".card").offsetWidth + 16),
        behavior: "smooth",
      });
    };
  $("#files").onchange = (e) => {
    local.forEach(URL.revokeObjectURL);
    local = Array.from(e.target.files)
      .sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { numeric: true }),
      )
      .map((f) => URL.createObjectURL(f));
    if (local.length) {
      localIndex = 0;
      location.hash = "local";
    }
  };
}
function reader(i, j) {
  const b = books[i],
    p = b[j + 5],
    k = i + "-" + j;
  data.last = i;
  data.progress[i] = j;
  save();
  main.innerHTML = `<section class=reader><div class=row><a href="#" class=btn>← ${t("Estante", "Shelf")}</a><small>${b[4]} · ${j + 1} / 3</small></div><h2>${title(i)}</h2>
 <div class=row><strong id=caption-label>${t("Legendas", "Captions")}</strong>${button("audio", "▷ " + t("Ouvir", "Listen"))}</div>
 <div id=mode role=group aria-labelledby=caption-label>
 ${[["both",t("Ambos","Both")],["pt","Português (BR)"],["en","English"]].map(([value,label])=>`<button data-mode="${value}" aria-pressed="${data.mode===value}">${label}</button>`).join("")}
 </div>
 <article class=panel>${art(i, j)}<div class=text><p class=caption lang="${data.mode === "pt" ? "pt-BR" : "en"}">${p[data.mode === "pt" ? 1 : 0]}</p>${data.mode === "both" ? "" : button("show", t("Ver tradução", "Show translation"))}<p id=translation lang="${data.mode === "pt" ? "en" : "pt-BR"}" ${data.mode === "both" ? "" : "hidden"}>${p[data.mode === "pt" ? 0 : 1]}</p></div></article>
 <div class=row><button id=prev ${j ? "" : "disabled"}>← ${t("Voltar", "Back")}</button><button class=solid id=next>${j < 2 ? t("Próximo", "Next") : t("Revisar", "Review")} →</button></div>
 <div class=note><small>${t("Expressão do quadro", "Panel vocabulary")}</small><p class=word><b>${p[2]}</b> · ${p[3]}</p></div><div class=tools>${button("term", "▷ " + p[2])}${button("save", "")}</div></section>`;
  $("#mode").onclick = (e) => {
    const mode = e.target.dataset.mode;
    if (!mode) return;
    window.speechSynthesis?.cancel();
    data.mode = mode;
    reader(i, j);
    $('#mode [aria-pressed=true]').focus({preventScroll:true});
  };
  if ($("#show"))
    $("#show").onclick = (e) => {
      const line = $("#translation");
      line.hidden = !line.hidden;
      e.target.textContent = line.hidden
        ? t("Ver tradução", "Show translation")
        : t("Ocultar tradução", "Hide translation");
    };
  $("#audio").onclick = () =>
    data.mode === "pt" ? speak(p[1], "pt-BR") : speak(p[0]);
  $("#term").onclick = () => speak(p[2]);
  const label = () =>
    ($("#save").textContent = data.words.includes(k)
      ? t("✓ Salvo", "✓ Saved")
      : t("+ Salvar", "+ Save"));
  label();
  $("#save").onclick = () => {
    data.words = data.words.includes(k)
      ? data.words.filter((x) => x !== k)
      : [...data.words, k];
    save();
    label();
  };
  $("#prev").onclick = () => (location.hash = "read/" + i + "/" + (j - 1));
  $("#next").onclick = () =>
    (location.hash = j === 2 ? "quiz/" + i : "read/" + i + "/" + (j + 1));
}
function quiz(i) {
  data.progress[i] = 3;
  save();
  let step = 0;
  function ask() {
    const choices = books[i].slice(5),
      p = choices[step];
    main.innerHTML = `<section class=reader><h2>${title(i)}</h2><div class=quiz><small>${t("Revisão", "Review")} · ${step + 1}/3</small><p>${t("O que significa", "What does")} <b>${p[2]}</b>${t("?", " mean?")}</p><div class=tools>${choices
      .map((a, x) => [a[3], x])
      .sort(() => Math.random() - 0.5)
      .map(([word, x]) => `<button data-x="${x}">${word}</button>`)
      .join(
        "",
      )}</div><p aria-live=polite id=result></p></div><a href="#">← ${t("Estante", "Shelf")}</a></section>`;
    $(".quiz .tools").onclick = (e) => {
      if (!e.target.dataset.x) return;
      if (+e.target.dataset.x !== step) {
        $("#result").textContent = t("Tente outra vez.", "Try again.");
        return;
      }
      if (++step < 3) ask();
      else
        $(".quiz").innerHTML =
          `<h2>${t("Muito bem!", "Well done!")}</h2><p>${t("Três expressões revisadas.", "Three phrases reviewed.")}</p><a class=btn href="#read/${(i + 1) % 8}/0">${t("Próxima história", "Next story")} →</a>`;
    };
  }
  ask();
}
function render() {
  window.speechSynthesis?.cancel();
  document.documentElement.lang = t("pt-BR", "en");
  $("#lang").textContent = t("PT → EN", "EN → PT");
  const [page, a, c] = location.hash.slice(1).split("/");
  if (page === "local" && local.length) {
    main.innerHTML = `<section class=reader><div class=row><a href="#">← ${t("Estante", "Shelf")}</a>${button("prev", "←")} ${localIndex + 1}/${local.length} ${button("next", "→")}</div><img class=local src="${local[localIndex]}" alt=""></section>`;
    $("#prev").onclick = () => {
      if (localIndex) {
        localIndex--;
        render();
      }
    };
    $("#next").onclick = () => {
      if (localIndex < local.length - 1) {
        localIndex++;
        render();
      }
    };
  } else if (page === "read" && /^[0-7]$/.test(a) && /^[0-2]$/.test(c))
    reader(+a, +c);
  else if (page === "quiz" && /^[0-7]$/.test(a)) quiz(+a);
  else home();
  scrollTo(0, 0);
}
$("#lang").onclick = () => {
  data.lang = 1 - data.lang;
  save();
  render();
};
onhashchange = render;
onkeydown = (e) => {
  if (
    e.target.tagName !== "SELECT" &&
    ["ArrowLeft", "ArrowRight"].includes(e.key)
  )
    $(e.key === "ArrowLeft" ? "#prev" : "#next")?.click();
};
render();
