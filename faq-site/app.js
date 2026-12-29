(function () {
  "use strict";

  var data = window.FAQ_DATA;
  var searchInput = document.getElementById("search-input");
  var filterEl = document.getElementById("category-filter");
  var countEl = document.getElementById("result-count");
  var listEl = document.getElementById("faq-list");
  var emptyEl = document.getElementById("empty-message");
  var themeToggle = document.getElementById("theme-toggle");

  var state = { query: "", category: "all" };

  // インライン記法（**太字** / `コード`）を DOM 要素に変換して親に追加する
  function appendInline(parent, text) {
    var pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
    text.split(pattern).forEach(function (part) {
      if (!part) return;
      if (part.slice(0, 2) === "**" && part.slice(-2) === "**" && part.length > 4) {
        var strong = document.createElement("strong");
        strong.textContent = part.slice(2, -2);
        parent.appendChild(strong);
      } else if (part.charAt(0) === "`" && part.slice(-1) === "`" && part.length > 2) {
        var code = document.createElement("code");
        code.textContent = part.slice(1, -1);
        parent.appendChild(code);
      } else {
        parent.appendChild(document.createTextNode(part));
      }
    });
  }

  function blockText(block) {
    return Array.isArray(block) ? block.join(" ") : block;
  }

  function stripMarkup(text) {
    return text.replace(/\*\*|`/g, "");
  }

  // 質問と回答の全文（記法を除去）を小文字化して返す
  function searchText(item) {
    return stripMarkup(item.question + " " + item.answer.map(blockText).join(" ")).toLowerCase();
  }

  function buildAnswer(item, id) {
    var div = document.createElement("div");
    div.className = "faq-answer";
    div.id = id;
    item.answer.forEach(function (block) {
      if (Array.isArray(block)) {
        var ul = document.createElement("ul");
        block.forEach(function (text) {
          var li = document.createElement("li");
          appendInline(li, text);
          ul.appendChild(li);
        });
        div.appendChild(ul);
      } else {
        var p = document.createElement("p");
        appendInline(p, block);
        div.appendChild(p);
      }
    });
    return div;
  }

  function buildItem(item, id, open) {
    var wrapper = document.createElement("div");
    wrapper.className = "faq-item";

    var button = document.createElement("button");
    button.type = "button";
    button.className = "faq-question";
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.setAttribute("aria-controls", id);
    button.textContent = item.question;

    var answer = buildAnswer(item, id);
    answer.hidden = !open;

    button.addEventListener("click", function () {
      var expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", expanded ? "false" : "true");
      answer.hidden = expanded;
    });

    wrapper.appendChild(button);
    wrapper.appendChild(answer);
    return wrapper;
  }

  function render() {
    var query = state.query.trim().toLowerCase();
    var searching = query !== "";
    var total = 0;

    listEl.textContent = "";

    data.forEach(function (category) {
      if (state.category !== "all" && state.category !== category.id) return;

      var matched = category.items
        .map(function (item, index) { return { item: item, index: index }; })
        .filter(function (entry) {
          return !searching || searchText(entry.item).indexOf(query) !== -1;
        });
      if (matched.length === 0) return;

      var section = document.createElement("section");
      var heading = document.createElement("h2");
      heading.className = "category-heading";
      heading.textContent = category.title;
      section.appendChild(heading);

      matched.forEach(function (entry) {
        var id = "answer-" + category.id + "-" + entry.index;
        section.appendChild(buildItem(entry.item, id, searching));
        total += 1;
      });

      listEl.appendChild(section);
    });

    countEl.textContent = total + " 件の質問";
    emptyEl.hidden = total !== 0;
  }

  function buildFilter() {
    var categories = [{ id: "all", title: "すべて" }].concat(
      data.map(function (c) { return { id: c.id, title: c.title }; })
    );
    categories.forEach(function (category) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "category-button";
      button.textContent = category.title;
      button.dataset.category = category.id;
      button.setAttribute("aria-pressed", category.id === state.category ? "true" : "false");
      button.addEventListener("click", function () {
        state.category = category.id;
        Array.prototype.forEach.call(filterEl.children, function (child) {
          child.setAttribute("aria-pressed", child.dataset.category === state.category ? "true" : "false");
        });
        render();
      });
      filterEl.appendChild(button);
    });
  }

  searchInput.addEventListener("input", function () {
    state.query = searchInput.value;
    render();
  });

  // テーマ切替（ライト/ダーク）。選択は保存せず、初期表示は常にライト
  themeToggle.addEventListener("click", function () {
    var dark = document.documentElement.getAttribute("data-theme") !== "dark";
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    themeToggle.setAttribute("aria-pressed", dark ? "true" : "false");
  });

  buildFilter();
  render();
})();
