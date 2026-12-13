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
// The original three panels are now embedded in longer stories.
if (!data.catalogVersion) {
  const remap = (i, j) => (i === 2 ? [0, 4, 7] : [1, 3, 6])[j] ?? 0;
  data.words = data.words.map((key) => {
    const [i, j] = key.split("-").map(Number);
    return i + "-" + remap(i, j);
  });
  for (const i of Object.keys(data.progress))
    data.progress[i] = data.progress[i] === 3 ? 9 : remap(+i, data.progress[i]);
  data.catalogVersion = 2;
  save();
}
const sheets = ["tales.webp", "manga.webp"];
const t = (pt, en) => (data.lang ? en : pt);
let filter = data.filter || "all",
  local = [],
  localIndex = 0;
const covers = [
  "atlas0.webp",
  "atlas1.webp",
  "atlas2.webp",
  "atlas3.webp",
  "atlas4.webp",
  "atlas5.webp",
  "atlas6.webp",
  "atlas7.webp",
];
function art(i, j = 0) {
  const g = genre(i);
  const slot = i < 8 ? 0 : ((i - 8) % 19) + 1;
  let sheet = covers[g],
    x = slot % 4,
    y = Math.floor(slot / 4),
    cols = 4,
    rows = 5;
  if (i < 8) {
    sheet = sheets[i < 4 ? 0 : 1];
    cols = 3;
    rows = 4;
    x = (i === 2 ? [0, 0, 0, 0, 1, 1, 1, 2, 2] : [0, 0, 0, 1, 1, 1, 2, 2, 2])[
      j
    ];
    y = i % 4;
  }
  if (i === 0) {
    sheet = "bridge.webp";
    rows = cols = 3;
    x = j % 3;
    y = Math.floor(j / 3);
  }
  const size = 1.045;
  const offset = (index, count) =>
    (100 * (index * size + (size - 1) / 2)) / (count * size - 1);
  return `<div class="art" role="img" aria-label="${title(i).replaceAll('"', "&quot;")}" style="--sheet:url(${sheet});background-size:${cols * size * 100}% ${rows * size * 100}%;--x:${offset(x, cols)}%;--y:${offset(y, rows)}%"></div>`;
}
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
const levels = [
  ["all", "Todas", "All", ""],
  ["basic", "Básico", "Basic", "A1 · A2"],
  ["middle", "Intermediário", "Intermediate", "B1 · B2"],
  ["advanced", "Avançado", "Advanced", "C1"],
];
const group = (b) => ({ A: "basic", B: "middle", C: "advanced" })[b[4][0]];
const lengthOf = (i) => books[i].length - 5;
const sources = [
  "F. Scott Fitzgerald · The Curious Case of Benjamin Button",
  "Esopo · The Tortoise and the Hare",
  "Esopo · The Lion and the Mouse",
  "Esopo · The Crow and the Pitcher",
  "Esopo · The Fox and the Grapes",
  "Esopo · The Ant and the Grasshopper",
  "Esopo · The Town Mouse and the Country Mouse",
  "Hans Christian Andersen · The Ugly Duckling",
  "Hans Christian Andersen · The Emperor’s New Clothes",
  "Little Red Riding Hood",
  "Cinderella",
  "Lewis Carroll · Alice’s Adventures in Wonderland",
  "Carlo Collodi · Pinocchio",
  "J. M. Barrie · Peter Pan",
  "Herman Melville · Moby-Dick",
  "Bram Stoker · Dracula",
  "Mary Shelley · Frankenstein",
  "Homero · The Odyssey",
  "Jane Austen · Pride and Prejudice",
  "Oscar Wilde · The Picture of Dorian Gray",
];
function sourceNote(i) {
  if (genre(i) !== 2) return "";
  return `<p class="muted">${t("Reconto livre inspirado em", "Freely retold from")} ${sources[i === 2 ? 0 : ((i - 8) % 19) + 1]}</p>`;
}
const genre = (i) => (i < 8 ? i : Math.floor((i - 8) / 19));
const format = (i) => (genre(i) < 4 ? "comic" : "manga");
const matching = () =>
  books
    .map((_, i) => i)
    .filter(
      (i) =>
        (!data.level ||
          data.level === "all" ||
          group(books[i]) === data.level) &&
        ["all", format(i), "genre" + genre(i)].includes(filter),
    );
