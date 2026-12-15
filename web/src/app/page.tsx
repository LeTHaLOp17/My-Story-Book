import storyData from "@/data/story-content.json";
import StoryExperience, { type StoryData } from "@/components/StoryExperience";

export default function HomePage() {
  return <StoryExperience data={storyData as StoryData} />;
}
