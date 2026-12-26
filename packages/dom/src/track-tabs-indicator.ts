/** Track the tab selected by DOM id among the indicator's direct siblings. */
export function trackTabsIndicator(indicator: HTMLElement | null) {
  if (!indicator) return;
  const list = indicator.parentElement;
  const view = indicator.ownerDocument.defaultView;
  if (!list || !view) return;

  let buttons: HTMLElement[] = [];
  let selectedId: string | undefined;
  let selected: HTMLElement | undefined;
  let vertical: boolean | undefined;

  const measure = () => {
    if (!selected) {
      indicator.hidden = true;
      return;
    }
    // Both elements share the positioned list's scroll coordinates.
    const offset = vertical ? selected.offsetTop : selected.offsetLeft;
    const size = vertical ? selected.offsetHeight : selected.offsetWidth;
    const style = indicator.style;
    if (style.getPropertyValue('--tabs-indicator-offset') !== `${offset}px`) {
      style.setProperty('--tabs-indicator-offset', `${offset}px`);
    }
    if (style.getPropertyValue('--tabs-indicator-size') !== `${size}px`) {
      style.setProperty('--tabs-indicator-size', `${size}px`);
    }
    const hidden = size === 0;
    if (indicator.hidden !== hidden) indicator.hidden = hidden;
  };

  const resize = view.ResizeObserver && new view.ResizeObserver(measure);
  if (resize) resize.observe(list);
  else view.addEventListener('resize', measure);

  const refreshButtons = () => {
    const removed = new Set(buttons);
    buttons = Array.from(list.querySelectorAll<HTMLElement>(':scope > [role="tab"]'));
    for (const button of buttons) {
      if (!removed.delete(button)) resize?.observe(button, { box: 'border-box' });
    }
    for (const button of removed) resize?.unobserve(button);
  };

  // Reordering equal-sized tabs or changing the list gap need not trigger a resize.
  // Ignore our own style writes and let ResizeObserver handle nested button content.
  function affectsLayout({ target, type }: MutationRecord) {
    return (
      target === list ||
      (type === 'attributes' && target.parentNode === list && target !== indicator)
    );
  }

  function refresh(records: MutationRecord[]) {
    if (records.some((record) => record.type === 'childList' || record.attributeName === 'role')) {
      refreshButtons();
    }
    selected = buttons.find((button) => button.id === selectedId);
    measure();
  }

  const mutations = new view.MutationObserver((records) => {
    if (records.some(affectsLayout)) refresh(records);
  });
  mutations.observe(list, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['id', 'role', 'class', 'style', 'dir', 'hidden', 'disabled'],
  });
  refreshButtons();

  function update(id: string | undefined, orientation: 'horizontal' | 'vertical' = 'horizontal') {
    const isVertical = orientation === 'vertical';
    // Consume pending layout changes now so the observer won't repeat the measurement.
    const records = mutations.takeRecords();
    if (resize && id === selectedId && vertical === isVertical && !records.some(affectsLayout))
      return;
    selectedId = id;
    vertical = isVertical;
    refresh(records);
  }

  const dispose = () => {
    mutations.disconnect();
    if (resize) resize.disconnect();
    else view.removeEventListener('resize', measure);
  };

  return { update, dispose };
}
