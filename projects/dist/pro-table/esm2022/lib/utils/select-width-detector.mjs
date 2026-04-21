/**
 * 自动检测 nz-select 最近的父元素宽度，并设置给 nz-select
 * 当父元素宽度变化时，自动更新 nz-select 的宽度
 */
export function initSelectWidthDetector() {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return;
    }
    // 获取最近的父元素（排除自身）
    function getClosestParent(element) {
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
    function findActualSelectElement(element) {
        // 如果已经是 ant-select 元素，直接返回
        if (element.classList?.contains('ant-select')) {
            return element;
        }
        // 如果是 nz-select 组件标签，查找其渲染后的 ant-select 元素
        if (element.tagName === 'NZ-SELECT') {
            const actualSelect = element.querySelector('.ant-select');
            return actualSelect || element;
        }
        // 在子元素中查找 ant-select
        const actualSelect = element.querySelector('.ant-select');
        return actualSelect || element;
    }
    // 获取原始的 nz-select 组件元素（用于读取 custom-maxWidth 属性）
    function getOriginalSelectElement(element) {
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
    function setSelectWidth(selectElement) {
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
                    const element = node;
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
                            setSelectWidth(select);
                            observeResize(select);
                        }, 100);
                    });
                    const antSelects = element.querySelectorAll?.('.ant-select');
                    antSelects?.forEach((select) => {
                        setTimeout(() => {
                            setSelectWidth(select);
                            observeResize(select);
                        }, 0);
                    });
                }
            });
        });
    });
    // 使用 ResizeObserver 监听父元素尺寸变化
    const resizeObserverMap = new WeakMap();
    function observeResize(selectElement) {
        if (resizeObserverMap.has(selectElement)) {
            return;
        }
        if (typeof window.ResizeObserver !== 'undefined') {
            const actualSelect = findActualSelectElement(selectElement);
            if (!actualSelect) {
                return;
            }
            const parent = getClosestParent(actualSelect);
            if (!parent) {
                return;
            }
            const resizeObserver = new window.ResizeObserver(() => {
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
                setSelectWidth(element);
                observeResize(element);
            }, 100);
        });
        // 检查 ant-select 元素
        document.querySelectorAll('.ant-select').forEach((element) => {
            setTimeout(() => {
                setSelectWidth(element);
                observeResize(element);
            }, 0);
        });
    };
    // 延迟执行，确保 DOM 已完全加载
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', checkExistingSelects);
    }
    else {
        checkExistingSelects();
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VsZWN0LXdpZHRoLWRldGVjdG9yLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vcHJvLXRhYmxlL3NyYy9saWIvdXRpbHMvc2VsZWN0LXdpZHRoLWRldGVjdG9yLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBOzs7R0FHRztBQUNILE1BQU0sVUFBVSx1QkFBdUI7SUFDckMsSUFBSSxPQUFPLE1BQU0sS0FBSyxXQUFXLElBQUksT0FBTyxRQUFRLEtBQUssV0FBVyxFQUFFO1FBQ3BFLE9BQU87S0FDUjtJQUVELGlCQUFpQjtJQUNqQixTQUFTLGdCQUFnQixDQUFDLE9BQW9CO1FBQzVDLElBQUksTUFBTSxHQUFHLE9BQU8sQ0FBQyxhQUFhLENBQUM7UUFDbkMsT0FBTyxNQUFNLElBQUksTUFBTSxLQUFLLFFBQVEsQ0FBQyxJQUFJLEVBQUU7WUFDekMsOEJBQThCO1lBQzlCLE1BQU0sYUFBYSxHQUFHLE1BQU0sQ0FBQyxnQkFBZ0IsQ0FBQyxNQUFNLENBQUMsQ0FBQztZQUN0RCxNQUFNLEtBQUssR0FBRyxhQUFhLENBQUMsS0FBSyxDQUFDO1lBQ2xDLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLElBQUksS0FBSyxLQUFLLEtBQUssRUFBRTtnQkFDaEQsT0FBTyxNQUFNLENBQUM7YUFDZjtZQUNELE1BQU0sR0FBRyxNQUFNLENBQUMsYUFBYSxDQUFDO1NBQy9CO1FBQ0QseUJBQXlCO1FBQ3pCLE9BQU8sT0FBTyxDQUFDLGFBQWEsQ0FBQztJQUMvQixDQUFDO0lBRUQsMkNBQTJDO0lBQzNDLFNBQVMsdUJBQXVCLENBQUMsT0FBb0I7UUFDbkQsMkJBQTJCO1FBQzNCLElBQUksT0FBTyxDQUFDLFNBQVMsRUFBRSxRQUFRLENBQUMsWUFBWSxDQUFDLEVBQUU7WUFDN0MsT0FBTyxPQUFPLENBQUM7U0FDaEI7UUFFRCwyQ0FBMkM7UUFDM0MsSUFBSSxPQUFPLENBQUMsT0FBTyxLQUFLLFdBQVcsRUFBRTtZQUNuQyxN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QUMsQ0FBQyxDQUFDO1FBQ1IsQ0FBQyxDQUFDLENBQUM7SUFDTCxDQUFDLENBQUM7SUFFRixvQkFBb0I7SUFDcEIsSUFBSSxRQUFRLENBQUMsVUFBVSxLQUFLLFNBQVMsRUFBRTtRQUNyQyxRQUFRLENBQUMsZ0JBQWdCLENBQUMsa0JBQWtCLEVBQUUsb0JBQW9CLENBQUMsQ0FBQztLQUNyRTtTQUFNO1FBQ0wsb0JBQW9CLEVBQUUsQ0FBQztLQUN4QjtBQUNILENBQUMiLCJzb3VyY2VzQ29udGVudCI6WyIvKipcclxuICog6Ieq5Yqo5qOA5rWLIG56LXNlbGVjdCDmnIDov5HnmoTniLblhYPntKDlrr3luqbvvIzlubborr7nva7nu5kgbnotc2VsZWN0XHJcbiAqIOW9k+eItuWFg+e0oOWuveW6puWPmOWMluaXtu+8jOiHquWKqOabtOaWsCBuei1zZWxlY3Qg55qE5a695bqmXHJcbiAqL1xyXG5leHBvcnQgZnVuY3Rpb24gaW5pdFNlbGVjdFdpZHRoRGV0ZWN0b3IoKSB7XHJcbiAgaWYgKHR5cGVvZiB3aW5kb3cgPT09ICd1bmRlZmluZWQnIHx8IHR5cGVvZiBkb2N1bWVudCA9PT0gJ3VuZGVmaW5lZCcpIHtcclxuICAgIHJldHVybjtcclxuICB9XHJcblxyXG4gIC8vIOiOt+WPluacgOi/keeahOeItuWFg+e0oO+8iOaOkumZpOiHqui6q++8iVxyXG4gIGZ1bmN0aW9uIGdldENsb3Nlc3RQYXJlbnQoZWxlbWVudDogSFRNTEVsZW1lbnQpOiBIVE1MRWxlbWVudCB8IG51bGwge1xyXG4gICAgbGV0IHBhcmVudCA9IGVsZW1lbnQucGFyZW50RWxlbWVudDtcclxuICAgIHdoaWxlIChwYXJlbnQgJiYgcGFyZW50ICE9PSBkb2N1bWVudC5ib2R5KSB7XHJcbiAgICAgIC8vIOWmguaenOeItuWFg+e0oOacieaYjuehrueahOWuveW6pu+8iOmdniBhdXRv77yJ77yM5YiZ6L+U5Zue6K+l54i25YWD57SgXHJcbiAgICAgIGNvbnN0IGNvbXB1dGVkU3R5bGUgPSB3aW5kb3cuZ2V0Q29tcHV0ZWRTdHlsZShwYXJlbnQpO1xyXG4gICAgICBjb25zdCB3aWR0aCA9IGNvbXB1dGVkU3R5bGUud2lkdGg7XHJcbiAgICAgIGlmICh3aWR0aCAmJiB3aWR0aCAhPT0gJ2F1dG8nICYmIHdpZHRoICE9PSAnMHB4Jykge1xyXG4gICAgICAgIHJldHVybiBwYXJlbnQ7XHJcbiAgICAgIH1cclxuICAgICAgcGFyZW50ID0gcGFyZW50LnBhcmVudEVsZW1lbnQ7XHJcbiAgICB9XHJcbiAgICAvLyDlpoLmnpzmsqHmib7liLDmnInmmI7noa7lrr3luqbnmoTniLblhYPntKDvvIzov5Tlm57nm7TmjqXniLblhYPntKBcclxuICAgIHJldHVybiBlbGVtZW50LnBhcmVudEVsZW1lbnQ7XHJcbiAgfVxyXG5cclxuICAvLyDmib7liLDlrp7pmYXnmoQgc2VsZWN0IOWFg+e0oO+8iG56LXNlbGVjdCDnu4Tku7bmuLLmn5PlkI7nmoQgRE9NIOWFg+e0oO+8iVxyXG4gIGZ1bmN0aW9uIGZpbmRBY3R1YWxTZWxlY3RFbGVtZW50KGVsZW1lbnQ6IEhUTUxFbGVtZW50KTogSFRNTEVsZW1lbnQgfCBudWxsIHtcclxuICAgIC8vIOWmguaenOW3sue7j+aYryBhbnQtc2VsZWN0IOWFg+e0oO+8jOebtOaOpei/lOWbnlxyXG4gICAgaWYgKGVsZW1lbnQuY2xhc3NMaXN0Py5jb250YWlucygnYW50LXNlbGVjdCcpKSB7XHJcbiAgICAgIHJldHVybiBlbGVtZW50O1xyXG4gICAgfVxyXG4gICAgXHJcbiAgICAvLyDlpoLmnpzmmK8gbnotc2VsZWN0IOe7hOS7tuagh+etvu+8jOafpeaJvuWFtua4suafk+WQjueahCBhbnQtc2VsZWN0IOWFg+e0oFxyXG4gICAgaWYgKGVsZW1lbnQudGFnTmFtZSA9PT0gJ05aLVNFTEVDVCcpIHtcclxuICAgICAgY29uc3QgYWN0dWFsU2VsZWN0ID0gZWxlbWVudC5xdWVyeVNlbGVjdG9yKCcuYW50LXNlbGVjdCcpIGFzIEhUTUxFbGVtZW50O1xyXG4gICAgICByZXR1cm4gYWN0dWFsU2VsZWN0IHx8IGVsZW1lbnQ7XHJcbiAgICB9XHJcbiAgICBcclxuICAgIC8vIOWcqOWtkOWFg+e0oOS4reafpeaJviBhbnQtc2VsZWN0XHJcbiAgICBjb25zdCBhY3R1YWxTZWxlY3QgPSBlbGVtZW50LnF1ZXJ5U2VsZWN0b3IoJy5hbnQtc2VsZWN0JykgYXMgSFRNTEVsZW1lbnQ7XHJcbiAgICByZXR1cm4gYWN0dWFsU2VsZWN0IHx8IGVsZW1lbnQ7XHJcbiAgfVxyXG5cclxuICAvLyDojrflj5bljp/lp4vnmoQgbnotc2VsZWN0IOe7hOS7tuWFg+e0oO+8iOeUqOS6juivu+WPliBjdXN0b20tbWF4V2lkdGgg5bGe5oCn77yJXHJcbiAgZnVuY3Rpb24gZ2V0T3JpZ2luYWxTZWxlY3RFbGVtZW50KGVsZW1lbnQ6IEhUTUxFbGVtZW50KTogSFRNTEVsZW1lbnQgfCBudWxsIHtcclxuICAgIC8vIOWmguaenOW3sue7j+aYryBuei1zZWxlY3Qg57uE5Lu25qCH562+77yM55u05o6l6L+U5ZueXHJcbiAgICBpZiAoZWxlbWVudC50YWdOYW1lID09PSAnTlotU0VMRUNUJykge1xyXG4gICAgICByZXR1cm4gZWxlbWVudDtcclxuICAgIH1cclxuICAgIFxyXG4gICAgLy8g5ZCR5LiK5p+l5om+IG56LXNlbGVjdCDnu4Tku7bmoIfnrb5cclxuICAgIGxldCBwYXJlbnQgPSBlbGVtZW50LnBhcmVudEVsZW1lbnQ7XHJcbiAgICB3aGlsZSAocGFyZW50ICYmIHBhcmVudCAhPT0gZG9jdW1lbnQuYm9keSkge1xyXG4gICAgICBpZiAocGFyZW50LnRhZ05hbWUgPT09ICdOWi1TRUxFQ1QnKSB7XHJcbiAgICAgICAgcmV0dXJuIHBhcmVudDtcclxuICAgICAgfVxyXG4gICAgICBwYXJlbnQgPSBwYXJlbnQucGFyZW50RWxlbWVudDtcclxuICAgIH1cclxuICAgIFxyXG4gICAgcmV0dXJuIG51bGw7XHJcbiAgfVxyXG5cclxuICAvLyDmo4Dmn6Xlubborr7nva4gbnotc2VsZWN0IOeahOWuveW6plxyXG4gIGZ1bmN0aW9uIHNldFNlbGVjdFdpZHRoKHNlbGVjdEVsZW1lbnQ6IEhUTUxFbGVtZW50KSB7XHJcbiAgICBjb25zdCBhY3R1YWxTZWxlY3QgPSBmaW5kQWN0dWFsU2VsZWN0RWxlbWVudChzZWxlY3RFbGVtZW50KTtcclxuICAgIGlmICghYWN0dWFsU2VsZWN0KSB7XHJcbiAgICAgIHJldHVybjtcclxuICAgIH1cclxuXHJcbiAgICAvLyDmo4Dmn6XmmK/lkKbmnInoh6rlrprkuYnmnIDlpKflrr3luqblsZ7mgKdcclxuICAgIGNvbnN0IG9yaWdpbmFsU2VsZWN0ID0gZ2V0T3JpZ2luYWxTZWxlY3RFbGVtZW50KHNlbGVjdEVsZW1lbnQpO1xyXG4gICAgaWYgKG9yaWdpbmFsU2VsZWN0KSB7XHJcbiAgICAgIGNvbnN0IGN1c3RvbU1heFdpZHRoID0gb3JpZ2luYWxTZWxlY3QuZ2V0QXR0cmlidXRlKCdjdXN0b20tbWF4V2lkdGgnKTtcclxuICAgICAgaWYgKGN1c3RvbU1heFdpZHRoKSB7XHJcbiAgICAgICAgLy8g5L2/55So6Ieq5a6a5LmJ5pyA5aSn5a695bqmXHJcbiAgICAgICAgYWN0dWFsU2VsZWN0LnN0eWxlLm1heFdpZHRoID0gY3VzdG9tTWF4V2lkdGg7XHJcbiAgICAgICAgcmV0dXJuO1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgLy8g5aaC5p6c5rKh5pyJ6Ieq5a6a5LmJ5a695bqm77yM5L2/55So6K6h566X5Ye655qE54i25YWD57Sg5a695bqmXHJcbiAgICBjb25zdCBwYXJlbnQgPSBnZXRDbG9zZXN0UGFyZW50KGFjdHVhbFNlbGVjdCk7XHJcbiAgICBpZiAocGFyZW50KSB7XHJcbiAgICAgIGNvbnN0IHBhcmVudFdpZHRoID0gcGFyZW50Lm9mZnNldFdpZHRoO1xyXG4gICAgICBpZiAocGFyZW50V2lkdGggPiAwKSB7XHJcbiAgICAgICAgLy8g6K6+572u5a695bqm77yM5Y+v5Lul5YeP5Y675LiA5LqbIHBhZGRpbmcvbWFyZ2luIOadpemBv+WFjea6ouWHulxyXG4gICAgICAgIC8vIOi/memHjOebtOaOpeS9v+eUqOeItuWFg+e0oOWuveW6pu+8jOWmguaenOmcgOimgeWPr+S7peiwg+aVtFxyXG4gICAgICAgIGFjdHVhbFNlbGVjdC5zdHlsZS5tYXhXaWR0aCA9IGAke3BhcmVudFdpZHRofXB4YDtcclxuICAgICAgfVxyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgLy8g5L2/55SoIE11dGF0aW9uT2JzZXJ2ZXIg55uR5ZCsIERPTSDlj5jljJZcclxuICBjb25zdCBvYnNlcnZlciA9IG5ldyBNdXRhdGlvbk9ic2VydmVyKChtdXRhdGlvbnMpID0+IHtcclxuICAgIG11dGF0aW9ucy5mb3JFYWNoKChtdXRhdGlvbikgPT4ge1xyXG4gICAgICBtdXRhdGlvbi5hZGRlZE5vZGVzLmZvckVhY2goKG5vZGUpID0+IHtcclxuICAgICAgICBpZiAobm9kZS5ub2RlVHlwZSA9PT0gTm9kZS5FTEVNRU5UX05PREUpIHtcclxuICAgICAgICAgIGNvbnN0IGVsZW1lbnQgPSBub2RlIGFzIEhUTUxFbGVtZW50O1xyXG4gICAgICAgICAgXHJcbiAgICAgICAgICAvLyDmo4Dmn6XmmK/lkKbmmK8gbnotc2VsZWN0IOe7hOS7tuagh+etvlxyXG4gICAgICAgICAgaWYgKGVsZW1lbnQudGFnTmFtZSA9PT0gJ05aLVNFTEVDVCcpIHtcclxuICAgICAgICAgICAgLy8g562J5b6FIEFuZ3VsYXIg57uE5Lu25riy5p+T5a6M5oiQXHJcbiAgICAgICAgICAgIHNldFRpbWVvdXQoKCkgPT4ge1xyXG4gICAgICAgICAgICAgIHNldFNlbGVjdFdpZHRoKGVsZW1lbnQpO1xyXG4gICAgICAgICAgICAgIG9ic2VydmVSZXNpemUoZWxlbWVudCk7XHJcbiAgICAgICAgICAgIH0sIDEwMCk7XHJcbiAgICAgICAgICB9XHJcbiAgICAgICAgICBcclxuICAgICAgICAgIC8vIOajgOafpeaYr+WQpuaYryBhbnQtc2VsZWN0IOWFg+e0oO+8iG56LXNlbGVjdCDmuLLmn5PlkI7nmoTlrp7pmYXlhYPntKDvvIlcclxuICAgICAgICAgIGlmIChlbGVtZW50LmNsYXNzTGlzdD8uY29udGFpbnMoJ2FudC1zZWxlY3QnKSkge1xyXG4gICAgICAgICAgICBzZXRUaW1lb3V0KCgpID0+IHtcclxuICAgICAgICAgICAgICBzZXRTZWxlY3RXaWR0aChlbGVtZW50KTtcclxuICAgICAgICAgICAgICBvYnNlcnZlUmVzaXplKGVsZW1lbnQpO1xyXG4gICAgICAgICAgICB9LCAwKTtcclxuICAgICAgICAgIH1cclxuICAgICAgICAgIFxyXG4gICAgICAgICAgLy8g5qOA5p+l5a2Q5YWD57Sg5Lit5piv5ZCm5pyJIG56LXNlbGVjdCDmiJYgYW50LXNlbGVjdFxyXG4gICAgICAgICAgY29uc3QgbnpTZWxlY3RzID0gZWxlbWVudC5xdWVyeVNlbGVjdG9yQWxsPy4oJ256LXNlbGVjdCcpO1xyXG4gICAgICAgICAgbnpTZWxlY3RzPy5mb3JFYWNoKChzZWxlY3QpID0+IHtcclxuICAgICAgICAgICAgc2V0VGltZW91dCgoKSA9PiB7XHJcbiAgICAgICAgICAgICAgc2V0U2VsZWN0V2lkdGgoc2VsZWN0IGFzIEhUTUxFbGVtZW50KTtcclxuICAgICAgICAgICAgICBvYnNlcnZlUmVzaXplKHNlbGVjdCBhcyBIVE1MRWxlbWVudCk7XHJcbiAgICAgICAgICAgIH0sIDEwMCk7XHJcbiAgICAgICAgICB9KTtcclxuICAgICAgICAgIFxyXG4gICAgICAgICAgY29uc3QgYW50U2VsZWN0cyA9IGVsZW1lbnQucXVlcnlTZWxlY3RvckFsbD8uKCcuYW50LXNlbGVjdCcpO1xyXG4gICAgICAgICAgYW50U2VsZWN0cz8uZm9yRWFjaCgoc2VsZWN0KSA9PiB7XHJcbiAgICAgICAgICAgIHNldFRpbWVvdXQoKCkgPT4ge1xyXG4gICAgICAgICAgICAgIHNldFNlbGVjdFdpZHRoKHNlbGVjdCBhcyBIVE1MRWxlbWVudCk7XHJcbiAgICAgICAgICAgICAgb2JzZXJ2ZVJlc2l6ZShzZWxlY3QgYXMgSFRNTEVsZW1lbnQpO1xyXG4gICAgICAgICAgICB9LCAwKTtcclxuICAgICAgICAgIH0pO1xyXG4gICAgICAgIH1cclxuICAgICAgfSk7XHJcbiAgICB9KTtcclxuICB9KTtcclxuXHJcbiAgLy8g5L2/55SoIFJlc2l6ZU9ic2VydmVyIOebkeWQrOeItuWFg+e0oOWwuuWvuOWPmOWMllxyXG4gIGNvbnN0IHJlc2l6ZU9ic2VydmVyTWFwID0gbmV3IFdlYWtNYXA8SFRNTEVsZW1lbnQsIGFueT4oKTtcclxuICBcclxuICBmdW5jdGlvbiBvYnNlcnZlUmVzaXplKHNlbGVjdEVsZW1lbnQ6IEhUTUxFbGVtZW50KSB7XHJcbiAgICBpZiAocmVzaXplT2JzZXJ2ZXJNYXAuaGFzKHNlbGVjdEVsZW1lbnQpKSB7XHJcbiAgICAgIHJldHVybjtcclxuICAgIH1cclxuXHJcbiAgICBpZiAodHlwZW9mICh3aW5kb3cgYXMgYW55KS5SZXNpemVPYnNlcnZlciAhPT0gJ3VuZGVmaW5lZCcpIHtcclxuICAgICAgY29uc3QgYWN0dWFsU2VsZWN0ID0gZmluZEFjdHVhbFNlbGVjdEVsZW1lbnQoc2VsZWN0RWxlbWVudCk7XHJcbiAgICAgIGlmICghYWN0dWFsU2VsZWN0KSB7XHJcbiAgICAgICAgcmV0dXJuO1xyXG4gICAgICB9XHJcblxyXG4gICAgICBjb25zdCBwYXJlbnQgPSBnZXRDbG9zZXN0UGFyZW50KGFjdHVhbFNlbGVjdCk7XHJcbiAgICAgIGlmICghcGFyZW50KSB7XHJcbiAgICAgICAgcmV0dXJuO1xyXG4gICAgICB9XHJcblxyXG4gICAgICBjb25zdCByZXNpemVPYnNlcnZlciA9IG5ldyAod2luZG93IGFzIGFueSkuUmVzaXplT2JzZXJ2ZXIoKCkgPT4ge1xyXG4gICAgICAgIHNldFNlbGVjdFdpZHRoKHNlbGVjdEVsZW1lbnQpO1xyXG4gICAgICB9KTtcclxuICAgICAgcmVzaXplT2JzZXJ2ZXIub2JzZXJ2ZShwYXJlbnQpO1xyXG4gICAgICByZXNpemVPYnNlcnZlck1hcC5zZXQoc2VsZWN0RWxlbWVudCwgcmVzaXplT2JzZXJ2ZXIpO1xyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgLy8g5byA5aeL55uR5ZCsIERPTSDlj5jljJZcclxuICBvYnNlcnZlci5vYnNlcnZlKGRvY3VtZW50LmJvZHksIHtcclxuICAgIGNoaWxkTGlzdDogdHJ1ZSxcclxuICAgIHN1YnRyZWU6IHRydWUsXHJcbiAgfSk7XHJcblxyXG4gIC8vIOajgOafpeW3suWtmOWcqOeahCBuei1zZWxlY3Qg5ZKMIGFudC1zZWxlY3RcclxuICBjb25zdCBjaGVja0V4aXN0aW5nU2VsZWN0cyA9ICgpID0+IHtcclxuICAgIC8vIOajgOafpSBuei1zZWxlY3Qg57uE5Lu25qCH562+XHJcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCduei1zZWxlY3QnKS5mb3JFYWNoKChlbGVtZW50KSA9PiB7XHJcbiAgICAgIHNldFRpbWVvdXQoKCkgPT4ge1xyXG4gICAgICAgIHNldFNlbGVjdFdpZHRoKGVsZW1lbnQgYXMgSFRNTEVsZW1lbnQpO1xyXG4gICAgICAgIG9ic2VydmVSZXNpemUoZWxlbWVudCBhcyBIVE1MRWxlbWVudCk7XHJcbiAgICAgIH0sIDEwMCk7XHJcbiAgICB9KTtcclxuICAgIFxyXG4gICAgLy8g5qOA5p+lIGFudC1zZWxlY3Qg5YWD57SgXHJcbiAgICBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcuYW50LXNlbGVjdCcpLmZvckVhY2goKGVsZW1lbnQpID0+IHtcclxuICAgICAgc2V0VGltZW91dCgoKSA9PiB7XHJcbiAgICAgICAgc2V0U2VsZWN0V2lkdGgoZWxlbWVudCBhcyBIVE1MRWxlbWVudCk7XHJcbiAgICAgICAgb2JzZXJ2ZVJlc2l6ZShlbGVtZW50IGFzIEhUTUxFbGVtZW50KTtcclxuICAgICAgfSwgMCk7XHJcbiAgICB9KTtcclxuICB9O1xyXG5cclxuICAvLyDlu7bov5/miafooYzvvIznoa7kv50gRE9NIOW3suWujOWFqOWKoOi9vVxyXG4gIGlmIChkb2N1bWVudC5yZWFkeVN0YXRlID09PSAnbG9hZGluZycpIHtcclxuICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCBjaGVja0V4aXN0aW5nU2VsZWN0cyk7XHJcbiAgfSBlbHNlIHtcclxuICAgIGNoZWNrRXhpc3RpbmdTZWxlY3RzKCk7XHJcbiAgfVxyXG59XHJcbiJdfQ==