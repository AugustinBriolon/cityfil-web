import { RootShell, rootMetadata, rootViewport } from "../root-shell";

export const metadata = rootMetadata;
export const viewport = rootViewport;

/** Its own root layout so French pages are served as `<html lang="fr">`, not English with a French `<div>`. */
export default function FrenchRootLayout({ children }: LayoutProps<"/">) {
  return <RootShell lang="fr">{children}</RootShell>;
}
