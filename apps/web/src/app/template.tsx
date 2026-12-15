import { PageEntrance } from "@/components/motion/page-entrance";

interface TemplateProps {
  children: React.ReactNode;
}

export default function Template({ children }: TemplateProps) {
  return <PageEntrance>{children}</PageEntrance>;
}
