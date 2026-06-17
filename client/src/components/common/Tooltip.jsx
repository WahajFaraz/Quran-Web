import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const positions = {
  top: { top: -8, left: '50%', x: '-50%', y: '-100%', side: 'bottom', sideVal: '100%' },
  bottom: { top: '100%', left: '50%', x: '-50%', y: 8, side: 'top', sideVal: '-8px' },
  left: { top: '50%', left: -8, x: '-100%', y: '-50%', side: 'right', sideVal: '100%' },
  right: { top: '50%', left: '100%', x: 8, y: '-50%', side: 'left', sideVal: '-8px' },
};

const arrowPositions = {
  top: { bottom: '100%', left: '50%', transform: 'translateX(-50%)' },
  bottom: { top: '100%', left: '50%', transform: 'translateX(-50%)' },
  left: { right: '100%', top: '50%', transform: 'translateY(-50%)' },
  right: { left: '100%', top: '50%', transform: 'translateY(-50%)' },
};

export default function Tooltip({
  content,
  position = 'top',
  delay = 200,
  children,
}) {
  const [visible, setVisible] = useState(false);
  let timer = null;

  const show = () => {
    clearTimeout(timer);
    timer = setTimeout(() => setVisible(true), delay);
  };

  const hide = () => {
    clearTimeout(timer);
    setVisible(false);
  };

  return (
    <div className="relative inline-flex" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {children}
      <AnimatePresence>
        {visible && content && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.12 }}
            style={{
              position: 'absolute',
              top: positions[position].top,
              left: positions[position].left,
              transform: `translate(${positions[position].x}, ${positions[position].y})`,
              marginTop: positions[position].y,
              pointerEvents: 'none',
              zIndex: 60,
            }}
            role="tooltip"
          >
            <div className="relative">
              <div className="px-2.5 py-1.5 bg-gray-900 dark:bg-gray-700 text-white text-xs font-medium rounded-lg shadow-lg whitespace-nowrap">
                {content}
              </div>
              <div
                style={{
                  position: 'absolute',
                  ...arrowPositions[position],
                  width: 0,
                  height: 0,
                  borderLeft: '5px solid transparent',
                  borderRight: '5px solid transparent',
                  borderTop: '5px solid #111827',
                }}
                className="dark:border-t-gray-700"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
