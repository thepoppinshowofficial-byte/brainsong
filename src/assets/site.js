/* The Seam — progressive enhancement only. Every page reads fine without this file. */
(function () {
  "use strict";

  var store = {
    get: function (key) {
      try {
        return window.localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    set: function (key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (e) {
        /* private browsing — the feature degrades, nothing breaks */
      }
    },
  };

  function postJSON(url, body) {
    return fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }).then(function (res) {
      return res.json().then(function (data) {
        if (!res.ok) throw new Error(data && data.error ? data.error : "Request failed");
        return data;
      });
    });
  }

  /* ---------- Scroll reveals ---------- */

  function initReveals() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("in");
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );
    items.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i % 6, 5) * 60 + "ms";
      io.observe(el);
    });
  }

  /* ---------- Newsletter ---------- */

  function initNewsletter() {
    document.querySelectorAll("form[data-newsletter]").forEach(function (form) {
      var input = form.querySelector("input[type=email]");
      var button = form.querySelector("button");
      var note = form.querySelector("[data-note]");
      var idle = note ? note.textContent : "";

      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var email = (input.value || "").trim();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          input.setAttribute("aria-invalid", "true");
          if (note) {
            note.textContent = "That address is missing something. Have another look.";
            note.setAttribute("data-state", "error");
          }
          input.focus();
          return;
        }

        input.removeAttribute("aria-invalid");
        button.disabled = true;
        if (note) {
          note.textContent = "Adding you to the list…";
          note.setAttribute("data-state", "pending");
        }

        postJSON("/api/newsletter", { email: email, source: form.dataset.newsletter || "site" })
          .then(function (data) {
            form.reset();
            if (!note) return;
            note.setAttribute("data-state", "ok");
            note.textContent =
              data.status === "already-subscribed"
                ? "You are already on the list. The next issue is on its way."
                : "Done. Look for Issue No. 42 on a Thursday.";
          })
          .catch(function (error) {
            if (!note) return;
            note.setAttribute("data-state", "error");
            note.textContent = error.message || "Something went wrong. Try again shortly.";
          })
          .finally(function () {
            button.disabled = false;
            if (note && note.getAttribute("data-state") === "ok") {
              window.setTimeout(function () {
                note.setAttribute("data-state", "idle");
                note.textContent = idle;
              }, 9000);
            }
          });
      });

      input.addEventListener("input", function () {
        input.removeAttribute("aria-invalid");
        if (note && note.getAttribute("data-state") === "error") {
          note.setAttribute("data-state", "idle");
          note.textContent = idle;
        }
      });
    });
  }

  /* ---------- Reader poll ---------- */

  function initPoll() {
    var poll = document.querySelector("[data-poll]");
    if (!poll) return;

    var slug = poll.dataset.poll;
    var status = poll.querySelector("[data-poll-status]");
    var buttons = Array.prototype.slice.call(poll.querySelectorAll(".poll__option"));
    var voteKey = "seam.poll." + slug;
    var myVote = store.get(voteKey);

    function paint(data) {
      poll.classList.remove("is-loading");
      var total = data.total || 0;
      buttons.forEach(function (button) {
        var key = button.dataset.option;
        var votes = (data.counts && data.counts[key]) || 0;
        var pct = total ? Math.round((votes / total) * 1000) / 10 : 0;
        button.querySelector(".poll__fill").style.setProperty("--pct", pct + "%");
        button.querySelector(".poll__pct").textContent = pct.toFixed(1) + "%";
        if (myVote === key) button.setAttribute("data-mine", "true");
      });
      if (!status) return;
      if (total === 0) {
        status.textContent = "No votes yet — be the first.";
      } else {
        status.textContent = total + (total === 1 ? " vote counted" : " votes counted");
      }
    }

    function lock() {
      poll.classList.add("is-voted");
      buttons.forEach(function (button) {
        button.disabled = true;
      });
    }

    fetch("/api/poll")
      .then(function (res) {
        return res.json();
      })
      .then(function (data) {
        paint(data);
        if (myVote) lock();
      })
      .catch(function () {
        poll.classList.remove("is-loading");
        if (status) status.textContent = "Results are unavailable right now.";
      });

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        if (myVote) return;
        myVote = button.dataset.option;
        store.set(voteKey, myVote);
        lock();
        if (status) status.textContent = "Counting…";
        postJSON("/api/poll", { option: myVote })
          .then(paint)
          .catch(function () {
            if (status) status.textContent = "Your vote did not reach us. Reload to try again.";
          });
      });
    });
  }

  /* ---------- Recommendations ---------- */

  function initRecommendations() {
    var counters = Array.prototype.slice.call(document.querySelectorAll("[data-rec-count]"));
    var button = document.querySelector("[data-rec-button]");
    if (!counters.length && !button) return;

    var slugs = counters
      .map(function (el) {
        return el.dataset.recCount;
      })
      .filter(Boolean);

    function render(counts) {
      counters.forEach(function (el) {
        var n = counts[el.dataset.recCount] || 0;
        el.removeAttribute("data-loading");
        el.textContent = n === 0 ? "No recommendations yet" : n + (n === 1 ? " recommendation" : " recommendations");
      });
    }

    if (slugs.length) {
      fetch("/api/recommendations?slugs=" + encodeURIComponent(slugs.join(",")))
        .then(function (res) {
          return res.json();
        })
        .then(function (data) {
          render(data.counts || {});
        })
        .catch(function () {
          counters.forEach(function (el) {
            el.removeAttribute("data-loading");
            el.textContent = "";
          });
        });
    }

    if (!button) return;
    var slug = button.dataset.recButton;
    var doneKey = "seam.rec." + slug;
    if (store.get(doneKey)) {
      button.setAttribute("aria-pressed", "true");
      button.disabled = true;
      button.querySelector("[data-rec-label]").textContent = "Recommended";
    }

    button.addEventListener("click", function () {
      if (button.disabled) return;
      button.disabled = true;
      button.setAttribute("aria-pressed", "true");
      button.querySelector("[data-rec-label]").textContent = "Recommended";
      store.set(doneKey, "1");
      postJSON("/api/recommendations", { slug: slug })
        .then(function (data) {
          var counts = {};
          counts[slug] = data.total;
          render(counts);
        })
        .catch(function () {
          counters.forEach(function (el) {
            el.removeAttribute("data-loading");
          });
        });
    });
  }

  function boot() {
    initReveals();
    initNewsletter();
    initPoll();
    initRecommendations();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
