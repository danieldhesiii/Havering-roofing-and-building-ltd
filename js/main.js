(function () {
  "use strict";

  // Mobile nav toggle
  var toggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("site-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.tagName === "A" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      }
    });
  }

  // Reveal sections as they enter the viewport
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealEls = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { observer.observe(el); });
  }

  // Footer year
  var year = document.getElementById("year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  // ---- Contact details (single source of truth) ----
  var EMAIL = "info@haveringroofing.com";
  var WHATSAPP = "447783029385"; // 07783 029 385 in international form

  // ---- Cost estimator ----
  var estForm = document.getElementById("estimate-form");

  if (estForm) {
    var jobType = document.getElementById("job-type");
    var rangeEl = document.getElementById("estimate-range");
    var noteEl = document.getElementById("estimate-note");
    var hintEl = estForm.querySelector('[data-field="hint"]');
    var sendEl = document.getElementById("estimate-send");

    var JOB_FIELDS = {
      "new-roof": ["property", "material", "storeys"],
      "roof-repair": ["storeys"],
      "flat-roof": ["area"],
      "chimney": ["storeys"],
      "roofline": ["property", "storeys"],
      "gutter-clean": ["property"],
      "roof-clean": ["property", "storeys"]
    };

    var JOB_LABELS = {
      "new-roof": "New roof / re-roof",
      "roof-repair": "Roof repair",
      "flat-roof": "Flat roof",
      "chimney": "Chimney repair / rebuild",
      "roofline": "Fascias, soffits & guttering",
      "gutter-clean": "Gutter clearing",
      "roof-clean": "Roof cleaning / moss removal"
    };

    // Rough UK ballpark bands. Guide only, confirmed on a free visit.
    var PROPERTY_FACTOR = { terraced: 0.85, semi: 1, detached: 1.35, bungalow: 0.9 };

    function accessBump(storeys) {
      if (storeys === "three") return 1.2;
      if (storeys === "single") return 0.92;
      return 1;
    }

    function round50(n) { return Math.round(n / 50) * 50; }

    function money(n) { return "£" + round50(n).toLocaleString("en-GB"); }

    function compute(v) {
      var pf = PROPERTY_FACTOR[v.property] || 1;
      var ab = accessBump(v.storeys);
      switch (v.job) {
        case "new-roof": {
          var base = 7000 * pf * ab;
          if (v.material === "slate") base *= 1.4;
          return { min: base * 0.82, max: base * 1.3 };
        }
        case "roof-repair":
          return { min: 150 * ab, max: 850 * ab };
        case "flat-roof": {
          var area = Math.max(1, parseFloat(v.area) || 0);
          return { min: Math.max(750, area * 90), max: Math.max(1100, area * 135) };
        }
        case "chimney":
          return { min: 450 * ab, max: 3000 * ab };
        case "roofline": {
          var rl = 2600 * pf * ab;
          return { min: rl * 0.7, max: rl * 1.3 };
        }
        case "gutter-clean":
          return { min: 60 * pf, max: 140 * pf };
        case "roof-clean": {
          var rc = 550 * pf * ab;
          return { min: rc * 0.7, max: rc * 1.35 };
        }
        default:
          return null;
      }
    }

    function readValues() {
      return {
        job: jobType.value,
        property: (document.getElementById("property-type") || {}).value,
        material: (document.getElementById("material") || {}).value,
        area: (document.getElementById("area") || {}).value,
        storeys: (document.getElementById("storeys") || {}).value
      };
    }

    function summaryText(v, result) {
      var lines = ["Rough estimate enquiry from the website:", ""];
      lines.push("Job: " + (JOB_LABELS[v.job] || v.job));
      if (JOB_FIELDS[v.job].indexOf("property") > -1 && v.property) {
        lines.push("Property: " + v.property);
      }
      if (JOB_FIELDS[v.job].indexOf("material") > -1 && v.material) {
        lines.push("Covering: " + v.material);
      }
      if (JOB_FIELDS[v.job].indexOf("area") > -1 && v.area) {
        lines.push("Flat roof area: " + v.area + " m2");
      }
      if (JOB_FIELDS[v.job].indexOf("storeys") > -1 && v.storeys) {
        lines.push("Access: " + v.storeys);
      }
      lines.push("Website guide price: " + money(result.min) + " to " + money(result.max));
      lines.push("", "Please confirm with a free visit. My details:");
      return lines.join("\n");
    }

    function update() {
      var v = readValues();

      // Toggle which fields show for this job
      var active = JOB_FIELDS[v.job] || [];
      estForm.querySelectorAll("[data-field]").forEach(function (el) {
        var key = el.getAttribute("data-field");
        if (key === "hint") return;
        el.hidden = active.indexOf(key) === -1;
      });

      if (!v.job) {
        rangeEl.textContent = "£0";
        noteEl.textContent = "Choose a job type and fill in the details to see your estimate.";
        hintEl.textContent = "Pick a job type to see a price range.";
        sendEl.setAttribute("href", "tel:+448008589327");
        return;
      }

      var result = compute(readValues());
      rangeEl.textContent = money(result.min) + " to " + money(result.max);
      noteEl.textContent = "Typical range for a " + JOB_LABELS[v.job].toLowerCase() + ". We confirm the real price with a free visit.";
      hintEl.textContent = "Adjust the details above to refine your estimate.";

      var body = summaryText(readValues(), result);
      var subject = "Estimate enquiry: " + JOB_LABELS[v.job];
      sendEl.setAttribute(
        "href",
        "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body)
      );
    }

    estForm.addEventListener("change", update);
    estForm.addEventListener("input", update);
    update();
  }

  // ---- Quote form (opens email or WhatsApp prefilled) ----
  var quoteForm = document.getElementById("quote-form");

  if (quoteForm) {
    var quoteError = document.getElementById("quote-error");
    var pendingSend = "email";

    quoteForm.querySelectorAll("button[type='submit']").forEach(function (btn) {
      btn.addEventListener("click", function () {
        pendingSend = btn.getAttribute("data-send") || "email";
      });
    });

    quoteForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = new FormData(quoteForm);
      var name = (data.get("name") || "").toString().trim();

      if (!name) {
        quoteError.hidden = false;
        document.getElementById("q-name").focus();
        return;
      }
      quoteError.hidden = true;

      var lines = [
        "New roofing enquiry from the website:",
        "",
        "Name: " + name,
        "Phone: " + ((data.get("phone") || "").toString().trim() || "(not given)"),
        "Area / postcode: " + ((data.get("postcode") || "").toString().trim() || "(not given)"),
        "Service: " + ((data.get("service") || "").toString().trim() || "(not chosen)"),
        "",
        "Details:",
        (data.get("message") || "").toString().trim() || "(none added)"
      ];
      var body = lines.join("\n");

      if (pendingSend === "whatsapp") {
        window.open(
          "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(body),
          "_blank",
          "noopener"
        );
      } else {
        window.location.href =
          "mailto:" + EMAIL +
          "?subject=" + encodeURIComponent("Roofing enquiry from " + name) +
          "&body=" + encodeURIComponent(body);
      }
    });
  }
})();
