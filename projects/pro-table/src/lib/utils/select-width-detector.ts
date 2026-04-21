/**
 * 自动检测 nz-select 最近的父元素宽度，并设置给 nz-select
 * 当父元素宽度变化时，自动更新 nz-select 的宽度
 */
export function initSelectWidthDetector() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  // 获取最近的父元素（排除自身）
  function getClosestParent(element: HTMLElement): HTMLElement | null {
    let parent = element.parentElement;
    while (parent && parent !== document.body) {
      // 如果父元素有明确的宽度（非 auto），则返回该父元素
      const computedStyle = window.getComputedStyle(parent);
      const width = computedStyle.width;
      if (width && width !== 'auto' && width !== '0px') {
        return parent;
      }
      parent = parent.parentElement;
    }
    // 如果没找到有明确宽度的父元素，返回直接父元素
    return element.parentElement;
  }

  // 找到实际的 select 元素（nz-select 组件渲染后的 DOM 元素）
  function findActualSelectElement(element: HTMLElement): HTMLElement | null {
    // 如果已经是 ant-select 元素，直接返回
    if (element.classList?.contains('ant-select')) {
      return element;
    }
    
    // 如果是 nz-select 组件标签，查找其渲染后的 ant-select 元素
    if (element.tagName === 'NZ-SELECT') {
      const actualSelect = element.querySelector('.ant-select') as HTMLElement;
      return actualSelect || element;
    }
    
    // 在子元素中查找 ant-select
    const actualSelect = element.querySelector('.ant-select') as HTMLElement;
    return actualSelect || element;
  }

  // 获取原始的 nz-select 组件元素（用于读取 custom-maxWidth 属性）
  function getOriginalSelectElement(element: HTMLElement): HTMLElement | null {
    // 如果已经是 nz-select 组件标签，直接返回
    if (element.tagName === 'NZ-SELECT') {
      return element;
    }
    
    // 向上查找 nz-select 组件标签
    let parent = element.parentElement;
    while (parent && parent !== document.body) {
      if (parent.tagName === 'NZ-SELECT') {
        return parent;
      }
      parent = parent.parentElement;
    }
    
    return null;
  }

  // 检查并设置 nz-select 的宽度
  function setSelectWidth(selectElement: HTMLElement) {
    const actualSelect = findActualSelectElement(selectElement);
    if (!actualSelect) {
      return;
    }

    // 检查是否有自定义最大宽度属性
    const originalSelect = getOriginalSelectElement(selectElement);
    if (originalSelect) {
      const customMaxWidth = originalSelect.getAttribute('custom-maxWidth');
      if (customMaxWidth) {
        // 使用自定义最大宽度
        actualSelect.style.maxWidth = customMaxWidth;
        return;
      }
    }

    // 如果没有自定义宽度，使用计算出的父元素宽度
    const parent = getClosestParent(actualSelect);
    if (parent) {
      const parentWidth = parent.offsetWidth;
      if (parentWidth > 0) {
        // 设置宽度，可以减去一些 padding/margin 来避免溢出
        // 这里直接使用父元素宽度，如果需要可以调整
        actualSelect.style.maxWidth = `${parentWidth}px`;
      }
    }
  }

  // 使用 MutationObserver 监听 DOM 变化
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const element = node as HTMLElement;
          
          // 检查是否是 nz-select 组件标签
          if (element.tagName === 'NZ-SELECT') {
            // 等待 Angular 组件渲染完成
            setTimeout(() => {
              setSelectWidth(element);
              observeResize(element);
            }, 100);
          }
          
          // 检查是否是 ant-select 元素（nz-select 渲染后的实际元素）
          if (element.classList?.contains('ant-select')) {
            setTimeout(() => {
              setSelectWidth(element);
              observeResize(element);
            }, 0);
          }
          
          // 检查子元素中是否有 nz-select 或 ant-select
          const nzSelects = element.querySelectorAll?.('nz-select');
          nzSelects?.forEach((select) => {
            setTimeout(() => {
              setSelectWidth(select as HTMLElement);
              observeResize(select as HTMLElement);
            }, 100);
          });
          
          const antSelects = element.querySelectorAll?.('.ant-select');
          antSelects?.forEach((select) => {
            setTimeout(() => {
              setSelectWidth(select as HTMLElement);
              observeResize(select as HTMLElement);
            }, 0);
          });
        }
      });
    });
  });

  // 使用 ResizeObserver 监听父元素尺寸变化
  const resizeObserverMap = new WeakMap<HTMLElement, any>();
  
  function observeResize(selectElement: HTMLElement) {
    if (resizeObserverMap.has(selectElement)) {
      return;
    }

    if (typeof (window as any).ResizeObserver !== 'undefined') {
      const actualSelect = findActualSelectElement(selectElement);
      if (!actualSelect) {
        return;
      }

      const parent = getClosestParent(actualSelect);
      if (!parent) {
        return;
      }

      const resizeObserver = new (window as any).ResizeObserver(() => {
        setSelectWidth(selectElement);
      });
      resizeObserver.observe(parent);
      resizeObserverMap.set(selectElement, resizeObserver);
    }
  }

  // 开始监听 DOM 变化
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  // 检查已存在的 nz-select 和 ant-select
  const checkExistingSelects = () => {
    // 检查 nz-select 组件标签
    document.querySelectorAll('nz-select').forEach((element) => {
      setTimeout(() => {
        setSelectWidth(element as HTMLElement);
        observeResize(element as HTMLElement);
      }, 100);
    });
    
    // 检查 ant-select 元素
    document.querySelectorAll('.ant-select').forEach((element) => {
      setTimeout(() => {
        setSelectWidth(element as HTMLElement);
        observeResize(element as HTMLElement);
      }, 0);
    });
  };

  // 延迟执行，确保 DOM 已完全加载
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkExistingSelects);
  } else {
    checkExistingSelects();
  }
}
