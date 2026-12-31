// Fills every .h3ap-strip on a member's page with the member badges.
// Self-hosted copy for pgxlab.xyz (same-origin).
(function () {
  var base = "/webring/";

  function build() {
    document.querySelectorAll(".h3ap-strip:empty").forEach(function (strip) {
      var track = document.createElement("div");
      track.className = "h3ap-track";
      // Two copies of the list make the scroll loop without a gap.
      [false, true].forEach(function (copy) {
        MEMBERS.forEach(function (m) {
          var a = document.createElement("a");
          a.href = "https://" + m.domain + "/";
          a.title = m.name;
          if (copy) { a.tabIndex = -1; a.setAttribute("aria-hidden", "true"); }
          var img = document.createElement("img");
          img.src = base + "badges/" + m.badge;
          img.alt = m.name;
          img.width = 88;
          img.height = 31;
          a.appendChild(img);
          track.appendChild(a);
        });
      });
      strip.appendChild(track);
    });
  }

  var s = document.createElement("script");
  s.src = base + "members.js";
  s.onload = build;
  document.head.appendChild(s);
})();
