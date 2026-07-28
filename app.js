"use strict";

// Para cadastrar uma ferramenta, adicione um novo objeto nesta lista.
// Se ela precisar ser instalada, adicione também:
// download: {
//   file: "downloads/nome-do-instalador.exe",
//   version: "1.0.0",
//   platform: "Windows"
// }
const tools = [
  {
    id: "NKHUB",
    name: "NK HUB",
    category: "Dados",
    description: "Dashboards executivos, indicadores de performance e análises em tempo real.",
    icon: "chart",
    softColor: "#e8eef7",
    link: "https://nkhub.app/auth",
    tip: "Antes de exportar um relatório, confirme o período e os filtros aplicados no topo do dashboard.",
    steps: [
      "Acesse com seu e-mail corporativo.",
      "Escolha a área de negócio no menu lateral.",
      "Selecione um dashboard e ajuste período e filtros.",
      "Use “Exportar” para baixar a visualização em PDF."
    ]
  },
  {
    id: "VerticeKits",
    name: "Vertice Kits",
    category: "Produtividade",
    description: "Férias, benefícios, holerites e todas as rotinas do time de Pessoas.",
    icon: "tool",
    softColor: "#f4e8e8",
    link: "https://verticekits.lovable.app",
    tip: "Central inteligente para criar, auditar e exportar kits de autopeças.",
    steps: [
      "Entre usando o login único da empresa.",
      "Confira seus dados no menu “Meu perfil”.",
      "Acesse a rotina desejada em “Autoatendimento”.",
      "Envie a solicitação e acompanhe o status pelo painel."
    ]
  },
  {
    id: "VerticeAds",
    name: "Vertice Ads",
    category: "Produtividade",
    description: "Crie imagens profissionais para anúncios de forma rápida e simples.",
    icon: "tool",
    softColor: "#f4ece4",
    link: "https://verticeads.lovable.app/",
    tip: "Mantenha o responsável e a data de entrega atualizados para melhorar a visão de capacidade do time.",
    steps: [
      "Abra o workspace da sua equipe.",
      "Localize o projeto ou crie uma nova tarefa.",
      "Defina responsável, prioridade e prazo.",
      "Mova o cartão de coluna conforme o trabalho avançar."
    ]
  },
  {
    id: "concilia",
    name: "ConciliaCard",
    category: "Finanças",
    description: "Abra chamados, tire dúvidas e acompanhe solicitações para os times internos.",
    icon: "finance",
    softColor: "#e5efeb",
    link: "https://conciliacardnk.lovable.app/login",
    tip: "Inclua capturas de tela e uma descrição do resultado esperado para agilizar o atendimento.",
    steps: [
      "Escolha a área responsável pela sua solicitação.",
      "Selecione a categoria mais próxima do problema.",
      "Descreva o contexto e anexe evidências.",
      "Envie o chamado e salve o número do protocolo."
    ]
  
  },
  {
    id: "ExtençãoCompras",
    name: "Compras Automatizadas",
    category: "Produtividade",
    description: "Sistema de compras automatizadas B2B Rufato.",
    icon: "tool",
    softColor: "#e5efeb",
    link: "",
     download: {
      file: "downloads/nk-rufato-b2b-pedidos-v0.9.3-venda-sku-separados.zip",
      version: "1.0.0",
      platform: "Windows"
    },
    tip: "Inclua capturas de tela e uma descrição do resultado esperado para agilizar o atendimento.",
    steps: [
      "Escolha a área responsável pela sua solicitação.",
      "Selecione a categoria mais próxima do problema.",
      "Descreva o contexto e anexe evidências.",
      "Envie o chamado e salve o número do protocolo."
    ]
  },
  {
    id: "pitstop",
    name: "PitStop CRM",
    category: "Finanças",
    description: "CRM interno Nova Kennedy.",
    icon: "finance",
    softColor: "#e5efeb",
    link: "https://conciliacardnk.lovable.app/login",
    tip: "Inclua capturas de tela e uma descrição do resultado esperado para agilizar o atendimento.",
    steps: [
      "Escolha a área responsável pela sua solicitação.",
      "Selecione a categoria mais próxima do problema.",
      "Descreva o contexto e anexe evidências.",
      "Envie o chamado e salve o número do protocolo."
    ]
  
  }
];

const categories = ["Todos", ...new Set(tools.map((tool) => tool.category))];
const savedFavorites = JSON.parse(localStorage.getItem("hub-favorites") || "[]");

const state = {
  query: "",
  category: "Todos",
  view: "all",
  favorites: new Set(savedFavorites)
};

