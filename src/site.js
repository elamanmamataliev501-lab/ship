const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const dialog = one("dialog");
const body = one(".dialog-body");
function show(title, paragraphs = [], image) {
  one("#heading").textContent = title;
  body.replaceChildren();
  if (image) {
    const picture = document.createElement("img");
    picture.src = image;
    picture.alt = "";
    body.append(picture);
  }
  for (const text of paragraphs) {
    const p = document.createElement("p");
    p.textContent = text;
    body.append(p);
  }
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
one(".close").onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog && !dialog.matches(":hover")) dialog.close(); };
const menu = one(".menu");
menu.onclick = () => menu.setAttribute("aria-expanded", one(".header-ul").classList.toggle("open"));
one(".header-ul").onclick = () => { if (menu.getAttribute("aria-expanded") === "true") menu.click(); };
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && one(".header-ul.open")) menu.click();
});
one(".search").onclick = () => {
  show("Поиск по сайту");
  const input = document.createElement("input");
  input.type = "search";
  input.placeholder = "Название раздела или ключевое слово";
  input.setAttribute("aria-label", input.placeholder);
  body.append(input);
  const items = [
    ["История компании · О нас","index.html#history"],
    ["Флот · Виды деятельности · Нефть и газ","services.html"],
    ["Инвесторам · Проекты","index.html#projects"],
    ["Карьера · Вакансии · Танкеры и сухогрузы","jobs.html"],
    ["Пресс-центр · Новости","index.html#news"],
    ["Публикации","index.html#public"],
    ["Устойчивое развитие · Безопасность и качество","index.html#eco"],
    ["Контакты · Москва и Петербург","contacts.html"],
    ["Ледокольный газовоз · Капитан Данилкин","index.html#home"]
  ];
  for (const [label,url] of items) {
    const link = document.createElement("a");
    link.textContent = label;
    link.href = url;
    link.onclick = () => dialog.close();
    body.append(link);
  }
  const empty = document.createElement("p");
  empty.textContent = "Совпадений нет";
  body.append(empty);
  input.oninput = () => {
    let count = 0;
    for (const link of body.querySelectorAll("a")) {
      const hit = link.textContent.toLowerCase().includes(input.value.trim().toLowerCase());
      link.style.display = hit ? "block" : "none";
      if (hit) count++;
    }
    empty.style.display = count ? "none" : "block";
  };
  input.oninput();
  input.focus();
};
all(".office button").forEach((button,i) => {
  button.onclick = () => {
    all(".office button").forEach(b => b.setAttribute("aria-pressed", b === button));
    one(".office p").textContent = i ? "Невский переулок, д. 3, офис 10-25" : "Покровская площадь, д. 3, к. 5, стр. 1";
    const bounds = i ? "29.92,59.73,30.72,60.12" : "37.2,55.56,38.03,55.95";
    one(".map iframe").src = "https://www.openstreetmap.org/export/embed.html?bbox=" + bounds + "&layer=mapnik";
  };
});
all(".job").forEach(job => {
  job.querySelector("button").onclick = () => {
    show(job.querySelector("h3").textContent, [...job.querySelectorAll("p")].map(p=>p.textContent).concat("Пример вакансии из макета. Условия и наличие места уточняйте в компании."));
    const a = document.createElement("a");
    a.href = "contacts.html";
    a.textContent = "Контакты";
    body.append(a);
  };
});
function cycle(selector, size, render) {
  let current = 0;
  function go(index) {
    current = (index + size) % size;
    render(current);
  }
  all(selector).forEach((button,i) => button.onclick = () => go(current + (i ? 1 : -1)));
  return go;
}
function list(title, labels, select) {
  show(title);
  labels.forEach((label,i) => {
    const button = document.createElement("button");
    button.textContent = label;
    button.onclick = () => select(i);
    body.append(button);
  });
}
if (one(".home")) {
  const shots = ["23 (6)", "32", "30 (7)"].map(id => "./src/img/Rectangle " + id + ".svg");
  const title = one("h1"), caption = one(".home-titles__subtitle");
  const slides = [
    [title.textContent,caption.textContent],
    ["Проекты на шельфе","Буксировка платформы и работа проектной команды в море."],
    ["Морские перевозки","Перевозка нефти, нефтепродуктов и сжиженного газа."]
  ];
  const shipFacts = all(".home-tanker li").map(li=>li.textContent);
  const shipTitle = one(".home-tanker__title").textContent;
  const projectTitle = one(".projects-photo__title").textContent;
  const projectText = one(".projects-photo__text").textContent.trim();
  const stats = all(".projects-stat").map(item=>item.innerText.replace(/\s+/g," "));
  const facts = [stats,shipFacts];
  const projects = [[projectTitle,projectText,shots[1]],[shipTitle,slides[0][1],shots[0]]];
  const initialStats = one(".projects-stats").innerHTML;
  const projectDetail = i => show(projects[i][0],[projects[i][1],...facts[i]],projects[i][2]);
  const hero = cycle(".home-block__btn",3,i=>{
    title.textContent = slides[i][0];
    caption.textContent = slides[i][1];
    one(".home").style.backgroundImage = i ? 'linear-gradient(#133d8d99,#133d8dbb),url("' + shots[i] + '")' : "";
    one(".home-tanker").style.visibility = i ? "hidden" : "visible";
    one(".home-titles__btn").onclick = () => i === 2 ? location.assign("services.html") : projectDetail(1-i);
  });
  hero(0);
  const project = cycle(".projects-arrows button",2,i=>{
    one(".projects-photo__title").textContent = projects[i][0];
    one(".projects-photo__text").textContent = projects[i][1];
    one(".projects-photo").style.backgroundImage = i ? 'linear-gradient(transparent,#09285b),url("' + shots[0] + '")' : "";
    one(".projects-stats").innerHTML = initialStats;
    if(i) all(".projects-stat").forEach((stat,j)=>{
      const li = all(".home-tanker li")[j];
      stat.querySelector("strong").textContent = li.querySelector("span").textContent;
      stat.querySelector("span").textContent = "";
      stat.querySelector(".projects-stat__text").textContent = li.firstChild.textContent;
    });
    one(".projects-info__link").onclick = e => { e.preventDefault(); projectDetail(i); };
  });
  project(0);
  one(".projects-head__link").onclick = e => { e.preventDefault(); list("Все проекты",projects.map(p=>p[0]),projectDetail); };
  const topics = [
    [one(".eco h2").textContent,all(".eco li").map(li=>li.textContent),shots[2]],
    ["Защита окружающей среды",["Предупреждение разливов при погрузке и выгрузке.","Сбор и передача отходов в порту.","Контроль расхода топлива в рейсе.","Обучение экипажа действиям при авариях."],shots[1]],
    ["Социальная ответственность",["Безопасные условия труда в рейсе.","Подготовка молодых специалистов.","Профессиональное развитие моряков.","Поддержка экипажа во время длительных переходов."],shots[0]]
  ];
  const eco = cycle(".eco button",3,i=>{
    one(".eco h2").textContent = topics[i][0];
    all(".eco li").forEach((li,j)=>li.textContent=topics[i][1][j]);
    one(".eco-blocks img").src = topics[i][2];
    one(".eco-blocks img").alt = topics[i][0];
  });
  function topic() {
    const index = ["#eco","#environment","#social"].indexOf(location.hash);
    if(index >= 0) { eco(index); one("#eco").scrollIntoView(); }
  }
  window.addEventListener("hashchange",topic);
  topic();
  for(const news of [true,false]) {
    const cards = all(news ? ".news-item" : ".public-block");
    const names = cards.map(c=>c.querySelector(news ? ".news-item__texts-first" : "h3").textContent.trim());
    const read = i=>{
      const c = cards[i];
      show(names[i],[c.querySelector("span").textContent,c.querySelector(news?".news-item__texts-second":"a").textContent],
        news ? "./src/img/Rectangle 26 ("+(4+i)+").svg" : c.querySelector("img").src);
    };
    cards.forEach((c,i)=>{
      if(news) {
        c.setAttribute("role","button");
        c.tabIndex = 0;
        c.onkeydown = e=>{ if(["Enter"," "].includes(e.key)){ e.preventDefault(); read(i); } };
      }
      c.onclick = e=>{e.preventDefault(); read(i);};
    });
    const link = one(news?".news-titles__link":".public-head__link");
    link.onclick = e=>{e.preventDefault();list(link.textContent,names,read);};
  }
}
