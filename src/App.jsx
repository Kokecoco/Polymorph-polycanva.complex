import { useStore } from './store/useStore';
import Toolbar from './components/Toolbar';
import SlidePanel from './components/SlidePanel';
import Canvas from './components/Canvas';
import PropertyPanel from './components/PropertyPanel';
import CodeEditor from './components/CodeEditor';
import PresentationMode from './components/PresentationMode';
import './App.css';

function App() {
  const { isCodeMode, isPresentationMode } = useStore();

  if (isPresentationMode) {
    return <PresentationMode />;
  }

  return (
    <div style={styles.container}>
      <Toolbar />
      <div style={styles.main}>
        <SlidePanel />
        <div style={styles.canvasWrapper}>
          <Canvas />
        </div>
        {isCodeMode ? <CodeEditor /> : <PropertyPanel />}
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    width: '100vw',
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
  },
  main: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
  },
  canvasWrapper: {
    flex: 1,
    backgroundColor: '#2d2d2d',
    padding: 20,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'auto',
  },
};

export default App;
