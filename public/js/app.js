/* ==========================================================================
   Kahani Verse - Basic Interactive JavaScript
   Features:
   1. Site-wide Light Mode & Dark Mode toggle (persisted in localStorage)
   2. Mobile navigation menu toggle
   3. Domain artwork images with high-contrast visible domain names
   4. Hero Domain Spotlight Switcher
   5. Category filtering, live search & Random Story Picker
   6. Multi-chapter reading interface (domain banner, progress bar, font size, 4 paper themes, reactions, favorites)
   7. Story submission form validation & live card preview
   8. Well-formed XML inspection & color-coded XML source viewer
   ========================================================================== */

(function () {
  "use strict";

  var STORAGE_KEY_STORIES = "storyshelf_user_stories_v1";
  var STORAGE_KEY_LIKES = "storyshelf_liked_stories_v1";
  var STORAGE_KEY_REACTIONS = "storyshelf_story_reactions_v1";
  var STORAGE_KEY_THEME = "kahaniverse_theme_v1";

  var FALLBACK_STORIES = [
    {
      id: "story-1",
      title: "The Clockmaker of Gwalior Fort",
      author: "Satwik Gupta",
      category: "Mystery",
      readTime: "5 min read",
      summary:
        "A young student discovers an unfinished brass pocket watch inside an old stone alcove that ticks backward whenever rain falls over the fort walls.",
      chapters: [
        {
          number: 1,
          heading: "Chapter 1: The Brass Alcove",
          content:
            "Monsoon clouds hung low over the sandstone ramparts when Aarav noticed the loose stone near the eastern bastion. Behind it rested a velvet pouch, untouched for decades, holding a pocket watch with three silver hands. Unlike any ordinary timepiece, its shortest hand moved counter-clockwise every time thunder echoed across the valley."
        },
        {
          number: 2,
          heading: "Chapter 2: The Watchmaker's Ledger",
          content:
            "Inside the campus archive, Aarav traced the serial number engraved on the backplate to an artisan named Govind Rao, who had vanished in 1964 after promising to build a clock that measured memory instead of minutes. Marginal notes in pencil pointed toward the old stepwell at dusk."
        },
        {
          number: 3,
          heading: "Chapter 3: The Final Chime",
          content:
            "At sunset, as the watch hands aligned on twelve, the stepwell's bronze sundial caught the last beam of light and revealed a hidden compartment containing Govind's completed blueprints—left safely for someone curious enough to look beyond ordinary time."
        }
      ]
    },
    {
      id: "story-2",
      title: "Signals from Orbit Seven",
      author: "Ananya Sharma",
      category: "Sci-Fi",
      readTime: "4 min read",
      summary:
        "A night-shift radio operator on a quiet research satellite decodes a repeating musical pattern coming from an abandoned lunar relay.",
      chapters: [
        {
          number: 1,
          heading: "Chapter 1: Static at Midnight",
          content:
            "Every evening at 00:14 UTC, the high-gain dish aboard Relay Station Seven hummed with a faint four-note melody. Most engineers dismissed it as solar interference, yet Mira noticed the intervals matched prime numbers."
        },
        {
          number: 2,
          heading: "Chapter 2: The Quiet Beacon",
          content:
            "Cross-referencing old launch manifests, Mira found that a retired 1998 student probe had entered a stable polar orbit around the Moon. Its solar cells were still waking once per lunar day to broadcast a celebratory greeting programmed by four college friends thirty years earlier."
        }
      ]
    },
    {
      id: "story-3",
      title: "The Lantern Maker's Promise",
      author: "Rohan Verma",
      category: "Folklore",
      readTime: "5 min read",
      summary:
        "In a riverside village, an elderly paper-lantern craftswoman teaches her apprentice how every color of silk carries a different kind of courage.",
      chapters: [
        {
          number: 1,
          heading: "Chapter 1: Bamboo and Silk",
          content:
            "Before dawn, the courtyard smelled of boiled rice paste and split bamboo. Meera watched Grandmother bend thin strips into graceful hoops without snapping a single fiber, insisting that patience was the real frame of every lantern."
        },
        {
          number: 2,
          heading: "Chapter 2: The River Festival",
          content:
            "When sudden autumn winds threatened to cancel the evening launch, Meera remembered Grandmother's balanced double-ring design. Together, the villagers lit forty steady cobalt and white lanterns that glided safely across the dark water until morning."
        }
      ]
    },
    {
      id: "story-4",
      title: "The Map of Whispering Pines",
      author: "Kavya Nair",
      category: "Fantasy",
      readTime: "6 min read",
      summary:
        "Two siblings follow an ink-drawn map whose ink pathways shift whenever the reader changes their mind about where they want to belong.",
      chapters: [
        {
          number: 1,
          heading: "Chapter 1: Moving Ink",
          content:
            "Inside the attic trunk, the parchment looked blank until Dev held a candle beside it. Fine blue lines spread outward like frost, sketching a forest trail that ended just beyond their garden gate."
        },
        {
          number: 2,
          heading: "Chapter 2: Crossing the Ridge",
          content:
            "As they walked beneath tall deodar trees, the drawn compass spun gently to match their footsteps. When Dev worried about getting lost, the ink turned misty; when his sister laughed, a bright bridge appeared on the page ahead of them."
        },
        {
          number: 3,
          heading: "Chapter 3: Homeward Compass",
          content:
            "At the forest clearing, they found a carved stone bench overlooking the entire town. Looking back at the parchment, the two paths had merged into a single steady circle leading straight back to their porch steps."
        }
      ]
    },
    {
      id: "story-5",
      title: "Corner Table Near the Window",
      author: "Satwik Gupta",
      category: "Slice of Life",
      readTime: "4 min read",
      summary:
        "An ordinary rainy Tuesday in a neighborhood bookshop brings together three strangers waiting for the same late bus.",
      chapters: [
        {
          number: 1,
          heading: "Chapter 1: Rain on the Glass",
          content:
            "The bell above the wooden door chimed softly as Kabir shook out his umbrella. All the stools were taken except the small oak table by the display window, where a crossword puzzle and an unopened thermos sat quietly."
        },
        {
          number: 2,
          heading: "Chapter 2: Shared Umbrella",
          content:
            "By the time the 6:30 bus finally splashed down the avenue, the strangers had traded favorite book recommendations, solved the final clue on seventeen-down, and agreed to meet again on the first dry Sunday of the month."
        }
      ]
    }
  ];

  // ------------------------------------------------------------------------
  // Feature 0: Site-Wide Light / Dark Mode Switcher
  // ------------------------------------------------------------------------
  function initThemeToggle() {
    var toggleBtn = document.getElementById("theme-toggle-btn");
    var root = document.documentElement;

    function getSavedTheme() {
      try {
        return localStorage.getItem(STORAGE_KEY_THEME) || "light";
      } catch (e) {
        return "light";
      }
    }

    function applyTheme(mode) {
      root.setAttribute("data-theme", mode);
      try {
        localStorage.setItem(STORAGE_KEY_THEME, mode);
      } catch (e) {}

      if (toggleBtn) {
        var isDark = mode === "dark";
        toggleBtn.textContent = isDark ? "Light Mode" : "Dark Mode";
        toggleBtn.setAttribute("aria-pressed", String(isDark));
      }
    }

    applyTheme(getSavedTheme());

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        var current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
        applyTheme(current === "dark" ? "light" : "dark");
      });
    }
  }

  // ------------------------------------------------------------------------
  // Domain Color Themes & Generated Images Mapping
  // ------------------------------------------------------------------------
  var DOMAIN_CONFIG = {
    Mystery: {
      image: "/src/assets/images/domain_mystery_watch_1795943218554.jpg",
      alt: "Antique brass pocket watch and glowing lantern on sandstone fort steps",
      boxClass: "domain-media-box--mystery",
      labelClass: "genre-label-mystery",
      tagline: "Mystery Fiction Domain"
    },
    "Sci-Fi": {
      image: "/src/assets/images/domain_scifi_orbit_1795943218195.jpg",
      alt: "Deep-space radio relay dish orbiting above a crescent moon",
      boxClass: "domain-media-box--scifi",
      labelClass: "genre-label-scifi",
      tagline: "Science Fiction Domain"
    },
    Folklore: {
      image: "/src/assets/images/domain_folklore_lanterns_1795943218591.jpg",
      alt: "Glowing saffron and emerald paper lanterns floating on a moonlit river",
      boxClass: "domain-media-box--folklore",
      labelClass: "genre-label-folklore",
      tagline: "Folklore & Traditions Domain"
    },
    Fantasy: {
      image: "/src/assets/images/domain_fantasy_forest_1795943219442.jpg",
      alt: "Glowing parchment map and brass compass overlooking a misty pine mountain valley",
      boxClass: "domain-media-box--fantasy",
      labelClass: "genre-label-fantasy",
      tagline: "Fantasy Fiction Domain"
    },
    "Slice of Life": {
      image: "/src/assets/images/domain_slice_bookshop_1795943219216.jpg",
      alt: "Cozy wooden corner table with open book and teacup beside a rainy bookshop window",
      boxClass: "domain-media-box--slice",
      labelClass: "genre-label-slice",
      tagline: "Slice of Life Domain"
    }
  };

  function getDomainConfig(category) {
    return DOMAIN_CONFIG[category] || DOMAIN_CONFIG.Mystery;
  }

  function buildDomainMediaElement(category, subtitleText) {
    var cfg = getDomainConfig(category);

    var box = document.createElement("div");
    box.className = "domain-media-box " + cfg.boxClass;

    var img = document.createElement("img");
    img.className = "domain-media-img";
    img.src = cfg.image;
    img.alt = cfg.alt;
    img.setAttribute("referrerpolicy", "no-referrer");
    img.addEventListener("error", function () {
      img.style.display = "none";
    });

    var scrim = document.createElement("div");
    scrim.className = "domain-media-scrim";

    var title = document.createElement("span");
    title.className = "domain-overlay-title";
    title.textContent = category;

    scrim.appendChild(title);

    if (subtitleText) {
      var sub = document.createElement("span");
      sub.className = "domain-overlay-sub";
      sub.textContent = subtitleText;
      scrim.appendChild(sub);
    }

    box.appendChild(img);
    box.appendChild(scrim);
    return box;
  }

  // ------------------------------------------------------------------------
  // LocalStorage Helpers
  // ------------------------------------------------------------------------
  function getUserStories() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY_STORIES);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveUserStories(stories) {
    try {
      localStorage.setItem(STORAGE_KEY_STORIES, JSON.stringify(stories));
    } catch (e) {}
  }

  function getLikedMap() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY_LIKES);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveLikedMap(map) {
    try {
      localStorage.setItem(STORAGE_KEY_LIKES, JSON.stringify(map));
    } catch (e) {}
  }

  function getReactionsMap() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY_REACTIONS);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveReactionsMap(map) {
    try {
      localStorage.setItem(STORAGE_KEY_REACTIONS, JSON.stringify(map));
    } catch (e) {}
  }

  // ------------------------------------------------------------------------
  // XML Parsing Helpers
  // ------------------------------------------------------------------------
  function getTagText(parent, tagName) {
    var el = parent.querySelector(tagName);
    return el ? el.textContent.trim() : "";
  }

  function parseXmlToStories(xmlText) {
    var parser = new DOMParser();
    var xmlDoc = parser.parseFromString(xmlText, "application/xml");
    var parseError = xmlDoc.querySelector("parsererror");
    if (parseError) {
      throw new Error("XML parsing failed: " + parseError.textContent);
    }

    var storyNodes = xmlDoc.querySelectorAll("library > story");
    var stories = [];

    storyNodes.forEach(function (node) {
      var chapters = [];
      var chapterNodes = node.querySelectorAll("chapters > chapter");
      chapterNodes.forEach(function (chNode, idx) {
        chapters.push({
          number: Number(chNode.getAttribute("number")) || idx + 1,
          heading: getTagText(chNode, "heading"),
          content: getTagText(chNode, "content")
        });
      });

      stories.push({
        id: node.getAttribute("id") || "story-" + (stories.length + 1),
        title: getTagText(node, "title"),
        author: getTagText(node, "author"),
        category: getTagText(node, "category"),
        readTime: getTagText(node, "readTime") || "3 min read",
        summary: getTagText(node, "summary"),
        chapters: chapters
      });
    });

    return { xmlDoc: xmlDoc, stories: stories };
  }

  async function loadAllStories() {
    var baseStories = FALLBACK_STORIES.slice();
    var xmlRaw = "";

    try {
      var response = await fetch("data/stories.xml");
      if (response.ok) {
        xmlRaw = await response.text();
        var parsed = parseXmlToStories(xmlRaw);
        if (parsed.stories.length > 0) {
          baseStories = parsed.stories;
        }
      }
    } catch (err) {
      // Fallback stays active
    }

    return {
      stories: baseStories.concat(getUserStories()),
      xmlRaw: xmlRaw
    };
  }

  // ------------------------------------------------------------------------
  // Build Story Card with Domain Image + Visible Domain Title
  // ------------------------------------------------------------------------
  function createStoryCard(story) {
    var cfg = getDomainConfig(story.category);
    var article = document.createElement("article");
    article.className = "story-card";

    var coverWrap = document.createElement("div");
    coverWrap.className = "story-cover-wrap";
    coverWrap.appendChild(buildDomainMediaElement(story.category, cfg.tagline));
    article.appendChild(coverWrap);

    var body = document.createElement("div");
    body.className = "story-card-body";

    var domainHeading = document.createElement("p");
    domainHeading.className = "story-domain-heading " + cfg.labelClass;
    domainHeading.textContent = "Domain: " + story.category;

    var meta = document.createElement("div");
    meta.className = "story-meta-line";
    meta.textContent =
      story.chapters.length +
      (story.chapters.length === 1 ? " Chapter" : " Chapters") +
      " \u00B7 " +
      story.readTime;

    var title = document.createElement("h3");
    title.className = "story-card-title";
    title.textContent = story.title;

    var summary = document.createElement("p");
    summary.className = "story-card-summary";
    summary.textContent = story.summary;

    var footer = document.createElement("div");
    footer.className = "story-card-footer";

    var author = document.createElement("span");
    author.className = "story-author";
    author.textContent = "By " + story.author;

    var actions = document.createElement("div");
    actions.className = "story-card-actions";

    var favBtn = document.createElement("button");
    favBtn.type = "button";
    favBtn.className = "fav-icon-btn";

    function syncFavState() {
      var likedMap = getLikedMap();
      var saved = Boolean(likedMap[story.id]);
      favBtn.classList.toggle("is-saved", saved);
      favBtn.textContent = saved ? "Saved" : "Save";
      favBtn.setAttribute("aria-pressed", String(saved));
    }
    syncFavState();

    favBtn.addEventListener("click", function () {
      var likedMap = getLikedMap();
      likedMap[story.id] = !likedMap[story.id];
      saveLikedMap(likedMap);
      syncFavState();
    });

    var link = document.createElement("a");
    link.className = "text-link";
    link.href = "reader.html?id=" + encodeURIComponent(story.id);
    link.textContent = "Read \u2192";

    actions.appendChild(favBtn);
    actions.appendChild(link);

    footer.appendChild(author);
    footer.appendChild(actions);

    body.appendChild(domainHeading);
    body.appendChild(meta);
    body.appendChild(title);
    body.appendChild(summary);
    body.appendChild(footer);

    article.appendChild(body);
    return article;
  }

  // ------------------------------------------------------------------------
  // Feature 1: Mobile Navigation Toggle
  // ------------------------------------------------------------------------
  function initMobileMenu() {
    var toggleBtn = document.getElementById("mobile-menu-toggle");
    var nav = document.getElementById("primary-nav");
    if (!toggleBtn || !nav) return;

    toggleBtn.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("is-open");
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
      toggleBtn.textContent = isOpen ? "Close" : "Menu";
    });
  }

  // ------------------------------------------------------------------------
  // Feature 2: Home Page Interactive Domain Spotlight & Featured Stories
  // ------------------------------------------------------------------------
  function initHomePage(stories) {
    var featuredGrid = document.getElementById("featured-stories-grid");
    if (!featuredGrid) return;

    var totalStoriesEl = document.getElementById("metric-total-stories");
    var totalChaptersEl = document.getElementById("metric-total-chapters");
    var totalCategoriesEl = document.getElementById("metric-total-categories");

    var chapterTotal = stories.reduce(function (sum, item) {
      return sum + item.chapters.length;
    }, 0);
    var uniqueCategories = new Set(
      stories.map(function (item) {
        return item.category;
      })
    );

    if (totalStoriesEl) totalStoriesEl.textContent = String(stories.length);
    if (totalChaptersEl) totalChaptersEl.textContent = String(chapterTotal);
    if (totalCategoriesEl) totalCategoriesEl.textContent = String(uniqueCategories.size);

    featuredGrid.innerHTML = "";
    stories.slice(0, 3).forEach(function (story) {
      featuredGrid.appendChild(createStoryCard(story));
    });

    var moodBtns = document.querySelectorAll(".mood-btn");
    var coverContainer = document.getElementById("hero-spotlight-cover");
    var spotlightTitle = document.getElementById("hero-spotlight-title");
    var spotlightMeta = document.getElementById("hero-spotlight-meta");
    var spotlightLink = document.getElementById("hero-spotlight-link");

    function updateSpotlight(category) {
      var match =
        stories.find(function (s) {
          return s.category === category;
        }) || stories[0];

      if (!match || !coverContainer) return;

      coverContainer.innerHTML = "";
      coverContainer.appendChild(
        buildDomainMediaElement(match.category, getDomainConfig(match.category).tagline)
      );
      if (spotlightTitle) spotlightTitle.textContent = match.title;
      if (spotlightMeta) {
        spotlightMeta.textContent =
          "Domain: " +
          match.category +
          " \u00B7 " +
          match.chapters.length +
          " Chapters \u00B7 By " +
          match.author;
      }
      if (spotlightLink) {
        spotlightLink.href = "reader.html?id=" + encodeURIComponent(match.id);
      }

      moodBtns.forEach(function (btn) {
        btn.classList.toggle("active", btn.getAttribute("data-mood") === category);
      });
    }

    if (moodBtns.length > 0) {
      moodBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          updateSpotlight(btn.getAttribute("data-mood"));
        });
      });
      updateSpotlight("Mystery");
    }
  }

  // ------------------------------------------------------------------------
  // Feature 3: Categories Page Filtering, Search & Random Story Picker
  // ------------------------------------------------------------------------
  function initCategoriesPage(stories) {
    var grid = document.getElementById("catalog-grid");
    var tableBody = document.getElementById("catalog-table-body");
    var searchInput = document.getElementById("story-search");
    var filterButtons = document.querySelectorAll(".filter-btn");
    var resultCountEl = document.getElementById("catalog-result-count");
    var randomBtn = document.getElementById("random-story-btn");

    if (!grid || !tableBody) return;

    var urlParams = new URLSearchParams(window.location.search);
    var activeCategory = urlParams.get("category") || "All";
    var searchQuery = "";

    function syncActiveButton() {
      filterButtons.forEach(function (btn) {
        var cat = btn.getAttribute("data-category");
        btn.classList.toggle("active", cat === activeCategory);
      });
    }

    function renderFiltered() {
      var q = searchQuery.trim().toLowerCase();
      var filtered = stories.filter(function (story) {
        var matchesCat = activeCategory === "All" || story.category === activeCategory;
        var matchesText =
          !q ||
          story.title.toLowerCase().includes(q) ||
          story.author.toLowerCase().includes(q) ||
          story.category.toLowerCase().includes(q) ||
          story.summary.toLowerCase().includes(q);
        return matchesCat && matchesText;
      });

      if (resultCountEl) {
        resultCountEl.textContent =
          "Showing " + filtered.length + " of " + stories.length + " stories";
      }

      grid.innerHTML = "";
      if (filtered.length === 0) {
        var empty = document.createElement("div");
        empty.className = "empty-state";
        empty.style.gridColumn = "1 / -1";
        empty.textContent =
          "No stories matched your filter. Try selecting All domains or clearing the search box.";
        grid.appendChild(empty);
      } else {
        filtered.forEach(function (story) {
          grid.appendChild(createStoryCard(story));
        });
      }

      tableBody.innerHTML = "";
      if (filtered.length === 0) {
        var emptyRow = document.createElement("tr");
        var emptyCell = document.createElement("td");
        emptyCell.colSpan = 5;
        emptyCell.textContent = "No matching stories found in directory.";
        emptyRow.appendChild(emptyCell);
        tableBody.appendChild(emptyRow);
      } else {
        filtered.forEach(function (story) {
          var tr = document.createElement("tr");

          var tdTitle = document.createElement("td");
          tdTitle.textContent = story.title;

          var tdAuthor = document.createElement("td");
          tdAuthor.textContent = story.author;

          var tdCat = document.createElement("td");
          tdCat.className = getDomainConfig(story.category).labelClass;
          tdCat.style.fontWeight = "700";
          tdCat.textContent = story.category;

          var tdCh = document.createElement("td");
          tdCh.className = "num-cell";
          tdCh.textContent = String(story.chapters.length);

          var tdAction = document.createElement("td");
          var readLink = document.createElement("a");
          readLink.className = "text-link";
          readLink.href = "reader.html?id=" + encodeURIComponent(story.id);
          readLink.textContent = "Open Reader";
          tdAction.appendChild(readLink);

          tr.appendChild(tdTitle);
          tr.appendChild(tdAuthor);
          tr.appendChild(tdCat);
          tr.appendChild(tdCh);
          tr.appendChild(tdAction);
          tableBody.appendChild(tr);
        });
      }
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCategory = btn.getAttribute("data-category") || "All";
        syncActiveButton();
        renderFiltered();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function (e) {
        searchQuery = e.target.value;
        renderFiltered();
      });
    }

    if (randomBtn) {
      randomBtn.addEventListener("click", function () {
        var randomStory = stories[Math.floor(Math.random() * stories.length)];
        if (randomStory) {
          window.location.href = "reader.html?id=" + encodeURIComponent(randomStory.id);
        }
      });
    }

    syncActiveButton();
    renderFiltered();
  }

  // ------------------------------------------------------------------------
  // Feature 4: Interactive Chapter Reader (Domain Banner, Progress, 4 Themes, Reactions)
  // ------------------------------------------------------------------------
  function initReaderPage(stories) {
    var storySelect = document.getElementById("reader-story-select");
    var chapterListEl = document.getElementById("reader-chapter-list");
    var paperEl = document.getElementById("reader-paper");
    var domainBannerEl = document.getElementById("reader-domain-banner");
    var progressFillEl = document.getElementById("reader-progress-fill");
    var titleEl = document.getElementById("reader-story-title");
    var metaEl = document.getElementById("reader-story-meta");
    var chapterHeadingEl = document.getElementById("reader-chapter-heading");
    var proseEl = document.getElementById("reader-prose");
    var prevBtn = document.getElementById("prev-chapter-btn");
    var nextBtn = document.getElementById("next-chapter-btn");
    var progressEl = document.getElementById("chapter-progress-label");
    var likeBtn = document.getElementById("bookmark-story-btn");
    var reactionBtns = document.querySelectorAll(".reaction-btn");

    if (!storySelect || !paperEl || !proseEl) return;

    var params = new URLSearchParams(window.location.search);
    var requestedId = params.get("id");
    var currentStory =
      stories.find(function (s) {
        return s.id === requestedId;
      }) || stories[0];
    var currentChapterIndex = 0;
    var fontSizePx = 17;

    storySelect.innerHTML = "";
    stories.forEach(function (story) {
      var option = document.createElement("option");
      option.value = story.id;
      option.textContent = story.title + " (" + story.category + ")";
      if (story.id === currentStory.id) option.selected = true;
      storySelect.appendChild(option);
    });

    function updateLikeButton() {
      if (!likeBtn) return;
      var likes = getLikedMap();
      var isSaved = Boolean(likes[currentStory.id]);
      likeBtn.textContent = isSaved ? "Saved to Favorites" : "Save to Favorites";
      likeBtn.setAttribute("aria-pressed", String(isSaved));
    }

    function updateReactionCounts() {
      var map = getReactionsMap();
      var storyReactions = map[currentStory.id] || { inspiring: 0, suspenseful: 0, heartwarming: 0 };
      reactionBtns.forEach(function (btn) {
        var key = btn.getAttribute("data-reaction");
        var label = btn.getAttribute("data-label");
        var count = storyReactions[key] || 0;
        btn.textContent = label + " (" + count + ")";
      });
    }

    function renderReader() {
      var chapter = currentStory.chapters[currentChapterIndex] || currentStory.chapters[0];
      var pct = ((currentChapterIndex + 1) / currentStory.chapters.length) * 100;

      if (domainBannerEl) {
        domainBannerEl.innerHTML = "";
        domainBannerEl.appendChild(
          buildDomainMediaElement(currentStory.category, getDomainConfig(currentStory.category).tagline)
        );
      }

      if (progressFillEl) {
        progressFillEl.style.width = pct + "%";
      }

      titleEl.textContent = currentStory.title;
      metaEl.textContent =
        "Domain: " +
        currentStory.category +
        " \u00B7 By " +
        currentStory.author +
        " \u00B7 " +
        currentStory.readTime;

      chapterHeadingEl.textContent = chapter.heading;
      proseEl.textContent = chapter.content;
      proseEl.style.fontSize = fontSizePx + "px";

      if (progressEl) {
        progressEl.textContent =
          "Chapter " + (currentChapterIndex + 1) + " of " + currentStory.chapters.length;
      }

      chapterListEl.innerHTML = "";
      currentStory.chapters.forEach(function (ch, idx) {
        var li = document.createElement("li");
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chapter-btn" + (idx === currentChapterIndex ? " active" : "");
        btn.textContent = ch.heading;
        btn.addEventListener("click", function () {
          currentChapterIndex = idx;
          renderReader();
        });
        li.appendChild(btn);
        chapterListEl.appendChild(li);
      });

      if (prevBtn) prevBtn.disabled = currentChapterIndex <= 0;
      if (nextBtn) {
        nextBtn.disabled = currentChapterIndex >= currentStory.chapters.length - 1;
      }

      updateLikeButton();
      updateReactionCounts();
    }

    storySelect.addEventListener("change", function (e) {
      var chosen = stories.find(function (s) {
        return s.id === e.target.value;
      });
      if (chosen) {
        currentStory = chosen;
        currentChapterIndex = 0;
        renderReader();
      }
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        if (currentChapterIndex > 0) {
          currentChapterIndex -= 1;
          renderReader();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (currentChapterIndex < currentStory.chapters.length - 1) {
          currentChapterIndex += 1;
          renderReader();
        }
      });
    }

    var fontDec = document.getElementById("font-decrease-btn");
    var fontInc = document.getElementById("font-increase-btn");
    if (fontDec) {
      fontDec.addEventListener("click", function () {
        fontSizePx = Math.max(14, fontSizePx - 2);
        proseEl.style.fontSize = fontSizePx + "px";
      });
    }
    if (fontInc) {
      fontInc.addEventListener("click", function () {
        fontSizePx = Math.min(24, fontSizePx + 2);
        proseEl.style.fontSize = fontSizePx + "px";
      });
    }

    var themeBtns = document.querySelectorAll("[data-reader-theme]");
    themeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mode = btn.getAttribute("data-reader-theme");
        paperEl.classList.remove("theme-light", "theme-sepia", "theme-mint", "theme-night");
        if (mode === "light") paperEl.classList.add("theme-light");
        if (mode === "sepia") paperEl.classList.add("theme-sepia");
        if (mode === "mint") paperEl.classList.add("theme-mint");
        if (mode === "night") paperEl.classList.add("theme-night");
      });
    });

    if (likeBtn) {
      likeBtn.addEventListener("click", function () {
        var likes = getLikedMap();
        likes[currentStory.id] = !likes[currentStory.id];
        saveLikedMap(likes);
        updateLikeButton();
      });
    }

    reactionBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-reaction");
        var map = getReactionsMap();
        if (!map[currentStory.id]) {
          map[currentStory.id] = { inspiring: 0, suspenseful: 0, heartwarming: 0 };
        }
        map[currentStory.id][key] = (map[currentStory.id][key] || 0) + 1;
        saveReactionsMap(map);
        updateReactionCounts();
      });
    });

    renderReader();
  }

  // ------------------------------------------------------------------------
  // Feature 5: Submit Form Validation & Live Domain Cover Preview
  // ------------------------------------------------------------------------
  function initSubmitPage() {
    var form = document.getElementById("story-submit-form");
    var statusBox = document.getElementById("submit-status-box");
    var userStoriesList = document.getElementById("user-stories-list");
    var contentInput = document.getElementById("chapter-content");
    var charCountEl = document.getElementById("content-char-count");

    var titleInput = document.getElementById("story-title");
    var authorInput = document.getElementById("author-name");
    var categoryInput = document.getElementById("story-category");
    var summaryInput = document.getElementById("story-summary");

    var previewCoverEl = document.getElementById("live-preview-cover");
    var previewDomainEl = document.getElementById("live-preview-domain");
    var previewMetaEl = document.getElementById("live-preview-meta");
    var previewTitleEl = document.getElementById("live-preview-title");
    var previewSummaryEl = document.getElementById("live-preview-summary");
    var previewAuthorEl = document.getElementById("live-preview-author");

    if (!form) return;

    function updateLivePreview() {
      var titleVal = titleInput && titleInput.value.trim() ? titleInput.value.trim() : "Your Story Title";
      var authorVal = authorInput && authorInput.value.trim() ? authorInput.value.trim() : "Author Name";
      var catVal = categoryInput && categoryInput.value ? categoryInput.value : "Fantasy";
      var sumVal =
        summaryInput && summaryInput.value.trim()
          ? summaryInput.value.trim()
          : "As you type your summary, this live story card updates automatically.";
      var cfg = getDomainConfig(catVal);

      if (previewCoverEl) {
        previewCoverEl.innerHTML = "";
        previewCoverEl.appendChild(buildDomainMediaElement(catVal, cfg.tagline));
      }
      if (previewDomainEl) {
        previewDomainEl.className = "story-domain-heading " + cfg.labelClass;
        previewDomainEl.textContent = "Domain: " + catVal;
      }
      if (previewMetaEl) previewMetaEl.textContent = "1 Chapter \u00B7 Live Preview";
      if (previewTitleEl) previewTitleEl.textContent = titleVal;
      if (previewSummaryEl) previewSummaryEl.textContent = sumVal;
      if (previewAuthorEl) previewAuthorEl.textContent = "By " + authorVal;
    }

    [titleInput, authorInput, categoryInput, summaryInput].forEach(function (el) {
      if (el) {
        el.addEventListener("input", updateLivePreview);
        el.addEventListener("change", updateLivePreview);
      }
    });

    function renderUserStoriesList() {
      if (!userStoriesList) return;
      var saved = getUserStories();
      userStoriesList.innerHTML = "";

      if (saved.length === 0) {
        var emptyMsg = document.createElement("p");
        emptyMsg.className = "section-desc";
        emptyMsg.textContent = "No custom stories published yet in this browser.";
        userStoriesList.appendChild(emptyMsg);
        return;
      }

      var ul = document.createElement("ul");
      ul.className = "styled-list";
      saved.forEach(function (story) {
        var li = document.createElement("li");
        var link = document.createElement("a");
        link.className = "text-link";
        link.href = "reader.html?id=" + encodeURIComponent(story.id);
        link.textContent = story.title + " (" + story.category + ")";

        var span = document.createElement("span");
        span.textContent = " \u2014 by " + story.author + " ";

        var delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn btn-secondary btn-sm";
        delBtn.style.marginLeft = "8px";
        delBtn.textContent = "Remove";
        delBtn.addEventListener("click", function () {
          var remaining = getUserStories().filter(function (s) {
            return s.id !== story.id;
          });
          saveUserStories(remaining);
          renderUserStoriesList();
        });

        li.appendChild(link);
        li.appendChild(span);
        li.appendChild(delBtn);
        ul.appendChild(li);
      });
      userStoriesList.appendChild(ul);
    }

    if (contentInput && charCountEl) {
      contentInput.addEventListener("input", function () {
        charCountEl.textContent = contentInput.value.length + " characters";
      });
    }

    function setFieldError(fieldId, errorId, message) {
      var input = document.getElementById(fieldId);
      var errorEl = document.getElementById(errorId);
      if (input) input.setAttribute("aria-invalid", message ? "true" : "false");
      if (errorEl) errorEl.textContent = message || "";
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var title = titleInput.value.trim();
      var author = authorInput.value.trim();
      var email = document.getElementById("author-email").value.trim();
      var category = categoryInput.value;
      var summary = summaryInput.value.trim();
      var chHeading = document.getElementById("chapter-heading").value.trim();
      var chContent = contentInput.value.trim();

      var isValid = true;
      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (title.length < 3) {
        setFieldError("story-title", "error-story-title", "Please enter a title with at least 3 characters.");
        isValid = false;
      } else {
        setFieldError("story-title", "error-story-title", "");
      }

      if (author.length < 2) {
        setFieldError("author-name", "error-author-name", "Please enter the author's name.");
        isValid = false;
      } else {
        setFieldError("author-name", "error-author-name", "");
      }

      if (!emailRegex.test(email)) {
        setFieldError("author-email", "error-author-email", "Please enter a valid email address.");
        isValid = false;
      } else {
        setFieldError("author-email", "error-author-email", "");
      }

      if (!category) {
        setFieldError("story-category", "error-story-category", "Please select a fiction domain.");
        isValid = false;
      } else {
        setFieldError("story-category", "error-story-category", "");
      }

      if (summary.length < 15) {
        setFieldError("story-summary", "error-story-summary", "Summary must be at least 15 characters long.");
        isValid = false;
      } else {
        setFieldError("story-summary", "error-story-summary", "");
      }

      if (chHeading.length < 3) {
        setFieldError("chapter-heading", "error-chapter-heading", "Enter a heading for Chapter 1.");
        isValid = false;
      } else {
        setFieldError("chapter-heading", "error-chapter-heading", "");
      }

      if (chContent.length < 40) {
        setFieldError("chapter-content", "error-chapter-content", "Story content must be at least 40 characters long.");
        isValid = false;
      } else {
        setFieldError("chapter-content", "error-chapter-content", "");
      }

      if (!isValid) {
        statusBox.className = "status-banner status-banner--error";
        statusBox.textContent = "Please fix the highlighted form errors before publishing.";
        statusBox.hidden = false;
        return;
      }

      var wordCount = chContent.split(/\s+/).length;
      var estMinutes = Math.max(1, Math.ceil(wordCount / 180));

      var newStory = {
        id: "user-" + Date.now(),
        title: title,
        author: author,
        category: category,
        readTime: estMinutes + " min read",
        summary: summary,
        chapters: [
          {
            number: 1,
            heading: chHeading,
            content: chContent
          }
        ]
      };

      var currentUserStories = getUserStories();
      currentUserStories.push(newStory);
      saveUserStories(currentUserStories);

      statusBox.className = "status-banner status-banner--success";
      statusBox.innerHTML = "";
      var msgText = document.createTextNode('Published "' + newStory.title + '" successfully. ');
      var readNowLink = document.createElement("a");
      readNowLink.className = "text-link";
      readNowLink.href = "reader.html?id=" + encodeURIComponent(newStory.id);
      readNowLink.textContent = "Read it in the Reader \u2192";
      statusBox.appendChild(msgText);
      statusBox.appendChild(readNowLink);
      statusBox.hidden = false;

      form.reset();
      if (charCountEl) charCountEl.textContent = "0 characters";
      updateLivePreview();
      renderUserStoriesList();
    });

    form.addEventListener("reset", function () {
      setTimeout(function () {
        if (charCountEl) charCountEl.textContent = "0 characters";
        updateLivePreview();
      }, 0);
    });

    updateLivePreview();
    renderUserStoriesList();
  }

  // ------------------------------------------------------------------------
  // Feature 6: XML Structure & Color-Coded XML Source Viewer (about.html)
  // ------------------------------------------------------------------------
  function renderSyntaxColoredXml(codeEl, rawXml) {
    codeEl.innerHTML = "";
    var lines = rawXml.split("\n");
    lines.forEach(function (line, lineIndex) {
      var tokenRegex = /(<\?[^?]+\?>|<\/?[a-zA-Z0-9_-]+(?:\s+[^>]*)?\/?>)/g;
      var lastIndex = 0;
      var match;

      while ((match = tokenRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          codeEl.appendChild(document.createTextNode(line.slice(lastIndex, match.index)));
        }
        var tagStr = match[0];
        var span = document.createElement("span");
        span.className = tagStr.startsWith("<?") ? "xml-decl" : "xml-tag";
        span.textContent = tagStr;
        codeEl.appendChild(span);
        lastIndex = tokenRegex.lastIndex;
      }

      if (lastIndex < line.length) {
        codeEl.appendChild(document.createTextNode(line.slice(lastIndex)));
      }
      if (lineIndex < lines.length - 1) {
        codeEl.appendChild(document.createTextNode("\n"));
      }
    });
  }

  function initAboutXmlPage(xmlRawFromFetch) {
    var xmlCodeEl = document.getElementById("xml-source-display");
    var xmlStatusEl = document.getElementById("xml-validation-status");
    var xmlTableBody = document.getElementById("xml-parsed-table-body");
    var revalidateBtn = document.getElementById("revalidate-xml-btn");

    if (!xmlCodeEl || !xmlStatusEl || !xmlTableBody) return;

    function inspectXml(rawXmlText) {
      renderSyntaxColoredXml(xmlCodeEl, rawXmlText);

      try {
        var parsed = parseXmlToStories(rawXmlText);
        var rootTag = parsed.xmlDoc.documentElement.nodeName;
        xmlStatusEl.className = "status-banner status-banner--success";
        xmlStatusEl.textContent =
          "Well-Formed XML Verified: Root <" +
          rootTag +
          "> parsed cleanly with " +
          parsed.stories.length +
          " <story> nodes.";

        xmlTableBody.innerHTML = "";
        parsed.stories.forEach(function (st) {
          var tr = document.createElement("tr");

          var tdId = document.createElement("td");
          tdId.textContent = st.id;

          var tdTitle = document.createElement("td");
          tdTitle.textContent = st.title;

          var tdAuthor = document.createElement("td");
          tdAuthor.textContent = st.author;

          var tdCat = document.createElement("td");
          tdCat.className = getDomainConfig(st.category).labelClass;
          tdCat.style.fontWeight = "700";
          tdCat.textContent = st.category;

          var tdCh = document.createElement("td");
          tdCh.className = "num-cell";
          tdCh.textContent = String(st.chapters.length);

          tr.appendChild(tdId);
          tr.appendChild(tdTitle);
          tr.appendChild(tdAuthor);
          tr.appendChild(tdCat);
          tr.appendChild(tdCh);
          xmlTableBody.appendChild(tr);
        });
      } catch (err) {
        xmlStatusEl.className = "status-banner status-banner--error";
        xmlStatusEl.textContent = err.message;
      }
    }

    if (xmlRawFromFetch) {
      inspectXml(xmlRawFromFetch);
    } else {
      xmlStatusEl.className = "status-banner status-banner--error";
      xmlStatusEl.textContent =
        "Note: Open through a local or web server to fetch data/stories.xml directly.";
    }

    if (revalidateBtn) {
      revalidateBtn.addEventListener("click", async function () {
        try {
          var res = await fetch("data/stories.xml");
          if (res.ok) {
            var freshText = await res.text();
            inspectXml(freshText);
          }
        } catch (e) {
          inspectXml(xmlCodeEl.textContent);
        }
      });
    }
  }

  // ------------------------------------------------------------------------
  // Initialize All Features on DOMContentLoaded
  // ------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", async function () {
    initThemeToggle();
    initMobileMenu();
    var data = await loadAllStories();
    initHomePage(data.stories);
    initCategoriesPage(data.stories);
    initReaderPage(data.stories);
    initSubmitPage();
    initAboutXmlPage(data.xmlRaw);
  });
})();
