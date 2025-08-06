import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { supabase } from './client'
import Header from './components/Header'
import HomePage from './components/HomePage'
import CreatePost from './components/CreatePost'
import PostDetail from './components/PostDetail'
import EditPost from './components/EditPost'
import './App.css'

function App() {
  return (
    <Router>
      <div className="app">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/create" element={<CreatePost />} />
            <Route path="/post/:id" element={<PostDetail />} />
            <Route path="/post/:id/edit" element={<EditPost />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
