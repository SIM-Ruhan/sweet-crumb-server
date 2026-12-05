import Hero from '@/components/Hero';
import { Articles, Categories, DeliveryBanner, Featured, Handmade, Intro, Marquee, Process } from '@/components/HomeSections';

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Intro />
      <Categories />
      <Handmade />
      <Featured />
      <Process />
      <Articles />
      <DeliveryBanner />
    </>
  );
}
