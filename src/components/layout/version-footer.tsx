"use client";

import { useVersion } from "@/lib/api/client";

export function VersionFooter() {
  const dashboardVersion = process.env.NEXT_PUBLIC_APP_VERSION || "unknown";
  const { data: backendVersion, isError } = useVersion();

  // git-describe versions already carry the "v" prefix (e.g. "v0.17.0"), so we
  // must not prepend another one — that produced "vv0.17.0".
  let text = `Dashboard ${dashboardVersion}`;
  if (backendVersion?.version && !isError) {
    text = `Backend ${backendVersion.version} · ${text}`;
  }

  return (
    <footer className="w-full text-center py-4 mt-auto">
      <span className="text-xs text-muted-foreground">{text}</span>
    </footer>
  );
}
