class PortfolioContent {
  constructor(contentUrl) {
    this.contentUrl = contentUrl;
  }

  async load() {
    try {
      const response = await fetch(this.contentUrl, {
        headers: { Accept: "application/json" },
        cache: "no-store"
      });
      if (!response.ok) return;
      this.render(await response.json());
    } catch {
      // The page remains usable if editable content cannot be loaded.
    }
  }

  render(content) {
    const text = new Map([
      ["[data-content='nav-name']", content.navigation?.name],
      ["[data-content='nav-work']", content.navigation?.work],
      ["[data-content='nav-resume']", content.navigation?.resume],
      ["[data-content='nav-journey']", content.navigation?.journey],
      ["[data-content='hero-role']", content.hero?.role],
      ["[data-content='hero-headline']", content.hero?.headline],
      ["[data-content='hero-experience']", content.hero?.experience],
      ["[data-content='hero-work-button']", content.hero?.workButton],
      ["[data-content='hero-resume-button']", content.hero?.resumeButton],
      ["[data-content='framework-title']", content.framework?.title],
      ["[data-content='framework-lead']", content.framework?.lead],
      ["[data-content='framework-closing']", content.framework?.closing],
      ["[data-content='work-title']", content.workSectionTitle],
      ["[data-content='tagline-impact']", content.taglines?.impact],
      ["[data-content='tagline-framework']", content.taglines?.framework],
      ["[data-content='tagline-journey']", content.taglines?.journey],
      ["[data-content='tagline-story-lead']", content.taglines?.storyLead],
      ["[data-content='tagline-story-accent']", content.taglines?.storyAccent],
      ["[data-content='tagline-contact']", content.taglines?.contact],
      ["[data-content='tagline-contact-lead']", content.taglines?.contactLead],
      ["[data-content='tagline-contact-accent']", content.taglines?.contactAccent],
      ["[data-content='tagline-contact-subline']", content.taglines?.contactSubline],
      ["[data-content='contact-email-label']", content.contact?.emailLabel],
      ["[data-content='contact-email']", content.contact?.email],
      ["[data-content='contact-resume']", content.contact?.resumeLabel],
      ["[data-content='contact-linkedin-label']", content.contact?.linkedinLabel],
      ["[data-content='contact-linkedin']", content.contact?.linkedin]
    ]);

    for (const [selector, value] of text) this.setText(selector, value);
    this.setHref("[data-content-href='resume']", content.resume?.href);
    this.setHref("[data-content-href='email']", content.contact?.emailHref);
    this.setHref("[data-content-href='linkedin']", content.contact?.linkedinHref);
    this.renderProof(content.proof);
    this.renderFramework(content.framework?.questions);
    this.renderWork(content.work);
  }

  setText(selector, value) {
    const element = document.querySelector(selector);
    if (element && typeof value === "string") element.textContent = value;
  }

  setHref(selector, value) {
    if (typeof value !== "string") return;
    document.querySelectorAll(selector).forEach((element) => {
      element.setAttribute("href", value);
    });
  }

  renderProof(items) {
    if (!Array.isArray(items)) return;
    document.querySelectorAll("[data-proof-index]").forEach((item) => {
      const proof = items[Number(item.dataset.proofIndex)];
      if (!proof) return;
      const value = item.querySelector("strong");
      if (Number(item.dataset.proofIndex) === 2) {
        value.replaceChildren();
        const countries = proof.value.split(" · ");
        countries.forEach((country, index) => {
          if (index > 0) {
            const separator = document.createElement("span");
            separator.className = "proof-country-separator";
            separator.textContent = "·";
            value.append(separator);
          }
          const countryName = document.createElement("span");
          countryName.className = "proof-country-name";
          countryName.textContent = country;
          value.append(countryName);
        });
      } else {
        value.textContent = proof.value;
      }
      item.querySelector(":scope > span").textContent = proof.label;
    });
  }

  renderFramework(questions) {
    const grid = document.querySelector("[data-content='framework-questions']");
    if (!grid || !Array.isArray(questions)) return;
    grid.replaceChildren();
    questions.forEach((item, index) => {
      const card = document.createElement("article");
      card.className = "sixp-item";
      const number = document.createElement("span");
      number.className = "sixp-number";
      number.textContent = String(index + 1).padStart(2, "0");
      const title = document.createElement("h3");
      title.textContent = item.name;
      const question = document.createElement("p");
      question.textContent = item.question;
      card.append(number, title, question);
      grid.append(card);
    });
  }

  renderWork(items) {
    if (!Array.isArray(items)) return;
    document.querySelectorAll("[data-work-index]").forEach((card) => {
      const item = items[Number(card.dataset.workIndex)];
      card.hidden = !item || item.visible !== true;
      if (!item) return;

      const link = card.querySelector(".work-card-link");
      if (link && item.href) link.href = item.href;

      const values = {
        eyebrow: item.eyebrow,
        headline: item.headline ?? item.title,
        subline: item.subline ?? item.summary,
        summary: item.summary,
      };
      for (const [field, value] of Object.entries(values)) {
        const target = card.querySelector(`[data-work-field='${field}']`);
        if (target && typeof value === "string") target.textContent = value;
      }

      const image = card.querySelector("[data-work-field='image']");
      if (image && typeof item.image === "string") image.src = item.image;
      if (image && typeof item.imageAlt === "string") image.alt = item.imageAlt;

      const proofList = card.querySelector("[data-work-field='proofs']");
      if (proofList && Array.isArray(item.proofPoints)) {
        proofList.replaceChildren();
        item.proofPoints.forEach((point) => {
          const listItem = document.createElement("li");
          listItem.textContent = point;
          proofList.append(listItem);
        });
      }

    });
  }
}

if ('startViewTransition' in document) {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || link.target || link.origin !== location.origin || link.getAttribute('href').startsWith('#')) return;
    event.preventDefault();
    document.startViewTransition(() => { location.href = link.href; });
  });
}

class PortfolioApp {
  init() {
    new PortfolioContent("/content/site.json?v=20261222-home-pass-2").load();
  }
}

document.addEventListener("DOMContentLoaded", () => new PortfolioApp().init());
