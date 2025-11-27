import { useStore } from '../store/useStore';

const SlidePanel = () => {
  const {
    slides,
    currentSlideIndex,
    setCurrentSlideIndex,
    addSlide,
    deleteSlide,
    updateSlide,
  } = useStore();

  const handleSlideClick = (index) => {
    setCurrentSlideIndex(index);
  };

  const handleDeleteSlide = (e, index) => {
    e.stopPropagation();
    if (slides.length > 1) {
      deleteSlide(index);
    }
  };

  const handleBackgroundChange = (e, index) => {
    e.stopPropagation();
    updateSlide(index, { backgroundColor: e.target.value });
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>スライド</h3>
        <button style={styles.addButton} onClick={addSlide}>
          + 追加
        </button>
      </div>
      
      <div style={styles.slideList}>
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            style={{
              ...styles.slideItem,
              ...(currentSlideIndex === index ? styles.activeSlide : {}),
            }}
            onClick={() => handleSlideClick(index)}
          >
            <div style={styles.slidePreview}>
              <div
                style={{
                  ...styles.slidePreviewContent,
                  backgroundColor: slide.backgroundColor,
                }}
              >
                <span style={styles.slideNumber}>{index + 1}</span>
              </div>
            </div>
            <div style={styles.slideActions}>
              <input
                type="color"
                value={slide.backgroundColor}
                onChange={(e) => handleBackgroundChange(e, index)}
                style={styles.colorPicker}
                title="背景色"
              />
              {slides.length > 1 && (
                <button
                  style={styles.deleteButton}
                  onClick={(e) => handleDeleteSlide(e, index)}
                  title="削除"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  container: {
    width: 180,
    backgroundColor: '#252525',
    borderRight: '1px solid #333',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
  header: {
    padding: '12px',
    borderBottom: '1px solid #333',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: '#fff',
    margin: 0,
    fontSize: 14,
    fontWeight: 600,
  },
  addButton: {
    padding: '4px 8px',
    backgroundColor: '#3b82f6',
    border: 'none',
    borderRadius: 4,
    color: '#fff',
    fontSize: 11,
    cursor: 'pointer',
  },
  slideList: {
    flex: 1,
    overflowY: 'auto',
    padding: '12px',
  },
  slideItem: {
    marginBottom: 12,
    borderRadius: 6,
    overflow: 'hidden',
    border: '2px solid transparent',
    cursor: 'pointer',
    transition: 'border-color 0.2s',
  },
  activeSlide: {
    borderColor: '#3b82f6',
  },
  slidePreview: {
    aspectRatio: '16 / 9',
    backgroundColor: '#1e1e1e',
  },
  slidePreviewContent: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  slideNumber: {
    color: '#666',
    fontSize: 20,
    fontWeight: 'bold',
  },
  slideActions: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '6px 8px',
    backgroundColor: '#2d2d2d',
  },
  colorPicker: {
    width: 24,
    height: 24,
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    padding: 0,
  },
  deleteButton: {
    width: 20,
    height: 20,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    border: 'none',
    color: '#888',
    fontSize: 16,
    cursor: 'pointer',
    borderRadius: 4,
  },
};

export default SlidePanel;
