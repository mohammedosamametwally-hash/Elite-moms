import { useEffect } from 'react';
import { HashRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { CalendarDays, Home as HomeIcon } from 'lucide-react';
import { ToastHost } from './ui/kit';
import { Home } from './modules/home/Home';
import { CalendarPage } from './modules/calendar/CalendarPage';
import { FaithPage } from './modules/islam/FaithPage';
import { LearnHome } from './modules/learn/LearnHome';
import { DoorPage } from './modules/learn/DoorPage';
import { TopicPage } from './modules/learn/TopicPage';
import { Player } from './modules/learn/Player';
import { AkhlaqIsland } from './modules/islands/AkhlaqIsland';
import { QuranIsland } from './modules/islands/QuranIsland';
import { AdhkarIsland } from './modules/islands/AdhkarIsland';
import { SurahPage } from './modules/islands/SurahPage';
import { LessonPage } from './modules/islam/LessonPage';
import { LessonPlayer } from './modules/islam/LessonPlayer';
import { StoriesHome } from './modules/stories/StoriesHome';
import { StoryReader } from './modules/stories/StoryReader';
import { ActivitiesHome } from './modules/activities/ActivitiesHome';
import { ActivityPage } from './modules/activities/ActivityPage';
import { OutingsHome } from './modules/outings/OutingsHome';
import { PlacePage } from './modules/outings/PlacePage';
import { TraditionsPage } from './modules/traditions/TraditionsPage';
import { SituationPage, SituationsHome } from './modules/situations/SituationsPage';
import { RewardsPage } from './modules/rewards/RewardsPage';
import { VideosHome } from './modules/videos/VideosHome';
import { KidPlayer } from './modules/videos/KidPlayer';
import { CategoryPage as VideoCategoryPage } from './modules/videos/CategoryPage';
import { ScreenTimeGuard } from './modules/videos/ScreenTimeGuard';
import { ChildPage } from './modules/child/ChildPage';
import { ChildrenPage } from './modules/child/ChildrenPage';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}
const FULLSCREEN = [/^\/lesson\//, /^\/videos\/play\//];
function TabBar() {
  const { pathname } = useLocation();
  if (FULLSCREEN.some((r) => r.test(pathname))) return null;
  return (
    <nav className="tabbar" aria-label="التنقل">
      <div className="tabbar-in">
        <NavLink to="/" end><span className="ic"><HomeIcon size={22} /></span>الرئيسية</NavLink>
        <NavLink to="/calendar"><span className="ic"><CalendarDays size={22} /></span>التقويم</NavLink>
      </div>
    </nav>
  );
}

export function App() {
  return (
    <HashRouter>
      <ScrollTop />
      <div className="app">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/faith" element={<FaithPage />} />
          <Route path="/learn" element={<LearnHome />} />
          <Route path="/learn/door/:id" element={<DoorPage />} />
          <Route path="/learn/t/:id" element={<TopicPage />} />
          <Route path="/learn/t/:id/play" element={<Player />} />
          <Route path="/islands/akhlaq" element={<AkhlaqIsland />} />
          <Route path="/islands/quran" element={<QuranIsland />} />
          <Route path="/islands/quran/:n" element={<SurahPage />} />
          <Route path="/islands/adhkar" element={<AdhkarIsland />} />
          <Route path="/islam/lesson/:id" element={<LessonPage />} />
          <Route path="/lesson/:id" element={<LessonPlayer />} />
          <Route path="/stories" element={<StoriesHome />} />
          <Route path="/stories/:id" element={<StoryReader />} />
          <Route path="/activities" element={<ActivitiesHome />} />
          <Route path="/activities/:id" element={<ActivityPage />} />
          <Route path="/outings" element={<OutingsHome />} />
          <Route path="/outings/:id" element={<PlacePage />} />
          <Route path="/traditions" element={<TraditionsPage />} />
          <Route path="/situations" element={<SituationsHome />} />
          <Route path="/situations/:id" element={<SituationPage />} />
          <Route path="/rewards" element={<RewardsPage />} />
          <Route path="/videos" element={<VideosHome />} />
          <Route path="/videos/play/:id" element={<KidPlayer />} />
          <Route path="/videos/c/:id" element={<VideoCategoryPage />} />
          <Route path="/child" element={<ChildPage />} />
          <Route path="/children" element={<ChildrenPage />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
      <TabBar />
      <ScreenTimeGuard />
      <ToastHost />
    </HashRouter>
  );
}
