import React from 'react';
import { Routes, Route } from 'react-router-dom';
import SignUp from './components/SignUp'; 
import Login from './components/Login';   
import Post from './components/Post';
import Property from './components/Property';
import PropertyDetail from './components/PropertyDetail';
import About from './components/About';
import LikedProperty from './components/LikedProperty'
import Posted from './components/Posted';
import DetailedPost from './components/DetailedPost';
import PostData from './components/PostData'
import Chat from './components/Chat';
function App() {
  return (
    <Routes>
      {/* Link matching ke liye path ko /signup kar diya hai */}
      <Route path="/signup" element={<SignUp />} />
      <Route path="/login" element={<Login />} /> 
      <Route path="/post" element={<Post/>} />
      <Route path="/property" element={<Property/>} /> 
      {/* Default route /login ya /signup par redirect karne ke liye use kar sakte hain */}
      <Route path="/" element={<Login />} />
      <Route path="/property/:id" element={<PropertyDetail />} />
      <Route path="/about/:id" element={<About/>} />
       <Route path="/favourite/:id" element={<LikedProperty/>} />
        <Route path="/yourPost/:id" element={<Posted/>} />
        <Route path="/detailedPost/:id" element={<DetailedPost />} />
        <Route path="/detailedPost/:id" element={<PostData />} />
           <Route path="/chat/:id" element={<Chat/>} />
    </Routes>
  );
}

export default App;