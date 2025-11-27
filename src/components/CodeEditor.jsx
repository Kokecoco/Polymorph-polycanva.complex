import { useState, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import { useStore } from '../store/useStore';
import { generateElementHtml, generateElementCss } from '../utils/helpers';

const CodeEditor = () => {
  const { getSelectedElement, updateElement, selectedElementId } = useStore();
  const element = getSelectedElement();
  const [activeTab, setActiveTab] = useState('html');

  const handleHtmlChange = useCallback((value) => {
    if (!element) return;
    updateElement(selectedElementId, { customHtml: value });
  }, [element, selectedElementId, updateElement]);

  const handleCssChange = useCallback((value) => {
    if (!element) return;
    updateElement(selectedElementId, { customCss: value });
  }, [element, selectedElementId, updateElement]);

  if (!element) {
    return (
      <div style={styles.container}>
        <div style={styles.emptyState}>
          <p style={styles.emptyText}>要素を選択してコードを編集</p>
        </div>
      </div>
    );
  }

  const generatedHtml = generateElementHtml(element);
  const generatedCss = generateElementCss(element);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Code Mode</h3>
        <div style={styles.tabs}>
          <button
            style={{
              ...styles.tab,
              ...(activeTab === 'html' ? styles.activeTab : {}),
            }}
            onClick={() => setActiveTab('html')}
          >
            HTML
          </button>
          <button
            style={{
              ...styles.tab,
              ...(activeTab === 'css' ? styles.activeTab : {}),
            }}
            onClick={() => setActiveTab('css')}
          >
            CSS
          </button>
        </div>
      </div>

      <div style={styles.editorWrapper}>
        {activeTab === 'html' ? (
          <>
            <div style={styles.generatedSection}>
              <h4 style={styles.sectionTitle}>生成されたHTML</h4>
              <pre style={styles.generatedCode}>{generatedHtml}</pre>
            </div>
            <div style={styles.customSection}>
              <h4 style={styles.sectionTitle}>カスタムHTML</h4>
              <Editor
                height="200px"
                defaultLanguage="html"
                value={element.customHtml || ''}
                onChange={handleHtmlChange}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  wordWrap: 'on',
                  automaticLayout: true,
                }}
              />
            </div>
          </>
        ) : (
          <>
            <div style={styles.generatedSection}>
              <h4 style={styles.sectionTitle}>生成されたCSS</h4>
              <pre style={styles.generatedCode}>{generatedCss}</pre>
            </div>
            <div style={styles.customSection}>
              <h4 style={styles.sectionTitle}>カスタムCSS</h4>
              <Editor
                height="200px"
                defaultLanguage="css"
                value={element.customCss || ''}
                onChange={handleCssChange}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  wordWrap: 'on',
                  automaticLayout: true,
                }}
              />
            </div>
          </>
        )}
      </div>

      <div style={styles.helpSection}>
        <h4 style={styles.helpTitle}>ヒント</h4>
        <p style={styles.helpText}>
          • カスタムHTMLはプレゼンモードで適用されます<br />
          • カスタムCSSで要素のスタイルを上書きできます<br />
          • 変更は自動的に保存されます
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    width: 350,
    backgroundColor: '#1e1e1e',
    borderLeft: '1px solid #333',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
  header: {
    padding: '16px',
    borderBottom: '1px solid #333',
  },
  title: {
    color: '#fff',
    margin: '0 0 12px 0',
    fontSize: 16,
    fontWeight: 600,
  },
  tabs: {
    display: 'flex',
    gap: 8,
  },
  tab: {
    padding: '8px 16px',
    backgroundColor: '#2d2d2d',
    border: '1px solid #404040',
    borderRadius: 4,
    color: '#888',
    fontSize: 13,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  activeTab: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
    color: '#fff',
  },
  editorWrapper: {
    flex: 1,
    overflow: 'auto',
    padding: '16px',
  },
  generatedSection: {
    marginBottom: 16,
  },
  customSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#aaa',
    margin: '0 0 8px 0',
    fontSize: 12,
    fontWeight: 500,
    textTransform: 'uppercase',
  },
  generatedCode: {
    backgroundColor: '#2d2d2d',
    border: '1px solid #404040',
    borderRadius: 4,
    padding: '12px',
    color: '#9cdcfe',
    fontSize: 12,
    overflow: 'auto',
    maxHeight: 150,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-all',
    margin: 0,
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
  helpSection: {
    padding: '16px',
    borderTop: '1px solid #333',
  },
  helpTitle: {
    color: '#aaa',
    margin: '0 0 8px 0',
    fontSize: 12,
    fontWeight: 500,
    textTransform: 'uppercase',
  },
  helpText: {
    color: '#666',
    fontSize: 12,
    lineHeight: 1.5,
    margin: 0,
  },
};

export default CodeEditor;