const elements = {
  sidebar: document.querySelector("#sidebarMenu"),
  menuToggle: document.querySelector("#menuToggle"),
  menuBackdrop: document.querySelector("#menuBackdrop"),
  categoryNav: document.querySelector("#categoryNav"),
  filters: document.querySelector("#filters"),
  toolGrid: document.querySelector("#toolGrid"),
  searchInput: document.querySelector("#searchInput"),
  resultCount: document.querySelector("#resultCount"),
  toolsTitle: document.querySelector("#toolsTitle"),
  toolCount: document.querySelector("#toolCount"),
  favoriteCount: document.querySelector("#favoriteCount"),
  emptyState: document.querySelector("#emptyState"),
  modalBackdrop: document.querySelector("#modalBackdrop"),
  modalTitle: document.querySelector("#modalTitle"),
  modalCategory: document.querySelector("#modalCategory"),
  modalDescription: document.querySelector("#modalDescription"),
  modalIcon: document.querySelector("#modalIcon"),
  modalSteps: document.querySelector("#modalSteps"),
  modalTip: document.querySelector("#modalTip"),
  accessTool: document.querySelector("#accessTool"),
  downloadTool: document.querySelector("#downloadTool"),
  toast: document.querySelector("#toast"),
  toastMessage: document.querySelector("#toastMessage")
};

let lastFocusedElement = null;
let toastTimer;

