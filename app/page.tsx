import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import HowIEdit from "@/components/sections/HowIEdit";
import SelectedWork from "@/components/sections/SelectedWork";
import Skills from "@/components/sections/Skills";
import Contact from "@/components/sections/Contact";
import { getPublicVideos } from "@/lib/videos";

// The page is static and served from cache. Admin changes revalidate it
// instantly; this hourly refresh is only a safety net.
export const revalidate = 3600;

export default async function Home() {
  const videos = await getPublicVideos();

  return (
    <>
      <Navbar />
      <main id="main-content">
        <Hero />
        <About />
        <HowIEdit />
        <SelectedWork videos={videos} />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
