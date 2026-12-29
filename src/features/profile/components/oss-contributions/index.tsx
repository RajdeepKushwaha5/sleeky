import { Suspense } from "react";

import { getLatestMergedPRs } from "../../data/oss-contributions";
import { Panel, PanelHeader, PanelNote, PanelTitle } from "../panel";
import {
  OSSContributionsFallback,
  OSSContributionsList,
} from "./oss-contributions-list";

export function OSSContributions() {
  const contributions = getLatestMergedPRs();

  return (
    <Panel id="oss-contributions">
      <PanelHeader>
        <PanelTitle>Open source</PanelTitle>
        <PanelNote>my latest merged pull requests</PanelNote>
      </PanelHeader>

      <Suspense fallback={<OSSContributionsFallback />}>
        <OSSContributionsList contributions={contributions} />
      </Suspense>
    </Panel>
  );
}
