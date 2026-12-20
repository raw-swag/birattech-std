import { EmptyState, Panel, SplitPane } from '../../design-system';
import { useEditorStore } from '../../stores/editorStore';
import { PreviewPanel } from './PreviewPanel';

export function EditorPage() {
  const { project } = useEditorStore();

  return (
    <div className="flex h-full flex-col overflow-hidden p-3">
      <div className="min-h-0 flex-1">
        <SplitPane
          initialLeftWidth={240}
          left={
            <Panel title="Media Library" className="mr-2 h-full">
              <EmptyState
                title="Library Panel"
                description="Drag-and-drop from Asset Library — wired in Phase 4.2/4.3."
              />
            </Panel>
          }
          right={
            <SplitPane
              initialLeftWidth={520}
              left={
                <Panel className="mx-1 h-full">
                  {project ? (
                    <PreviewPanel />
                  ) : (
                    <EmptyState
                      title="No project loaded"
                      description="Open a project from Projects to preview it here."
                    />
                  )}
                </Panel>
              }
              right={
                <Panel title="Properties" className="ml-2 h-full">
                  <EmptyState
                    title="Properties Panel"
                    description="Clip transform, audio, and text properties — planned in Phase 4.6."
                  />
                </Panel>
              }
            />
          }
        />
      </div>
      <Panel title="Timeline" className="mt-3 h-48 shrink-0">
        <p className="text-sm text-[var(--color-text-muted)]">
          Timeline UI tracks &amp; clips — wired in Phase 4.2.
        </p>
      </Panel>
    </div>
  );
}
