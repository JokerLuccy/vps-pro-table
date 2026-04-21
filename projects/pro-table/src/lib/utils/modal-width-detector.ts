/**
 * 自动检测 ant-modal-body 的宽度，并添加 narrow-width 类名
 * 当宽度小于 500px 时添加类名，否则移除
 */
export function initModalWidthDetector() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  // 检查单个元素的宽度
  function checkElementWidth(element: HTMLElement) {
    const width = element.offsetWidth;
    if (width < 500) {
      element.classList.add('narrow-width');
    } else {
      element.classList.remove('narrow-width');
    }
  }

  // 使用 MutationObserver 监听 DOM 变化
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const element = node as HTMLElement;
          
          // 检查是否是 modal body
          if (element.classList?.contains('ant-modal-body')) {
            checkElementWidth(element);
            observeResize(element);
          }
          
          // 检查子元素中是否有 modal body
          const modalBodies = element.querySelectorAll?.('.ant-modal-body');
          modalBodies?.forEach((modalBody) => {
            checkElementWidth(modalBody as HTMLElement);
            observeResize(modalBody as HTMLElement);
          });
        }
      });
    });
  });

  // 使用 ResizeObserver 监听元素尺寸变化
  const resizeObserverMap = new WeakMap<HTMLElement, any>();
  
  function observeResize(element: HTMLElement) {
    if (resizeObserverMap.has(element)) {
      return;
    }

    if (typeof (window as any).ResizeObserver !== 'undefined') {
      const resizeObserver = new (window as any).ResizeObserver(() => {
        checkElementWidth(element);
      });
      resizeObserver.observe(element);
      resizeObserverMap.set(element, resizeObserver);
    }
  }

  // 开始监听 DOM 变化
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  // 检查已存在的 modal body
  document.querySelectorAll('.ant-modal-body').forEach((element) => {
    checkElementWidth(element as HTMLElement);
    observeResize(element as HTMLElement);
  });
}