function nextStory(i) {
  const ids = matching().filter((id) => genre(id) === genre(i));
  return ids.length ? ids[(ids.indexOf(i) + 1) % ids.length] : matching()[0];
}
let query = "";
const normalizeTitle = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const titles = books.map((b) => b.slice(0, 2).map(normalizeTitle));
function setupSearch() {
  const input = $("#search");
  const cards = [...document.querySelectorAll(".card")];
  const rails = [...document.querySelectorAll(".rail")];
  input.value = query;
  const update = () => {
    query = input.value;
    const terms = normalizeTitle(query).split(" ").filter(Boolean);
    const active = Boolean(query.trim());
    main.classList.toggle("searching", active);
    $("#clear").hidden = !query;
    let count = 0;
    for (const card of cards) {
      const names = titles[card.dataset.book];
      card.hidden =
        active &&
        (!terms.length ||
          !terms.every((term) => names.some((name) => name.includes(term))));
      if (!card.hidden) count++;
    }
    for (const rail of rails) {
      const size = rail.querySelectorAll(".card:not([hidden])").length;
      rail.hidden = !size;
      rail.querySelector("small").textContent = size;
    }
    $("#total").textContent =
      count +
      " " +
      (count === 1 ? t("história", "story") : t("histórias", "stories"));
    $("#empty").hidden = count !== 0;
  };
  input.oninput = update;
  $("#clear").onclick = () => {
    input.value = "";
    update();
    input.focus();
  };
  input.onkeydown = (e) => {
    if (e.key === "Escape") $("#clear").click();
    if (e.key === "Enter" && !e.isComposing) input.blur();
  };
  update();
}
function home() {
  const ids = matching();
  const i = ids.includes(data.last) ? data.last : ids[0],
    b = books[i],
    n = data.progress[i] ?? 0;
  const filters = [
    ["all", t("Todos os gêneros", "All genres")],
    ["comic", t("Quadrinhos", "Comics")],
    ["manga", t("Mangás", "Manga")],
    ...books.slice(0, 8).map((b, i) => ["genre" + i, b[2 + data.lang]]),
  ];
  main.innerHTML = `<nav class="levels" aria-label="${t("Nível de inglês", "English level")}">${levels.map(([key, pt, en, desc]) => `<button data-level="${key}" aria-pressed="${key === (data.level || "all")}">${t(pt, en)}<span>${desc || t("Acervo completo", "Full library")}</span></button>`).join("")}</nav>
 <div role="search" class="searchbox">
 <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
 <input id="search" type="search" enterkeyhint="search" aria-label="${t("Buscar título em português ou inglês", "Search titles in Portuguese or English")}" placeholder="${t("Buscar título em português ou inglês", "Search titles in English or Portuguese")}">
 <button id="clear" aria-label="${t("Limpar busca", "Clear search")}" hidden>×</button></div>
 <section class="hero"><div class="intro"><small>${n < lengthOf(i) && i === data.last ? t("Continue lendo", "Keep reading") : t("Destaque", "Featured")} &nbsp; / &nbsp; ${b[4]} · ${b[2 + data.lang]}</small><h1>${title(i)}</h1><p>${b[1 - data.lang]}</p><a class="btn cta" href="#read/${i}/${n % lengthOf(i)}">${n > 0 && n < lengthOf(i) ? t("Continuar", "Continue") : t("Ler agora", "Read now")} →</a></div><div class="cover">${art(i)}</div></section>
 <div class=row><h2 id=total aria-live=polite>${ids.length} ${t("histórias", "stories")}</h2><a href="#words" id=wordlink>${t("Vocabulário", "Vocabulary")} · ${data.words.filter((k) => ids.includes(+k.split("-")[0])).length}</a></div>
 <div class=filters>${filters.map(([k, v]) => `<button data-f="${k}" aria-pressed="${k === filter}" class="${k === filter ? "active" : ""}">${v}</button>`).join("")}</div>
 <p id=empty hidden>${t("Nenhum título encontrado. Tente outra palavra ou selecione Todas para buscar no acervo completo.", "No titles found. Try another word or select All to search the entire library.")}</p>
 ${[...new Set(ids.map(genre))]
   .map((g) => {
     const row = ids.filter((id) => genre(id) === g);
     const heading = books[g][2 + data.lang];
     return `<section class=rail><div class=row><h2>${heading} <small>${row.length}</small></h2><div class=tools>
 <button aria-label="${t("Anterior", "Previous")} · ${heading}" data-dir="-1">←</button>
 <button aria-label="${t("Próximo", "Next")} · ${heading}" data-dir="1">→</button></div></div>
 <div class=shelf>${row
   .map((i) => {
     const b = books[i],
       pos = data.progress[i] || 0,
       count = lengthOf(i);
     return `<a class=card data-book="${i}" data-cefr="${b[4]}" href="#read/${i}/${pos % count}">${art(i).replace("</div>", `<small>${b[4]} · ${format(i) === "comic" ? "HQ" : "MANGA"}</small></div>`)}<h3>${title(i)}</h3><p class=alternate>${b[1 - data.lang]}</p><p>${b[2 + data.lang]} · ${pos === count ? t("Lido", "Read") : pos ? pos + 1 + "/" + count : count + t(" quadros", " panels")}</p></a>`;
   })
   .join("")}</div></section>`;
   })
   .join("")}
 <details id=words><summary>${t("Meu vocabulário", "My vocabulary")} · ${data.words.filter((k) => ids.includes(+k.split("-")[0])).length}</summary>${
   data.words
     .filter((k) => ids.includes(+k.split("-")[0]))
     .map((k) => {
       const [i, j] = k.split("-").map(Number),
         p = books[i][5 + j];
       return `<p><a href="#read/${i}/${j}"><b>${p[2]}</b> — ${p[3]}</a></p>`;
     })
     .join("") ||
   `<p>${t("Salve expressões durante a leitura.", "Save phrases as you read.")}</p>`
 }</details>
 <details><summary>${t("Outras obras e páginas pessoais", "Other works and personal pages")}</summary><p><a href="https://www.harrypotter.com/">Harry Potter ↗</a> · <a href="https://www.tolkienestate.com/">${t("O Senhor dos Anéis", "The Lord of the Rings")} ↗</a></p><p>${t("Links oficiais. Para ler suas próprias páginas, escolha imagens autorizadas em ordem numérica. Elas ficam só neste aparelho, sem tradução automática.", "Official links. Choose authorized images in numerical order. They stay on this device, without automatic translation.")}</p><input type=file id=files multiple accept="image/png,image/jpeg,image/webp"></details>
 <footer>${t("Níveis de leitura estimados. A dificuldade considera o vocabulário e a estrutura das frases.", "Reading levels are estimates based on vocabulary and sentence structure.")}</footer>`;
  setupSearch();
  $(".levels").onclick = (e) => {
    const key = e.target.closest("button")?.dataset.level;
    if (!key) return;
    data.level = key;
    if (key === "all") data.filter = filter = "all";
    save();
    home();
    $(".levels [aria-pressed=true]").focus({ preventScroll: true });
  };
  $(".filters").onclick = (e) => {
    if (!e.target.dataset.f) return;
    const offset = $(".filters").scrollLeft;
    data.filter = filter = e.target.dataset.f;
    save();
    home();
    $(".filters").scrollLeft = offset;
    $(".filters .active").focus({ preventScroll: true });
  };
  $("#wordlink").onclick = (e) => {
    e.preventDefault();
    $("#words").open = true;
    $("#words").scrollIntoView();
  };
  document.querySelectorAll("[data-dir]").forEach(
    (el) =>
      (el.onclick = () => {
        const shelf = el.closest(".rail").querySelector(".shelf");
        shelf.scrollBy({
          left:
            Number(el.dataset.dir) *
            (shelf.querySelector(".card").offsetWidth + 16),
          behavior: "smooth",
        });
      }),
  );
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
function fullStory(i) {
  const pages = books[i].slice(5);
  const pt = data.mode === "pt";
  return `<details id=continuous>
    <summary>${t("Ler a história inteira", "Read the whole story")}</summary>
    <div class=story>${pages
      .map(
        (p, k) => `
      <div class=passage>
        <div class=row><a href="#read/${i}/${k}">${t("Quadro", "Panel")} ${k + 1}</a>
          <button data-audio="${k}">▷ ${t("Ouvir", "Listen")}</button>
        </div>
        <p lang="${pt ? "pt-BR" : "en"}">${pt ? p[1] : p[0]}</p>
        ${data.mode === "both" ? `<p lang="pt-BR" class=second>${p[1]}</p>` : ""}
      </div>`,
      )
      .join("")}
      <a class="btn solid" href="#quiz/${i}">${t("Revisar expressões", "Review phrases")} →</a>
    </div>
  </details>`;
}
const horizontal = matchMedia("(orientation: landscape)");
horizontal.addEventListener("change", () => {
  if (document.body.classList.contains("reading")) {
    const open = $("#continuous")?.open;
    render();
    if (open && $("#continuous")) $("#continuous").open = true;
  }
});

function spread(index, total) {
  const stride = horizontal.matches ? 2 : 1;
  const start = index - (index % stride);
  const end = Math.min(total, start + stride);
  return {
    start,
    end,
    stride,
    pages: Array.from({ length: end - start }, (_, k) => k + start),
  };
}
function sizeBar() {
  return `<div class="book-controls"><a href="#" class="btn leave">← ${t("Voltar", "Back")}</a>
 <label for="scale">${t("Tamanho dos botões", "Button size")} <output id="amount"></output>
 <input id="scale" type="range" min="36" max="64" step="2" value="${data.buttonSize || 46}"></label></div>`;
}
function bindSize() {
  const input = $("#scale");
  function apply() {
    const value = input.valueAsNumber;
    $(".magazine").style.setProperty("--size", value + "px");
    $("#amount").textContent = Math.round((value / 46) * 100) + "%";
  }
  apply();
  input.oninput = apply;
  input.onchange = () => {
    data.buttonSize = input.valueAsNumber;
    save();
  };
}
function openBook(info, total, content, personal = false) {
  const last = info.end === total;
  const review = last && !personal;
  const prev = t("Página anterior", "Previous page");
  const next = review
    ? t("Revisar", "Review")
    : t("Próxima página", "Next page");
  return `<div class=spread>
 ${content}
 ${info.stride === 2 && info.pages.length === 1 ? `<div class="leaf endpaper"><strong>${t("Fim", "The end")}</strong></div>` : ""}
 <button class=edge id=prev aria-label="${prev}" title="${prev}" ${info.start === 0 ? "disabled" : ""}>‹</button>
 <button class=edge id=next aria-label="${next}" title="${next}" ${last && personal ? "disabled" : ""}><span class=sr>${next}</span>${review ? "✓" : "›"}</button></div>`;
}
function segments(text) {
  const parts = text.includes("“")
    ? text.split(/“([^”]+)”/)
    : text.split(/(?:^|\s+)—\s+/);
  return parts
    .map((s, k) => ({
      line: s.trim().replace(/^[,;]\s*/, ""),
      speech: k % 2 === 1,
    }))
    .filter((x) => x.line);
}
function lettering(primary, other, both) {
  const first = segments(primary),
    second = segments(other);
  const paired =
    both &&
    first.length === second.length &&
    first.every((x, n) => x.speech === second[n].speech);
  let speakers = 0;
  const html = first
    .map(({ line, speech }, n) => {
      const style = speech
        ? speakers++ % 2
          ? "bubble reply"
          : "bubble"
        : "narration";
      return `<span class="${style}">${line}${paired ? `<span class=gloss lang=pt-BR>${second[n].line}</span>` : ""}</span>`;
    })
    .join("");
  return { html, paired };
}
function leaf(i, idx, first) {
  const page = books[i][idx + 5],
    pt = data.mode === "pt",
    both = data.mode === "both";
  const a = page[pt ? 1 : 0],
    b = page[pt ? 0 : 1];
  const { html, paired } = lettering(a, b, both);
  return `<article class="leaf" data-page="${idx}" aria-label="${t("Página", "Page")} ${idx + 1}">
 <div class="scene">${art(i, idx)}<span class=folio>${idx + 1}</span></div>
 <div class=script><div class=caption lang="${pt ? "pt-BR" : "en"}">${html}</div>
 ${paired ? "" : `<div class=translated ${first ? "id=translation" : ""} lang="${pt ? "en" : "pt-BR"}" ${both ? "" : "hidden"}>${lettering(b, a, false).html}</div>`}
 </div></article>`;
}
function reader(i, j) {
  document.body.classList.add("reading");
  const b = books[i],
    total = lengthOf(i),
    info = spread(j, total);
  data.last = i;
  data.progress[i] = j;
  save();
  const pt = data.mode === "pt";
  const range = info.pages.map((x) => x + 1).join("–");
  main.innerHTML = `<section class="reader magazine">
 <div class=booktitle><h2>${title(i)}</h2><small>${range} / ${total}</small></div>
 <section id=single>
 ${openBook(info, total, info.pages.map((idx, k) => leaf(i, idx, !k)).join(""))}
 </section>
 ${sizeBar()}
 <div class=readingTools>
 <div id=mode role=group aria-label="${t("Legendas", "Captions")}">
 ${[
   ["both", t("Ambos", "Both")],
   ["pt", "Português (BR)"],
   ["en", "English"],
 ]
   .map(
     ([value, label]) =>
       `<button data-mode="${value}" aria-pressed="${data.mode === value}">${label}</button>`,
   )
   .join("")}
 </div>
 <div class=tools>${button("audio", "▷ " + t("Ouvir", "Listen"))}${data.mode === "both" ? "" : button("show", t("Ver tradução", "Show translation"))}
 ${info.end === total ? `<a class="btn solid" href="#quiz/${i}">${t("Revisar", "Review")} →</a>` : ""}</div></div>
 ${fullStory(i)}
 <div class=steps>${b
   .slice(5)
   .map(
     (_, idx) =>
       `<a aria-label="${t("Página", "Page")} ${idx + 1}" ${idx === j ? 'aria-current="step"' : ""} class="${idx < info.end ? "filled" : ""}" href="#read/${i}/${idx}"></a>`,
   )
   .join("")}</div>
 ${info.pages
   .map((idx, k) => {
     const p = b[idx + 5];
     return `<div class=study><small>${t("Página", "Page")} ${idx + 1}</small><div class=tools><button data-term="${idx}">▷ ${p[2]}</button><span>${p[3]}</span><button ${k ? "" : "id=save"} data-save="${idx}"></button></div></div>`;
   })
   .join("")}
 ${sourceNote(i)}
 </section>`;
  bindSize();
  const continuous = $("#continuous");
  continuous.ontoggle = () => {
    $("#single").hidden = continuous.open;
    $("#audio").parentElement.hidden = continuous.open;
  };
  continuous.onclick = (e) => {
    const idx = e.target.dataset.audio;
    if (idx !== undefined)
      speak(b[5 + Number(idx)][pt ? 1 : 0], pt ? "pt-BR" : "en-US");
    if (e.target.hash === location.hash) {
      continuous.open = false;
      scrollTo(0, 0);
    }
  };
  $("#mode").onclick = (e) => {
    const mode = e.target.dataset.mode;
    if (!mode) return;
    window.speechSynthesis?.cancel();
    data.mode = mode;
    reader(i, j);
    $("#continuous").open = continuous.open;
    $("#mode [aria-pressed=true]").focus({ preventScroll: true });
  };
  if ($("#show"))
    $("#show").onclick = (e) => {
      const hide = !$("#translation").hidden;
      document
        .querySelectorAll(".translated")
        .forEach((el) => (el.hidden = hide));
      e.target.textContent = hide
        ? t("Ver tradução", "Show translation")
        : t("Ocultar tradução", "Hide translation");
    };
  $("#audio").onclick = () =>
    speak(
      info.pages.map((k) => b[k + 5][pt ? 1 : 0]).join(" "),
      pt ? "pt-BR" : "en-US",
    );
  document
    .querySelectorAll("[data-term]")
    .forEach(
      (el) => (el.onclick = () => speak(b[5 + Number(el.dataset.term)][2])),
    );
  document.querySelectorAll("[data-save]").forEach((el) => {
    const key = i + "-" + el.dataset.save;
    function label() {
      el.textContent = data.words.includes(key)
        ? t("✓ Salvo", "✓ Saved")
        : t("+ Salvar", "+ Save");
    }
    label();
    el.onclick = () => {
      data.words = data.words.includes(key)
        ? data.words.filter((x) => x !== key)
        : [...data.words, key];
      save();
      label();
    };
  });
  $("#prev").onclick = () =>
    (location.hash = "read/" + i + "/" + Math.max(0, info.start - info.stride));
  $("#next").onclick = () =>
    (location.hash =
      info.end === total ? "quiz/" + i : "read/" + i + "/" + info.end);
}
function personalReader() {
  document.body.classList.add("reading");
  const info = spread(localIndex, local.length);
  const pages = info.pages
    .map(
      (idx) =>
        `<article class="leaf personal"><img src="${local[idx]}" alt="${t("Página", "Page")} ${idx + 1}"></article>`,
    )
    .join("");
  main.innerHTML = `<section class="reader magazine"><div class=booktitle><h2>${t("Minhas páginas", "My pages")}</h2><small>${info.pages.map((x) => x + 1).join("–")} / ${local.length}</small></div>${openBook(info, local.length, pages, true)}${sizeBar()}</section>`;
  bindSize();
  $("#prev").onclick = () => {
    localIndex = Math.max(0, info.start - info.stride);
    render();
  };
  $("#next").onclick = () => {
    if (info.end < local.length) {
      localIndex = info.end;
      render();
    }
  };
}
function quiz(i) {
  data.progress[i] = lengthOf(i);
  save();
  let step = 0;
  function ask() {
    const choices = [
        books[i][5],
        books[i][5 + Math.floor(lengthOf(i) / 2)],
        books[i].at(-1),
      ],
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
          `<h2>${t("Muito bem!", "Well done!")}</h2><p>${t("Três expressões revisadas.", "Three phrases reviewed.")}</p><a class=btn href="#read/${nextStory(i)}/0">${t("Próxima história", "Next story")} →</a>`;
    };
  }
  ask();
}
function render() {
  document.body.classList.remove("reading");
  main.classList.remove("searching");
  window.speechSynthesis?.cancel();
  document.documentElement.lang = t("pt-BR", "en");
  $("#lang").textContent = t("PT → EN", "EN → PT");
  const [page, a, c] = location.hash.slice(1).split("/");
  if (page === "local" && local.length) {
    personalReader();
  } else if (
    page === "read" &&
    /^\d+$/.test(a) &&
    books[+a] &&
    /^\d+$/.test(c) &&
    +c < lengthOf(+a)
  )
    reader(+a, +c);
  else if (page === "quiz" && /^\d+$/.test(a) && books[+a]) quiz(+a);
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
    !$("#continuous")?.open &&
    !e.target.matches("select,input") &&
    ["ArrowLeft", "ArrowRight"].includes(e.key)
  ) {
    const dir = e.key === "ArrowLeft" ? -1 : 1;
    const rail = e.target.closest(".rail") || $(".rail");
    if (rail) rail.querySelector('[data-dir="' + dir + '"]').click();
    else $(dir === -1 ? "#prev" : "#next")?.click();
  }
};
render();
