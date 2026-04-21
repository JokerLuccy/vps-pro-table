/**
 * 自动检测 ant-modal-body 的宽度，并添加 narrow-width 类名
 * 当宽度小于 500px 时添加类名，否则移除
 */
export function initModalWidthDetector() {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return;
    }
    // 检查单个元素的宽度
    function checkElementWidth(element) {
        const width = element.offsetWidth;
        if (width < 500) {
            element.classList.add('narrow-width');
        }
        else {
            element.classList.remove('narrow-width');
        }
    }
    // 使用 MutationObserver 监听 DOM 变化
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    const element = node;
                    // 检查是否是 modal body
                    if (element.classList?.contains('ant-modal-body')) {
                        checkElementWidth(element);
                        observeResize(element);
                    }
                    // 检查子元素中是否有 modal body
                    const modalBodies = element.querySelectorAll?.('.ant-modal-body');
                    modalBodies?.forEach((modalBody) => {
                        checkElementWidth(modalBody);
                        observeResize(modalBody);
                    });
                }
            });
        });
    });
    // 使用 ResizeObserver 监听元素尺寸变化
    const resizeObserverMap = new WeakMap();
    function observeResize(element) {
        if (resizeObserverMap.has(element)) {
            return;
        }
        if (typeof window.ResizeObserver !== 'undefined') {
            const resizeObserver = new window.ResizeObserver(() => {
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
        checkElementWidth(element);
        observeResize(element);
    });
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibW9kYWwtd2lkdGgtZGV0ZWN0b3IuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9wcm8tdGFibGUvc3JjL2xpYi91dGlscy9tb2RhbC13aWR0aC1kZXRlY3Rvci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQTs7O0dBR0c7QUFDSCxNQUFNLFVBQVUsc0JBQXNCO0lBQ3BDLElBQUksT0FBTyxNQUFNLEtBQUssV0FBVyxJQUFJLE9BQU8sUUFBUSxLQUFLLFdBQVcsRUFBRTtRQUNwRSxPQUFPO0tBQ1I7SUFFRCxZQUFZO0lBQ1osU0FBUyxpQkFBaUIsQ0FBQyxPQUFvQjtRQUM3QyxNQUFNLEtBQUssR0FBRyxPQUFPLENBQUMsV0FBVyxDQUFDO1FBQ2xDLElBQUksS0FBSyxHQUFHLEdBQUcsRUFBRTtZQUNmLE9BQU8sQ0FBQyxTQUFTLENBQUMsR0FBRyxDQUFDLGNBQWMsQ0FBQyxDQUFDO1NBQ3ZDO2FBQU07WUFDTCxPQUFPLENBQUMsU0FBUyxDQUFDLE1BQU0sQ0FBQyxjQUFjLENBQUMsQ0FBQztTQUMxQztJQUNILENBQUM7SUFFRCxnQ0FBZ0M7SUFDaEMsTUFBTSxRQUFRLEdBQUcsSUFBSSxnQkFBZ0IsQ0FBQyxDQUFDLFNBQVMsRUFBRSxFQUFFO1FBQ2xELFNBQVMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxRQUFRLEVBQUUsRUFBRTtZQUM3QixRQUFRLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxDQUFDLElBQUksRUFBRSxFQUFFO2dCQUNuQyxJQUFJLElBQUksQ0FBQyxRQUFRLEtBQUssSUFBSSxDQUFDLFlBQVksRUFBRTtvQkFDdkMsTUFBTSxPQUFPLEdBQUcsSUFBbUIsQ0FBQztvQkFFcEMsbUJBQW1CO29CQUNuQixJQUFJLE9BQU8sQ0FBQyxTQUFTLEVBQUUsUUFBUSxDQUFDLGdCQUFnQixDQUFDLEVBQUU7d0JBQ2pELGlCQUFpQixDQUFDLE9BQU8sQ0FBQyxDQUFDO3dCQUMzQixhQUFhLENBQUMsT0FBTyxDQUFDLENBQUM7cUJBQ3hCO29CQUVELHVCQUF1QjtvQkFDdkIsTUFBTSxXQUFXLEdBQUcsT0FBTyxDQUFDLGdCQUFnQixFQUFFLENBQUMsaUJBQWlCLENBQUMsQ0FBQztvQkFDbEUsV0FBVyxFQUFFLE9BQU8sQ0FBQyxDQUFDLFNBQVMsRUFBRSxFQUFFO3dCQUNqQyxpQkFBaUIsQ0FBQyxTQUF3QixDQUFDLENBQUM7d0JBQzVDLGFBQWEsQ0FBQyxTQUF3QixDQUFDLENBQUM7b0JBQzFDLENBQUMsQ0FBQyxDQUFDO2lCQUNKO1lBQ0gsQ0FBQyxDQUFDLENBQUM7UUFDTCxDQUFDLENBQUMsQ0FBQztJQUNMLENBQUMsQ0FBQyxDQUFDO0lBRUgsNkJBQTZCO0lBQzdCLE1BQU0saUJBQWlCLEdBQUcsSUFBSSxPQUFPLEVBQW9CLENBQUM7SUFFMUQsU0FBUyxhQUFhLENBQUMsT0FBb0I7UUFDekMsSUFBSSxpQkFBaUIsQ0FBQyxHQUFHLENBQUMsT0FBTyxDQUFDLEVBQUU7WUFDbEMsT0FBTztTQUNSO1FBRUQsSUFBSSxPQUFRLE1BQWMsQ0FBQyxjQUFjLEtBQUssV0FBVyxFQUFFO1lBQ3pELE1BQU0sY0FBYyxHQUFHLElBQUssTUFBYyxDQUFDLGNBQWMsQ0FBQyxHQUFHLEVBQUU7Z0JBQzdELGlCQUFpQixDQUFDLE9BQU8sQ0FBQyxDQUFDO1lBQzdCLENBQUMsQ0FBQyxDQUFDO1lBQ0gsY0FBYyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQztZQUNoQyxpQkFBaUIsQ0FBQyxHQUFHLENBQUMsT0FBTyxFQUFFLGNBQWMsQ0FBQyxDQUFDO1NBQ2hEO0lBQ0gsQ0FBQztJQUVELGNBQWM7SUFDZCxRQUFRLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQyxJQUFJLEVBQUU7UUFDOUIsU0FBUyxFQUFFLElBQUk7UUFDZixPQUFPLEVBQUUsSUFBSTtLQUNkLENBQUMsQ0FBQztJQUVILG9CQUFvQjtJQUNwQixRQUFRLENBQUMsZ0JBQWdCLENBQUMsaUJBQWlCLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxPQUFPLEVBQUUsRUFBRTtRQUMvRCxpQkFBaUIsQ0FBQyxPQUFzQixDQUFDLENBQUM7UUFDMUMsYUFBYSxDQUFDLE9BQXNCLENBQUMsQ0FBQztJQUN4QyxDQUFDLENBQUMsQ0FBQztBQUNMLENBQUMiLCJzb3VyY2VzQ29udGVudCI6WyIvKipcclxuICog6Ieq5Yqo5qOA5rWLIGFudC1tb2RhbC1ib2R5IOeahOWuveW6pu+8jOW5tua3u+WKoCBuYXJyb3ctd2lkdGgg57G75ZCNXHJcbiAqIOW9k+WuveW6puWwj+S6jiA1MDBweCDml7bmt7vliqDnsbvlkI3vvIzlkKbliJnnp7vpmaRcclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBpbml0TW9kYWxXaWR0aERldGVjdG9yKCkge1xyXG4gIGlmICh0eXBlb2Ygd2luZG93ID09PSAndW5kZWZpbmVkJyB8fCB0eXBlb2YgZG9jdW1lbnQgPT09ICd1bmRlZmluZWQnKSB7XHJcbiAgICByZXR1cm47XHJcbiAgfVxyXG5cclxuICAvLyDmo4Dmn6XljZXkuKrlhYPntKDnmoTlrr3luqZcclxuICBmdW5jdGlvbiBjaGVja0VsZW1lbnRXaWR0aChlbGVtZW50OiBIVE1MRWxlbWVudCkge1xyXG4gICAgY29uc3Qgd2lkdGggPSBlbGVtZW50Lm9mZnNldFdpZHRoO1xyXG4gICAgaWYgKHdpZHRoIDwgNTAwKSB7XHJcbiAgICAgIGVsZW1lbnQuY2xhc3NMaXN0LmFkZCgnbmFycm93LXdpZHRoJyk7XHJcbiAgICB9IGVsc2Uge1xyXG4gICAgICBlbGVtZW50LmNsYXNzTGlzdC5yZW1vdmUoJ25hcnJvdy13aWR0aCcpO1xyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgLy8g5L2/55SoIE11dGF0aW9uT2JzZXJ2ZXIg55uR5ZCsIERPTSDlj5jljJZcclxuICBjb25zdCBvYnNlcnZlciA9IG5ldyBNdXRhdGlvbk9ic2VydmVyKChtdXRhdGlvbnMpID0+IHtcclxuICAgIG11dGF0aW9ucy5mb3JFYWNoKChtdXRhdGlvbikgPT4ge1xyXG4gICAgICBtdXRhdGlvbi5hZGRlZE5vZGVzLmZvckVhY2goKG5vZGUpID0+IHtcclxuICAgICAgICBpZiAobm9kZS5ub2RlVHlwZSA9PT0gTm9kZS5FTEVNRU5UX05PREUpIHtcclxuICAgICAgICAgIGNvbnN0IGVsZW1lbnQgPSBub2RlIGFzIEhUTUxFbGVtZW50O1xyXG4gICAgICAgICAgXHJcbiAgICAgICAgICAvLyDmo4Dmn6XmmK/lkKbmmK8gbW9kYWwgYm9keVxyXG4gICAgICAgICAgaWYgKGVsZW1lbnQuY2xhc3NMaXN0Py5jb250YWlucygnYW50LW1vZGFsLWJvZHknKSkge1xyXG4gICAgICAgICAgICBjaGVja0VsZW1lbnRXaWR0aChlbGVtZW50KTtcclxuICAgICAgICAgICAgb2JzZXJ2ZVJlc2l6ZShlbGVtZW50KTtcclxuICAgICAgICAgIH1cclxuICAgICAgICAgIFxyXG4gICAgICAgICAgLy8g5qOA5p+l5a2Q5YWD57Sg5Lit5piv5ZCm5pyJIG1vZGFsIGJvZHlcclxuICAgICAgICAgIGNvbnN0IG1vZGFsQm9kaWVzID0gZWxlbWVudC5xdWVyeVNlbGVjdG9yQWxsPy4oJy5hbnQtbW9kYWwtYm9keScpO1xyXG4gICAgICAgICAgbW9kYWxCb2RpZXM/LmZvckVhY2goKG1vZGFsQm9keSkgPT4ge1xyXG4gICAgICAgICAgICBjaGVja0VsZW1lbnRXaWR0aChtb2RhbEJvZHkgYXMgSFRNTEVsZW1lbnQpO1xyXG4gICAgICAgICAgICBvYnNlcnZlUmVzaXplKG1vZGFsQm9keSBhcyBIVE1MRWxlbWVudCk7XHJcbiAgICAgICAgICB9KTtcclxuICAgICAgICB9XHJcbiAgICAgIH0pO1xyXG4gICAgfSk7XHJcbiAgfSk7XHJcblxyXG4gIC8vIOS9v+eUqCBSZXNpemVPYnNlcnZlciDnm5HlkKzlhYPntKDlsLrlr7jlj5jljJZcclxuICBjb25zdCByZXNpemVPYnNlcnZlck1hcCA9IG5ldyBXZWFrTWFwPEhUTUxFbGVtZW50LCBhbnk+KCk7XHJcbiAgXHJcbiAgZnVuY3Rpb24gb2JzZXJ2ZVJlc2l6ZShlbGVtZW50OiBIVE1MRWxlbWVudCkge1xyXG4gICAgaWYgKHJlc2l6ZU9ic2VydmVyTWFwLmhhcyhlbGVtZW50KSkge1xyXG4gICAgICByZXR1cm47XHJcbiAgICB9XHJcblxyXG4gICAgaWYgKHR5cGVvZiAod2luZG93IGFzIGFueSkuUmVzaXplT2JzZXJ2ZXIgIT09ICd1bmRlZmluZWQnKSB7XHJcbiAgICAgIGNvbnN0IHJlc2l6ZU9ic2VydmVyID0gbmV3ICh3aW5kb3cgYXMgYW55KS5SZXNpemVPYnNlcnZlcigoKSA9PiB7XHJcbiAgICAgICAgY2hlY2tFbGVtZW50V2lkdGgoZWxlbWVudCk7XHJcbiAgICAgIH0pO1xyXG4gICAgICByZXNpemVPYnNlcnZlci5vYnNlcnZlKGVsZW1lbnQpO1xyXG4gICAgICByZXNpemVPYnNlcnZlck1hcC5zZXQoZWxlbWVudCwgcmVzaXplT2JzZXJ2ZXIpO1xyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgLy8g5byA5aeL55uR5ZCsIERPTSDlj5jljJZcclxuICBvYnNlcnZlci5vYnNlcnZlKGRvY3VtZW50LmJvZHksIHtcclxuICAgIGNoaWxkTGlzdDogdHJ1ZSxcclxuICAgIHN1YnRyZWU6IHRydWUsXHJcbiAgfSk7XHJcblxyXG4gIC8vIOajgOafpeW3suWtmOWcqOeahCBtb2RhbCBib2R5XHJcbiAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnLmFudC1tb2RhbC1ib2R5JykuZm9yRWFjaCgoZWxlbWVudCkgPT4ge1xyXG4gICAgY2hlY2tFbGVtZW50V2lkdGgoZWxlbWVudCBhcyBIVE1MRWxlbWVudCk7XHJcbiAgICBvYnNlcnZlUmVzaXplKGVsZW1lbnQgYXMgSFRNTEVsZW1lbnQpO1xyXG4gIH0pO1xyXG59XHJcbiJdfQ==