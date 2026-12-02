// AUREV FASHION — storefront client script
(function () {
  'use strict';

  // ---- Year ----
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // ---- Header scroll effect ----
  var header = document.getElementById('siteHeader');
  window.addEventListener('scroll', function () {
    if (header) header.classList.toggle('scrolled', window.scrollY > 30);
  });

  // ---- Mobile nav ----
  var ham = document.getElementById('hamburger');
  var nav = document.getElementById('mainNav');
  if (ham && nav) {
    ham.addEventListener('click', function () { nav.classList.toggle('open'); });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); });
    });
  }

  // ---- Search overlay ----
  var searchBtn = document.getElementById('searchBtn');
  var overlay = document.getElementById('searchOverlay');
  var searchInput = document.getElementById('searchInput');
  var searchClose = document.getElementById('searchClose');
  function openSearch() {
    if (!overlay) return;
    overlay.classList.add('open');
    if (searchInput) setTimeout(function () { searchInput.focus(); }, 100);
  }
  function closeSearch() { if (overlay) overlay.classList.remove('open'); }
  if (searchBtn) searchBtn.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  if (overlay) overlay.addEventListener('click', function (e) { if (e.target === overlay) closeSearch(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSearch();
    if ((e.key === '/' && !/input|textarea|select/i.test((document.activeElement || {}).tagName)) && !overlay.classList.contains('open')) {
      e.preventDefault(); openSearch();
    }
  });
  if (searchInput) {
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var q = searchInput.value.trim();
        if (q) window.location.href = '/search?q=' + encodeURIComponent(q);
      }
    });
  }

  // ---- Toast ----
  var toast = document.getElementById('toast');
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }
  window.showToast = showToast;

  // ---- Cart badge ----
  function updateBadge(count) {
    var badge = document.getElementById('cartBadge');
    if (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'grid' : 'none';
    }
  }

  // ---- Add to cart (product cards) ----
  function addToCart(id, size, color, qty) {
    var body = new URLSearchParams();
    body.set('id', id);
    body.set('size', size || '');
    body.set('color', color || '');
    body.set('quantity', qty || 1);
    fetch('/cart/add', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d.ok) { updateBadge(d.count); showToast('Added to cart'); } else { showToast(d.error || 'Could not add to cart'); } })
      .catch(function () { showToast('Network error'); });
  }
  window.addToCart = addToCart;

  document.querySelectorAll('.add-cart-btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      addToCart(btn.dataset.id, btn.dataset.size, btn.dataset.color, 1);
    });
  });

  // ---- Cart item controls ----
  document.querySelectorAll('.cart-item').forEach(function (item) {
    var id = item.dataset.id, size = item.dataset.size, color = item.dataset.color;
    var qtyInput = item.querySelector('.ci-qty');
    item.querySelector('.ci-inc').addEventListener('click', function () {
      var v = (parseInt(qtyInput.value, 10) || 1) + 1;
      updateQty(id, size, color, v, qtyInput);
    });
    item.querySelector('.ci-dec').addEventListener('click', function () {
      var v = (parseInt(qtyInput.value, 10) || 1) - 1;
      updateQty(id, size, color, v, qtyInput);
    });
    var rm = item.querySelector('.remove-btn');
    if (rm) rm.addEventListener('click', function () {
      removeItem(id, size, color);
    });
  });

  function updateQty(id, size, color, qty, input) {
    var body = new URLSearchParams();
    body.set('id', id); body.set('size', size || ''); body.set('color', color || ''); body.set('quantity', qty);
    fetch('/cart/update', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.ok) {
          if (input) input.value = qty;
          updateBadge(d.count);
        }
      });
  }
  function removeItem(id, size, color) {
    var body = new URLSearchParams();
    body.set('id', id); body.set('size', size || ''); body.set('color', color || '');
    fetch('/cart/remove', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.ok) {
          updateBadge(d.count);
          showToast('Item removed');
          var card = document.querySelector('.cart-item[data-id="' + CSS.escape(id) + '"]');
          if (card) card.remove();
        }
      });
  }

  var clearBtn = document.getElementById('clearCart');
  if (clearBtn) clearBtn.addEventListener('click', function () {
    fetch('/cart/clear', { method: 'POST' }).then(function (r) { return r.json(); }).then(function (d) {
      if (d.ok) { updateBadge(0); showToast('Cart cleared'); setTimeout(function () { window.location.reload(); }, 800); }
    });
  });

  // ---- Product detail: size/colour/qty + add to cart ----
  var selectedSize = '', selectedColor = '';
  var sizeVal = document.getElementById('sizeVal');
  var colorVal = document.getElementById('colorVal');
  document.querySelectorAll('[data-option="size"]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-option="size"]').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active'); selectedSize = b.dataset.value;
      if (sizeVal) sizeVal.textContent = selectedSize;
    });
  });
  document.querySelectorAll('[data-option="color"]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-option="color"]').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active'); selectedColor = b.dataset.value;
      if (colorVal) colorVal.textContent = selectedColor;
    });
  });

  var qtyInput = document.getElementById('qtyInput');
  var qDec = document.getElementById('qtyDec'), qInc = document.getElementById('qtyInc');
  if (qDec) qDec.addEventListener('click', function () { var v = Math.max(1, (parseInt(qtyInput.value, 10) || 1) - 1); qtyInput.value = v; });
  if (qInc) qInc.addEventListener('click', function () { var v = (parseInt(qtyInput.value, 10) || 1) + 1; qtyInput.value = v; });

  var pdAdd = document.getElementById('pdAddCart');
  if (pdAdd && window.PRODUCT_ID) {
    pdAdd.addEventListener('click', function () {
      if (!selectedSize && !selectedColor) {
        // auto-select first options if none chosen
        var firstSize = document.querySelector('[data-option="size"]');
        var firstColor = document.querySelector('[data-option="color"]');
        if (firstSize) { firstSize.click(); }
        if (firstColor) { firstColor.click(); }
      }
      addToCart(window.PRODUCT_ID, selectedSize, selectedColor, parseInt(qtyInput.value, 10) || 1);
    });
  }
  var pdApply = document.getElementById('pdApply');
  if (pdApply) {
    pdApply.addEventListener('click', function (e) {
      // ensure options recorded before going to checkout
      if (window.PRODUCT_ID && !selectedSize && !selectedColor) {
        var fs = document.querySelector('[data-option="size"]');
        var fc = document.querySelector('[data-option="color"]');
        if (fs) fs.click(); if (fc) fc.click();
      }
    });
  }

  // ---- Gallery thumbnails ----
  document.querySelectorAll('.gallery-thumbs img').forEach(function (thumb) {
    thumb.addEventListener('click', function () {
      var main = document.getElementById('mainImg');
      if (main) main.src = thumb.dataset.main || thumb.src;
      document.querySelectorAll('.gallery-thumbs img').forEach(function (t) { t.classList.remove('active'); });
      thumb.classList.add('active');
    });
  });

  // ---- Reveal on scroll ----
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  // initial badge
  var badge = document.getElementById('cartBadge');
  if (badge) {
    var c = parseInt(badge.textContent, 10) || 0;
    badge.style.display = c > 0 ? 'grid' : 'none';
  }
})();
