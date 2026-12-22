import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { Layout } from './components/Layout';
import Home from './pages/Home';

const Timeline = lazy(() => import('./pages/Timeline'));
const Titles = lazy(() => import('./pages/Titles'));
const Title = lazy(() => import('./pages/Title'));
const Characters = lazy(() => import('./pages/Characters'));
const Character = lazy(() => import('./pages/Character'));
const MapPage = lazy(() => import('./pages/Map'));
const InfinitySaga = lazy(() => import('./pages/InfinitySaga'));
const MultiverseSaga = lazy(() => import('./pages/MultiverseSaga'));
const SecretWars = lazy(() => import('./pages/SecretWars'));
const Compare = lazy(() => import('./pages/Compare'));
const Watchlist = lazy(() => import('./pages/Watchlist'));
const Codex = lazy(() => import('./pages/Codex'));
const Guide = lazy(() => import('./pages/Guide'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const Quiz = lazy(() => import('./pages/Quiz'));
const NotFound = lazy(() => import('./pages/NotFound'));

export function App() {
  return (
    <>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="timeline" element={<Timeline />} />
          <Route path="titles" element={<Titles />} />
          <Route path="title/:id" element={<Title />} />
          <Route path="characters" element={<Characters />} />
          <Route path="character/:id" element={<Character />} />
          <Route path="map" element={<MapPage />} />
          <Route path="infinity-saga" element={<InfinitySaga />} />
          <Route path="multiverse-saga" element={<MultiverseSaga />} />
          <Route path="secret-wars" element={<SecretWars />} />
          <Route path="compare" element={<Compare />} />
          <Route path="before-doomsday" element={<Navigate to="/title/avengers-doomsday" replace />} />
          <Route path="watchlist" element={<Watchlist />} />
          <Route path="codex/:id" element={<Codex />} />
          <Route path="guide" element={<Navigate to="/guide/start" replace />} />
          <Route path="guide/:section" element={<Guide />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="quiz" element={<Quiz />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <Analytics />
    </>
  );
}
