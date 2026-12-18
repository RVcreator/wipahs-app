
import { Routes, Route, NavLink } from 'react-router-dom';
import Home from './pages/Home';
import Appeals from './pages/Appeals';
import News from './pages/News';

export default function App() {
  return (
    <>
      <div className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/appeals" element={<Appeals />} />
          <Route path="/news" element={<News />} />
        </Routes>
      </div>
      <nav className="tabbar">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/appeals">Appeals</NavLink>
        <NavLink to="/news">News</NavLink>
      </nav>
    </>
  );
}