// upi.js - "UPI ID copy" button. Works without a module loader.
document.querySelectorAll('[data-copy]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var text = btn.getAttribute('data-copy');
    var out = document.getElementById(btn.getAttribute('data-out'));
    function done(msg) { if (out) out.textContent = msg; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        done('कॉपी हो गया: ' + text);
      }).catch(function () {
        done('कॉपी नहीं हो सका — UPI ID को अँगुली से चुनकर कॉपी करें: ' + text);
      });
    } else {
      done('कॉपी नहीं हो सका — UPI ID को अँगुली से चुनकर कॉपी करें: ' + text);
    }
  });
});
