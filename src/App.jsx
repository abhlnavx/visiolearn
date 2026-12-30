import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { ArrowUpRight, UserRound } from 'lucide-react'
import { Brand } from './Art'
import { Studio, Classroom, Learner } from './Portals'
import { Landing } from './Landing'
import './App.css'

function readProfile() {
  try { return JSON.parse(sessionStorage.getItem('visiolearn:studio-session')) } catch { return null }
}
function RequireProfile({ profile, children }) {
  const location=useLocation()
  if (!profile?.email) return <Navigate to="/login" replace state={{from:location.pathname+location.search+location.hash}}/>
  return children
}
function Workspace({ profile, saveProfile, children }) {
  return <><header className="site-header"><div className="header-inner">
    <Link to="/"><Brand/></Link>
    <nav className="site-nav"><Link to="/">Studio home</Link><Link to="/login" className="sign-in-link"><UserRound size={16}/> {profile?.email}</Link></nav>
    <button className="header-cta" onClick={()=>{saveProfile(null);window.location.assign('/login')}}>Sign out <ArrowUpRight size={16}/></button>
  </div></header><main className="workspace page-width">{children}</main>
    <footer className="site-footer"><div className="page-width"><Brand/><small>VisioLearn · Visual learning studio</small></div></footer>
  </>
}
function ScrollTop() {
  const { pathname }=useLocation()
  useEffect(()=>{window.scrollTo(0,0)},[pathname])
  return null
}
export default function App() {
  const [profile,setProfile]=useState(readProfile)
  const saveProfile=next=>{
    setProfile(next)
    if(next) sessionStorage.setItem('visiolearn:studio-session',JSON.stringify(next))
    else sessionStorage.removeItem('visiolearn:studio-session')
  }
  const workspace=children=><RequireProfile profile={profile}><Workspace profile={profile} saveProfile={saveProfile}>{children}</Workspace></RequireProfile>
  return <><ScrollTop/><Routes>
    <Route path="/" element={<RequireProfile profile={profile}><Landing profile={profile} saveProfile={saveProfile}/></RequireProfile>}/>
    <Route path="/login" element={<Landing profile={profile} saveProfile={saveProfile}/>}/>
    <Route path="/studio/teacher" element={workspace(<Studio/>)}/>
    <Route path="/studio/speaker" element={workspace(<Studio speaker/>)}/>
    <Route path="/classroom" element={workspace(<Classroom/>)}/>
    <Route path="/learn" element={workspace(<Learner/>)}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></>
}
