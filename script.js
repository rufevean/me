const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const postGrid = document.querySelector("#post-grid");
const journalStatus = document.querySelector("#journal-status");
const cmsConfig = window.PORTFOLIO_CMS;
const pageCategory = document.body.dataset.category;
const categoryLabels = {
  travel: "TRAVEL / RIDING",
  tech: "COMPUTERS / TECH",
};
const query = `*[_type == "post" && category == $category && defined(publishedAt)]
  | order(publishedAt desc) {
    _id,
    title,
    category,
    excerpt,
    body,
    publishedAt
  }`;

function validatePost(post) {
  const requiredTextFields = ["_id", "title", "excerpt", "body", "publishedAt"];
  if (
    !post ||
    requiredTextFields.some((field) => typeof post[field] !== "string" || !post[field].trim()) ||
    post.category !== pageCategory ||
    Number.isNaN(Date.parse(post.publishedAt))
  ) {
    throw new Error("Sanity returned a journal post that does not match the configured schema.");
  }

  return post;
}

function createPostCard(post) {
  const article = document.createElement("article");
  article.className = "post-card";
  article.dataset.category = post.category;

  const topline = document.createElement("div");
  topline.className = "post-card__topline";

  const category = document.createElement("span");
  category.className = "post-category";

  const categoryDot = document.createElement("span");
  categoryDot.className = `category-dot category-dot--${post.category}`;
  categoryDot.setAttribute("aria-hidden", "true");
  category.append(categoryDot, document.createTextNode(categoryLabels[post.category]));

  const publishedAt = document.createElement("time");
  publishedAt.className = "post-number";
  publishedAt.dateTime = post.publishedAt;
  publishedAt.textContent = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(new Date(post.publishedAt));
  topline.append(category, publishedAt);

  const title = document.createElement("h3");
  title.textContent = post.title;

  const excerpt = document.createElement("p");
  excerpt.className = "post-excerpt";
  excerpt.textContent = post.excerpt;

  const details = document.createElement("details");
  details.className = "post-more";
  const summary = document.createElement("summary");
  summary.append(document.createTextNode("Read the note "));
  const summaryArrow = document.createElement("span");
  summaryArrow.setAttribute("aria-hidden", "true");
  summaryArrow.textContent = "↗";
  summary.append(summaryArrow);

  const body = document.createElement("p");
  body.textContent = post.body;
  details.append(summary, body);
  article.append(topline, title, excerpt, details);

  return article;
}

async function loadPublishedPosts() {
  if (!postGrid || !journalStatus || !Object.hasOwn(categoryLabels, pageCategory)) {
    return;
  }

  const projectId = cmsConfig?.projectId;
  const dataset = cmsConfig?.dataset;
  if (
    typeof projectId !== "string" ||
    !/^[a-z0-9]{8}$/.test(projectId) ||
    typeof dataset !== "string" ||
    !/^[a-z0-9_-]+$/.test(dataset)
  ) {
    journalStatus.textContent =
      "Starter notes are shown. Set the public Sanity project ID and dataset to load published writing.";
    return;
  }

  journalStatus.textContent = "Loading published notes…";
  const endpoint = new URL(
    `https://${projectId}.apicdn.sanity.io/v2025-02-19/data/query/${encodeURIComponent(dataset)}`,
  );
  endpoint.searchParams.set("query", query);
  endpoint.searchParams.set("category", JSON.stringify(pageCategory));
  endpoint.searchParams.set("perspective", "published");

  let publishedPosts;
  try {
    const response = await fetch(endpoint);
    if (!response.ok) {
      throw new Error(`Sanity returned HTTP ${response.status}.`);
    }

    const payload = await response.json();
    if (!Array.isArray(payload.result)) {
      throw new Error("Sanity returned an invalid journal response.");
    }
    publishedPosts = payload.result.map(validatePost);
  } catch (error) {
    console.error("Could not load published Sanity posts.", error);
    journalStatus.textContent =
      "Published notes could not be loaded. Starter notes remain visible; check the Sanity project and CORS setup.";
    return;
  }

  postGrid.replaceChildren(...publishedPosts.map(createPostCard));
  journalStatus.textContent = publishedPosts.length
    ? `${publishedPosts.length} published ${publishedPosts.length === 1 ? "note" : "notes"} loaded from Sanity.`
    : "Sanity is connected. No published notes yet.";
}

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  navigation.classList.toggle("is-open", !isExpanded);
});

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  });
});

loadPublishedPosts();
