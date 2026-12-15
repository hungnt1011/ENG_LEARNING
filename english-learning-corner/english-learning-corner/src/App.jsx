import { ProgressProvider } from './services/progress.jsx';
import { ProfileProvider, useProfiles } from './services/profiles.jsx';
import { useRoute } from './router.js';
import Layout from './components/Layout.jsx';
import { Splash } from './components/ui.jsx';
import Profiles from './pages/Profiles.jsx';
import Login from './pages/Login.jsx';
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

// Cổng vào: cần đăng nhập (Supabase) → chọn hồ sơ → vào học với tiến độ của hồ sơ đó
function Gate() {
  const route = useRoute();
  const { status, activeId, error, reload } = useProfiles();

  if (status === 'loading') return <Splash />;
  if (status === 'auth') return <Login />;
  if (status === 'error') {
    return (
      <Splash
        action={
          <button type="button" className="btn primary" onClick={reload}>
            Thử lại
          </button>
        }
      >
        Không tải được dữ liệu: {error}
      </Splash>
    );
  }
  if (!activeId) return <Profiles />;

  return (
    <ProgressProvider key={activeId} profileId={activeId}>
      <Layout page={route.page}>
        <Page key={`${route.page}-${route.param}-${route.nonce}`} page={route.page} param={route.param} />
      </Layout>
    </ProgressProvider>
  );
}

export default function App() {
  return (
    <ProfileProvider>
      <Gate />
    </ProfileProvider>
  );
}
