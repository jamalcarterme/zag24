'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BarChart3, BookOpen, Compass, CreditCard, FileText, LayoutDashboard, ListChecks, ListMusic, Music, Settings, Sparkles } from 'lucide-react';
import Loader from '@/components/Loader';
import Player from '@/components/Player';
import Shell, { type Item } from '@/components/Shell';
import { toast } from '@/components/Toast';
import { api, EP } from '@/lib/api';
const NAV: Item[] = [['/dashboard', 'Dashboard', LayoutDashboard], ['/generate', 'Make a song', Sparkles], ['/my-music', 'My music', Music], ['/discover', 'Discover', Compass], ['/playlists', 'Playlists', ListMusic], ['/courses', 'Courses', BookOpen], ['/materials', 'Materials', FileText], ['/quizzes', 'Quizzes', ListChecks], ['/progress', 'Progress', BarChart3], ['/subscription', 'Subscription', CreditCard], ['/settings', 'Settings', Settings]];
export default function Layout({ children }: { children: React.ReactNode }) {
  const router = useRouter(); const [me, set] = useState<any>();
  useEffect(() => { api(EP.me).then(set).catch(e => { toast(`Please log in to continue. ${e.message}`, 'error'); router.replace('/login'); }); }, [router]);
  if (!me) return <div className="flex min-h-screen items-center justify-center p-8"><Loader text="Loading your account" /></div>;
  return <Shell items={NAV} name={me.user?.name} label="UNIFY MLP"><Player />{children}</Shell>;
}
