// Assemble the email address only on click so it never appears in the page source.
(function () {
  var el = document.getElementById('email');
  var text = document.getElementById('email-text');
  if (el) {
    var emailLinks = [el];
    function revealEmail(e) {
      e.preventDefault();
      var addr = el.dataset.u + '@' + el.dataset.d;
      emailLinks.forEach(function (link) {
        link.href = 'mailto:' + addr;
        link.removeAttribute('role');
        link.removeEventListener('click', revealEmail);
      });
      if (text) {
        text.textContent = addr;
        text.hidden = false;
      }
    }
    emailLinks.forEach(function (link) {
      link.addEventListener('click', revealEmail);
    });
  }
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  var backgroundPicker = document.getElementById('background-picker');
  if (backgroundPicker) {
    var backgroundKey = 'qzhou-page-background';
    var savedBackground;
    try { savedBackground = window.localStorage.getItem(backgroundKey); } catch (e) {}

    backgroundPicker.querySelectorAll('input').forEach(function (option) {
      if (option.value === savedBackground) {
        option.checked = true;
        document.documentElement.dataset.background = option.value;
      }
    });
    backgroundPicker.addEventListener('change', function (e) {
      var option = e.target;
      if (option.name !== 'page-background' || !option.checked) return;
      document.documentElement.dataset.background = option.value;
      try { window.localStorage.setItem(backgroundKey, option.value); } catch (e) {}
    });
    backgroundPicker.hidden = false;
  }

  // Teasers built from several short clips: play them in turn while in view.
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-clips]').forEach(function (box) {
    var vids = Array.prototype.slice.call(box.querySelectorAll('video'));
    var label = box.querySelector('.clip-label');
    var cur = 0;
    var visible = false;

    function show(i) {
      vids.forEach(function (v, j) { v.classList.toggle('on', j === i); });
      label.textContent = vids[i].dataset.label;
      cur = i;
    }
    function play() {
      var v = vids[cur];
      if (!v.src) v.src = v.dataset.src;
      v.currentTime = 0;
      v.play().catch(function () {});
    }
    vids.forEach(function (v) {
      v.addEventListener('ended', function () {
        show((cur + 1) % vids.length);
        if (visible) play();
      });
    });
    show(0);
    if (still || !('IntersectionObserver' in window)) return;

    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) play(); else vids[cur].pause();
    }, { threshold: 0.4 }).observe(box);
  });

  // Cat stickers hop when clicked.
  document.querySelectorAll('.cat').forEach(function (cat) {
    cat.addEventListener('click', function () {
      cat.classList.remove('hop');
      void cat.offsetWidth;
      cat.classList.add('hop');
    });
    cat.addEventListener('animationend', function (e) {
      if (e.animationName === 'cat-hop') cat.classList.remove('hop');
    });
  });

  // Publication timeline: filter by research direction, hiding years left empty.
  var pubs = document.getElementById('publications');
  if (pubs) {
    var buttons = pubs.querySelectorAll('.filters button');
    var filter = function (topic) {
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === topic)); });
      pubs.querySelectorAll('.tl-year').forEach(function (year) {
        var any = false;
        year.querySelectorAll('.tl-item').forEach(function (it) {
          var on = topic === 'all' || it.dataset.topic === topic;
          it.hidden = !on;
          any = any || on;
        });
        year.hidden = !any;
      });
    };
    buttons.forEach(function (b) {
      b.addEventListener('click', function () { filter(b.dataset.filter); });
    });
    // Research cards jump to the timeline already filtered to their direction.
    document.querySelectorAll('.topic-card[data-filter]').forEach(function (card) {
      card.addEventListener('click', function () { filter(card.dataset.filter); });
    });

    if (!still && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      pubs.querySelectorAll('.tl-item').forEach(function (it) {
        it.classList.add('reveal');
        io.observe(it);
      });
    }
  }
})();
