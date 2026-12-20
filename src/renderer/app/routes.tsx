import { Route, Routes } from 'react-router';
import { DiagnosticsPage } from '../features/diagnostics/DiagnosticsPage';
import { ProjectsPage } from '../features/projects/ProjectsPage';
import { DesignSystemPage } from './DesignSystemPage';
import { NotImplemented } from './NotImplemented';
import { Shell } from './Shell';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route
          index
          element={
            <NotImplemented
              title="Dashboard"
              description="Workspace overview, recent activity, and quick actions"
              phase="Phase 1.6"
            />
          }
        />
        <Route
          path="brand"
          element={
            <NotImplemented
              title="Brand Studio"
              description="Biratech brand profile, services, personas, pillars, and approved facts"
              phase="Phase 2.0"
            />
          }
        />
        <Route
          path="strategy"
          element={
            <NotImplemented
              title="AI Content Strategist"
              description="Brand-aware reel idea generation and priority scoring"
              phase="Phase 3.3"
            />
          }
        />
        <Route
          path="scripts"
          element={
            <NotImplemented
              title="Script Studio"
              description="Structured scene-by-scene scripts, hooks, and captions"
              phase="Phase 3.4"
            />
          }
        />
        <Route
          path="creative"
          element={
            <NotImplemented
              title="Creative & AI Tools"
              description="Speech transcription, voiceover TTS, and motion graphics"
              phase="Phase 5.0"
            />
          }
        />
        <Route
          path="assets"
          element={
            <NotImplemented
              title="Asset Library"
              description="Local media storage, tagging, search, and previews"
              phase="Phase 2.3"
            />
          }
        />
        <Route
          path="editor"
          element={
            <NotImplemented
              title="Video Editor"
              description="Multi-track timeline, preview compositor, and properties"
              phase="Phase 4.2"
            />
          }
        />
        <Route
          path="templates"
          element={
            <NotImplemented
              title="Templates"
              description="Editable, brand-aware reel templates"
              phase="Phase 5.0"
            />
          }
        />
        <Route
          path="renders"
          element={
            <NotImplemented
              title="Renders & Export"
              description="FFmpeg render queue, export profiles, and quality validation"
              phase="Phase 6.2"
            />
          }
        />
        <Route
          path="instagram"
          element={
            <NotImplemented
              title="Instagram"
              description="Account connection, reel publishing, and manual export fallback"
              phase="Phase 7.1"
            />
          }
        />
        <Route
          path="calendar"
          element={
            <NotImplemented
              title="Publishing Calendar"
              description="Content approval workflow and local post scheduler"
              phase="Phase 8.2"
            />
          }
        />
        <Route
          path="analytics"
          element={
            <NotImplemented
              title="Analytics"
              description="Instagram Insights metrics and reel comparisons"
              phase="Phase 9.2"
            />
          }
        />
        <Route
          path="growth"
          element={
            <NotImplemented
              title="Growth Advisor"
              description="Evidence-backed growth recommendations and boost assessments"
              phase="Phase 9.5"
            />
          }
        />
        <Route
          path="settings"
          element={
            <NotImplemented
              title="Settings"
              description="Workspace path, timezone, and local tool configuration"
              phase="Phase 1.6"
            />
          }
        />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="diagnostics" element={<DiagnosticsPage />} />
        {import.meta.env.DEV && <Route path="design-system" element={<DesignSystemPage />} />}
        <Route
          path="*"
          element={
            <NotImplemented
              title="Page not found"
              description="The requested route does not exist"
              phase="404"
            />
          }
        />
      </Route>
    </Routes>
  );
}
