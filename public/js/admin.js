// AUREV FASHION — admin panel client script
(function () {
  'use strict';

  function toast(msg) {
    var t = document.getElementById('toast') || document.createElement('div');
    if (!t.id) { t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._tm); t._tm = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  // ---- Product form: edit / reset / upload ----
  var products = window.__PRODUCTS__ || [];
  var form = document.getElementById('productForm');
  if (form) {
    var categories = Array.from(document.querySelectorAll('#f_category option')).map(function (o) { return o.value; });

    function loadProduct(p) {
      document.getElementById('f_id').value = p.id || '';
      document.getElementById('f_name').value = p.name || '';
      document.getElementById('f_slug').value = p.slug || '';
      document.getElementById('f_category').value = p.category || categories[0] || '';
      document.getElementById('f_image').value = p.image || '';
      document.getElementById('f_desc').value = p.description || '';
      document.getElementById('f_sizes').value = (p.sizes || []).join(', ');
      document.getElementById('f_colors').value = (p.colors || []).join(', ');
      document.getElementById('f_avail').value = p.availability || 'available';
      document.getElementById('f_price').value = p.price != null ? p.price : '';
      document.getElementById('f_featured').checked = !!p.featured;
      document.getElementById('formTitle').textContent = 'Edit Product';
    }
    function resetForm() {
      form.reset();
      document.getElementById('f_id').value = '';
      document.getElementById('formTitle').textContent = 'Add New Product';
      var pv = document.getElementById('f_preview'); if (pv) pv.style.display = 'none';
    }
    window.__resetProductForm = resetForm;

    document.querySelectorAll('.edit-product').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.dataset.id;
        var p = products.find(function (x) { return x.id === id; });
        if (p) loadProduct(p);
      });
    });
    var resetBtn = document.getElementById('resetForm');
    if (resetBtn) resetBtn.addEventListener('click', resetForm);

    // image upload
    var fileInput = document.getElementById('f_file');
    var imageInput = document.getElementById('f_image');
    var preview = document.getElementById('f_preview');
    if (fileInput) fileInput.addEventListener('change', function () {
      var file = fileInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var fd = new FormData();
        // build dataURL and post
        var img = new Image();
        img.onload = function () {
          // downscale via canvas
          var max = 900;
          var scale = Math.min(1, max / img.width);
          var cv = document.createElement('canvas');
          cv.width = img.width * scale; cv.height = img.height * scale;
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          var dataUrl = cv.toDataURL('image/jpeg', 0.82);
          fetch('/admin/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ imageData: dataUrl }) })
            .then(function (r) { return r.json(); })
            .then(function (d) {
              if (d.ok) { imageInput.value = d.url; if (preview) { preview.src = d.url; preview.style.display = 'block'; } toast('Image uploaded'); }
              else toast('Upload failed');
            });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ---- Category edit ----
  document.querySelectorAll('.edit-cat').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.getElementById('c_slug').value = btn.dataset.slug;
      document.getElementById('c_slug2').value = btn.dataset.slug;
      document.getElementById('c_name').value = btn.dataset.name;
      document.getElementById('c_sort').value = btn.dataset.order;
      var desc = document.querySelector('textarea[name="description"]');
      if (desc) desc.value = btn.dataset.desc;
    });
  });
})();
