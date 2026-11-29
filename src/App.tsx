import { useEffect, useState } from 'react';
import { SiteFooter, SiteHeader } from '@/components/Layout';
import { HomePage } from '@/pages/HomePage';
import { GearPage } from '@/pages/GearPage';
import { BlogListPage, BlogPostPage } from '@/pages/BlogPage';
import { ActivitiesPage } from '@/pages/ActivitiesPage';
import { EquipmentPage } from '@/pages/EquipmentPage';
import { AdminPage } from '@/pages/AdminPage';

function currentRoute() {
  return window.location.hash.replace(/^#/, '') || '/';
}

export default function App() {
  const [route, setRoute] = useState(currentRoute);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(currentRoute());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (r: string) => {
    window.location.hash = r;
  };

  let page;
  if (route === '/' || route === '') {
    page = <HomePage navigate={navigate} />;
  } else if (route === '/gear') {
    page = <GearPage />;
  } else if (route === '/blog') {
    page = <BlogListPage navigate={navigate} />;
  } else if (route.startsWith('/blog/')) {
    page = <BlogPostPage slug={route.slice('/blog/'.length)} navigate={navigate} />;
  } else if (route === '/activities') {
    page = <ActivitiesPage />;
  } else if (route === '/equipment') {
    page = <EquipmentPage />;
  } else if (route === '/admin') {
    page = <AdminPage />;
  } else {
    page = (
      <main className="mx-auto max-w-3xl px-4 py-24 text-center">
        <p className="text-4xl font-bold text-slate-50">404</p>
        <p className="mt-2 text-slate-400">This page is off the air.</p>
        <button
          onClick={() => navigate('/')}
          className="mt-6 text-sm font-medium text-amber-400 hover:text-amber-300"
        >
          ← Back home
        </button>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <SiteHeader route={route} navigate={navigate} />
      <div className="flex-1">{page}</div>
      <SiteFooter navigate={navigate} />
    </div>
  );
}
