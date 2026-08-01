import { useState } from 'react';
import { NotesProvider, useNotes } from './context/NotesContext';
import { useNoteFilters } from './hooks/useNoteFilters';
import { Layout } from './components/Layout';
import { NoteList } from './components/NoteList';
import { NoteEditor } from './components/NoteEditor';
import { NoteSearch } from './components/NoteSearch';
import { TagBar } from './components/TagBar';

/**
 * Provider 안에서 useNotes()를 쓰려면 한 겹 안쪽이어야 해서 분리했다.
 * 화면 전이 상태(선택/생성/필터)는 전부 여기서 소유하고 props로 내려준다.
 */
function NotesApp() {
  const { notes } = useNotes();
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const { activeTag, query, availableTags, filteredNotes, toggleTag, clearTag, setQuery } =
    useNoteFilters(notes);

  const handleSelectNote = (id: string) => {
    setSelectedNoteId(id);
    setIsCreating(false);
  };

  const handleNewNote = () => {
    setSelectedNoteId(null);
    setIsCreating(true);
  };

  const handleDone = () => {
    setIsCreating(false);
    // 저장 후 선택 상태는 유지
  };

  return (
    <Layout
      onNewNote={handleNewNote}
      sidebar={
        <>
          <NoteSearch value={query} onChange={setQuery} />
          <TagBar
            tags={availableTags}
            activeTag={activeTag}
            onToggle={toggleTag}
            onClear={clearTag}
          />
          <NoteList
            notes={filteredNotes}
            selectedNoteId={selectedNoteId}
            onSelect={handleSelectNote}
          />
        </>
      }
      main={
        <NoteEditor selectedNoteId={selectedNoteId} isCreating={isCreating} onDone={handleDone} />
      }
    />
  );
}

function App() {
  return (
    <NotesProvider>
      <NotesApp />
    </NotesProvider>
  );
}

export default App;
