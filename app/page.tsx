import { Suspense } from "react";
import HeroSection from "@/components/sections/HeroSection";
import TrustBar from "@/components/sections/TrustBar";
import CategoryTiles from "@/components/sections/CategoryTiles";
import FeaturedProducts from "@/components/sections/FeaturedProducts";
import ContentGuide from "@/components/sections/ContentGuide";
import BrandProof from "@/components/sections/BrandProof";
import BrandStory from "@/components/sections/BrandStory";
import Newsletter from "@/components/sections/Newsletter";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TrustBar />
      <CategoryTiles />
      <Suspense
        fallback={
          <div className="h-96 flex items-center justify-center">
            <div className="skeleton w-full h-full" />
          </div>
        }
      >
        <FeaturedProducts />
      </Suspense>
      <ContentGuide />
      <BrandProof />
      <BrandStory />
      <Newsletter />
    </>
  );
}
