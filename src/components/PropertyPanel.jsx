import { useStore } from '../store/useStore';
import { convertImageToBase64 } from '../utils/helpers';

const PropertyPanel = () => {
  const { getSelectedElement, updateElement, selectedElementId } = useStore();
  const element = getSelectedElement();

  if (!element) {
    return (
      <div style={styles.container}>
        <div style={styles.emptyState}>
          <p style={styles.emptyText}>要素を選択してください</p>
        </div>
      </div>
    );
  }

  const handleChange = (property, value) => {
    updateElement(selectedElementId, { [property]: value });
  };

  const handleNumberChange = (property, value) => {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      handleChange(property, num);
    }
  };

  const handleAnimationChange = (property, value) => {
    updateElement(selectedElementId, {
      animation: { ...element.animation, [property]: value },
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const base64 = await convertImageToBase64(file);
        handleChange('imageSrc', base64);
      } catch {
        console.error('Failed to convert image');
      }
    }
  };

  const renderNumberInput = (label, property, min, max, step = 1) => (
    <div style={styles.inputGroup}>
      <label style={styles.label}>{label}</label>
      <input
        type="number"
        value={element[property]}
        min={min}
        max={max}
        step={step}
        onChange={(e) => handleNumberChange(property, e.target.value)}
        style={styles.input}
      />
    </div>
  );

  const renderColorInput = (label, property) => (
    <div style={styles.inputGroup}>
      <label style={styles.label}>{label}</label>
      <div style={styles.colorInputWrapper}>
        <input
          type="color"
          value={element[property]}
          onChange={(e) => handleChange(property, e.target.value)}
          style={styles.colorInput}
        />
        <input
          type="text"
          value={element[property]}
          onChange={(e) => handleChange(property, e.target.value)}
          style={styles.colorText}
        />
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>プロパティ</h3>
      
      {/* Position Section */}
      <div style={styles.section}>
        <h4 style={styles.sectionTitle}>位置</h4>
        <div style={styles.row}>
          {renderNumberInput('X', 'x', -9999, 9999)}
          {renderNumberInput('Y', 'y', -9999, 9999)}
        </div>
      </div>

      {/* Size Section */}
      <div style={styles.section}>
        <h4 style={styles.sectionTitle}>サイズ</h4>
        <div style={styles.row}>
          {renderNumberInput('幅', 'width', 1, 9999)}
          {renderNumberInput('高さ', 'height', 1, 9999)}
        </div>
        {renderNumberInput('回転', 'rotation', -360, 360)}
      </div>

      {/* Appearance Section */}
      <div style={styles.section}>
        <h4 style={styles.sectionTitle}>外観</h4>
        {renderNumberInput('角丸', 'borderRadius', 0, 999)}
        {renderNumberInput('ボーダー幅', 'borderWidth', 0, 100)}
        {renderColorInput('ボーダー色', 'borderColor')}
        {element.type !== 'image' && renderColorInput('背景色', 'backgroundColor')}
        {renderNumberInput('不透明度', 'opacity', 0, 1, 0.01)}
      </div>

      {/* Shadow Section */}
      <div style={styles.section}>
        <h4 style={styles.sectionTitle}>シャドウ</h4>
        <div style={styles.row}>
          {renderNumberInput('X', 'shadowOffsetX', -100, 100)}
          {renderNumberInput('Y', 'shadowOffsetY', -100, 100)}
        </div>
        {renderNumberInput('ぼかし', 'shadowBlur', 0, 100)}
        <div style={styles.inputGroup}>
          <label style={styles.label}>シャドウ色</label>
          <input
            type="text"
            value={element.shadowColor}
            onChange={(e) => handleChange('shadowColor', e.target.value)}
            style={styles.input}
            placeholder="rgba(0,0,0,0.2)"
          />
        </div>
      </div>

      {/* Text Properties */}
      {element.type === 'text' && (
        <div style={styles.section}>
          <h4 style={styles.sectionTitle}>テキスト</h4>
          <div style={styles.inputGroup}>
            <label style={styles.label}>内容</label>
            <textarea
              value={element.content}
              onChange={(e) => handleChange('content', e.target.value)}
              style={styles.textarea}
            />
          </div>
          {renderNumberInput('フォントサイズ', 'fontSize', 8, 200)}
          <div style={styles.inputGroup}>
            <label style={styles.label}>フォント</label>
            <select
              value={element.fontFamily}
              onChange={(e) => handleChange('fontFamily', e.target.value)}
              style={styles.select}
            >
              <option value="sans-serif">Sans-serif</option>
              <option value="serif">Serif</option>
              <option value="monospace">Monospace</option>
              <option value="'Noto Sans JP', sans-serif">Noto Sans JP</option>
            </select>
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>太さ</label>
            <select
              value={element.fontWeight}
              onChange={(e) => handleChange('fontWeight', e.target.value)}
              style={styles.select}
            >
              <option value="normal">Normal</option>
              <option value="bold">Bold</option>
              <option value="100">100</option>
              <option value="300">300</option>
              <option value="500">500</option>
              <option value="700">700</option>
              <option value="900">900</option>
            </select>
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>揃え</label>
            <select
              value={element.textAlign}
              onChange={(e) => handleChange('textAlign', e.target.value)}
              style={styles.select}
            >
              <option value="left">左</option>
              <option value="center">中央</option>
              <option value="right">右</option>
            </select>
          </div>
          {renderColorInput('文字色', 'color')}
        </div>
      )}

      {/* Image Properties */}
      {element.type === 'image' && (
        <div style={styles.section}>
          <h4 style={styles.sectionTitle}>画像</h4>
          <div style={styles.inputGroup}>
            <label style={styles.label}>画像をアップロード</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={styles.fileInput}
            />
          </div>
          {element.imageSrc && (
            <div style={styles.previewContainer}>
              <img
                src={element.imageSrc}
                alt="Preview"
                style={styles.imagePreview}
              />
            </div>
          )}
        </div>
      )}

      {/* Animation Section */}
      <div style={styles.section}>
        <h4 style={styles.sectionTitle}>アニメーション</h4>
        <div style={styles.inputGroup}>
          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={element.animation?.enabled || false}
              onChange={(e) => handleAnimationChange('enabled', e.target.checked)}
            />
            有効
          </label>
        </div>
        {element.animation?.enabled && (
          <>
            <div style={styles.inputGroup}>
              <label style={styles.label}>タイプ</label>
              <select
                value={element.animation?.type || 'none'}
                onChange={(e) => handleAnimationChange('type', e.target.value)}
                style={styles.select}
              >
                <option value="none">なし</option>
                <option value="fadeIn">フェードイン</option>
                <option value="slideIn">スライドイン (左から)</option>
                <option value="slideInRight">スライドイン (右から)</option>
                <option value="scaleIn">スケールイン</option>
                <option value="function">数式モーション</option>
              </select>
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>時間 (秒)</label>
              <input
                type="number"
                value={element.animation?.duration || 1}
                min={0.1}
                step={0.1}
                onChange={(e) => handleAnimationChange('duration', parseFloat(e.target.value))}
                style={styles.input}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>遅延 (秒)</label>
              <input
                type="number"
                value={element.animation?.delay || 0}
                min={0}
                step={0.1}
                onChange={(e) => handleAnimationChange('delay', parseFloat(e.target.value))}
                style={styles.input}
              />
            </div>
            {element.animation?.type === 'function' && (
              <>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>X軸数式</label>
                  <input
                    type="text"
                    value={element.animation?.functionX || ''}
                    onChange={(e) => handleAnimationChange('functionX', e.target.value)}
                    style={styles.input}
                    placeholder="sin(t) * 50"
                  />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Y軸数式</label>
                  <input
                    type="text"
                    value={element.animation?.functionY || ''}
                    onChange={(e) => handleAnimationChange('functionY', e.target.value)}
                    style={styles.input}
                    placeholder="cos(t) * 50"
                  />
                </div>
                <p style={styles.hint}>
                  変数 t (時間) を使用できます。<br />
                  例: sin(t) * 100, cos(t * 2) * 50
                </p>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    width: 280,
    backgroundColor: '#1e1e1e',
    borderLeft: '1px solid #333',
    padding: '16px',
    overflowY: 'auto',
    height: '100%',
    boxSizing: 'border-box',
  },
  title: {
    color: '#fff',
    margin: '0 0 16px 0',
    fontSize: 16,
    fontWeight: 600,
  },
  emptyState: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  emptyText: {
    color: '#888',
    fontSize: 14,
  },
  section: {
    marginBottom: 20,
    paddingBottom: 16,
    borderBottom: '1px solid #333',
  },
  sectionTitle: {
    color: '#aaa',
    margin: '0 0 12px 0',
    fontSize: 12,
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  row: {
    display: 'flex',
    gap: 8,
  },
  inputGroup: {
    marginBottom: 12,
    flex: 1,
  },
  label: {
    display: 'block',
    color: '#888',
    fontSize: 12,
    marginBottom: 4,
  },
  input: {
    width: '100%',
    padding: '8px 10px',
    backgroundColor: '#2d2d2d',
    border: '1px solid #404040',
    borderRadius: 4,
    color: '#fff',
    fontSize: 13,
    boxSizing: 'border-box',
  },
  textarea: {
    width: '100%',
    padding: '8px 10px',
    backgroundColor: '#2d2d2d',
    border: '1px solid #404040',
    borderRadius: 4,
    color: '#fff',
    fontSize: 13,
    minHeight: 60,
    resize: 'vertical',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  },
  select: {
    width: '100%',
    padding: '8px 10px',
    backgroundColor: '#2d2d2d',
    border: '1px solid #404040',
    borderRadius: 4,
    color: '#fff',
    fontSize: 13,
    boxSizing: 'border-box',
  },
  colorInputWrapper: {
    display: 'flex',
    gap: 8,
  },
  colorInput: {
    width: 40,
    height: 34,
    padding: 2,
    backgroundColor: '#2d2d2d',
    border: '1px solid #404040',
    borderRadius: 4,
    cursor: 'pointer',
  },
  colorText: {
    flex: 1,
    padding: '8px 10px',
    backgroundColor: '#2d2d2d',
    border: '1px solid #404040',
    borderRadius: 4,
    color: '#fff',
    fontSize: 13,
    boxSizing: 'border-box',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    color: '#fff',
    fontSize: 13,
    cursor: 'pointer',
  },
  hint: {
    color: '#666',
    fontSize: 11,
    margin: '8px 0 0 0',
    lineHeight: 1.4,
  },
  fileInput: {
    width: '100%',
    padding: '8px 0',
    color: '#fff',
    fontSize: 13,
  },
  previewContainer: {
    marginTop: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  imagePreview: {
    width: '100%',
    height: 'auto',
    display: 'block',
  },
};

export default PropertyPanel;
