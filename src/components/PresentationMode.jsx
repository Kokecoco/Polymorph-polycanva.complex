import { useEffect, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { evaluateMotionFunction } from '../utils/helpers';

const PresentationElement = ({ element }) => {
  const [animationTime, setAnimationTime] = useState(0);

  useEffect(() => {
    if (element.animation?.enabled && element.animation?.type === 'function') {
      const startTime = Date.now();
      const interval = setInterval(() => {
        setAnimationTime((Date.now() - startTime) / 1000);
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

  const animationOffset = getAnimationOffset();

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

  // Apply custom CSS if present
  const customStyle = element.customCss ? {} : {};

  const renderContent = () => {
    if (element.customHtml) {
      return <div dangerouslySetInnerHTML={{ __html: element.customHtml }} />;
    }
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
            borderRadius: element.borderRadius,
          }}
        />
      );
    }
    return null;
  };

  return (
    <motion.div
      style={{ ...baseStyle, ...textStyle, ...customStyle }}
      {...getMotionProps()}
    >
      {renderContent()}
    </motion.div>
  );
};

const PresentationMode = () => {
  const {
    slides,
    currentSlideIndex,
    setCurrentSlideIndex,
    setPresentationMode,
  } = useStore();

  const currentSlide = slides[currentSlideIndex];

  const handleKeyDown = useCallback((e) => {
    switch (e.key) {
      case 'ArrowRight':
      case ' ':
      case 'Enter':
        if (currentSlideIndex < slides.length - 1) {
          setCurrentSlideIndex(currentSlideIndex + 1);
        }
        break;
      case 'ArrowLeft':
      case 'Backspace':
        if (currentSlideIndex > 0) {
          setCurrentSlideIndex(currentSlideIndex - 1);
        }
        break;
      case 'Escape':
        setPresentationMode(false);
        if (document.fullscreenElement) {
          document.exitFullscreen();
        }
        break;
      case 'Home':
        setCurrentSlideIndex(0);
        break;
      case 'End':
        setCurrentSlideIndex(slides.length - 1);
        break;
      default:
        break;
    }
  }, [currentSlideIndex, slides.length, setCurrentSlideIndex, setPresentationMode]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    
    // Request fullscreen
    const enterFullscreen = async () => {
      try {
        await document.documentElement.requestFullscreen();
      } catch {
        // Fullscreen not available
      }
    };
    enterFullscreen();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  const handleClick = (e) => {
    const { clientX } = e;
    const halfWidth = window.innerWidth / 2;
    
    if (clientX > halfWidth) {
      if (currentSlideIndex < slides.length - 1) {
        setCurrentSlideIndex(currentSlideIndex + 1);
      }
    } else {
      if (currentSlideIndex > 0) {
        setCurrentSlideIndex(currentSlideIndex - 1);
      }
    }
  };

  const handleExit = (e) => {
    e.stopPropagation();
    setPresentationMode(false);
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
  };

  if (!currentSlide) return null;

  return (
    <div style={styles.container} onClick={handleClick}>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide.id}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
          style={{
            ...styles.slide,
            backgroundColor: currentSlide.backgroundColor,
          }}
        >
          {currentSlide.elements.map((element) => (
            <PresentationElement key={element.id} element={element} />
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Navigation UI */}
      <div style={styles.navigation}>
        <span style={styles.slideCounter}>
          {currentSlideIndex + 1} / {slides.length}
        </span>
      </div>

      {/* Exit button */}
      <button style={styles.exitButton} onClick={handleExit}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Navigation hints */}
      <div style={styles.hints}>
        <span>← → で移動 | ESC で終了</span>
      </div>
    </div>
  );
};

const styles = {
  container: {
    position: 'fixed',
    inset: 0,
    backgroundColor: '#000',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    cursor: 'pointer',
  },
  slide: {
    position: 'relative',
    width: '100vw',
    height: '100vh',
    overflow: 'hidden',
  },
  navigation: {
    position: 'absolute',
    bottom: 20,
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  slideCounter: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: '4px 12px',
    borderRadius: 20,
  },
  exitButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 40,
    height: 40,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    border: 'none',
    borderRadius: '50%',
    color: 'rgba(255, 255, 255, 0.7)',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  hints: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
  },
};

export default PresentationMode;
