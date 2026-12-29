import { RouterProvider } from "react-router"
import { router } from "./app.routes.jsx"
import { ThemeProvider } from "./context/ThemeContext.jsx"
import { AuthProvider } from "./features/auth/auth.context.jsx"
import { InterviewProvider } from "./features/interview/interview.context.jsx"
import SmoothScroll from "./components/SmoothScroll.jsx"

function App() {

  return (
    <ThemeProvider>
      <AuthProvider>
        <InterviewProvider>
          <SmoothScroll />
          <RouterProvider router={router} />
        </InterviewProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App