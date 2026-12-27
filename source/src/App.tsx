import { lazy, Suspense, useCallback, useState } from 'react';
import Menu, { type Screen } from './eow/ui/Menu';
import ShotView from './eow/view/ShotView';
import Intro from './eow/ui/Intro';
import ExploreView from './eow/ui/ExploreView';
import KitView from './eow/ui/KitView';
import LoadingGallery from './eow/ui/LoadingView';

const DeliveryView = lazy(() => import('./eow/ui/DeliveryView'));

export default function App() {
  const params = new URLSearchParams(location.hash.slice(1));
  const [screen, setScreen] = useState<Screen>((params.get('screen') as Screen) ?? 'intro');
  const menu = useCallback(() => setScreen('menu'), []);
  const shot = params.get('shot');
  if (shot) return <ShotView name={shot} />;
  switch (screen) {
    case 'intro': return <Intro onDone={menu} />;
    case 'explore': return <ExploreView startAt={0} onExit={menu} />;
    case 'climb': return <ExploreView startAt={9} onExit={menu} />;
    case 'kit': return <KitView onBack={menu} />;
    case 'loading': return <LoadingGallery onBack={menu} />;
    case 'delivery': return <Suspense fallback={null}><DeliveryView onBack={menu} /></Suspense>;
    default: return <Menu go={setScreen} />;
  }
}
