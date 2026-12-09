import { RootShell, rootMetadata, rootViewport } from "../root-shell";

export const metadata = rootMetadata;
export const viewport = rootViewport;

export default function EnglishRootLayout({ children }: LayoutProps<"/">) {
  return <RootShell lang="en">{children}</RootShell>;
}
