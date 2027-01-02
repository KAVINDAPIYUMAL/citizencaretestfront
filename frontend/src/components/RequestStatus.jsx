import { useLayoutEffect, useRef, useState } from 'react';
import { requestStatuses, statusLabel } from './requestStatuses';

function synchronizeAnimations(element) {
  for (const animation of element.getAnimations({ subtree: true })) {
    animation.startTime = 0;
  }
}

export function StatusLabel({ status }) {
  const iconRef = useRef(null);

  useLayoutEffect(() => {
    synchronizeAnimations(iconRef.current);
  }, [status]);

  return (
    <span className="request-status-label">
      <svg ref={iconRef} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        {status === 'Pending' && (
          <>
            <path d="M5 2h14L12 12l7 10H5l7-10Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path className="hourglass-upper" d="M 6.5 2.75 L 17.5 2.75 L 12 12 Z" fill="currentColor" stroke="currentColor" strokeWidth="0.9" strokeLinejoin="round"/>
            <path className="hourglass-lower" d="M 6.5 21.25 L 12 13.25 L 17.5 21.25 Z" fill="currentColor" stroke="currentColor" strokeWidth="0.9" strokeLinejoin="round"/>
          </>
        )}
        {status === 'InProgress' && (
          <>
            <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 2v3
       M17 3.34l-1.5 2.6
       M20.66 7l-2.6 1.5
       M22 12h-3
       M20.66 17l-2.6-1.5
       M17 20.66l-1.5-2.6
       M12 22v-3
       M7 20.66l1.5-2.6
       M3.34 17l2.6-1.5
       M2 12h3
       M3.34 7l2.6 1.5
       M7 3.34l1.5 2.6" stroke="currentColor" strokeWidth="1.5" />
            <g className="speedometer-rotation">
              <path className="speedometer-needle" d="m 12 6 l -2.625 5 l 2.625 -1 l 2.625 1Z" fill="currentColor" />
            </g>
            <circle cx="12" cy="12" r="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </>
        )}
        {status === 'Resolved' && <path d="m3 12 6 7L21 3l-12 12-5-4Z" fill="currentColor" stroke="currentColor" strokeLinejoin="round" />}
      </svg>
      {statusLabel(status)}
    </span>
  );
}

export function StatusPicker({ status, requestId, onChange }) {
  const menuRef = useRef(null);
  const triggerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  function openMenu() {
    const menu = menuRef.current;
    if (menu.matches(':popover-open')) {
      menu.hidePopover();
      return;
    }
    const rect = triggerRef.current.getBoundingClientRect();
    menu.showPopover();
    synchronizeAnimations(menu);
    menu.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - menu.offsetWidth - 8))}px`;
    menu.style.top = `${rect.bottom + menu.offsetHeight + 8 <= window.innerHeight ? rect.bottom + 4 : Math.max(8, rect.top - menu.offsetHeight - 4)}px`;
    menu.querySelector('[aria-current="true"]')?.focus();
  }

  return (
    <>
      <button ref={triggerRef} type="button" className={`badge status-select badge-${status.toLowerCase()}`} aria-label={`Change status for request ${requestId}: ${statusLabel(status)}`} aria-expanded={isOpen} onClick={openMenu}>
        <StatusLabel status={status} />
        <svg className="status-chevron" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M2 5l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div ref={menuRef} popover="auto" className="status-menu" aria-label="Request status" onToggle={(event) => setIsOpen(event.newState === 'open')}>
        {requestStatuses.map((option) => (
          <button key={option} type="button" aria-current={option === status} onClick={() => {
            menuRef.current.hidePopover();
            triggerRef.current.focus();
            if (option !== status) onChange(option);
          }}>
            <StatusLabel status={option} />
          </button>
        ))}
      </div>
    </>
  );
}
