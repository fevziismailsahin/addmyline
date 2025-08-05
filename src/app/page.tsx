
import { getUsers, getNovel } from '@/lib/data';
import NovelEditor from '@/components/novel-editor';

export default async function Home() {
  // Fetch initial data on the server for faster first load
  const initialUsers = await getUsers();
  const initialNovel = await getNovel();

  return (
    <main className="min-h-screen bg-background text-foreground">
      <NovelEditor 
        initialNovel={initialNovel} 
        initialUsers={initialUsers} 
      />
    </main>
  );
}
