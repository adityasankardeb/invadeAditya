import {createRoot} from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import App from './App'
import './index.css'
console.log('%cLOS SANTOS DEV DEPT','background:#c8102e;color:#fff;font-size:20px;font-weight:bold;padding:4px 8px')
console.log('%cHey recruiter — nice detective work. This site was built by Aditya Sankar Deb. Mission: land an internship. Wanted level: 0. Type "hireme" on the page, or email uni.adityasankardeb@gmail.com','font-size:13px')
createRoot(document.getElementById('root')!).render(<BrowserRouter><App/></BrowserRouter>)
