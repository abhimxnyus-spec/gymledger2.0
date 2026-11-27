(function () {
  var root = document.documentElement;
  var INTRO_MS = 2900, FLY_MS = 1000;
  var initialized = false;

  function init() {
    if (initialized) return;
    if (!root.classList.contains('gl-splash-on')) return;
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        root.classList.remove('gl-splash-on');
        return;
      }
    } catch (_) {}

    if (!document.body) {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }
    initialized = true;

    try { sessionStorage.setItem('gl_splash_seen', '1'); } catch (e) {}

    var ov = document.createElement('div');
    ov.id = 'gl-splash';
    ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML = '<div class="gl-logo gl-intro" id="gl-big">' +
      '<i class="gl-layer gl-l"></i><i class="gl-layer gl-r"></i><i class="gl-layer gl-c"></i><i class="gl-layer gl-w"></i></div>';
    document.body.appendChild(ov);
    window.scrollTo(0, 0);
    var prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    var big = document.getElementById('gl-big');
    var flown = false, timer = setTimeout(fly, INTRO_MS);
    var failsafeTimer = setTimeout(done, 7000);

    function done() {
      clearTimeout(timer);
      clearTimeout(failsafeTimer);
      root.classList.remove('gl-splash-on');
      root.classList.remove('gl-splash-fade');
      root.style.overflow = prevOverflow;
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      ov.removeEventListener('click', skip);
      document.removeEventListener('keydown', skip);
    }

    function fly() {
      if (flown) return;
      flown = true;
      clearTimeout(timer);
      var slot = document.querySelector('#gl-slot .gl-logo');
      var a = big ? big.getBoundingClientRect() : null;
      var b = slot ? slot.getBoundingClientRect() : null;
      if (!a || !b || !b.width || !big.animate) {
        ov.classList.add('gl-fade');
        root.classList.add('gl-splash-fade');
        setTimeout(done, 400);
        return;
      }
      big.style.animation = 'none';
      big.style.transformOrigin = '0 0';
      ov.classList.add('gl-fade');
      root.classList.add('gl-splash-fade');
      var s = b.width / a.width;
      var anim = big.animate(
        [{ transform: 'none' },
         { transform: 'translate(' + (b.left - a.left) + 'px,' + (b.top - a.top) + 'px) scale(' + s + ')' }],
        { duration: FLY_MS, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' }
      );
      anim.onfinish = done;
      setTimeout(done, FLY_MS + 600);
    }

    function skip(e) {
      if (e && e.type === 'keydown' && e.key !== 'Escape' && e.key !== 'Esc' && e.keyCode !== 27) return;
      fly();
    }

    ov.addEventListener('click', skip);
    document.addEventListener('keydown', skip);
  }

  window.initGlSplash = init;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
