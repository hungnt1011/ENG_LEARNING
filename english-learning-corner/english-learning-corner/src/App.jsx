import { ProgressProvider } from './services/progress.jsx';
import { useRoute } from './router.js';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Vocabulary from './pages/Vocabulary.jsx';
import VocabTopic from './pages/VocabTopic.jsx';
import Grammar from './pages/Grammar.jsx';
import GrammarLesson from './pages/GrammarLesson.jsx';
import Practice from './pages/Practice.jsx';
import Quiz from './pages/Quiz.jsx';
import Progress from './pages/Progress.jsx';
import NotFound from './pages/NotFound.jsx';

function Page({ page, param }) {
  switch (page) {
    case 'home':
      return <Home />;
    case 'vocab':
      return param ? <VocabTopic key={param} topicId={param} /> : <Vocabulary />;
    case 'grammar':
      return param ? <GrammarLesson key={param} id={param} /> : <Grammar />;
    case 'practice':
      return <Practice />;
    case 'quiz':
      return <Quiz />;
    case 'progress':
      return <Progress />;
    default:
      return <NotFound />;
  }
}

export default function App() {
  const route = useRoute();
  return (
    <ProgressProvider>
      <Layout page={route.page}>
        <Page key={`${route.page}-${route.param}-${route.nonce}`} page={route.page} param={route.param} />
      </Layout>
    </ProgressProvider>
  );
}
