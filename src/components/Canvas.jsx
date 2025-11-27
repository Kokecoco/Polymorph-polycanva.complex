import { useRef, useCallback, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import { evaluateMotionFunction } from '../utils/helpers';

const CanvasElement = ({ element, isSelected, onSelect, onUpdate }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState(null);
  const [animationTime, setAnimationTime] = useState(0);
  const elementRef = useRef(null);
  const startPosRef = useRef({ x: 0, y: 0, elementX: 0, elementY: 0 });
  const startSizeRef = useRef({ width: 0, height: 0, x: 0, y: 0 });

  // Animation loop for function-based motion
  useEffect(() => {
    if (element.animation?.enabled && element.animation?.type === 'function') {
      const interval = setInterval(() => {
        setAnimationTime((t) => t + 0.016);
      }, 16);
      return () => clearInterval(interval);
    }
  }, [element.animation?.enabled, element.animation?.type]);

  const getAnimationOffset = () => {
    if (!element.animation?.enabled || element.animation?.type !== 'function') {
      return { x: 0, y: 0 };
    }
    return {
      x: evaluateMotionFunction(element.animation.functionX, animationTime),
      y: evaluateMotionFunction(element.animation.functionY, animationTime),
    };
  };

  const handleMouseDown = (e) => {
    if (e.target.classList.contains('resize-handle')) return;
    e.stopPropagation();
    onSelect(element.id);
    setIsDragging(true);
    startPosRef.current = {
      x: e.clientX,
      y: e.clientY,
      elementX: element.x,
      elementY: element.y,
    };
  };

  const handleResizeMouseDown = (e, handle) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    setResizeHandle(handle);
    startPosRef.current = { x: e.clientX, y: e.clientY };
    startSizeRef.current = {
      width: element.width,
      height: element.height,
      x: element.x,
      y: element.y,
    };
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (isDragging) {
        const deltaX = e.clientX - startPosRef.current.x;
        const deltaY = e.clientY - startPosRef.current.y;
        onUpdate(element.id, {
          x: startPosRef.current.elementX + deltaX,
          y: startPosRef.current.elementY + deltaY,
        });
      } else if (isResizing) {
        const deltaX = e.clientX - startPosRef.current.x;
        const deltaY = e.clientY - startPosRef.current.y;
        
        const updates = {};
        
        if (resizeHandle.includes('e')) {
          updates.width = Math.max(20, startSizeRef.current.width + deltaX);
        }
        if (resizeHandle.includes('w')) {
          updates.width = Math.max(20, startSizeRef.current.width - deltaX);
          updates.x = startSizeRef.current.x + deltaX;
        }
        if (resizeHandle.includes('s')) {
          updates.height = Math.max(20, startSizeRef.current.height + deltaY);
        }
        if (resizeHandle.includes('n')) {
          updates.height = Math.max(20, startSizeRef.current.height - deltaY);
          updates.y = startSizeRef.current.y + deltaY;
        }
        
        onUpdate(element.id, updates);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      setResizeHandle(null);
    };

    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, resizeHandle, element.id, onUpdate]);

  const animationOffset = getAnimationOffset();
  const getMotionProps = () => {
    if (!element.animation?.enabled) return {};
    
    switch (element.animation.type) {
      case 'fadeIn':
        return {
          initial: { opacity: 0 },
          animate: { opacity: element.opacity },
          transition: { duration: element.animation.duration, delay: element.animation.delay },
        };
      case 'slideIn':
        return {
          initial: { x: -100, opacity: 0 },
          animate: { x: 0, opacity: element.opacity },
          transition: { duration: element.animation.duration, delay: element.animation.delay },
        };
      case 'slideInRight':
        return {
          initial: { x: 100, opacity: 0 },
          animate: { x: 0, opacity: element.opacity },
          transition: { duration: element.animation.duration, delay: element.animation.delay },
        };
      case 'scaleIn':
        return {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: element.opacity },
          transition: { duration: element.animation.duration, delay: element.animation.delay },
        };
      default:
        return {};
    }
  };

  const baseStyle = {
    position: 'absolute',
    left: element.x + animationOffset.x,
    top: element.y + animationOffset.y,
    width: element.width,
    height: element.height,
    transform: `rotate(${element.rotation}deg)`,
    borderRadius: element.borderRadius,
    border: `${element.borderWidth}px solid ${element.borderColor}`,
    backgroundColor: element.type === 'image' ? 'transparent' : element.backgroundColor,
    opacity: element.opacity,
    boxShadow: `${element.shadowOffsetX}px ${element.shadowOffsetY}px ${element.shadowBlur}px ${element.shadowColor}`,
    cursor: isDragging ? 'grabbing' : 'grab',
    userSelect: 'none',
    boxSizing: 'border-box',
  };

  const textStyle = element.type === 'text' ? {
    fontSize: element.fontSize,
    fontFamily: element.fontFamily,
    fontWeight: element.fontWeight,
    textAlign: element.textAlign,
    color: element.color,
    display: 'flex',
    alignItems: 'center',
    justifyContent: element.textAlign === 'center' ? 'center' : element.textAlign === 'right' ? 'flex-end' : 'flex-start',
    padding: '8px',
    overflow: 'hidden',
    wordWrap: 'break-word',
  } : {};

  const renderContent = () => {
    if (element.type === 'text') {
      return <span style={{ wordBreak: 'break-word' }}>{element.content}</span>;
    }
    if (element.type === 'image' && element.imageSrc) {
      return (
        <img
          src={element.imageSrc}
          alt=""
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            pointerEvents: 'none',
            borderRadius: element.borderRadius,
          }}
        />
      );
    }
    return null;
  };

  const resizeHandles = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];
  const handlePositions = {
    n: { top: -4, left: '50%', transform: 'translateX(-50%)', cursor: 'ns-resize' },
    ne: { top: -4, right: -4, cursor: 'nesw-resize' },
    e: { top: '50%', right: -4, transform: 'translateY(-50%)', cursor: 'ew-resize' },
    se: { bottom: -4, right: -4, cursor: 'nwse-resize' },
    s: { bottom: -4, left: '50%', transform: 'translateX(-50%)', cursor: 'ns-resize' },
    sw: { bottom: -4, left: -4, cursor: 'nesw-resize' },
    w: { top: '50%', left: -4, transform: 'translateY(-50%)', cursor: 'ew-resize' },
    nw: { top: -4, left: -4, cursor: 'nwse-resize' },
  };

  return (
    <motion.div
      ref={elementRef}
      style={{ ...baseStyle, ...textStyle }}
      onMouseDown={handleMouseDown}
      {...getMotionProps()}
    >
      {renderContent()}
      {isSelected && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: -2,
              border: '2px solid #3b82f6',
              borderRadius: element.borderRadius + 2,
              pointerEvents: 'none',
            }}
          />
          {resizeHandles.map((handle) => (
            <div
              key={handle}
              className="resize-handle"
              style={{
                position: 'absolute',
                width: 8,
                height: 8,
                backgroundColor: '#3b82f6',
                border: '1px solid white',
                borderRadius: 2,
                ...handlePositions[handle],
              }}
              onMouseDown={(e) => handleResizeMouseDown(e, handle)}
            />
          ))}
        </>
      )}
    </motion.div>
  );
};

const Canvas = () => {
  const {
    getCurrentSlide,
    selectedElementId,
    selectElement,
    deselectElement,
    updateElement,
  } = useStore();

  const currentSlide = getCurrentSlide();
  const canvasRef = useRef(null);

  const handleCanvasClick = useCallback((e) => {
    if (e.target === canvasRef.current) {
      deselectElement();
    }
  }, [deselectElement]);

  if (!currentSlide) return null;

  return (
    <div
      ref={canvasRef}
      onClick={handleCanvasClick}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: currentSlide.backgroundColor,
        overflow: 'hidden',
      }}
    >
      {currentSlide.elements.map((element) => (
        <CanvasElement
          key={element.id}
          element={element}
          isSelected={selectedElementId === element.id}
          onSelect={selectElement}
          onUpdate={updateElement}
        />
      ))}
    </div>
  );
};

export default Canvas;
