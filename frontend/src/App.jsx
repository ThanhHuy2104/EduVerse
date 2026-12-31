import { useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import AppRoutes from "./routes/AppRoutes.jsx";
import AiChatbot from "./features/ai/components/AiChatbot.jsx";

const App = () => {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin");
  const isChatRoute = pathname.startsWith("/messages");
  const isTopUpRoute = pathname.startsWith("/topup");
  const hideChatbot =
    isAdminRoute || isChatRoute || pathname === "/signin" || pathname === "/signup";

  return (
    <>
      <Toaster position="top-right" richColors closeButton duration={1000} />
      {isAdminRoute ? (
        <AppRoutes />
      ) : (
        <div
          className={
            isChatRoute
              ? "flex h-screen flex-col overflow-hidden"
              : "flex min-h-screen flex-col"
          }
        >
          <Header />
          <div aria-hidden="true" className="h-16 shrink-0 lg:h-[6.25rem]" />
          <main
            className={
              isChatRoute
                ? "mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 flex-col px-4 py-3 sm:px-6"
                : isTopUpRoute
                  ? "mx-auto w-full max-w-6xl flex-1 px-5 py-4 sm:px-8"
                  : "mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8"
            }
          >
            <AppRoutes />
          </main>
          {!isChatRoute && !isTopUpRoute && <Footer />}
          {!hideChatbot && <AiChatbot />}
        </div>
      )}
    </>
  );
};

export default App;
