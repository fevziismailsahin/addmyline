
'use client';

import { useState, useEffect, useOptimistic } from 'react';
import { collection, query, orderBy, onSnapshot, getFirestore } from 'firebase/firestore';
import { app } from '@/lib/firebase';
import type { Line, Novel, User } from '@/types';
import NovelPageDisplay from './novel-page-display';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import AddLineForm from './add-line-form';
import AuthWidget from './auth-widget';
import { useAuth } from '@/context/auth-context';
import { Users, BookText } from 'lucide-react';

const LINES_PER_PAGE = 15;
const db = getFirestore(app);

interface NovelEditorProps {
  initialNovel: Novel;
  initialUsers: User[];
}

export default function NovelEditor({ initialNovel, initialUsers }: NovelEditorProps) {
  const { user } = useAuth();
  
  // Use initial data, but then update with real-time data
  const [novel, setNovel] = useState(initialNovel);
  const [users, setUsers] = useState(initialUsers);
  
  const [optimisticNovel, addOptimisticLine] = useOptimistic<Novel, Line>(
    novel,
    (state, newLine) => [...state, newLine]
  );
  
  const [currentPage, setCurrentPage] = useState(1);
  const [isMounted, setIsMounted] = useState(false);
  const [activeUsers, setActiveUsers] = useState(0);

  // Set up real-time listener for the novel
  useEffect(() => {
    const linesCol = collection(db, 'lines');
    const q = query(linesCol, orderBy('timestamp', 'asc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newNovel: Novel = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        newNovel.push({
            id: doc.id,
            text: data.text,
            userId: data.userId,
            timestamp: data.timestamp
        });
      });
      setNovel(newNovel);
      
      // Simulate active users based on recent activity
      const recentAuthors = new Set(
        newNovel
          .filter(line => new Date(line.timestamp).getTime() > Date.now() - 5 * 60 * 1000)
          .map(line => line.userId)
      );
      // Add a bit of randomness to simulate readers vs just authors
      setActiveUsers(Math.max(1, recentAuthors.size + Math.floor(Math.random() * 3)));
    });

    return () => unsubscribe();
  }, []);

  // Set up real-time listener for users
   useEffect(() => {
    const usersCol = collection(db, 'users');
    const unsubscribe = onSnapshot(usersCol, (snapshot) => {
      const newUsers: User[] = [];
       snapshot.forEach((doc) => {
        const data = doc.data();
        newUsers.push({
            id: doc.id,
            name: data.name,
        });
      });
      setUsers(newUsers);
    });
     return () => unsubscribe();
   }, []);


  useEffect(() => {
    setIsMounted(true);
    const newTotalPages = Math.ceil(optimisticNovel.length / LINES_PER_PAGE) || 1;
    // Go to the last page when novel length changes
    if(currentPage !== newTotalPages) {
      setCurrentPage(newTotalPages);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [optimisticNovel.length]);


  const totalPages = Math.ceil(optimisticNovel.length / LINES_PER_PAGE) || 1;

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const startIndex = (currentPage - 1) * LINES_PER_PAGE;
  const endIndex = startIndex + LINES_PER_PAGE;
  const currentLines = optimisticNovel.slice(startIndex, endIndex);

  // Avoid hydration mismatch by only rendering client-specific UI after mount
  if (!isMounted) {
    return null;
  }

  return (
    <div className="container mx-auto py-8 sm:py-12 px-4">
      <header className="text-center mb-12 relative">
        <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-foreground">
          AddMyLine
        </h1>
        <p className="text-muted-foreground mt-3 text-lg sm:text-xl">The Collaborative Novel</p>
        
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-6 mt-6 text-muted-foreground">
          <div className="flex items-center gap-2" title="Total unique contributors">
            <Users className="h-5 w-5" />
            <span className="font-medium">{users.length} Contributors</span>
          </div>
          <div className="flex items-center gap-2" title="Total lines written">
            <BookText className="h-5 w-5" />
            <span className="font-medium">{novel.length} Lines Written</span>
          </div>
          <div className="flex items-center gap-2" title="Users currently on the site">
             <div className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </div>
            <span className="font-medium text-green-500">{activeUsers} Readers</span>
          </div>
        </div>
        
        <div className="absolute top-0 right-0">
          <AuthWidget />
        </div>
      </header>

      <div className="flex flex-col items-center gap-12">
        <NovelPageDisplay lines={currentLines} users={users} />
        
        {totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious 
                    href="#" 
                    onClick={(e) => { e.preventDefault(); handlePreviousPage(); }}
                    className={!handlePreviousPage || currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
                  />
                </PaginationItem>
                <PaginationItem>
                  <span className="font-medium text-sm p-2">
                    Page {currentPage} of {totalPages}
                  </span>
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext 
                    href="#" 
                    onClick={(e) => { e.preventDefault(); handleNextPage(); }}
                    className={!handleNextPage || currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
        )}
        
        <AddLineForm novel={optimisticNovel} optimisticUpdate={addOptimisticLine} />
      </div>

       <footer className="text-center mt-24 text-sm text-muted-foreground">
        <p>Built for the modern storyteller.</p>
      </footer>
    </div>
  );
}
