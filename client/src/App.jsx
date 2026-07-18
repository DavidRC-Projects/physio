import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import About from "./pages/About";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Workplaces from "./pages/Workplaces";
import Shop from "./pages/Shop";
import Cart from "./pages/Cart";
import Book from "./pages/Book";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          <Route path="workplaces" element={<Workplaces />} />
          <Route path="shop" element={<Shop />} />
          <Route path="cart" element={<Cart />} />
          <Route path="book" element={<Book />} />
          <Route path="contact" element={<Navigate to="/book" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
