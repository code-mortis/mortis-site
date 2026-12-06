const modal = document.querySelector<HTMLDialogElement>('#capture-dialog');
if (modal) {
  const image = modal.querySelector('img')!;
  const title = modal.querySelector('h2')!;
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest<HTMLElement>('[data-enlarge], [data-open-view]');
    if (!trigger) return;
    const picture = trigger.dataset.openView
      ? document.getElementById(trigger.dataset.openView)?.querySelector<HTMLElement>('[data-enlarge]')
      : trigger;
    if (!picture?.dataset.full) return;
    title.textContent = picture.dataset.label ?? 'App capture';
    image.src = picture.dataset.full;
    image.alt = picture.querySelector('img')?.alt ?? picture.dataset.alt ?? '';
    modal.style.setProperty('--native-width', picture.dataset.width + 'px');
    modal.showModal();
  });
  modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
  modal.querySelector('button')?.addEventListener('click', () => modal.close());
}
for (const demo of document.querySelectorAll<HTMLElement>('[data-boundary]')) {
  const day = demo.querySelector<HTMLSelectElement>('[data-day]')!;
  const condition = demo.querySelector<HTMLSelectElement>('[data-condition]')!;
  const operator = demo.querySelector('[data-operator]')!;
  const result = demo.querySelector<HTMLElement>('[data-result]')!;
  demo.addEventListener('change', () => {
    const inclusive = condition.value === 'fixed';
    const queued = inclusive ? Number(day.value) <= 0 : Number(day.value) < 0;
    operator.textContent = inclusive ? '<=' : '<';
    result.dataset.result = queued ? 'queued' : 'skipped';
    result.textContent = queued ? 'Reminder queued' : 'Reminder skipped';
  });
}
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  const code = button.closest('.code-sample')?.querySelector('code');
  button.addEventListener('click', async () => {
    if (!code) return;
    try { await navigator.clipboard.writeText(code.textContent || ''); button.textContent = 'Copied'; }
    catch {
      const range = document.createRange(); range.selectNodeContents(code);
      const selection = getSelection(); selection?.removeAllRanges(); selection?.addRange(range);
      button.textContent = 'Text selected';
    }
    setTimeout(() => { button.textContent = 'Copy'; }, 1800);
  });
}

// Repository tour: three tabs with a progress bar. CSS fills the bar; when it ends, the next step opens.
const tour = document.querySelector<HTMLElement>('[data-tour-steps]');
if (tour) {
  const tabs = [...tour.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const show = (index: number, focus = false) => tabs.forEach((tab, i) => {
    const selected = i === index;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    tab.classList.toggle('done', i < index);
    document.getElementById(tab.getAttribute('aria-controls')!)!.hidden = !selected;
    if (selected && focus) tab.focus();
  });
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(i));
    tab.addEventListener('animationend', () => show((i + 1) % tabs.length));
    tab.addEventListener('keydown', event => {
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (step) { event.preventDefault(); show((i + step + tabs.length) % tabs.length, true); }
    });
  });
  // The bar plays only while the tour is on screen.
  new IntersectionObserver(([entry]) => tour.classList.toggle('playing', entry.isIntersecting), { threshold: 0.4 }).observe(tour);
}
