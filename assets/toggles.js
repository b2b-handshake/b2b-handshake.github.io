(() => {
'use strict';
document.addEventListener('click', (e) => {
  const preview = e.target.closest('[data-schema-preview]');
  const boxed = e.target.closest('[data-schema-box]');
  const trigger = preview || boxed;
  if (!trigger) return;
  if (trigger.tagName === 'A') e.preventDefault();
  const box = document.getElementById(preview ? 'schema-preview-box' : 'spec-schema-drawer');
  if (!box) return;
  box.hidden = !box.hidden;
  document.querySelectorAll(preview ? '[data-schema-preview]' : '[data-schema-box]').forEach((b) => {
    b.setAttribute('aria-expanded', String(!box.hidden));
  });
});
})();