function icon(name) {
  return `<svg aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
}

function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function setMenuOpen(isOpen) {
  elements.sidebar.classList.toggle("open", isOpen);
  elements.menuBackdrop.classList.toggle("visible", isOpen);
  elements.menuToggle.setAttribute("aria-expanded", String(isOpen));
  elements.menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
}

function visibleTools() {
  const query = normalize(state.query);

  return tools.filter((tool) => {
    const searchableText = normalize(`${tool.name} ${tool.description} ${tool.category}`);
    const matchesQuery = !query || searchableText.includes(query);
    const matchesCategory = state.category === "Todos" || tool.category === state.category;
    const matchesView = state.view !== "favorites" || state.favorites.has(tool.id);
    return matchesQuery && matchesCategory && matchesView;
  });
}

function renderCategoryNavigation() {
  elements.categoryNav.innerHTML = categories
    .filter((category) => category !== "Todos")
    .map((category) => `
      <button class="nav-item category-nav" data-category="${category}" type="button">
        ${category === "Dados" ? "Dados & BI" : category}
      </button>
    `)
    .join("");

  elements.categoryNav.querySelectorAll(".category-nav").forEach((button) => {
    button.addEventListener("click", () => {
      state.category = button.dataset.category;
      state.view = "all";
      setActiveNavigation(button);
      render();
      setMenuOpen(false);
      scrollToTools();
    });
  });
}

function renderFilters() {
  elements.filters.innerHTML = categories.map((category) => `
    <button
      class="filter-button ${state.category === category ? "active" : ""}"
      data-category="${category}"
      type="button"
    >
      ${category === "Dados" ? "Dados & BI" : category}
    </button>
  `).join("");

  elements.filters.querySelectorAll(".filter-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.category = button.dataset.category;
      state.view = "all";
      setActiveNavigation(null);
      render();
    });
  });
}

function renderTools() {
  const filteredTools = visibleTools();

  elements.toolGrid.innerHTML = filteredTools.map((tool) => `
    <article
      class="tool-card"
      style="--card-soft: ${tool.softColor}"
      data-card-documentation="${tool.id}"
      role="button"
      tabindex="0"
      aria-label="Abrir informações e documentação de ${tool.name}"
    >
      <div class="card-top">
        <span class="tool-icon">${icon(tool.icon)}</span>
        <button
          class="favorite-button ${state.favorites.has(tool.id) ? "active" : ""}"
          data-favorite="${tool.id}"
          type="button"
          aria-label="${state.favorites.has(tool.id) ? "Remover dos favoritos" : "Adicionar aos favoritos"}"
        >
          ${icon("star")}
        </button>
      </div>
      <h3>${tool.name}</h3>
      <p>${tool.description}</p>
      <footer class="card-footer">
        <button class="doc-button" data-documentation="${tool.id}" type="button">
          Ver documentação
          ${icon("chevron")}
        </button>
        <span class="status">Disponível</span>
      </footer>
    </article>
  `).join("");

  elements.emptyState.classList.toggle("visible", filteredTools.length === 0);
  elements.resultCount.textContent =
    `${filteredTools.length} ${filteredTools.length === 1 ? "resultado" : "resultados"}`;
  elements.toolCount.textContent = tools.length;
  elements.favoriteCount.textContent = state.favorites.size;

  if (state.view === "favorites") {
    elements.toolsTitle.textContent = "Suas ferramentas favoritas";
  } else if (state.category !== "Todos") {
    elements.toolsTitle.textContent = state.category === "Dados" ? "Dados & BI" : state.category;
  } else if (state.query) {
    elements.toolsTitle.textContent = "Resultados da busca";
  } else {
    elements.toolsTitle.textContent = "Ferramentas em destaque";
  }

  elements.toolGrid.querySelectorAll("[data-favorite]").forEach((button) => {
    button.addEventListener("click", () => toggleFavorite(button.dataset.favorite));
  });

  elements.toolGrid.querySelectorAll("[data-documentation]").forEach((button) => {
    button.addEventListener("click", () => openDocumentation(button.dataset.documentation));
  });

  elements.toolGrid.querySelectorAll("[data-card-documentation]").forEach((card) => {
    card.addEventListener("click", (event) => {
      if (event.target.closest("button")) return;
      openDocumentation(card.dataset.cardDocumentation);
    });

    card.addEventListener("keydown", (event) => {
      if (event.target !== card || !["Enter", " "].includes(event.key)) return;
      event.preventDefault();
      openDocumentation(card.dataset.cardDocumentation);
    });
  });
}

function render() {
  renderFilters();
  renderTools();
}

function toggleFavorite(id) {
  const tool = tools.find((item) => item.id === id);

  if (state.favorites.has(id)) {
    state.favorites.delete(id);
    showToast(`${tool.name} removido dos favoritos`);
  } else {
    state.favorites.add(id);
    showToast(`${tool.name} adicionado aos favoritos`);
  }

  localStorage.setItem("hub-favorites", JSON.stringify([...state.favorites]));
  renderTools();
}

function openDocumentation(id) {
  const tool = tools.find((item) => item.id === id);
  if (!tool) return;

  lastFocusedElement = document.activeElement;
  elements.modalTitle.textContent = tool.name;
  elements.modalCategory.textContent = `${tool.category} · Guia rápido`;
  elements.modalDescription.textContent = tool.description;
  elements.modalTip.textContent = tool.tip;
  elements.modalIcon.innerHTML = icon(tool.icon);
  elements.modalIcon.style.setProperty("--card-soft", tool.softColor);
  elements.modalSteps.innerHTML = tool.steps.map((step, index) => `
    <li>
      <span class="step-number">${index + 1}</span>
      <span>${step}</span>
    </li>
  `).join("");

  if (tool.download?.file) {
    const buttonText = tool.download.version
      ? `Baixar versão ${tool.download.version}`
      : "Baixar instalador";

    elements.downloadTool.hidden = false;
    elements.downloadTool.href = tool.download.file;
    elements.downloadTool.querySelector("span").textContent = buttonText;
    elements.downloadTool.title = tool.download.platform
      ? `Instalador para ${tool.download.platform}`
      : "Baixar instalador";
  } else {
    elements.downloadTool.hidden = true;
    elements.downloadTool.removeAttribute("href");
    elements.downloadTool.removeAttribute("title");
  }

  elements.accessTool.onclick = () => {
    if (tool.link && tool.link !== "#") {
      window.open(tool.link, "_blank", "noopener,noreferrer");
    } else {
      showToast(`Adicione o link do ${tool.name} no arquivo app.js`);
    }
  };

  elements.modalBackdrop.classList.add("open");
  document.body.style.overflow = "hidden";
  document.querySelector("#closeModal").focus();
}

function closeDocumentation() {
  elements.modalBackdrop.classList.remove("open");
  document.body.style.overflow = "";
  lastFocusedElement?.focus();
}

function showToast(message) {
  clearTimeout(toastTimer);
  elements.toastMessage.textContent = message;
  elements.toast.classList.add("visible");
  toastTimer = setTimeout(() => elements.toast.classList.remove("visible"), 2600);
}

function setActiveNavigation(activeButton) {
  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("active", button === activeButton);
  });
}

function scrollToTools() {
  elements.toolsTitle.scrollIntoView({ behavior: "smooth", block: "center" });
}

elements.searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderTools();
});

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    state.view = button.dataset.view;
    state.category = "Todos";
    setActiveNavigation(button);
    render();
    setMenuOpen(false);
    scrollToTools();
  });
});

document.querySelector("#documentationNav").addEventListener("click", () => {
  openDocumentation(tools[0].id);
  setMenuOpen(false);
});

elements.menuToggle.addEventListener("click", () => {
  setMenuOpen(!elements.sidebar.classList.contains("open"));
});

elements.menuBackdrop.addEventListener("click", () => setMenuOpen(false));

window.addEventListener("resize", () => {
  if (window.innerWidth > 760) setMenuOpen(false);
});

document.querySelector("#suggestButton").addEventListener("click", () => {
  showToast("Conecte este botão ao formulário interno de sugestões");
});

document.querySelector("#helpButton").addEventListener("click", () => {
  showToast("Use a busca ou abra a documentação de qualquer ferramenta");
});

document.querySelector("#closeModal").addEventListener("click", closeDocumentation);
document.querySelector("#cancelModal").addEventListener("click", closeDocumentation);

elements.downloadTool.addEventListener("click", () => {
  showToast("O download foi iniciado");
});

elements.modalBackdrop.addEventListener("click", (event) => {
  if (event.target === elements.modalBackdrop) closeDocumentation();
});

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    elements.searchInput.focus();
  }

  if (event.key === "Escape") {
    if (elements.modalBackdrop.classList.contains("open")) {
      closeDocumentation();
    } else if (elements.sidebar.classList.contains("open")) {
      setMenuOpen(false);
    } else if (elements.searchInput.value) {
      elements.searchInput.value = "";
      state.query = "";
      renderTools();
    }
  }
});

renderCategoryNavigation();
render();
