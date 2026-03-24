import { Layout } from './components/Layout/Layout';
import { LoginForm } from './components/Login/LoginForm';
import { ProjectList } from './components/ProjectList/ProjectList';
import { BatchActions } from './components/BatchActions/BatchActions';
import { TagHistory } from './components/TagHistory/TagHistory';
import { useStore } from './store/useStore';

function App() {
  const { isAuthenticated, currentView } = useStore();

  return (
    <Layout>
      {!isAuthenticated ? (
        <LoginForm />
      ) : (
        <>
          {currentView === 'projects' ? (
            <>
              <BatchActions />
              <ProjectList />
            </>
          ) : (
            <TagHistory />
          )}
        </>
      )}
    </Layout>
  );
}

export default App;
