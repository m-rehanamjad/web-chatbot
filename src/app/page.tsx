import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Topics from "@/components/Topics";
import ChatBot from "@/components/ChatBot";
import HowItWorks from "@/components/HowItWorks";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Topics />
        <ChatBot />
        <HowItWorks />
      </main>
      <Footer />
    </>
  );
}
