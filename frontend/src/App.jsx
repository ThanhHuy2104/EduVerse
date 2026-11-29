import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import AppRoutes from "./routes/AppRoutes.jsx";

export default function App() {
  return (
    <div className="flex flex-col min-h-screen flex-col">
      <Header />
      <div aria-hidden="true" className="h-16 shrink-0" />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8">
        <AppRoutes />
      </main>
      <Footer />
    </div>
  );
}
