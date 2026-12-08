import { useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import AppRoutes from "./routes/AppRoutes.jsx";
import AiChatbot from "./features/ai/components/AiChatbot.jsx";

const App = () => {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin");
  const hideChatbot =
    isAdminRoute || pathname === "/signin" || pathname === "/signup";

  return (
    <>
      <Toaster position="top-right" richColors closeButton duration={1000} />
      {isAdminRoute ? (
        <AppRoutes />
      ) : (
        <div className="flex min-h-screen flex-col">
          <Header />
          <div aria-hidden="true" className="h-16 shrink-0" />
          <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8">
            <AppRoutes />
          </main>
          <Footer />
          {!hideChatbot && <AiChatbot />}
        </div>
      )}
    </>
  );
};

export default App;
