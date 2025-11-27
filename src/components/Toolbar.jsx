import { useRef } from 'react';
import { useStore } from '../store/useStore';
import { downloadFile } from '../utils/helpers';

const Toolbar = () => {
  const {
    addElement,
    deleteElement,
    selectedElementId,
    isCodeMode,
    toggleCodeMode,
    togglePresentationMode,
    exportToJson,
    importFromJson,
  } = useStore();

  const fileInputRef = useRef(null);

  const handleAddRectangle = () => {
    addElement('rectangle');
  };

  const handleAddText = () => {
    addElement('text');
  };

  const handleAddImage = () => {
    addElement('image');
  };

  const handleDelete = () => {
    if (selectedElementId) {
      deleteElement(selectedElementId);
    }
  };

  const handleExport = () => {
    const json = exportToJson();
    const timestamp = new Date().toISOString().slice(0, 10);
    downloadFile(json, `polymorph-${timestamp}.json`);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = importFromJson(event.target?.result);
        if (!result) {
          alert('ファイルの読み込みに失敗しました');
        }
      };
      reader.readAsText(file);
    }
    e.target.value = '';
  };

  return (
    <div style={styles.container}>
      <div style={styles.section}>
        <span style={styles.logo}>Polymorph</span>
      </div>

      <div style={styles.divider} />

      <div style={styles.section}>
        <button style={styles.button} onClick={handleAddRectangle} title="四角形を追加">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
          </svg>
        </button>
        <button style={styles.button} onClick={handleAddText} title="テキストを追加">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="4,7 4,4 20,4 20,7" />
            <line x1="12" y1="4" x2="12" y2="20" />
            <line x1="8" y1="20" x2="16" y2="20" />
          </svg>
        </button>
        <button style={styles.button} onClick={handleAddImage} title="画像を追加">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="M21 15l-5-5L5 21" />
          </svg>
        </button>
        {selectedElementId && (
          <button style={styles.buttonDanger} onClick={handleDelete} title="削除">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            </svg>
          </button>
        )}
      </div>

      <div style={styles.divider} />

      <div style={styles.section}>
        <button
          style={{
            ...styles.button,
            ...(isCodeMode ? styles.buttonActive : {}),
          }}
          onClick={toggleCodeMode}
          title="Code Mode"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="16,18 22,12 16,6" />
            <polyline points="8,6 2,12 8,18" />
          </svg>
        </button>
      </div>

      <div style={styles.spacer} />

      <div style={styles.section}>
        <button style={styles.button} onClick={handleImportClick} title="インポート">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="17,8 12,3 7,8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </button>
        <button style={styles.button} onClick={handleExport} title="エクスポート">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="7,10 12,15 17,10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          style={{ display: 'none' }}
          onChange={handleImport}
        />
      </div>

      <div style={styles.divider} />

      <div style={styles.section}>
        <button style={styles.presentButton} onClick={togglePresentationMode}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="5,3 19,12 5,21" />
          </svg>
          プレゼン
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    height: 48,
    backgroundColor: '#1e1e1e',
    borderBottom: '1px solid #333',
    padding: '0 12px',
    gap: 8,
  },
  section: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  },
  logo: {
    color: '#3b82f6',
    fontSize: 18,
    fontWeight: 700,
    letterSpacing: -0.5,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: '#404040',
    margin: '0 8px',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: 6,
    color: '#888',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  buttonActive: {
    backgroundColor: '#3b82f6',
    color: '#fff',
  },
  buttonDanger: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: 6,
    color: '#ef4444',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  spacer: {
    flex: 1,
  },
  presentButton: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 16px',
    backgroundColor: '#3b82f6',
    border: 'none',
    borderRadius: 6,
    color: '#fff',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
};

export default Toolbar;
